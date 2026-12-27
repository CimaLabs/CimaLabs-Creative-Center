import { execFile } from "child_process";
import fs from "fs/promises";
import path from "path";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

/**
 * Local standalone binaries installed inside this project/container.
 * - yt-dlp is installed locally in ./bin/yt-dlp (100% free, Unlicense, 1800+ extractors).
 * - ffmpeg / ffprobe are system binaries in /usr/bin/ (LGPL/GPL, zero external API cost).
 */
export const YTDLP_BIN = path.resolve(process.cwd(), "bin", "yt-dlp");
export const FFMPEG_BIN = "/usr/bin/ffmpeg";
export const FFPROBE_BIN = "/usr/bin/ffprobe";

export type FreeTierProviderDoc = {
  id: string;
  name: string;
  kind: "binary" | "public-api" | "optional-selfhost" | "ai-api";
  role: string;
  freeTier: string;
  requiresKey: boolean;
  envVar?: string;
  licenseOrSource: string;
  supportedPlatforms: string[];
  fallbackOrder: number;
  notes: string;
};

/**
 * Canonical registry of all free-tier video/audio utilities used by Spark Studio.
 * Exposed via GET /api/video-tools/providers and mirrored in FREE_TIER_UTILITIES.md.
 */
export const FREE_TIER_PROVIDERS: FreeTierProviderDoc[] = [
  {
    id: "yt-dlp",
    name: "yt-dlp (binario local)",
    kind: "binary",
    role: "Descarga universal, formatos HD, TikTok sin marca de agua, audio MP3 y subtítulos automáticos.",
    freeTier: "100% gratis e ilimitado (ejecución local, sin API key).",
    requiresKey: false,
    licenseOrSource: "Unlicense · https://github.com/yt-dlp/yt-dlp (./bin/yt-dlp)",
    supportedPlatforms: [
      "YouTube & Shorts",
      "TikTok (sin watermark)",
      "Facebook & Reels",
      "Instagram Reels",
      "X / Twitter",
      "Reddit",
      "Vimeo",
      "Pinterest",
      "+1,800 sitios",
    ],
    fallbackOrder: 1,
    notes: "Invocado de forma segura con execFile (sin shell), '--no-exec', '--no-playlist', '--max-filesize 65M' y '--' antes de la URL.",
  },
  {
    id: "ffmpeg",
    name: "FFmpeg + FFprobe (local)",
    kind: "binary",
    role: "Extracción de audio (MP3/WAV/M4A), normalización loudnorm, limpieza de marcas de agua (delogo/crop/boxblur) y preparación para transcripción.",
    freeTier: "100% gratis e ilimitado (procesamiento local CPU).",
    requiresKey: false,
    licenseOrSource: "LGPL / GPL · /usr/bin/ffmpeg",
    supportedPlatforms: ["MP4", "WebM", "MOV", "MKV", "MP3", "WAV", "M4A", "OGG"],
    fallbackOrder: 1,
    notes: "Sin cuotas externas. Todas las salidas se guardan temporalmente en os.tmpdir() y se limpian tras responder.",
  },
  {
    id: "tikwm",
    name: "TikWM Public API",
    kind: "public-api",
    role: "Resolver rápido de videos de TikTok en HD sin marca de agua y extracción de audio original MP3.",
    freeTier: "Gratis sin clave en endpoint público (sujeto a rate-limit por IP; ~1 req/seg recomendada).",
    requiresKey: false,
    licenseOrSource: "https://www.tikwm.com/api/",
    supportedPlatforms: ["TikTok (video HD sin marca)", "TikTok audio MP3"],
    fallbackOrder: 1,
    notes: "Si TikWM aplica rate-limit o no resuelve el video, el backend cae automáticamente a yt-dlp y oEmbed oficial.",
  },
  {
    id: "youtube-oembed",
    name: "YouTube oEmbed + Miniaturas i.ytimg",
    kind: "public-api",
    role: "Metadatos rápidos (título, canal, embed) y miniaturas HD/SD/HQ.",
    freeTier: "Gratis sin clave ni cuota de YouTube Data API.",
    requiresKey: false,
    licenseOrSource: "https://www.youtube.com/oembed",
    supportedPlatforms: ["YouTube", "YouTube Shorts"],
    fallbackOrder: 1,
    notes: "Siempre disponible para portadas y metadatos básicos incluso si el origen bloquea la descarga directa.",
  },
  {
    id: "piped-api",
    name: "Piped API (espejos comunitarios)",
    kind: "public-api",
    role: "Respaldo ligero para streams directos de YouTube cuando yt-dlp o la IP del servidor sufren bloqueo.",
    freeTier: "Gratis sin clave (depende de disponibilidad de instancias públicas).",
    requiresKey: false,
    licenseOrSource: "GPL-3.0 · pipedapi.kavin.rocks / pipedapi.adminforge.de",
    supportedPlatforms: ["YouTube"],
    fallbackOrder: 3,
    notes: "Usado solo como respaldo con timeout corto de 4.5s para no bloquear respuestas.",
  },
  {
    id: "cobalt-selfhost",
    name: "Cobalt API (instancia propia opcional)",
    kind: "optional-selfhost",
    role: "Alternativa open-source adicional para descargar de YouTube, TikTok, Facebook, Instagram y X sin marca de agua.",
    freeTier: "Gratis desplegando tu propia instancia Docker/Railway; requiere configurar COBALT_API_URL.",
    requiresKey: false,
    envVar: "COBALT_API_URL",
    licenseOrSource: "AGPL-3.0 · https://github.com/imputnet/cobalt",
    supportedPlatforms: ["YouTube", "TikTok", "Facebook", "Instagram", "X / Twitter", "Reddit"],
    fallbackOrder: 2,
    notes: "La instancia pública api.cobalt.tools tiene protección anti-bot. Configura COBALT_API_URL (y opcional COBALT_API_KEY) en Ajustes > Secrets si deseas usarla.",
  },
  {
    id: "yt-dlp-captions",
    name: "Extractor de subtítulos nativos (yt-dlp)",
    kind: "binary",
    role: "Extrae subtítulos oficiales o autogenerados (.vtt -> texto + .srt) desde YouTube/TikTok sin gastar tokens IA.",
    freeTier: "100% gratis e ilimitado (no consume cuota Gemini).",
    requiresKey: false,
    licenseOrSource: "Unlicense · ./bin/yt-dlp --write-auto-sub",
    supportedPlatforms: ["YouTube", "Shorts", "TikTok (cuando expone subtítulos)"],
    fallbackOrder: 1,
    notes: "Ideal como alternativa sin coste cuando el video ya cuenta con subtítulos o si GEMINI_API_KEY no está configurada.",
  },
  {
    id: "gemini-transcribe",
    name: "Gemini 3.5 Transcribe (capa gratuita API)",
    kind: "ai-api",
    role: "Transcripción IA de cualquier audio/video subido localmente y segmentación inteligente en bloques .srt para Reels/TikTok.",
    freeTier: "Capa gratuita disponible en Google AI Studio / Gemini API (sujeta a límites RPM/RPD de tu clave).",
    requiresKey: true,
    envVar: "GEMINI_API_KEY",
    licenseOrSource: "Google @google/genai SDK (gemini-3.5-transcribe)",
    supportedPlatforms: ["Cualquier archivo audio/video local", "Descargas guardadas en Assets"],
    fallbackOrder: 2,
    notes: "El audio se comprime localmente con FFmpeg a MP3 mono 16kHz para minimizar peso y consumo de cuota.",
  },
];

let cachedYtDlpVersion: string | null | undefined;
let cachedFfmpegVersion: string | null | undefined;

async function fileExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

export async function isYtDlpAvailable(): Promise<boolean> {
  return fileExists(YTDLP_BIN);
}

export async function getYtDlpVersion(): Promise<string | null> {
  if (cachedYtDlpVersion !== undefined) return cachedYtDlpVersion;
  if (!(await isYtDlpAvailable())) {
    cachedYtDlpVersion = null;
    return null;
  }
  try {
    const { stdout } = await execFileAsync(YTDLP_BIN, ["--version"], { timeout: 5000 });
    cachedYtDlpVersion = stdout.trim() || null;
  } catch {
    cachedYtDlpVersion = null;
  }
  return cachedYtDlpVersion;
}

export async function getFfmpegVersion(): Promise<string | null> {
  if (cachedFfmpegVersion !== undefined) return cachedFfmpegVersion;
  try {
    const { stdout } = await execFileAsync(FFMPEG_BIN, ["-version"], { timeout: 5000 });
    const first = (stdout || "").split("\n")[0] || "";
    const m = first.match(/ffmpeg version\s+([^\s]+)/i);
    cachedFfmpegVersion = m?.[1] || (first ? "installed" : null);
  } catch {
    cachedFfmpegVersion = null;
  }
  return cachedFfmpegVersion;
}

export async function getProvidersStatus() {
  const [ytDlpVer, ffmpegVer] = await Promise.all([getYtDlpVersion(), getFfmpegVersion()]);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasCobalt = Boolean(process.env.COBALT_API_URL?.trim());

  const providers = FREE_TIER_PROVIDERS.map((p) => {
    let available = true;
    let version: string | null = null;
    if (p.id === "yt-dlp" || p.id === "yt-dlp-captions") {
      available = Boolean(ytDlpVer);
      version = ytDlpVer;
    } else if (p.id === "ffmpeg") {
      available = Boolean(ffmpegVer);
      version = ffmpegVer;
    } else if (p.id === "cobalt-selfhost") {
      available = hasCobalt;
    } else if (p.id === "gemini-transcribe") {
      available = hasGemini;
    }
    return { ...p, available, version };
  });

  return {
    checkedAt: Date.now(),
    summary: {
      ytDlp: ytDlpVer,
      ffmpeg: ffmpegVer,
      cobaltConfigured: hasCobalt,
      geminiConfigured: hasGemini,
    },
    providers,
  };
}

export type YtDlpFormat = {
  format_id?: string;
  ext?: string;
  url?: string;
  vcodec?: string;
  acodec?: string;
  resolution?: string;
  height?: number;
  width?: number;
  filesize?: number;
  filesize_approx?: number;
  abr?: number;
  format_note?: string;
  protocol?: string;
};

export type YtDlpInfo = {
  id?: string;
  title?: string;
  description?: string;
  uploader?: string;
  channel?: string;
  extractor?: string;
  extractor_key?: string;
  webpage_url?: string;
  thumbnail?: string;
  duration?: number;
  formats?: YtDlpFormat[];
  subtitles?: Record<string, Array<{ ext?: string; url?: string }>>;
  automatic_captions?: Record<string, Array<{ ext?: string; url?: string }>>;
};

const SOCIAL_HOSTS = [
  "youtube.com",
  "youtu.be",
  "tiktok.com",
  "facebook.com",
  "fb.watch",
  "fb.com",
  "instagram.com",
  "twitter.com",
  "x.com",
  "vimeo.com",
  "reddit.com",
  "redd.it",
  "pinterest.com",
  "pin.it",
  "dailymotion.com",
  "twitch.tv",
  "soundcloud.com",
  "threads.net",
  "snapchat.com",
];

export function isKnownSocialPlatformUrl(rawUrl: string): boolean {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, "");
    return SOCIAL_HOSTS.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

/**
 * Safely runs yt-dlp --dump-json without shell interpolation.
 * Caller MUST validate rawUrl with assertSafeExternalUrl() before calling.
 */
export async function runYtDlpJson(safeUrl: string, timeoutMs = 22_000): Promise<YtDlpInfo | null> {
  if (!(await isYtDlpAvailable())) return null;
  try {
    const { stdout } = await execFileAsync(
      YTDLP_BIN,
      [
        "--no-playlist",
        "--no-warnings",
        "--no-exec",
        "--no-check-certificates",
        "--socket-timeout",
        "12",
        "--dump-json",
        "--",
        safeUrl,
      ],
      { timeout: timeoutMs, maxBuffer: 1024 * 1024 * 12 }
    );
    const firstLine = (stdout || "").split("\n").find((l) => l.trim().startsWith("{"));
    if (!firstLine) return null;
    return JSON.parse(firstLine) as YtDlpInfo;
  } catch {
    return null;
  }
}

/**
 * Downloads a video or extracts MP3 audio using local yt-dlp + FFmpeg into tmpDir.
 * Caller MUST validate safeUrl with assertSafeExternalUrl() first.
 */
export async function runYtDlpDownload(
  safeUrl: string,
  tmpDir: string,
  opts: { mode?: "video" | "audio"; maxBytes?: number; timeoutMs?: number } = {}
): Promise<{ filePath: string; filename: string; mimeType: string }> {
  if (!(await isYtDlpAvailable())) {
    throw new Error("yt-dlp no está instalado en el servidor.");
  }
  const mode = opts.mode || "video";
  const maxMb = Math.max(5, Math.min(80, Math.round((opts.maxBytes || 65 * 1024 * 1024) / (1024 * 1024))));
  const outTemplate = path.join(tmpDir, "dl-%(id)s.%(ext)s");

  const args: string[] = [
    "--no-playlist",
    "--no-warnings",
    "--no-exec",
    "--no-progress",
    "--socket-timeout",
    "15",
    "--max-filesize",
    `${maxMb}M`,
    "--ffmpeg-location",
    path.dirname(FFMPEG_BIN),
    "-o",
    outTemplate,
  ];

  if (mode === "audio") {
    args.push("-x", "--audio-format", "mp3", "--audio-quality", "192K");
  } else {
    args.push(
      "-f",
      "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best[ext=mp4]/best",
      "--merge-output-format",
      "mp4"
    );
  }

  args.push("--", safeUrl);

  await execFileAsync(YTDLP_BIN, args, {
    timeout: opts.timeoutMs || 90_000,
    maxBuffer: 1024 * 1024 * 8,
  });

  const entries = await fs.readdir(tmpDir);
  const candidates = entries.filter((f) => f.startsWith("dl-") && !f.endsWith(".part") && !f.endsWith(".ytdl"));
  if (candidates.length === 0) {
    throw new Error("yt-dlp no generó un archivo descargable (el video podría ser privado o superar el límite).");
  }

  const resolvedFile = path.resolve(tmpDir, candidates[0]);
  if (!resolvedFile.startsWith(path.resolve(tmpDir) + path.sep)) {
    throw new Error("Ruta de archivo temporal inválida.");
  }

  const ext = path.extname(resolvedFile).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mov": "video/quicktime",
    ".mkv": "video/x-matroska",
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
  };

  return {
    filePath: resolvedFile,
    filename: candidates[0].replace(/^dl-/, ""),
    mimeType: mimeMap[ext] || (mode === "audio" ? "audio/mpeg" : "video/mp4"),
  };
}

/**
 * Extracts free native or auto-generated subtitles from YouTube/TikTok via yt-dlp.
 * Zero AI quota cost!
 */
export async function runYtDlpSubtitles(
  safeUrl: string,
  tmpDir: string,
  langPref = "es"
): Promise<{ text: string; srt: string; cues: Array<{ index: number; start: number; end: number; text: string }> } | null> {
  if (!(await isYtDlpAvailable())) return null;
  const subLangs = langPref.toLowerCase().startsWith("en") ? "en,es" : "es,es-419,en";
  try {
    await execFileAsync(
      YTDLP_BIN,
      [
        "--no-playlist",
        "--no-warnings",
        "--no-exec",
        "--skip-download",
        "--write-sub",
        "--write-auto-sub",
        "--sub-langs",
        subLangs,
        "--sub-format",
        "vtt",
        "-o",
        path.join(tmpDir, "sub-%(id)s.%(ext)s"),
        "--",
        safeUrl,
      ],
      { timeout: 25_000, maxBuffer: 1024 * 1024 * 4 }
    );
    const files = (await fs.readdir(tmpDir)).filter((f) => f.endsWith(".vtt"));
    if (files.length === 0) return null;
    const picked = files.find((f) => f.includes(".es")) || files[0];
    const raw = await fs.readFile(path.resolve(tmpDir, picked), "utf-8");
    return parseVttToTranscript(raw);
  } catch {
    return null;
  }
}

function parseVttTime(ts: string): number {
  const m = ts.trim().match(/(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})/);
  if (!m) return 0;
  return Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

function formatSrtTs(seconds: number): string {
  const msTotal = Math.max(0, Math.round(seconds * 1000));
  const hrs = Math.floor(msTotal / 3600000);
  const mins = Math.floor((msTotal % 3600000) / 60000);
  const secs = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export function parseVttToTranscript(vtt: string) {
  const blocks = vtt.replace(/\r/g, "").split(/\n\n+/);
  const cues: Array<{ index: number; start: number; end: number; text: string }> = [];
  const seenText = new Set<string>();
  const plainLines: string[] = [];

  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const timeIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeIdx === -1) continue;
    const [startRaw, endRaw] = lines[timeIdx].split("-->");
    const start = parseVttTime(startRaw);
    const end = Math.max(start + 0.5, parseVttTime((endRaw || "").split(/\s+/)[0]));
    const cleanText = lines
      .slice(timeIdx + 1)
      .join(" ")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!cleanText || seenText.has(cleanText)) continue;
    seenText.add(cleanText);
    plainLines.push(cleanText);
    cues.push({ index: cues.length + 1, start: Number(start.toFixed(2)), end: Number(end.toFixed(2)), text: cleanText });
  }

  if (cues.length === 0) return null;
  const srt = cues.map((c) => `${c.index}\n${formatSrtTs(c.start)} --> ${formatSrtTs(c.end)}\n${c.text}`).join("\n\n");
  return { text: plainLines.join(" "), srt, cues };
}

/**
 * Optional self-hosted Cobalt API fallback (configured via COBALT_API_URL in .env).
 * Uses user-controlled self-hosted endpoint, never hardcoded public bot-protected host.
 */
export async function callCobaltFallback(
  safeUrl: string,
  opts: { audioOnly?: boolean } = {}
): Promise<{ url: string; filename?: string; kind: "video" | "audio" } | null> {
  const baseUrl = process.env.COBALT_API_URL?.trim();
  if (!baseUrl) return null;
  const apiKey = process.env.COBALT_API_KEY?.trim();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14_000);
  try {
    const headers: Record<string, string> = {
      Accept: "application/json",
      "Content-Type": "application/json",
    };
    if (apiKey) headers.Authorization = `Api-Key ${apiKey}`;

    const res = await fetch(baseUrl, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        url: safeUrl,
        downloadMode: opts.audioOnly ? "audio" : "auto",
        tiktokFullAudio: Boolean(opts.audioOnly),
        filenameStyle: "pretty",
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      status?: string;
      url?: string;
      filename?: string;
      picker?: Array<{ url?: string; type?: string }>;
    };
    if (data.url && /^https?:\/\//i.test(data.url)) {
      return { url: data.url, filename: data.filename, kind: opts.audioOnly ? "audio" : "video" };
    }
    const firstPicker = data.picker?.find((p) => p.url && /^https?:\/\//i.test(p.url));
    if (firstPicker?.url) {
      return {
        url: firstPicker.url,
        kind: firstPicker.type === "audio" || opts.audioOnly ? "audio" : "video",
      };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
