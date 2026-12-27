import { execFile } from "child_process";
import dns from "dns/promises";
import express from "express";
import fs from "fs/promises";
import { createWriteStream } from "fs";
import multer from "multer";
import net from "net";
import os from "os";
import path from "path";
import { promisify } from "util";
import { GoogleGenAI } from "@google/genai";
import {
  FFMPEG_BIN,
  FFPROBE_BIN,
  callCobaltFallback,
  getProvidersStatus,
  isKnownSocialPlatformUrl,
  isYtDlpAvailable,
  runYtDlpDownload,
  runYtDlpJson,
  runYtDlpSubtitles,
} from "./freeTierProviders";

const execFileAsync = promisify(execFile);

const MAX_UPLOAD_BYTES = 80 * 1024 * 1024;
const MAX_FETCH_BYTES = 65 * 1024 * 1024;

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, os.tmpdir()),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || "").replace(/[^a-zA-Z0-9.]/g, "").slice(0, 12);
      cb(null, `spark-up-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
    },
  }),
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

function getTextAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function getAudioAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateIp(ip: string): boolean {
  const normalized = ip.toLowerCase().trim();
  if (normalized.startsWith("::ffff:")) {
    return isPrivateIpv4(normalized.slice(7));
  }
  const kind = net.isIP(normalized);
  if (kind === 4) return isPrivateIpv4(normalized);
  if (kind === 6) {
    if (normalized === "::" || normalized === "::1") return true;
    if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true;
    if (normalized.startsWith("fe80") || normalized.startsWith("ff")) return true;
    return false;
  }
  return true;
}

async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error("URL inválida. Usa un enlace completo con https://");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Solo se admiten enlaces http:// o https://");
  }
  if (parsed.username || parsed.password) {
    throw new Error("No se permiten credenciales dentro de la URL.");
  }
  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    throw new Error("Host no permitido.");
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error("Dirección IP privada no permitida.");
    return parsed;
  }
  const records = await dns.lookup(host, { all: true });
  if (!records || records.length === 0) {
    throw new Error("No se pudo resolver el dominio indicado.");
  }
  for (const rec of records) {
    if (isPrivateIp(rec.address)) {
      throw new Error("Destino de red no permitido.");
    }
  }
  return parsed;
}

async function safeFetch(
  rawUrl: string,
  init: RequestInit = {},
  timeoutMs = 20_000,
  maxRedirects = 4
): Promise<{ response: Response; finalUrl: string }> {
  let currentUrl = (await assertSafeExternalUrl(rawUrl)).toString();
  for (let hop = 0; hop <= maxRedirects; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(currentUrl, {
        ...init,
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
          Accept: "*/*",
          ...(init.headers || {}),
        },
      });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) return { response, finalUrl: currentUrl };
        const nextUrl = new URL(location, currentUrl).toString();
        currentUrl = (await assertSafeExternalUrl(nextUrl)).toString();
        continue;
      }
      return { response, finalUrl: currentUrl };
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error("Demasiadas redirecciones al consultar el enlace.");
}

async function readResponseBufferLimited(response: Response, maxBytes: number): Promise<Buffer> {
  const cl = Number(response.headers.get("content-length") || "0");
  if (cl > maxBytes) {
    throw new Error(`El archivo excede el límite permitido (${Math.round(maxBytes / (1024 * 1024))} MB).`);
  }
  if (!response.body) return Buffer.alloc(0);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new Error(`Descarga detenida: supera ${Math.round(maxBytes / (1024 * 1024))} MB.`);
      }
      chunks.push(value);
    }
  }
  return Buffer.concat(chunks, total);
}

async function downloadUrlToFile(url: string, targetPath: string, maxBytes = MAX_UPLOAD_BYTES): Promise<{ mimeType: string; size: number }> {
  const { response } = await safeFetch(url, { method: "GET" }, 30_000);
  if (!response.ok) {
    throw new Error(`El servidor remoto respondió con estado ${response.status}.`);
  }
  const cl = Number(response.headers.get("content-length") || "0");
  if (cl > maxBytes) {
    throw new Error("El archivo remoto supera el límite de 80 MB.");
  }
  const mimeType = (response.headers.get("content-type") || "application/octet-stream").split(";")[0].trim();
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Respuesta remota sin cuerpo descargable.");
  const ws = createWriteStream(targetPath);
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new Error("El archivo remoto supera el límite de 80 MB.");
        }
        await new Promise<void>((resolve, reject) => {
          ws.write(value, (err) => (err ? reject(err) : resolve()));
        });
      }
    }
    await new Promise<void>((resolve, reject) => {
      ws.end(() => resolve());
      ws.on("error", reject);
    });
  } catch (err) {
    ws.destroy();
    throw err;
  }
  return { mimeType, size: total };
}

async function probeMediaMeta(filePath: string): Promise<{ width: number; height: number; duration: number; hasAudio: boolean; hasVideo: boolean }> {
  try {
    const { stdout } = await execFileAsync(FFPROBE_BIN, [
      "-v",
      "error",
      "-show_entries",
      "format=duration:stream=codec_type,width,height",
      "-of",
      "json",
      filePath,
    ]);
    const parsed = JSON.parse(stdout || "{}") as {
      format?: { duration?: string };
      streams?: Array<{ codec_type?: string; width?: number; height?: number }>;
    };
    const streams = Array.isArray(parsed.streams) ? parsed.streams : [];
    const vStream = streams.find((s) => s.codec_type === "video");
    const aStream = streams.find((s) => s.codec_type === "audio");
    return {
      width: Number(vStream?.width) || 1080,
      height: Number(vStream?.height) || 1920,
      duration: Math.max(0.5, Number(parsed.format?.duration) || 5),
      hasAudio: Boolean(aStream),
      hasVideo: Boolean(vStream),
    };
  } catch {
    return { width: 1080, height: 1920, duration: 5, hasAudio: true, hasVideo: true };
  }
}

function extractYouTubeId(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    const host = u.hostname.replace(/^www\./i, "").toLowerCase();
    if (host === "youtu.be") {
      return u.pathname.split("/").filter(Boolean)[0] || null;
    }
    if (host.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return v;
      const parts = u.pathname.split("/").filter(Boolean);
      if (["shorts", "embed", "live", "v"].includes(parts[0]) && parts[1]) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

function sanitizeFilename(name: string, fallback = "media"): string {
  const clean = name
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return clean || fallback;
}

function guessMediaKind(mime: string, urlStr: string): "video" | "audio" | "image" | "other" {
  const m = mime.toLowerCase();
  if (m.startsWith("video/")) return "video";
  if (m.startsWith("audio/")) return "audio";
  if (m.startsWith("image/")) return "image";
  const lower = urlStr.toLowerCase();
  if (/\.(mp4|webm|mov|m4v)(\?|$)/.test(lower)) return "video";
  if (/\.(mp3|wav|m4a|ogg|aac)(\?|$)/.test(lower)) return "audio";
  if (/\.(jpg|jpeg|png|webp|gif)(\?|$)/.test(lower)) return "image";
  return "other";
}

function decodeHtmlAttr(val: string): string {
  return val
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function formatSrtTime(seconds: number): string {
  const msTotal = Math.max(0, Math.round(seconds * 1000));
  const hrs = Math.floor(msTotal / 3600000);
  const mins = Math.floor((msTotal % 3600000) / 60000);
  const secs = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export function createVideoToolsRouter(): express.Router {
  const router = express.Router();

  // 0. Live Free-Tier Providers Status & Documentation Registry
  router.get("/api/video-tools/providers", async (_req, res) => {
    try {
      const status = await getProvidersStatus();
      res.json(status);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo verificar los proveedores.";
      res.status(500).json({ error: msg });
    }
  });

  // 1. YouTube Extractor (oEmbed + maxres/hq thumbnails + local yt-dlp + Piped fallback)
  router.post("/api/video-tools/youtube", async (req, res) => {
    try {
      const url = typeof req.body?.url === "string" ? req.body.url.trim() : "";
      const videoId = extractYouTubeId(url);
      if (!videoId) {
        res.status(400).json({ error: "Pega un enlace válido de YouTube o YouTube Shorts." });
        return;
      }

      const canonicalUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
      const safeCanonical = (await assertSafeExternalUrl(canonicalUrl)).toString();

      let oembed: {
        title?: string;
        author_name?: string;
        author_url?: string;
        width?: number;
        height?: number;
        thumbnail_url?: string;
      } = {};
      try {
        const oembedEndpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(safeCanonical)}&format=json`;
        const oembedRes = await safeFetch(oembedEndpoint, { method: "GET" }, 10_000);
        if (oembedRes.response.ok) {
          oembed = (await oembedRes.response.json()) as typeof oembed;
        }
      } catch {
        // Continue — yt-dlp may still resolve metadata
      }

      // Probe real available thumbnails
      const thumbCandidates = [
        { label: "HD Maxres (1280×720)", url: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg` },
        { label: "SD Estándar (640×480)", url: `https://i.ytimg.com/vi/${videoId}/sddefault.jpg` },
        { label: "HQ Miniatura (480×360)", url: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` },
      ];

      const thumbnails: Array<{ label: string; url: string }> = [];
      await Promise.all(
        thumbCandidates.map(async (cand) => {
          try {
            const check = await safeFetch(cand.url, { method: "HEAD" }, 5_000);
            if (check.response.ok) thumbnails.push(cand);
          } catch {
            // Skip unavailable thumbnail size
          }
        })
      );
      if (thumbnails.length === 0 && oembed.thumbnail_url) {
        thumbnails.push({ label: "Miniatura oficial", url: oembed.thumbnail_url });
      }

      const streams: Array<{
        label: string;
        url: string;
        mimeType: string;
        kind: "video" | "audio";
        useYtDlp?: boolean;
        mode?: "video" | "audio";
        provider?: string;
      }> = [];
      let duration = 0;
      let width = oembed.width || 1280;
      let height = oembed.height || 720;
      let title = oembed.title || "";
      let authorName = oembed.author_name || "";
      let hasCaptions = false;
      let provider = "oembed";

      // Primary free local engine: yt-dlp (reliable local download + format probe)
      const ytDlpReady = await isYtDlpAvailable();
      const ytdlpInfo = ytDlpReady ? await runYtDlpJson(safeCanonical) : null;
      if (ytdlpInfo) {
        provider = "yt-dlp";
        if (ytdlpInfo.title && !title) title = ytdlpInfo.title;
        if ((ytdlpInfo.uploader || ytdlpInfo.channel) && !authorName) {
          authorName = ytdlpInfo.uploader || ytdlpInfo.channel || "YouTube";
        }
        if (ytdlpInfo.duration) duration = Math.round(ytdlpInfo.duration);
        hasCaptions = Boolean(
          (ytdlpInfo.subtitles && Object.keys(ytdlpInfo.subtitles).length > 0) ||
            (ytdlpInfo.automatic_captions && Object.keys(ytdlpInfo.automatic_captions).length > 0)
        );
        const firstThumb = ytdlpInfo.thumbnail;
        if (thumbnails.length === 0 && firstThumb && /^https?:\/\//i.test(firstThumb)) {
          thumbnails.push({ label: "Miniatura YouTube", url: firstThumb });
        }

        // Prefer server-side yt-dlp+FFmpeg merged MP4 & MP3 (never suffers CORS/expired links)
        streams.push({
          label: "Video HD hasta 1080p MP4 (yt-dlp + FFmpeg)",
          url: safeCanonical,
          mimeType: "video/mp4",
          kind: "video",
          useYtDlp: true,
          mode: "video",
          provider: "yt-dlp",
        });
        streams.push({
          label: "Solo Audio MP3 192 kbps (yt-dlp + FFmpeg)",
          url: safeCanonical,
          mimeType: "audio/mpeg",
          kind: "audio",
          useYtDlp: true,
          mode: "audio",
          provider: "yt-dlp",
        });

        const muxedBest = (ytdlpInfo.formats || []).find(
          (f) => f.vcodec && f.vcodec !== "none" && f.acodec && f.acodec !== "none" && f.url && /^https?:\/\//i.test(f.url)
        );
        if (muxedBest?.width && muxedBest?.height) {
          width = muxedBest.width;
          height = muxedBest.height;
        }
      } else {
        // Fallback 1: Public Piped API mirrors for direct streams
        const pipedHosts = ["https://pipedapi.kavin.rocks", "https://pipedapi.adminforge.de"];
        for (const host of pipedHosts) {
          try {
            const pRes = await safeFetch(`${host}/streams/${encodeURIComponent(videoId)}`, { method: "GET" }, 4500);
            if (!pRes.response.ok) continue;
            const pData = (await pRes.response.json()) as {
              duration?: number;
              videoStreams?: Array<{ url?: string; quality?: string; mimeType?: string; videoOnly?: boolean }>;
              audioStreams?: Array<{ url?: string; bitrate?: number; mimeType?: string }>;
            };
            if (pData.duration) duration = pData.duration;
            const muxed = (pData.videoStreams || []).filter((s) => !s.videoOnly && s.url);
            for (const vs of muxed.slice(0, 3)) {
              if (vs.url) {
                streams.push({
                  label: `Video ${vs.quality || "MP4"} (con audio)`,
                  url: vs.url,
                  mimeType: vs.mimeType || "video/mp4",
                  kind: "video",
                  provider: "piped-api",
                });
              }
            }
            const bestAudio = (pData.audioStreams || []).find((a) => a.url);
            if (bestAudio?.url) {
              streams.push({
                label: `Solo Audio (${Math.round((bestAudio.bitrate || 128000) / 1000)} kbps)`,
                url: bestAudio.url,
                mimeType: bestAudio.mimeType || "audio/mp4",
                kind: "audio",
                provider: "piped-api",
              });
            }
            if (streams.length > 0) {
              provider = "piped-api";
              break;
            }
          } catch {
            // Ignore mirror failure
          }
        }

        // Still expose local yt-dlp action if binary exists even when --dump-json timed out
        if (streams.length === 0 && ytDlpReady) {
          streams.push({
            label: "Intentar descarga directa MP4 (yt-dlp)",
            url: safeCanonical,
            mimeType: "video/mp4",
            kind: "video",
            useYtDlp: true,
            mode: "video",
            provider: "yt-dlp",
          });
          streams.push({
            label: "Intentar extraer MP3 (yt-dlp)",
            url: safeCanonical,
            mimeType: "audio/mpeg",
            kind: "audio",
            useYtDlp: true,
            mode: "audio",
            provider: "yt-dlp",
          });
        }
      }

      if (!title && thumbnails.length === 0 && streams.length === 0) {
        res.status(404).json({ error: "No se encontró el video en YouTube o es privado." });
        return;
      }

      res.json({
        videoId,
        canonicalUrl: safeCanonical,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
        title: title || `Video YouTube ${videoId}`,
        authorName: authorName || "YouTube",
        authorUrl: oembed.author_url || "",
        width,
        height,
        duration,
        thumbnails,
        streams,
        hasCaptions,
        provider,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo consultar YouTube.";
      res.status(500).json({ error: msg });
    }
  });

  // 2. TikTok No-Watermark Resolver (TikWM public API + local yt-dlp fallback + TikTok oEmbed)
  router.post("/api/video-tools/tiktok", async (req, res) => {
    try {
      const url = typeof req.body?.url === "string" ? req.body.url.trim() : "";
      if (!url) {
        res.status(400).json({ error: "Pega un enlace de TikTok." });
        return;
      }
      const parsed = await assertSafeExternalUrl(url);
      if (!parsed.hostname.toLowerCase().includes("tiktok.com")) {
        res.status(400).json({ error: "El enlace debe pertenecer a TikTok (tiktok.com / vm.tiktok.com)." });
        return;
      }

      let title = "Video de TikTok";
      let author = "@tiktok";
      let cover = "";
      let duration = 0;
      let hdVideoUrl = "";
      let noWatermarkUrl = "";
      let musicUrl = "";
      let musicTitle = "";
      let provider = "oembed";

      // Official TikTok oEmbed (fast title/author/cover)
      try {
        const oe = await safeFetch(
          `https://www.tiktok.com/oembed?url=${encodeURIComponent(parsed.toString())}`,
          { method: "GET" },
          8_000
        );
        if (oe.response.ok) {
          const data = (await oe.response.json()) as {
            title?: string;
            author_name?: string;
            thumbnail_url?: string;
          };
          if (data.title) title = data.title;
          if (data.author_name) author = data.author_name;
          if (data.thumbnail_url) cover = data.thumbnail_url;
        }
      } catch {
        // Ignore oEmbed failure
      }

      // Free Tier Engine 1: TikWM public no-watermark resolver
      try {
        const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(parsed.toString())}&hd=1`;
        const tk = await safeFetch(apiUrl, { method: "GET" }, 12_000);
        if (tk.response.ok) {
          const payload = (await tk.response.json()) as {
            code?: number;
            data?: {
              title?: string;
              duration?: number;
              cover?: string;
              hdplay?: string;
              play?: string;
              music?: string;
              music_info?: { title?: string };
              author?: { unique_id?: string; nickname?: string };
            };
          };
          if (payload.code === 0 && payload.data) {
            const d = payload.data;
            if (d.title) title = d.title;
            if (d.author?.nickname || d.author?.unique_id) {
              author = d.author.nickname || `@${d.author.unique_id}`;
            }
            if (d.cover) cover = d.cover;
            if (d.duration) duration = d.duration;
            if (d.hdplay) hdVideoUrl = d.hdplay;
            if (d.play) noWatermarkUrl = d.play;
            if (d.music) musicUrl = d.music;
            if (d.music_info?.title) musicTitle = d.music_info.title;
            if (hdVideoUrl || noWatermarkUrl) provider = "tikwm";
          }
        }
      } catch {
        // Fall through to local yt-dlp backup
      }

      // Free Tier Engine 2: Local yt-dlp fallback (no watermark by default)
      const ytDlpReady = await isYtDlpAvailable();
      if (!hdVideoUrl && !noWatermarkUrl && ytDlpReady) {
        const info = await runYtDlpJson(parsed.toString());
        if (info) {
          provider = "yt-dlp";
          if (info.title && title === "Video de TikTok") title = info.title;
          if ((info.uploader || info.channel) && author === "@tiktok") {
            author = info.uploader || info.channel || "@tiktok";
          }
          if (info.thumbnail && !cover) cover = info.thumbnail;
          if (info.duration && !duration) duration = Math.round(info.duration);
          // Point back to sourceUrl so download-url executes local yt-dlp cleanly
          hdVideoUrl = parsed.toString();
          noWatermarkUrl = parsed.toString();
        }
      }

      res.json({
        sourceUrl: parsed.toString(),
        title,
        author,
        cover,
        duration,
        hdVideoUrl: hdVideoUrl || noWatermarkUrl,
        noWatermarkUrl: noWatermarkUrl || hdVideoUrl,
        musicUrl,
        musicTitle,
        resolvedMedia: Boolean(hdVideoUrl || noWatermarkUrl),
        useYtDlpFallback: ytDlpReady,
        provider,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo analizar el enlace de TikTok.";
      res.status(500).json({ error: msg });
    }
  });

  // 3. Universal URL Probe (yt-dlp for YouTube/TikTok/Facebook/Instagram/X/+1800 sites + Cobalt self-host + OpenGraph)
  router.post("/api/video-tools/probe-url", async (req, res) => {
    try {
      const url = typeof req.body?.url === "string" ? req.body.url.trim() : "";
      if (!url) {
        res.status(400).json({ error: "Pega un enlace para analizarlo." });
        return;
      }

      const safeParsed = await assertSafeExternalUrl(url);
      const safeUrlStr = safeParsed.toString();

      // Primary free local engine for known social platforms
      if (isKnownSocialPlatformUrl(safeUrlStr)) {
        const ytDlpReady = await isYtDlpAvailable();
        const info = ytDlpReady ? await runYtDlpJson(safeUrlStr) : null;
        if (info) {
          const pageTitle = info.title || info.extractor_key || safeParsed.hostname;
          const platform = info.extractor_key || safeParsed.hostname;
          const candidates: Array<{
            url: string;
            kind: "video" | "audio" | "image";
            label: string;
            mimeType: string;
            size?: number;
            useYtDlp?: boolean;
            mode?: "video" | "audio";
            provider?: string;
          }> = [
            {
              url: safeUrlStr,
              kind: "video",
              label: `Video HD MP4 · ${platform} (yt-dlp local)`,
              mimeType: "video/mp4",
              useYtDlp: true,
              mode: "video",
              provider: "yt-dlp",
            },
            {
              url: safeUrlStr,
              kind: "audio",
              label: `Extraer solo Audio MP3 · ${platform} (yt-dlp + FFmpeg)`,
              mimeType: "audio/mpeg",
              useYtDlp: true,
              mode: "audio",
              provider: "yt-dlp",
            },
          ];

          if (info.thumbnail && /^https?:\/\//i.test(info.thumbnail)) {
            candidates.push({
              url: info.thumbnail,
              kind: "image",
              label: `Portada / Miniatura (${platform})`,
              mimeType: "image/jpeg",
              provider: "yt-dlp",
            });
          }

          res.json({
            title: pageTitle,
            pageUrl: safeUrlStr,
            provider: "yt-dlp",
            platform,
            duration: info.duration ? Math.round(info.duration) : 0,
            candidates,
          });
          return;
        }

        // Optional user self-hosted Cobalt backup (COBALT_API_URL)
        const cobaltVid = await callCobaltFallback(safeUrlStr, { audioOnly: false });
        if (cobaltVid?.url) {
          const candidates: Array<{
            url: string;
            kind: "video" | "audio" | "image";
            label: string;
            mimeType: string;
            provider?: string;
          }> = [
            {
              url: cobaltVid.url,
              kind: cobaltVid.kind,
              label: `Video HD resuelto (Cobalt propio)`,
              mimeType: cobaltVid.kind === "audio" ? "audio/mpeg" : "video/mp4",
              provider: "cobalt-selfhost",
            },
          ];
          const cobaltAud = await callCobaltFallback(safeUrlStr, { audioOnly: true });
          if (cobaltAud?.url) {
            candidates.push({
              url: cobaltAud.url,
              kind: "audio",
              label: `Audio MP3 resuelto (Cobalt propio)`,
              mimeType: "audio/mpeg",
              provider: "cobalt-selfhost",
            });
          }
          res.json({
            title: cobaltVid.filename || safeParsed.hostname,
            pageUrl: safeUrlStr,
            provider: "cobalt-selfhost",
            candidates,
          });
          return;
        }
      }

      const { response, finalUrl } = await safeFetch(safeUrlStr, { method: "GET" }, 15_000);
      if (!response.ok) {
        if (isKnownSocialPlatformUrl(safeUrlStr) && (await isYtDlpAvailable())) {
          res.json({
            title: safeParsed.hostname,
            pageUrl: safeUrlStr,
            provider: "yt-dlp",
            candidates: [
              {
                url: safeUrlStr,
                kind: "video",
                label: "Intentar descarga MP4 con yt-dlp local",
                mimeType: "video/mp4",
                useYtDlp: true,
                mode: "video",
                provider: "yt-dlp",
              },
              {
                url: safeUrlStr,
                kind: "audio",
                label: "Intentar extraer audio MP3 con yt-dlp local",
                mimeType: "audio/mpeg",
                useYtDlp: true,
                mode: "audio",
                provider: "yt-dlp",
              },
            ],
          });
          return;
        }
        res.status(400).json({ error: `El enlace devolvió error HTTP ${response.status}.` });
        return;
      }

      const mimeType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
      const contentLength = Number(response.headers.get("content-length") || "0");
      const directKind = guessMediaKind(mimeType, finalUrl);

      if (directKind === "video" || directKind === "audio" || directKind === "image") {
        await response.body?.cancel().catch(() => {});
        const fileBase = decodeURIComponent(new URL(finalUrl).pathname.split("/").pop() || "recurso");
        res.json({
          title: fileBase,
          pageUrl: finalUrl,
          provider: "direct-http",
          candidates: [
            {
              url: finalUrl,
              kind: directKind,
              label: `Archivo directo (${mimeType || directKind})`,
              mimeType: mimeType || (directKind === "video" ? "video/mp4" : directKind === "audio" ? "audio/mpeg" : "image/png"),
              size: contentLength,
              provider: "direct-http",
            },
          ],
        });
        return;
      }

      // Inspect HTML metadata safely (max 600KB)
      const htmlBuf = await readResponseBufferLimited(response, 600 * 1024);
      const html = htmlBuf.toString("utf-8");

      const titleMatch =
        html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
        html.match(/<title[^>]*>([^<]+)<\/title>/i);
      const pageTitle = titleMatch ? decodeHtmlAttr(titleMatch[1]).trim() : new URL(finalUrl).hostname;

      const found = new Map<string, { url: string; kind: "video" | "audio" | "image"; label: string; mimeType: string; useYtDlp?: boolean; mode?: "video" | "audio"; provider?: string }>();
      const pushCandidate = (rawSrc: string, kind: "video" | "audio" | "image", label: string, mime = "") => {
        try {
          const abs = new URL(decodeHtmlAttr(rawSrc).trim(), finalUrl).toString();
          if (!abs.startsWith("http")) return;
          if (!found.has(abs)) {
            found.set(abs, {
              url: abs,
              kind,
              label,
              mimeType: mime || (kind === "video" ? "video/mp4" : kind === "audio" ? "audio/mpeg" : "image/jpeg"),
              provider: "opengraph-html",
            });
          }
        } catch {
          // Skip malformed URL
        }
      };

      const metaVideoRegex = /<meta[^>]+(?:property|name)=["'](?:og:video:secure_url|og:video:url|og:video|twitter:player:stream)["'][^>]+content=["']([^"']+)["']/gi;
      let m: RegExpExecArray | null;
      while ((m = metaVideoRegex.exec(html)) !== null) {
        pushCandidate(m[1], "video", "Video OpenGraph detectado", "video/mp4");
      }

      const metaAudioRegex = /<meta[^>]+(?:property|name)=["'](?:og:audio:secure_url|og:audio)["'][^>]+content=["']([^"']+)["']/gi;
      while ((m = metaAudioRegex.exec(html)) !== null) {
        pushCandidate(m[1], "audio", "Audio OpenGraph detectado", "audio/mpeg");
      }

      const videoSrcRegex = /<(?:video|source)[^>]+src=["']([^"']+)["']/gi;
      while ((m = videoSrcRegex.exec(html)) !== null) {
        const k = guessMediaKind("", m[1]);
        pushCandidate(m[1], k === "audio" ? "audio" : "video", k === "audio" ? "Pista de audio HTML5" : "Stream HTML5 detectado");
      }

      const audioSrcRegex = /<audio[^>]+src=["']([^"']+)["']/gi;
      while ((m = audioSrcRegex.exec(html)) !== null) {
        pushCandidate(m[1], "audio", "Audio HTML5 detectado", "audio/mpeg");
      }

      const directMediaRegex = /https?:\/\/[^\s"'<>\\]+\.(?:mp4|webm|mov|mp3|wav|m4a)(?:\?[^\s"'<>\\]*)?/gi;
      while ((m = directMediaRegex.exec(html)) !== null && found.size < 12) {
        const k = guessMediaKind("", m[0]);
        if (k === "video" || k === "audio") {
          pushCandidate(m[0], k, k === "video" ? "Clip MP4/WebM en página" : "Audio MP3/M4A en página");
        }
      }

      const ogImgMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
      if (ogImgMatch?.[1]) {
        pushCandidate(ogImgMatch[1], "image", "Portada / Imagen destacada", "image/jpeg");
      }

      res.json({
        title: pageTitle,
        pageUrl: finalUrl,
        provider: "opengraph-html",
        candidates: Array.from(found.values()).slice(0, 12),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo inspeccionar la URL.";
      res.status(500).json({ error: msg });
    }
  });

  // 4. Universal Media Downloader Proxy (direct stream OR local yt-dlp/FFmpeg OR self-hosted Cobalt)
  router.post("/api/video-tools/download-url", async (req, res) => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "spark-dl-"));
    try {
      const url = typeof req.body?.url === "string" ? req.body.url.trim() : "";
      const filenameHint = typeof req.body?.filename === "string" ? req.body.filename : "";
      const mode: "video" | "audio" = req.body?.mode === "audio" ? "audio" : "video";
      const forceYtDlp = req.body?.useYtDlp === true;
      if (!url) {
        res.status(400).json({ error: "Falta la URL de descarga." });
        return;
      }

      const safeParsed = await assertSafeExternalUrl(url);
      const safeUrlStr = safeParsed.toString();
      const shouldUseYtDlp = forceYtDlp || isKnownSocialPlatformUrl(safeUrlStr);

      if (shouldUseYtDlp) {
        try {
          const downloaded = await runYtDlpDownload(safeUrlStr, tmpDir, {
            mode,
            maxBytes: MAX_FETCH_BYTES,
          });
          const buf = await fs.readFile(downloaded.filePath);
          const ext = path.extname(downloaded.filename) || (mode === "audio" ? ".mp3" : ".mp4");
          const finalName = `${sanitizeFilename(filenameHint || downloaded.filename.replace(/\.[^.]+$/, ""), "descarga")}${ext}`;
          res.setHeader("Content-Type", downloaded.mimeType);
          res.setHeader("X-Media-Name", encodeURIComponent(finalName));
          res.setHeader("X-Media-Kind", mode === "audio" ? "audio" : "video");
          res.setHeader("X-Provider", "yt-dlp");
          res.setHeader("Content-Disposition", `attachment; filename="${finalName}"`);
          res.send(buf);
          return;
        } catch (ytErr) {
          // Try optional self-hosted Cobalt fallback before surfacing error
          const cobalt = await callCobaltFallback(safeUrlStr, { audioOnly: mode === "audio" });
          if (cobalt?.url) {
            const cRes = await safeFetch(cobalt.url, { method: "GET" }, 35_000);
            if (cRes.response.ok) {
              const cMime = (cRes.response.headers.get("content-type") || (mode === "audio" ? "audio/mpeg" : "video/mp4")).split(";")[0].trim();
              const cBuf = await readResponseBufferLimited(cRes.response, MAX_FETCH_BYTES);
              const cExt = mode === "audio" ? ".mp3" : ".mp4";
              const cName = `${sanitizeFilename(filenameHint || cobalt.filename || "descarga", "descarga")}${cExt}`;
              res.setHeader("Content-Type", cMime);
              res.setHeader("X-Media-Name", encodeURIComponent(cName));
              res.setHeader("X-Media-Kind", mode === "audio" ? "audio" : "video");
              res.setHeader("X-Provider", "cobalt-selfhost");
              res.setHeader("Content-Disposition", `attachment; filename="${cName}"`);
              res.send(cBuf);
              return;
            }
          }
          const ytMsg = ytErr instanceof Error ? ytErr.message : "yt-dlp no pudo descargar este enlace.";
          res.status(502).json({ error: ytMsg });
          return;
        }
      }

      const { response, finalUrl } = await safeFetch(safeUrlStr, { method: "GET" }, 35_000);
      if (!response.ok) {
        res.status(502).json({ error: `No se pudo descargar desde origen (HTTP ${response.status}).` });
        return;
      }

      const mimeType = (response.headers.get("content-type") || "application/octet-stream").split(";")[0].trim();
      if (mimeType.startsWith("text/html")) {
        await response.body?.cancel().catch(() => {});
        res.status(422).json({ error: "La URL devolvió una página HTML en lugar de un archivo multimedia directo." });
        return;
      }

      const buf = await readResponseBufferLimited(response, MAX_FETCH_BYTES);
      const extFromMime: Record<string, string> = {
        "video/mp4": ".mp4",
        "video/webm": ".webm",
        "video/quicktime": ".mov",
        "audio/mpeg": ".mp3",
        "audio/mp3": ".mp3",
        "audio/wav": ".wav",
        "audio/mp4": ".m4a",
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
      };
      const urlBase = decodeURIComponent(new URL(finalUrl).pathname.split("/").pop() || "archivo");
      const ext = path.extname(urlBase) || extFromMime[mimeType] || ".bin";
      const finalName = `${sanitizeFilename(filenameHint || urlBase.replace(/\.[^.]+$/, ""), "descarga")}${ext}`;

      res.setHeader("Content-Type", mimeType);
      res.setHeader("X-Media-Name", encodeURIComponent(finalName));
      res.setHeader("X-Media-Kind", guessMediaKind(mimeType, finalName));
      res.setHeader("X-Provider", "direct-http");
      res.setHeader("Content-Disposition", `attachment; filename="${finalName}"`);
      res.send(buf);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error descargando el archivo.";
      res.status(500).json({ error: msg });
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  });

  // 5. Native FFmpeg Audio Extractor (Video/Audio -> MP3 / WAV / M4A)
  router.post("/api/video-tools/extract-audio", upload.single("file"), async (req, res) => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "spark-audio-"));
    const uploadedPath = req.file?.path;
    try {
      const url = typeof req.body?.url === "string" ? req.body.url.trim() : "";
      const format = (req.body?.format === "wav" || req.body?.format === "m4a" ? req.body.format : "mp3") as "mp3" | "wav" | "m4a";
      const bitrate = (req.body?.bitrate === "128k" || req.body?.bitrate === "320k" ? req.body.bitrate : "192k") as string;
      const normalize = req.body?.normalize === "true" || req.body?.normalize === true;
      const trimStart = Math.max(0, Number(req.body?.trimStart) || 0);
      const trimDuration = Math.max(0, Number(req.body?.trimDuration) || 0);

      let inputPath = uploadedPath || "";
      let baseName = req.file?.originalname?.replace(/\.[^.]+$/, "") || "audio-extraido";

      if (!inputPath && url) {
        const safeParsed = await assertSafeExternalUrl(url);
        if (isKnownSocialPlatformUrl(safeParsed.toString())) {
          const downloaded = await runYtDlpDownload(safeParsed.toString(), tmpDir, {
            mode: trimStart > 0 || trimDuration > 0 ? "video" : "audio",
            maxBytes: MAX_UPLOAD_BYTES,
          });
          inputPath = downloaded.filePath;
          baseName = downloaded.filename.replace(/\.[^.]+$/, "") || "audio-extraido";
        } else {
          inputPath = path.join(tmpDir, "source.bin");
          await downloadUrlToFile(safeParsed.toString(), inputPath);
          baseName = safeParsed.pathname.split("/").pop()?.replace(/\.[^.]+$/, "") || "audio-extraido";
        }
      }
      if (!inputPath) {
        res.status(400).json({ error: "Sube un video/audio o indica una URL directa." });
        return;
      }

      const meta = await probeMediaMeta(inputPath);
      if (!meta.hasAudio) {
        res.status(422).json({ error: "El archivo de entrada no contiene ninguna pista de audio." });
        return;
      }

      const outExt = format === "wav" ? "wav" : format === "m4a" ? "m4a" : "mp3";
      const outputPath = path.join(tmpDir, `output.${outExt}`);
      const args: string[] = ["-y"];
      if (trimStart > 0) args.push("-ss", String(trimStart));
      args.push("-i", inputPath);
      if (trimDuration > 0) args.push("-t", String(trimDuration));
      args.push("-vn");
      if (normalize) args.push("-af", "loudnorm=I=-14:LRA=11:TP=-1.5");

      if (format === "wav") {
        args.push("-c:a", "pcm_s16le", "-ar", "44100", "-ac", "2");
      } else if (format === "m4a") {
        args.push("-c:a", "aac", "-b:a", bitrate, "-movflags", "+faststart");
      } else {
        args.push("-c:a", "libmp3lame", "-b:a", bitrate);
      }
      args.push(outputPath);

      await execFileAsync(FFMPEG_BIN, args, { timeout: 90_000, maxBuffer: 1024 * 1024 * 8 });
      const outBuf = await fs.readFile(outputPath);
      const mimeMap = { mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4" };
      const finalName = `${sanitizeFilename(baseName, "audio")}.${outExt}`;

      res.setHeader("Content-Type", mimeMap[format]);
      res.setHeader("X-Media-Name", encodeURIComponent(finalName));
      res.setHeader("Content-Disposition", `attachment; filename="${finalName}"`);
      res.send(outBuf);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo extraer el audio con FFmpeg.";
      res.status(500).json({ error: msg });
    } finally {
      if (uploadedPath) await fs.unlink(uploadedPath).catch(() => {});
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  });

  // 6. Native FFmpeg Watermark Cleaner (TikTok floating logo delogo / smart crop / blur corner)
  router.post("/api/video-tools/remove-watermark", upload.single("file"), async (req, res) => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "spark-clean-"));
    const uploadedPath = req.file?.path;
    try {
      const url = typeof req.body?.url === "string" ? req.body.url.trim() : "";
      const mode = String(req.body?.mode || "tiktok-clean");
      const corner = String(req.body?.corner || "bottom-right");

      let inputPath = uploadedPath || "";
      let baseName = req.file?.originalname?.replace(/\.[^.]+$/, "") || "video-limpio";

      if (!inputPath && url) {
        const safeParsed = await assertSafeExternalUrl(url);
        if (isKnownSocialPlatformUrl(safeParsed.toString())) {
          const downloaded = await runYtDlpDownload(safeParsed.toString(), tmpDir, {
            mode: "video",
            maxBytes: MAX_UPLOAD_BYTES,
          });
          inputPath = downloaded.filePath;
          baseName = downloaded.filename.replace(/\.[^.]+$/, "") || "video-limpio";
        } else {
          inputPath = path.join(tmpDir, "source.mp4");
          await downloadUrlToFile(safeParsed.toString(), inputPath);
          baseName = "video-limpio";
        }
      }
      if (!inputPath) {
        res.status(400).json({ error: "Sube un clip o selecciona uno de tu Biblioteca de Assets." });
        return;
      }

      const meta = await probeMediaMeta(inputPath);
      const W = Math.max(160, Math.floor(meta.width / 2) * 2);
      const H = Math.max(160, Math.floor(meta.height / 2) * 2);

      // Helper guaranteeing delogo coordinates stay strictly within frame [1 .. W-2]
      const clampDelogo = (x: number, y: number, w: number, h: number) => {
        const cx = Math.max(2, Math.min(W - 24, Math.round(x)));
        const cy = Math.max(2, Math.min(H - 24, Math.round(y)));
        const cw = Math.max(16, Math.min(W - cx - 2, Math.round(w)));
        const ch = Math.max(16, Math.min(H - cy - 2, Math.round(h)));
        return `delogo=x=${cx}:y=${cy}:w=${cw}:h=${ch}`;
      };

      let vf = "";
      if (mode === "crop-edges") {
        const cropW = Math.floor((W * 0.92) / 2) * 2;
        const cropH = Math.floor((H * 0.88) / 2) * 2;
        vf = `crop=${cropW}:${cropH},scale=${W}:${H}:flags=lanczos`;
      } else if (mode === "blur-corner") {
        const bw = Math.max(40, Math.round(W * 0.28));
        const bh = Math.max(28, Math.round(H * 0.1));
        const padX = Math.round(W * 0.03);
        const padY = Math.round(H * 0.04);
        const bx = corner.includes("right") ? W - bw - padX : padX;
        const by = corner.includes("bottom") ? H - bh - padY : padY;
        vf = `split[main][copy];[copy]crop=${bw}:${bh}:${bx}:${by},boxblur=10:2[blurred];[main][blurred]overlay=${bx}:${by}`;
      } else if (mode === "custom-box") {
        const px = Math.max(0, Math.min(90, Number(req.body?.boxX) || 5)) / 100;
        const py = Math.max(0, Math.min(90, Number(req.body?.boxY) || 82)) / 100;
        const pw = Math.max(5, Math.min(60, Number(req.body?.boxW) || 30)) / 100;
        const ph = Math.max(4, Math.min(40, Number(req.body?.boxH) || 10)) / 100;
        vf = clampDelogo(W * px, H * py, W * pw, H * ph);
      } else {
        // Default "tiktok-clean": removes typical top-left & bottom-right bouncing TikTok watermark zones
        const bw = W * 0.3;
        const bh = H * 0.085;
        const topLeft = clampDelogo(W * 0.025, H * 0.04, bw, bh);
        const bottomRight = clampDelogo(W * 0.67, H * 0.86, bw, bh);
        vf = `${topLeft},${bottomRight}`;
      }

      const outputPath = path.join(tmpDir, "clean.mp4");
      const args = [
        "-y",
        "-i",
        inputPath,
        mode === "blur-corner" ? "-filter_complex" : "-vf",
        vf,
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "20",
        "-pix_fmt",
        "yuv420p",
        ...(meta.hasAudio ? ["-c:a", "aac", "-b:a", "160k"] : ["-an"]),
        "-movflags",
        "+faststart",
        outputPath,
      ];

      await execFileAsync(FFMPEG_BIN, args, { timeout: 90_000, maxBuffer: 1024 * 1024 * 8 });
      const outBuf = await fs.readFile(outputPath);
      const finalName = `${sanitizeFilename(baseName, "video")}-sin-marca.mp4`;

      res.setHeader("Content-Type", "video/mp4");
      res.setHeader("X-Media-Name", encodeURIComponent(finalName));
      res.setHeader("Content-Disposition", `attachment; filename="${finalName}"`);
      res.send(outBuf);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo limpiar la marca de agua del video.";
      res.status(500).json({ error: msg });
    } finally {
      if (uploadedPath) await fs.unlink(uploadedPath).catch(() => {});
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  });

  // 7. Audio & Video AI Transcriber (FFmpeg prep + gemini-3.5-transcribe on v1beta + SRT cues)
  router.post("/api/video-tools/transcribe", upload.single("file"), async (req, res) => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "spark-transcribe-"));
    const uploadedPath = req.file?.path;
    try {
      const url = typeof req.body?.url === "string" ? req.body.url.trim() : "";
      const language = typeof req.body?.language === "string" && req.body.language.trim() ? req.body.language.trim() : "español";
      const includeSubtitles = req.body?.includeSubtitles !== "false" && req.body?.includeSubtitles !== false;

      let inputPath = uploadedPath || "";
      if (!inputPath && url) {
        const safeParsed = await assertSafeExternalUrl(url);
        const safeUrlStr = safeParsed.toString();

        // Zero-quota free tier: try native/auto captions from YouTube/TikTok before using Gemini tokens
        if (isKnownSocialPlatformUrl(safeUrlStr)) {
          const freeSubs = await runYtDlpSubtitles(safeUrlStr, tmpDir, language);
          if (freeSubs) {
            const lastEnd = freeSubs.cues[freeSubs.cues.length - 1]?.end || 0;
            res.json({
              text: freeSubs.text,
              srt: includeSubtitles ? freeSubs.srt : "",
              cues: includeSubtitles ? freeSubs.cues : [],
              duration: lastEnd,
              language,
              provider: "yt-dlp-captions",
            });
            return;
          }
          const downloaded = await runYtDlpDownload(safeUrlStr, tmpDir, {
            mode: "audio",
            maxBytes: MAX_UPLOAD_BYTES,
          });
          inputPath = downloaded.filePath;
        } else {
          inputPath = path.join(tmpDir, "input.bin");
          await downloadUrlToFile(safeUrlStr, inputPath);
        }
      }
      if (!inputPath) {
        res.status(400).json({ error: "Sube un audio o video, o elige un archivo de tu Biblioteca de Assets." });
        return;
      }

      const audioAi = getAudioAiClient();
      const textAi = getTextAiClient();
      if (!audioAi) {
        res.status(503).json({
          error:
            "Este enlace no tenía subtítulos gratuitos disponibles y la transcripción IA requiere GEMINI_API_KEY en Ajustes > Secrets.",
        });
        return;
      }

      const meta = await probeMediaMeta(inputPath);
      if (!meta.hasAudio) {
        res.status(422).json({ error: "El video seleccionado no tiene pista de audio para transcribir." });
        return;
      }

      // Normalize to lightweight 16kHz mono MP3 for fast, accurate transcription
      const mp3Path = path.join(tmpDir, "audio-16k.mp3");
      await execFileAsync(
        FFMPEG_BIN,
        ["-y", "-i", inputPath, "-vn", "-ac", "1", "-ar", "16000", "-b:a", "64k", "-f", "mp3", mp3Path],
        { timeout: 60_000, maxBuffer: 1024 * 1024 * 8 }
      );

      const audioBuf = await fs.readFile(mp3Path);
      if (audioBuf.byteLength > 18 * 1024 * 1024) {
        res.status(413).json({ error: "El audio comprimido supera el límite para transcripción directa. Recorta el clip antes." });
        return;
      }

      const interaction = await audioAi.interactions.create({
        model: "gemini-3.5-transcribe",
        input: [
          {
            type: "text",
            text: `Transcribe con máxima precisión en ${language} todo lo que se habla en este audio. Incluye puntuación natural, párrafos claros y evita inventar palabras que no se escuchan.`,
          },
          {
            type: "audio",
            data: audioBuf.toString("base64"),
            mime_type: "audio/mp3",
          },
        ],
        store: false,
      });

      const transcript = (interaction.output_text || "").trim();
      if (!transcript) {
        res.status(502).json({ error: "No se detectó habla clara o el transcriptor devolvió una respuesta vacía." });
        return;
      }

      let cues: Array<{ index: number; start: number; end: number; text: string }> = [];
      if (includeSubtitles) {
        if (textAi) {
          try {
            const cueResp = await textAi.interactions.create({
              model: "gemini-helium",
              input: [
                `Divide exactamente la siguiente transcripción en bloques cortos de subtítulos virales para Reel/TikTok (máximo 6-8 palabras por bloque), repartidos de forma natural entre 0 y ${meta.duration.toFixed(1)} segundos sin alterar las palabras:`,
                transcript.slice(0, 6000),
              ].join("\n\n"),
              system_instruction:
                "Segmentas transcripciones reales en subtítulos cortos y dinámicos con tiempos continuos en segundos.",
              store: false,
              response_format: {
                type: "text",
                mime_type: "application/json",
                schema: {
                  type: "object",
                  properties: {
                    cues: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          start: { type: "number" },
                          end: { type: "number" },
                          text: { type: "string" },
                        },
                        required: ["start", "end", "text"],
                      },
                    },
                  },
                  required: ["cues"],
                },
              },
            });
            const parsed = JSON.parse(cueResp.output_text || "{}") as {
              cues?: Array<{ start: number; end: number; text: string }>;
            };
            if (Array.isArray(parsed.cues) && parsed.cues.length > 0) {
              cues = parsed.cues.map((c, idx) => ({
                index: idx + 1,
                start: Math.max(0, Number(c.start) || 0),
                end: Math.max((Number(c.start) || 0) + 0.6, Number(c.end) || 1),
                text: String(c.text || "").trim(),
              }));
            }
          } catch {
            // Fallback word-chunking below
          }
        }

        if (cues.length === 0) {
          const words = transcript.split(/\s+/).filter(Boolean);
          const chunkSize = 6;
          const totalChunks = Math.max(1, Math.ceil(words.length / chunkSize));
          const step = meta.duration / totalChunks;
          for (let i = 0; i < totalChunks; i++) {
            const slice = words.slice(i * chunkSize, (i + 1) * chunkSize).join(" ");
            if (!slice) continue;
            cues.push({
              index: cues.length + 1,
              start: Number((i * step).toFixed(2)),
              end: Number(((i + 1) * step).toFixed(2)),
              text: slice,
            });
          }
        }
      }

      const srt = cues
        .map((c) => `${c.index}\n${formatSrtTime(c.start)} --> ${formatSrtTime(c.end)}\n${c.text}`)
        .join("\n\n");

      res.json({
        text: transcript,
        srt,
        cues,
        duration: meta.duration,
        language,
        provider: "gemini-transcribe",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error transcribiendo el audio o video.";
      res.status(500).json({ error: msg });
    } finally {
      if (uploadedPath) await fs.unlink(uploadedPath).catch(() => {});
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  });

  return router;
}
