import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  AudioLines,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Database,
  Download,
  Eraser,
  ExternalLink,
  FileAudio,
  FileText,
  Film,
  Globe,
  Image as ImageIcon,
  Info,
  Link2,
  Loader2,
  Music,
  Play,
  Scissors,
  Sparkles,
  Subtitles,
  Trash2,
  Upload,
  Video,
  Wand2,
  Youtube,
} from "lucide-react";
import { ResolvedImage, useResolvedMedia } from "./MediaTag";
import {
  deleteMediaAsset,
  getMediaBlob,
  listMediaAssets,
  probeAudioFile,
  probeImageFile,
  probeVideoFile,
  resolveMediaUrl,
  saveMediaBlob,
} from "@/src/lib/storage";
import {
  makeBlankScene,
  makeText,
  makeVideo,
  newId,
  type MediaAsset,
  type StudioProject,
} from "@/src/lib/types";

export type VideoToolKey =
  | "youtube"
  | "extract-audio"
  | "tiktok"
  | "downloader"
  | "transcribe";

export type VideoToolsInitialRequest = {
  tool: VideoToolKey;
  assetId?: string;
  key: number;
};

type FreeTierProviderStatus = {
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
  available: boolean;
  version: string | null;
};

type ProvidersStatusPayload = {
  checkedAt: number;
  summary: {
    ytDlp: string | null;
    ffmpeg: string | null;
    cobaltConfigured: boolean;
    geminiConfigured: boolean;
  };
  providers: FreeTierProviderStatus[];
};

type YouTubeResult = {
  videoId: string;
  canonicalUrl: string;
  embedUrl: string;
  title: string;
  authorName: string;
  authorUrl: string;
  width: number;
  height: number;
  duration: number;
  thumbnails: Array<{ label: string; url: string }>;
  streams: Array<{
    label: string;
    url: string;
    mimeType: string;
    kind: "video" | "audio";
    useYtDlp?: boolean;
    mode?: "video" | "audio";
    provider?: string;
  }>;
  hasCaptions?: boolean;
  provider?: string;
};

type TikTokResult = {
  sourceUrl: string;
  title: string;
  author: string;
  cover: string;
  duration: number;
  hdVideoUrl: string;
  noWatermarkUrl: string;
  musicUrl: string;
  musicTitle: string;
  resolvedMedia: boolean;
  useYtDlpFallback?: boolean;
  provider?: string;
};

type ProbeCandidate = {
  url: string;
  kind: "video" | "audio" | "image";
  label: string;
  mimeType: string;
  size?: number;
  useYtDlp?: boolean;
  mode?: "video" | "audio";
  provider?: string;
};

type TranscriptCue = {
  index: number;
  start: number;
  end: number;
  text: string;
};

type GeneratedArtifact = {
  blob: Blob;
  url: string;
  name: string;
  kind: "video" | "audio" | "image";
  mimeType: string;
  savedAssetId?: string;
};

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function AssetMiniMedia({ asset }: { asset: MediaAsset }) {
  const src = `indexeddb://${asset.id}`;
  const url = useResolvedMedia(src);

  if (asset.kind === "image") {
    return <ResolvedImage src={src} alt={asset.name} className="h-full w-full object-cover" />;
  }
  if (asset.kind === "video") {
    return url ? (
      <video
        src={url}
        controls
        preload="metadata"
        className="h-full w-full bg-black object-contain"
      />
    ) : (
      <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
        Cargando video…
      </div>
    );
  }
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-elevated/80 px-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-brand">
        <FileAudio className="size-4" />
        Audio
      </div>
      {url && <audio src={url} controls className="h-8 w-full max-w-[240px]" />}
    </div>
  );
}

const TOOL_TABS: Array<{
  id: VideoToolKey;
  label: string;
  shortDesc: string;
  icon: typeof Youtube;
}> = [
  { id: "youtube", label: "YouTube", shortDesc: "Extraer portadas y streams", icon: Youtube },
  { id: "extract-audio", label: "Extraer Audio", shortDesc: "MP3, WAV o M4A con FFmpeg", icon: AudioLines },
  { id: "tiktok", label: "TikTok Sin Marca", shortDesc: "Sin watermark o limpieza", icon: Eraser },
  { id: "downloader", label: "Descargador", shortDesc: "Cualquier URL a Assets", icon: Download },
  { id: "transcribe", label: "Transcriptor", shortDesc: "Audio/Video a texto + SRT", icon: Subtitles },
];

export function VideoToolsTab({
  initialRequest,
  onCreateProject,
  onCreateFromImage,
  onOpenAssetsTab,
  onNotify,
}: {
  initialRequest?: VideoToolsInitialRequest | null;
  onCreateProject: (project: StudioProject) => void;
  onCreateFromImage: (src: string, name: string, w?: number, h?: number) => void;
  onOpenAssetsTab: () => void;
  onNotify: (msg: string) => void;
}) {
  const [activeTool, setActiveTool] = useState<VideoToolKey>("youtube");
  const [providersOpen, setProvidersOpen] = useState(false);
  const [providersStatus, setProvidersStatus] = useState<ProvidersStatusPayload | null>(null);

  // Shared Biblioteca de Assets state
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [assetFilter, setAssetFilter] = useState<"todos" | "video" | "audio" | "image">("todos");
  const [uploadingAsset, setUploadingAsset] = useState(false);
  const uploadAssetInputRef = useRef<HTMLInputElement>(null);

  // Tool 1: YouTube Extractor
  const [ytUrl, setYtUrl] = useState("");
  const [ytLoading, setYtLoading] = useState(false);
  const [ytResult, setYtResult] = useState<YouTubeResult | null>(null);
  const [ytSavingUrl, setYtSavingUrl] = useState<string | null>(null);

  // Tool 2: Audio Extractor
  const [audioSourceMode, setAudioSourceMode] = useState<"asset" | "file" | "url">("asset");
  const [audioSelectedAssetId, setAudioSelectedAssetId] = useState("");
  const [audioUploadFile, setAudioUploadFile] = useState<File | null>(null);
  const [audioDirectUrl, setAudioDirectUrl] = useState("");
  const [audioFormat, setAudioFormat] = useState<"mp3" | "wav" | "m4a">("mp3");
  const [audioBitrate, setAudioBitrate] = useState<"128k" | "192k" | "320k">("192k");
  const [audioNormalize, setAudioNormalize] = useState(true);
  const [audioTrimStart, setAudioTrimStart] = useState("");
  const [audioTrimDuration, setAudioTrimDuration] = useState("");
  const [audioBusy, setAudioBusy] = useState(false);
  const [audioOutput, setAudioOutput] = useState<GeneratedArtifact | null>(null);

  // Tool 3: TikTok & Watermark Cleaner
  const [tiktokMode, setTiktokMode] = useState<"link" | "ffmpeg">("link");
  const [tiktokUrl, setTiktokUrl] = useState("");
  const [tiktokLoading, setTiktokLoading] = useState(false);
  const [tiktokResult, setTiktokResult] = useState<TikTokResult | null>(null);
  const [wmSourceMode, setWmSourceMode] = useState<"asset" | "file" | "url">("asset");
  const [wmAssetId, setWmAssetId] = useState("");
  const [wmFile, setWmFile] = useState<File | null>(null);
  const [wmUrl, setWmUrl] = useState("");
  const [wmCleanPreset, setWmCleanPreset] = useState<
    "tiktok-clean" | "crop-edges" | "blur-corner" | "custom-box"
  >("tiktok-clean");
  const [wmCorner, setWmCorner] = useState<
    "bottom-right" | "top-left" | "top-right" | "bottom-left"
  >("bottom-right");
  const [wmBoxX, setWmBoxX] = useState(5);
  const [wmBoxY, setWmBoxY] = useState(82);
  const [wmBoxW, setWmBoxW] = useState(32);
  const [wmBoxH, setWmBoxH] = useState(11);
  const [wmBusy, setWmBusy] = useState(false);
  const [wmOutput, setWmOutput] = useState<GeneratedArtifact | null>(null);

  // Tool 4: Universal Downloader
  const [dlUrl, setDlUrl] = useState("");
  const [dlProbing, setDlProbing] = useState(false);
  const [dlPageTitle, setDlPageTitle] = useState("");
  const [dlCandidates, setDlCandidates] = useState<ProbeCandidate[]>([]);
  const [dlWorkingUrl, setDlWorkingUrl] = useState<string | null>(null);

  // Tool 5: Transcriber
  const [trSourceMode, setTrSourceMode] = useState<"asset" | "file" | "url">("asset");
  const [trAssetId, setTrAssetId] = useState("");
  const [trFile, setTrFile] = useState<File | null>(null);
  const [trUrl, setTrUrl] = useState("");
  const [trLanguage, setTrLanguage] = useState("español");
  const [trIncludeSubs, setTrIncludeSubs] = useState(true);
  const [trBusy, setTrBusy] = useState(false);
  const [trText, setTrText] = useState("");
  const [trSrt, setTrSrt] = useState("");
  const [trCues, setTrCues] = useState<TranscriptCue[]>([]);
  const [trDuration, setTrDuration] = useState(0);
  const [trProvider, setTrProvider] = useState<string>("");
  const [trCopied, setTrCopied] = useState(false);

  const refreshAssets = useCallback(async () => {
    const list = await listMediaAssets();
    setAssets(list);
    if (!audioSelectedAssetId) {
      const firstV = list.find((a) => a.kind === "video" || a.kind === "audio");
      if (firstV) setAudioSelectedAssetId(firstV.id);
    }
    if (!wmAssetId) {
      const firstV = list.find((a) => a.kind === "video");
      if (firstV) setWmAssetId(firstV.id);
    }
    if (!trAssetId) {
      const firstM = list.find((a) => a.kind === "video" || a.kind === "audio");
      if (firstM) setTrAssetId(firstM.id);
    }
  }, [audioSelectedAssetId, trAssetId, wmAssetId]);

  useEffect(() => {
    refreshAssets();
  }, [refreshAssets]);

  useEffect(() => {
    let alive = true;
    fetch("/api/video-tools/providers")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (alive && data && Array.isArray(data.providers)) {
          setProvidersStatus(data as ProvidersStatusPayload);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!initialRequest) return;
    setActiveTool(initialRequest.tool);
    if (initialRequest.assetId) {
      if (initialRequest.tool === "extract-audio") {
        setAudioSourceMode("asset");
        setAudioSelectedAssetId(initialRequest.assetId);
      } else if (initialRequest.tool === "tiktok") {
        setTiktokMode("ffmpeg");
        setWmSourceMode("asset");
        setWmAssetId(initialRequest.assetId);
      } else if (initialRequest.tool === "transcribe") {
        setTrSourceMode("asset");
        setTrAssetId(initialRequest.assetId);
      }
    }
  }, [initialRequest]);

  // Cleanup generated object URLs on unmount/replacement
  const audioUrlRef = useRef<string | null>(null);
  const wmUrlRef = useRef<string | null>(null);
  useEffect(() => {
    return () => {
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      if (wmUrlRef.current) URL.revokeObjectURL(wmUrlRef.current);
    };
  }, []);

  const persistBlobToLibrary = useCallback(
    async (
      blob: Blob,
      name: string,
      hintKind?: "video" | "audio" | "image"
    ): Promise<{ asset: MediaAsset; src: string }> => {
      const mime = blob.type || "application/octet-stream";
      const kind =
        hintKind ||
        (mime.startsWith("video/")
          ? "video"
          : mime.startsWith("audio/")
            ? "audio"
            : "image");
      const fileObj = new File([blob], name, { type: mime });
      if (kind === "video") {
        const info = await probeVideoFile(fileObj);
        const saved = await saveMediaBlob(blob, {
          name,
          kind: "video",
          mimeType: mime,
          width: info.width,
          height: info.height,
          duration: info.duration,
        });
        await refreshAssets();
        return { asset: saved.asset, src: saved.src };
      }
      if (kind === "audio") {
        const info = await probeAudioFile(fileObj);
        const saved = await saveMediaBlob(blob, {
          name,
          kind: "audio",
          mimeType: mime,
          duration: info.duration,
        });
        await refreshAssets();
        return { asset: saved.asset, src: saved.src };
      }
      const dims = await probeImageFile(fileObj);
      const saved = await saveMediaBlob(blob, {
        name,
        kind: "image",
        mimeType: mime,
        width: dims.width,
        height: dims.height,
      });
      await refreshAssets();
      return { asset: saved.asset, src: saved.src };
    },
    [refreshAssets]
  );

  const downloadRemoteViaProxyToLibrary = useCallback(
    async (
      url: string,
      filenameHint: string,
      hintKind?: "video" | "audio" | "image",
      triggerBrowserDownload = false,
      opts?: { mode?: "video" | "audio"; useYtDlp?: boolean }
    ) => {
      const res = await fetch("/api/video-tools/download-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          filename: filenameHint,
          mode: opts?.mode || (hintKind === "audio" ? "audio" : "video"),
          useYtDlp: Boolean(opts?.useYtDlp),
        }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || "No se pudo descargar el recurso remoto.");
      }
      const blob = await res.blob();
      const headerName = res.headers.get("X-Media-Name");
      const resolvedName = headerName ? decodeURIComponent(headerName) : filenameHint;

      if (triggerBrowserDownload) {
        const dlUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = dlUrl;
        a.download = resolvedName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
        onNotify(`Descargado en tu dispositivo: ${resolvedName}`);
        return null;
      }

      const { asset } = await persistBlobToLibrary(blob, resolvedName, hintKind);
      onNotify(`"${asset.name}" añadido a tu Biblioteca de Assets.`);
      return asset;
    },
    [onNotify, persistBlobToLibrary]
  );

  const handleLibraryUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingAsset(true);
    try {
      for (const file of Array.from(files)) {
        const kind = file.type.startsWith("video/")
          ? "video"
          : file.type.startsWith("audio/")
            ? "audio"
            : "image";
        await persistBlobToLibrary(file, file.name, kind);
      }
      onNotify("Archivos subidos a la Biblioteca de Assets.");
    } catch {
      onNotify("No se pudo guardar uno o más archivos.");
    } finally {
      setUploadingAsset(false);
    }
  };

  // 1. YouTube handler
  const handleInspectYouTube = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ytUrl.trim()) return;
    setYtLoading(true);
    setYtResult(null);
    try {
      const res = await fetch("/api/video-tools/youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: ytUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error analizando YouTube.");
      setYtResult(data as YouTubeResult);
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "No se pudo consultar YouTube.");
    } finally {
      setYtLoading(false);
    }
  };

  const handleOpenYouTubeInProject = () => {
    if (!ytResult) return;
    const isShort = ytResult.height > ytResult.width || ytUrl.includes("/shorts/");
    const w = isShort ? 1080 : 1920;
    const h = isShort ? 1920 : 1080;
    const scene = makeBlankScene({ kind: "solid", color: "#0D0E12" }, Math.max(8, Math.min(30, ytResult.duration || 12)));
    scene.elements.push(
      makeVideo({
        src: ytResult.canonicalUrl,
        name: ytResult.title,
        mediaDuration: ytResult.duration || 15,
        x: 0,
        y: 0,
        w,
        h,
      })
    );
    const now = Date.now();
    onCreateProject({
      id: newId(),
      title: ytResult.title.slice(0, 60),
      category: "video",
      width: w,
      height: h,
      createdAt: now,
      updatedAt: now,
      scenes: [scene],
      audioTracks: [],
      externalUrl: ytResult.canonicalUrl,
      externalLabel: ytResult.authorName,
    });
    onNotify("Proyecto de video abierto con el enlace de YouTube.");
  };

  // 2. Audio Extractor handler
  const handleExtractAudio = async (e: React.FormEvent) => {
    e.preventDefault();
    setAudioBusy(true);
    try {
      const form = new FormData();
      form.append("format", audioFormat);
      form.append("bitrate", audioBitrate);
      form.append("normalize", String(audioNormalize));
      if (audioTrimStart) form.append("trimStart", audioTrimStart);
      if (audioTrimDuration) form.append("trimDuration", audioTrimDuration);

      if (audioSourceMode === "asset") {
        if (!audioSelectedAssetId) throw new Error("Elige un video o audio de tu Biblioteca.");
        const blob = await getMediaBlob(audioSelectedAssetId);
        const meta = assets.find((a) => a.id === audioSelectedAssetId);
        if (!blob || !meta) throw new Error("No se encontró el archivo seleccionado en IndexedDB.");
        form.append("file", new File([blob], meta.name, { type: meta.mimeType }));
      } else if (audioSourceMode === "file") {
        if (!audioUploadFile) throw new Error("Selecciona un archivo de video o audio.");
        form.append("file", audioUploadFile);
      } else {
        if (!audioDirectUrl.trim()) throw new Error("Pega una URL directa de video o audio.");
        form.append("url", audioDirectUrl.trim());
      }

      const res = await fetch("/api/video-tools/extract-audio", {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "Falló la extracción de audio.");
      }
      const blob = await res.blob();
      const headerName = res.headers.get("X-Media-Name");
      const name = headerName ? decodeURIComponent(headerName) : `audio.${audioFormat}`;
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;
      setAudioOutput({ blob, url, name, kind: "audio", mimeType: blob.type || "audio/mpeg" });
      onNotify("Audio extraído correctamente con FFmpeg.");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Error extrayendo audio.");
    } finally {
      setAudioBusy(false);
    }
  };

  // 3. TikTok Resolver & FFmpeg Watermark Cleaner
  const handleResolveTikTok = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tiktokUrl.trim()) return;
    setTiktokLoading(true);
    setTiktokResult(null);
    try {
      const res = await fetch("/api/video-tools/tiktok", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: tiktokUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error consultando TikTok.");
      setTiktokResult(data as TikTokResult);
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "No se pudo consultar TikTok.");
    } finally {
      setTiktokLoading(false);
    }
  };

  const handleCleanWatermarkFfmpeg = async (e: React.FormEvent) => {
    e.preventDefault();
    setWmBusy(true);
    try {
      const form = new FormData();
      form.append("mode", wmCleanPreset);
      form.append("corner", wmCorner);
      form.append("boxX", String(wmBoxX));
      form.append("boxY", String(wmBoxY));
      form.append("boxW", String(wmBoxW));
      form.append("boxH", String(wmBoxH));

      if (wmSourceMode === "asset") {
        if (!wmAssetId) throw new Error("Elige un video de tu Biblioteca de Assets.");
        const blob = await getMediaBlob(wmAssetId);
        const meta = assets.find((a) => a.id === wmAssetId);
        if (!blob || !meta) throw new Error("No se encontró el video en tu Biblioteca.");
        form.append("file", new File([blob], meta.name, { type: meta.mimeType }));
      } else if (wmSourceMode === "file") {
        if (!wmFile) throw new Error("Sube un clip de video MP4/WebM/MOV.");
        form.append("file", wmFile);
      } else {
        if (!wmUrl.trim()) throw new Error("Pega la URL directa del clip de video.");
        form.append("url", wmUrl.trim());
      }

      const res = await fetch("/api/video-tools/remove-watermark", {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "No se pudo limpiar la marca de agua.");
      }
      const blob = await res.blob();
      const headerName = res.headers.get("X-Media-Name");
      const name = headerName ? decodeURIComponent(headerName) : "video-sin-marca.mp4";
      if (wmUrlRef.current) URL.revokeObjectURL(wmUrlRef.current);
      const url = URL.createObjectURL(blob);
      wmUrlRef.current = url;
      setWmOutput({ blob, url, name, kind: "video", mimeType: "video/mp4" });
      onNotify("Video procesado y limpiado con éxito.");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Error limpiando la marca de agua.");
    } finally {
      setWmBusy(false);
    }
  };

  // 4. Universal Downloader
  const handleProbeUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dlUrl.trim()) return;
    setDlProbing(true);
    setDlCandidates([]);
    setDlPageTitle("");
    try {
      const res = await fetch("/api/video-tools/probe-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: dlUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo inspeccionar la URL.");
      setDlPageTitle(data.title || "Recursos detectados");
      setDlCandidates(Array.isArray(data.candidates) ? data.candidates : []);
      if (!data.candidates?.length) {
        onNotify("No se encontraron streams multimedia públicos directos en esa página.");
      }
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Error analizando el enlace.");
    } finally {
      setDlProbing(false);
    }
  };

  // 5. Transcriber
  const handleTranscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrBusy(true);
    try {
      const form = new FormData();
      form.append("language", trLanguage);
      form.append("includeSubtitles", String(trIncludeSubs));

      if (trSourceMode === "asset") {
        if (!trAssetId) throw new Error("Elige un video o audio de tu Biblioteca.");
        const blob = await getMediaBlob(trAssetId);
        const meta = assets.find((a) => a.id === trAssetId);
        if (!blob || !meta) throw new Error("No se encontró el archivo seleccionado.");
        form.append("file", new File([blob], meta.name, { type: meta.mimeType }));
      } else if (trSourceMode === "file") {
        if (!trFile) throw new Error("Sube un archivo de video o audio.");
        form.append("file", trFile);
      } else {
        if (!trUrl.trim()) throw new Error("Pega una URL directa de audio o video.");
        form.append("url", trUrl.trim());
      }

      const res = await fetch("/api/video-tools/transcribe", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error transcribiendo.");
      setTrText(data.text || "");
      setTrSrt(data.srt || "");
      setTrCues(Array.isArray(data.cues) ? data.cues : []);
      setTrDuration(Number(data.duration) || 8);
      setTrProvider(typeof data.provider === "string" ? data.provider : "");
      onNotify(
        data.provider === "yt-dlp-captions"
          ? "Subtítulos gratuitos extraídos sin consumir cuota IA."
          : "Transcripción generada correctamente."
      );
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "No se pudo transcribir.");
    } finally {
      setTrBusy(false);
    }
  };

  const handleCreateReelFromTranscript = async () => {
    const cuesToUse =
      trCues.length > 0
        ? trCues
        : trText
            .split(/[.!?]+/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 8)
            .map((t, i) => ({ index: i + 1, start: i * 2.2, end: (i + 1) * 2.2, text: t }));
    if (cuesToUse.length === 0) return;

    const dur = Math.max(4, Math.min(60, Math.round(trDuration || cuesToUse[cuesToUse.length - 1].end || 10)));
    const scene = makeBlankScene({ kind: "solid", color: "#121318" }, dur);

    // Attach source media if taken from asset
    let assetMeta = trSourceMode === "asset" ? assets.find((a) => a.id === trAssetId) : undefined;
    const audioTracks: StudioProject["audioTracks"] = [];
    if (assetMeta?.kind === "video") {
      scene.elements.push(
        makeVideo({
          src: `indexeddb://${assetMeta.id}`,
          name: assetMeta.name,
          mediaDuration: assetMeta.duration || dur,
          x: 0,
          y: 0,
          w: 1080,
          h: 1920,
          fit: "cover",
        })
      );
    } else if (assetMeta?.kind === "audio") {
      audioTracks.push({
        id: newId(),
        name: assetMeta.name,
        src: `indexeddb://${assetMeta.id}`,
        startTime: 0,
        duration: dur,
        mediaDuration: assetMeta.duration || dur,
        volume: 1,
        fadeIn: 0,
        fadeOut: 0.4,
        muted: false,
      });
    }

    cuesToUse.slice(0, 24).forEach((cue) => {
      scene.elements.push(
        makeText({
          text: cue.text,
          x: 90,
          y: 1360,
          w: 900,
          h: 220,
          fontFamily: "Bricolage Grotesque",
          fontSize: 54,
          fontWeight: 800,
          color: "#FFFFFF",
          align: "center",
          bgEnabled: true,
          bgColor: "#E8452C",
          bgPadding: 16,
          bgRadius: 16,
          startTime: Math.max(0, Number(cue.start.toFixed(2))),
          endTime: Math.min(dur, Math.max(cue.start + 0.6, Number(cue.end.toFixed(2)))),
          animationIn: "pop",
          animationDuration: 0.25,
        })
      );
    });

    const now = Date.now();
    onCreateProject({
      id: newId(),
      title: `Reel Subtitulado · ${new Date().toLocaleDateString()}`,
      category: "video",
      width: 1080,
      height: 1920,
      createdAt: now,
      updatedAt: now,
      scenes: [scene],
      audioTracks,
    });
    onNotify("Reel vertical creado con subtítulos virales sincronizados.");
  };

  const handleOpenAssetInEditor = (asset: MediaAsset) => {
    if (asset.kind === "image") {
      onCreateFromImage(`indexeddb://${asset.id}`, asset.name, asset.width, asset.height);
      return;
    }
    const now = Date.now();
    const isHorizontal = (asset.width || 1080) > (asset.height || 1920) * 1.1;
    const w = isHorizontal ? 1920 : 1080;
    const h = isHorizontal ? 1080 : 1920;
    const dur = Math.max(4, Math.round(asset.duration || 8));
    const scene = makeBlankScene({ kind: "solid", color: "#121318" }, dur);
    const audioTracks: StudioProject["audioTracks"] = [];

    if (asset.kind === "video") {
      scene.elements.push(
        makeVideo({
          src: `indexeddb://${asset.id}`,
          name: asset.name,
          mediaDuration: asset.duration || dur,
          x: 0,
          y: 0,
          w,
          h,
          fit: "contain",
        })
      );
    } else {
      audioTracks.push({
        id: newId(),
        name: asset.name,
        src: `indexeddb://${asset.id}`,
        startTime: 0,
        duration: dur,
        mediaDuration: asset.duration || dur,
        volume: 1,
        fadeIn: 0,
        fadeOut: 0.5,
        muted: false,
      });
      scene.elements.push(
        makeText({
          text: asset.name.replace(/\.[^.]+$/, ""),
          x: 100,
          y: Math.round(h * 0.42),
          w: w - 200,
          h: 180,
          fontSize: 56,
          fontWeight: 700,
          color: "#FFFFFF",
          align: "center",
        })
      );
    }

    onCreateProject({
      id: newId(),
      title: asset.name.replace(/\.[^.]+$/, "") || "Video desde Assets",
      category: "video",
      width: w,
      height: h,
      createdAt: now,
      updatedAt: now,
      scenes: [scene],
      audioTracks,
    });
    onNotify(`Abriendo "${asset.name}" en el editor de video.`);
  };

  const handleSaveArtifact = async (
    artifact: GeneratedArtifact,
    setter: (v: GeneratedArtifact) => void
  ) => {
    const { asset } = await persistBlobToLibrary(artifact.blob, artifact.name, artifact.kind);
    setter({ ...artifact, savedAssetId: asset.id });
    onNotify(`"${asset.name}" guardado en tu Biblioteca de Assets.`);
  };

  const filteredAssets = useMemo(
    () => (assetFilter === "todos" ? assets : assets.filter((a) => a.kind === assetFilter)),
    [assets, assetFilter]
  );

  const videoAndAudioAssets = useMemo(
    () => assets.filter((a) => a.kind === "video" || a.kind === "audio"),
    [assets]
  );
  const videoAssetsOnly = useMemo(() => assets.filter((a) => a.kind === "video"), [assets]);

  return (
    <div className="space-y-6 pb-8">
      {/* Header + 5-Tool Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
            <Wand2 className="size-3.5" />
            Suite multimedia · yt-dlp + FFmpeg + IA
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Video Tools
          </h1>
          <p className="text-sm text-muted-foreground">
            Descarga desde YouTube, TikTok sin marca, Facebook, Instagram o X; extrae audio, limpia marcas de agua y transcribe directo a tu Biblioteca de Assets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setProvidersOpen((v) => !v)}
            className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/60 hover:bg-elevated"
          >
            <Info className="size-3.5 text-brand" />
            Proveedores gratuitos
            {providersOpen ? (
              <ChevronUp className="size-3.5 text-muted-foreground" />
            ) : (
              <ChevronDown className="size-3.5 text-muted-foreground" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenAssetsTab}
            className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/60 hover:bg-elevated"
          >
            <Database className="size-3.5 text-brand" />
            Biblioteca de Assets ({assets.length})
          </button>
        </div>
      </div>

      {/* Collapsible Free-Tier Providers Documentation Panel */}
      {providersOpen && (
        <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Motores de capa gratuita instalados y documentados
              </h2>
              <p className="text-xs text-muted-foreground">
                Resumen en vivo desde <span className="font-mono text-foreground">/api/video-tools/providers</span> · Guía técnica en <span className="font-mono text-foreground">FREE_TIER_UTILITIES.md</span> y <span className="font-mono text-foreground">server/freeTierProviders.ts</span>
              </p>
            </div>
            {providersStatus && (
              <div className="font-mono text-[11px] text-muted-foreground">
                yt-dlp {providersStatus.summary.ytDlp || "no detectado"} · FFmpeg {providersStatus.summary.ffmpeg || "no detectado"}
              </div>
            )}
          </div>

          {!providersStatus ? (
            <div className="py-4 text-xs text-muted-foreground">
              Consultando estado de los motores locales…
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {providersStatus.providers.map((p) => (
                <div
                  key={p.id}
                  className="space-y-1.5 rounded-xl border border-border bg-elevated/50 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-foreground">
                      {p.name}
                      {p.version ? (
                        <span className="ml-1.5 font-mono text-[10px] font-normal text-muted-foreground">
                          v{p.version}
                        </span>
                      ) : null}
                    </div>
                    <span
                      className={`shrink-0 text-[10px] font-semibold uppercase tracking-wide ${
                        p.available ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                      }`}
                    >
                      {p.available
                        ? "Listo"
                        : p.kind === "optional-selfhost"
                          ? "Opcional"
                          : "Requiere clave"}
                    </span>
                  </div>
                  <p className="text-[11px] leading-snug text-foreground/90">{p.role}</p>
                  <div className="text-[11px] text-muted-foreground">
                    Capa gratuita: <span className="font-medium text-foreground">{p.freeTier}</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {p.supportedPlatforms.join(" · ")}
                    {p.envVar ? ` · Variable: ${p.envVar}` : ""}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tool Tabs */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {TOOL_TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTool === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id)}
              className={`flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-all ${
                active
                  ? "border-brand bg-brand/10 shadow-sm"
                  : "border-border bg-card hover:border-border-strong hover:bg-elevated/70"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Icon className={`size-4 ${active ? "text-brand" : "text-muted-foreground"}`} />
                {active && <span className="size-2 rounded-full bg-brand" />}
              </div>
              <div className="text-xs font-bold text-foreground">{t.label}</div>
              <div className="text-[11px] leading-tight text-muted-foreground">{t.shortDesc}</div>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace: Left = Active Tool, Right = Live Biblioteca de Assets */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* ACTIVE TOOL PANEL (7 cols) */}
        <div className="space-y-5 lg:col-span-7">
          {/* ==================== 1. YOUTUBE EXTRACTOR ==================== */}
          {activeTool === "youtube" && (
            <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <Youtube className="size-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-foreground">Extractor de YouTube</h2>
                  <p className="text-xs text-muted-foreground">
                    Extrae portadas HD, metadatos, streams disponibles y enlaza cualquier video o Short al editor.
                  </p>
                </div>
              </div>

              <form onSubmit={handleInspectYouTube} className="flex flex-wrap gap-2">
                <input
                  type="url"
                  required
                  value={ytUrl}
                  onChange={(e) => setYtUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... o /shorts/..."
                  className="h-10 min-w-[220px] flex-1 rounded-lg border border-border bg-elevated px-3.5 text-sm text-foreground outline-none focus:border-brand"
                />
                <button
                  type="submit"
                  disabled={ytLoading}
                  className="flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
                >
                  {ytLoading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                  {ytLoading ? "Analizando…" : "Extraer recursos"}
                </button>
              </form>

              {ytResult && (
                <div className="space-y-4 border-t border-border pt-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
                    <div className="overflow-hidden rounded-xl border border-border bg-black sm:col-span-2">
                      {ytResult.thumbnails[0] ? (
                        <img
                          src={ytResult.thumbnails[0].url}
                          alt={ytResult.title}
                          referrerPolicy="no-referrer"
                          className="h-40 w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-40 items-center justify-center text-xs text-muted-foreground">
                          Sin miniatura
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col justify-between gap-3 sm:col-span-3">
                      <div className="space-y-1">
                        <div className="text-sm font-bold leading-snug text-foreground">
                          {ytResult.title}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Canal: <span className="font-medium text-foreground">{ytResult.authorName}</span>
                          {ytResult.duration > 0 && ` · ${ytResult.duration}s`}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          ID: {ytResult.videoId} · {ytResult.width}×{ytResult.height}
                          {ytResult.provider ? ` · Motor: ${ytResult.provider}` : ""}
                          {ytResult.hasCaptions ? " · Subtítulos gratis disponibles" : ""}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleOpenYouTubeInProject}
                          className="flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
                        >
                          <Film className="size-3.5" />
                          Abrir en Editor Video
                        </button>
                        <a
                          href={ytResult.canonicalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-xs font-medium text-foreground hover:border-brand/60"
                        >
                          <ExternalLink className="size-3.5" />
                          Ver original
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Miniaturas disponibles */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-foreground">
                      Miniaturas reales listas para guardar en Assets
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {ytResult.thumbnails.map((thumb) => (
                        <div
                          key={thumb.url}
                          className="flex flex-col justify-between gap-2 rounded-xl border border-border bg-elevated/60 p-2.5"
                        >
                          <span className="text-[11px] font-medium text-foreground">{thumb.label}</span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              disabled={ytSavingUrl === thumb.url}
                              onClick={async () => {
                                setYtSavingUrl(thumb.url);
                                try {
                                  await downloadRemoteViaProxyToLibrary(
                                    thumb.url,
                                    `${ytResult.title.slice(0, 32)}-miniatura.jpg`,
                                    "image"
                                  );
                                } catch (err: unknown) {
                                  onNotify(err instanceof Error ? err.message : "No se pudo guardar.");
                                } finally {
                                  setYtSavingUrl(null);
                                }
                              }}
                              className="flex h-7 flex-1 items-center justify-center gap-1 rounded-md bg-brand px-2 text-[11px] font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
                            >
                              {ytSavingUrl === thumb.url ? (
                                <Loader2 className="size-3 animate-spin" />
                              ) : (
                                <Database className="size-3" />
                              )}
                              A Biblioteca
                            </button>
                            <button
                              type="button"
                              onClick={() => onCreateFromImage(thumb.url, ytResult.title, 1280, 720)}
                              title="Abrir portada en Editor de Diseño"
                              className="flex h-7 items-center justify-center rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60"
                            >
                              Editar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Streams if public mirror returned them */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-foreground">
                      Pistas de video y audio detectadas
                    </div>
                    {ytResult.streams.length > 0 ? (
                      <div className="space-y-1.5">
                        {ytResult.streams.map((st, idx) => (
                          <div
                            key={`${st.url}-${idx}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-elevated/60 px-3 py-2"
                          >
                            <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                              {st.kind === "audio" ? (
                                <Music className="size-3.5 text-brand" />
                              ) : (
                                <Video className="size-3.5 text-brand" />
                              )}
                              {st.label}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={ytSavingUrl === st.url}
                                onClick={async () => {
                                  setYtSavingUrl(st.url);
                                  try {
                                    await downloadRemoteViaProxyToLibrary(
                                      st.url,
                                      `${ytResult.title.slice(0, 32)}.${st.kind === "audio" ? "mp3" : "mp4"}`,
                                      st.kind,
                                      false,
                                      { mode: st.mode || st.kind, useYtDlp: st.useYtDlp }
                                    );
                                  } catch (err: unknown) {
                                    onNotify(err instanceof Error ? err.message : "El stream remoto expiró o fue bloqueado.");
                                  } finally {
                                    setYtSavingUrl(null);
                                  }
                                }}
                                className="flex h-7 items-center gap-1 rounded-md bg-brand px-2.5 text-[11px] font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
                              >
                                <Database className="size-3" />
                                Guardar en Assets
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  setYtSavingUrl(st.url);
                                  try {
                                    await downloadRemoteViaProxyToLibrary(
                                      st.url,
                                      `${ytResult.title.slice(0, 32)}.${st.kind === "audio" ? "mp3" : "mp4"}`,
                                      st.kind,
                                      true,
                                      { mode: st.mode || st.kind, useYtDlp: st.useYtDlp }
                                    );
                                  } catch (err: unknown) {
                                    onNotify(err instanceof Error ? err.message : "No se pudo descargar.");
                                  } finally {
                                    setYtSavingUrl(null);
                                  }
                                }}
                                className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60"
                              >
                                <Download className="size-3" />
                                PC
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-border bg-elevated/40 p-3 text-xs text-muted-foreground">
                        YouTube bloqueó la descarga directa del stream desde la nube para este video. Ya tienes listas sus portadas HD arriba y puedes abrir el video directamente en el Editor, o si tienes el MP4 local puedes procesarlo en{" "}
                        <button
                          type="button"
                          onClick={() => setActiveTool("extract-audio")}
                          className="font-semibold text-brand underline"
                        >
                          Extraer Audio
                        </button>{" "}
                        o{" "}
                        <button
                          type="button"
                          onClick={() => setActiveTool("transcribe")}
                          className="font-semibold text-brand underline"
                        >
                          Transcriptor
                        </button>
                        .
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ==================== 2. AUDIO EXTRACTOR ==================== */}
          {activeTool === "extract-audio" && (
            <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <AudioLines className="size-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-foreground">Extractor de Audio de Video</h2>
                  <p className="text-xs text-muted-foreground">
                    Convierte cualquier video o enlace a MP3, WAV sin compresión o M4A normalizado con FFmpeg.
                  </p>
                </div>
              </div>

              <form onSubmit={handleExtractAudio} className="space-y-4">
                {/* Source Picker */}
                <div className="space-y-2">
                  <div className="flex gap-1 rounded-lg border border-border bg-elevated p-1">
                    {(
                      [
                        ["asset", "Desde Biblioteca"],
                        ["file", "Subir archivo"],
                        ["url", "Desde URL MP4"],
                      ] as const
                    ).map(([m, label]) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setAudioSourceMode(m)}
                        className={`h-7 flex-1 rounded-md text-xs font-semibold transition-colors ${
                          audioSourceMode === m
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {audioSourceMode === "asset" && (
                    <select
                      value={audioSelectedAssetId}
                      onChange={(e) => setAudioSelectedAssetId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                    >
                      <option value="">Selecciona un video/audio de tu Biblioteca…</option>
                      {videoAndAudioAssets.map((a) => (
                        <option key={a.id} value={a.id}>
                          [{a.kind.toUpperCase()}] {a.name} ({formatBytes(a.size)})
                        </option>
                      ))}
                    </select>
                  )}

                  {audioSourceMode === "file" && (
                    <input
                      type="file"
                      accept="video/*,audio/*"
                      onChange={(e) => setAudioUploadFile(e.target.files?.[0] || null)}
                      className="block w-full rounded-lg border border-border bg-elevated px-3 py-2 text-xs text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-brand file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
                    />
                  )}

                  {audioSourceMode === "url" && (
                    <input
                      type="url"
                      value={audioDirectUrl}
                      onChange={(e) => setAudioDirectUrl(e.target.value)}
                      placeholder="https://... (MP4 directo, YouTube, TikTok, Facebook o Instagram)"
                      className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                    />
                  )}
                </div>

                {/* Output Config */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-muted-foreground">Formato</span>
                    <select
                      value={audioFormat}
                      onChange={(e) => setAudioFormat(e.target.value as "mp3" | "wav" | "m4a")}
                      className="h-9 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground outline-none focus:border-brand"
                    >
                      <option value="mp3">MP3 (universal)</option>
                      <option value="wav">WAV (estudio 16-bit)</option>
                      <option value="m4a">M4A (AAC Apple)</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-muted-foreground">Calidad</span>
                    <select
                      value={audioBitrate}
                      onChange={(e) => setAudioBitrate(e.target.value as "128k" | "192k" | "320k")}
                      disabled={audioFormat === "wav"}
                      className="h-9 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground outline-none focus:border-brand disabled:opacity-50"
                    >
                      <option value="128k">128 kbps</option>
                      <option value="192k">192 kbps (óptimo)</option>
                      <option value="320k">320 kbps (alta)</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-muted-foreground">Desde seg. (opc.)</span>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={audioTrimStart}
                      onChange={(e) => setAudioTrimStart(e.target.value)}
                      placeholder="0"
                      className="h-9 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground outline-none focus:border-brand"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-muted-foreground">Duración seg. (opc.)</span>
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={audioTrimDuration}
                      onChange={(e) => setAudioTrimDuration(e.target.value)}
                      placeholder="Completo"
                      className="h-9 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground outline-none focus:border-brand"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
                    <input
                      type="checkbox"
                      checked={audioNormalize}
                      onChange={(e) => setAudioNormalize(e.target.checked)}
                      className="size-4 accent-brand"
                    />
                    Normalizar volumen para Reels/TikTok (-14 LUFS)
                  </label>

                  <button
                    type="submit"
                    disabled={audioBusy}
                    className="flex h-9 items-center gap-2 rounded-lg bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
                  >
                    {audioBusy ? <Loader2 className="size-4 animate-spin" /> : <Scissors className="size-4" />}
                    {audioBusy ? "Extrayendo audio…" : "Extraer pista de audio"}
                  </button>
                </div>
              </form>

              {audioOutput && (
                <div className="space-y-3 rounded-xl border border-brand/40 bg-elevated/60 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                    <span>{audioOutput.name}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {formatBytes(audioOutput.blob.size)}
                    </span>
                  </div>
                  <audio src={audioOutput.url} controls className="w-full" />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveArtifact(audioOutput, setAudioOutput)}
                      className="flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
                    >
                      {audioOutput.savedAssetId ? <Check className="size-3.5" /> : <Database className="size-3.5" />}
                      {audioOutput.savedAssetId ? "Guardado en Biblioteca" : "Añadir a Biblioteca de Assets"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        let targetId = audioOutput.savedAssetId;
                        if (!targetId) {
                          const { asset } = await persistBlobToLibrary(
                            audioOutput.blob,
                            audioOutput.name,
                            "audio"
                          );
                          targetId = asset.id;
                          setAudioOutput({ ...audioOutput, savedAssetId: asset.id });
                        }
                        setTrSourceMode("asset");
                        setTrAssetId(targetId);
                        setActiveTool("transcribe");
                      }}
                      className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground hover:border-brand/60"
                    >
                      <Subtitles className="size-3.5 text-brand" />
                      Enviar a Transcriptor
                    </button>
                    <a
                      href={audioOutput.url}
                      download={audioOutput.name}
                      className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:border-brand/60"
                    >
                      <Download className="size-3.5" />
                      Descargar PC
                    </a>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ==================== 3. TIKTOK NO-WATERMARK & CLEANER ==================== */}
          {activeTool === "tiktok" && (
            <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
                    <Eraser className="size-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-foreground">
                      Quitador de Marca de Agua TikTok
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Obtén videos TikTok limpios por enlace o elimina marcas flotantes de clips ya descargados.
                    </p>
                  </div>
                </div>

                <div className="flex rounded-lg border border-border bg-elevated p-0.5">
                  <button
                    type="button"
                    onClick={() => setTiktokMode("link")}
                    className={`h-7 rounded-md px-3 text-xs font-semibold ${
                      tiktokMode === "link" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                    }`}
                  >
                    Por enlace TikTok
                  </button>
                  <button
                    type="button"
                    onClick={() => setTiktokMode("ffmpeg")}
                    className={`h-7 rounded-md px-3 text-xs font-semibold ${
                      tiktokMode === "ffmpeg" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                    }`}
                  >
                    Limpiador FFmpeg local
                  </button>
                </div>
              </div>

              {tiktokMode === "link" ? (
                <div className="space-y-4">
                  <form onSubmit={handleResolveTikTok} className="flex flex-wrap gap-2">
                    <input
                      type="url"
                      required
                      value={tiktokUrl}
                      onChange={(e) => setTiktokUrl(e.target.value)}
                      placeholder="https://www.tiktok.com/@usuario/video/..."
                      className="h-10 min-w-[220px] flex-1 rounded-lg border border-border bg-elevated px-3.5 text-sm text-foreground outline-none focus:border-brand"
                    />
                    <button
                      type="submit"
                      disabled={tiktokLoading}
                      className="flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
                    >
                      {tiktokLoading ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
                      {tiktokLoading ? "Resolviendo…" : "Obtener sin marca"}
                    </button>
                  </form>

                  {tiktokResult && (
                    <div className="space-y-3 rounded-xl border border-border bg-elevated/60 p-4">
                      <div className="flex flex-wrap items-start gap-4">
                        {tiktokResult.cover && (
                          <img
                            src={tiktokResult.cover}
                            alt={tiktokResult.title}
                            referrerPolicy="no-referrer"
                            className="h-28 w-20 rounded-lg border border-border object-cover"
                          />
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="line-clamp-2 text-sm font-bold text-foreground">
                            {tiktokResult.title}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Autor: <span className="font-medium text-foreground">{tiktokResult.author}</span>
                            {tiktokResult.duration > 0 && ` · ${tiktokResult.duration}s`}
                            {tiktokResult.provider ? ` · Motor: ${tiktokResult.provider}` : ""}
                          </div>
                          {tiktokResult.musicTitle && (
                            <div className="text-[11px] text-muted-foreground">
                              Audio: {tiktokResult.musicTitle}
                            </div>
                          )}
                        </div>
                      </div>

                      {tiktokResult.resolvedMedia || tiktokResult.useYtDlpFallback ? (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await downloadRemoteViaProxyToLibrary(
                                  tiktokResult.hdVideoUrl || tiktokResult.noWatermarkUrl || tiktokResult.sourceUrl,
                                  `${tiktokResult.title.slice(0, 30)}-tiktok-limpio.mp4`,
                                  "video",
                                  false,
                                  {
                                    mode: "video",
                                    useYtDlp:
                                      tiktokResult.provider === "yt-dlp" ||
                                      (!tiktokResult.hdVideoUrl && !tiktokResult.noWatermarkUrl),
                                  }
                                );
                              } catch (err: unknown) {
                                onNotify(err instanceof Error ? err.message : "No se pudo guardar el video.");
                              }
                            }}
                            className="flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
                          >
                            <Database className="size-3.5" />
                            Guardar Video sin Marca en Assets
                          </button>
                          {(tiktokResult.musicUrl || tiktokResult.useYtDlpFallback) && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await downloadRemoteViaProxyToLibrary(
                                    tiktokResult.musicUrl || tiktokResult.sourceUrl,
                                    `${tiktokResult.musicTitle || "audio-tiktok"}.mp3`,
                                    "audio",
                                    false,
                                    { mode: "audio", useYtDlp: !tiktokResult.musicUrl }
                                  );
                                } catch (err: unknown) {
                                  onNotify(err instanceof Error ? err.message : "No se pudo guardar el audio.");
                                }
                              }}
                              className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground hover:border-brand/60"
                            >
                              <Music className="size-3.5 text-brand" />
                              Guardar Audio MP3 en Assets
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await downloadRemoteViaProxyToLibrary(
                                  tiktokResult.hdVideoUrl || tiktokResult.noWatermarkUrl || tiktokResult.sourceUrl,
                                  `${tiktokResult.title.slice(0, 30)}-tiktok-limpio.mp4`,
                                  "video",
                                  true,
                                  {
                                    mode: "video",
                                    useYtDlp:
                                      tiktokResult.provider === "yt-dlp" ||
                                      (!tiktokResult.hdVideoUrl && !tiktokResult.noWatermarkUrl),
                                  }
                                );
                              } catch (err: unknown) {
                                onNotify(err instanceof Error ? err.message : "Error descargando.");
                              }
                            }}
                            className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:border-brand/60"
                          >
                            <Download className="size-3.5" />
                            Descargar PC
                          </button>
                        </div>
                      ) : (
                        <div className="rounded-lg border border-border bg-card p-3 text-xs text-muted-foreground">
                          El servidor de enlace estuvo ocupado para este clip. Si ya tienes el archivo MP4, cambia a{" "}
                          <button
                            type="button"
                            onClick={() => setTiktokMode("ffmpeg")}
                            className="font-semibold text-brand underline"
                          >
                            Limpiador FFmpeg local
                          </button>{" "}
                          para borrar las zonas de marca de agua directamente.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleCleanWatermarkFfmpeg} className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex gap-1 rounded-lg border border-border bg-elevated p-1">
                      {(
                        [
                          ["asset", "Desde Biblioteca"],
                          ["file", "Subir video"],
                          ["url", "Desde URL MP4"],
                        ] as const
                      ).map(([m, label]) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setWmSourceMode(m)}
                          className={`h-7 flex-1 rounded-md text-xs font-semibold ${
                            wmSourceMode === m
                              ? "bg-card text-foreground shadow-sm"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {wmSourceMode === "asset" && (
                      <select
                        value={wmAssetId}
                        onChange={(e) => setWmAssetId(e.target.value)}
                        className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                      >
                        <option value="">Selecciona un video de tu Biblioteca…</option>
                        {videoAssetsOnly.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} ({a.width}×{a.height})
                          </option>
                        ))}
                      </select>
                    )}

                    {wmSourceMode === "file" && (
                      <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => setWmFile(e.target.files?.[0] || null)}
                        className="block w-full rounded-lg border border-border bg-elevated px-3 py-2 text-xs text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-brand file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
                      />
                    )}

                    {wmSourceMode === "url" && (
                      <input
                        type="url"
                        value={wmUrl}
                        onChange={(e) => setWmUrl(e.target.value)}
                        placeholder="https://.../video-con-marca.mp4"
                        className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="space-y-1">
                      <span className="text-[11px] font-medium text-muted-foreground">Modo de limpieza FFmpeg</span>
                      <select
                        value={wmCleanPreset}
                        onChange={(e) =>
                          setWmCleanPreset(
                            e.target.value as "tiktok-clean" | "crop-edges" | "blur-corner" | "custom-box"
                          )
                        }
                        className="h-9 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground outline-none focus:border-brand"
                      >
                        <option value="tiktok-clean">TikTok Auto (delogo sup-izq + inf-der)</option>
                        <option value="crop-edges">Recorte limpio de bordes (sin marca)</option>
                        <option value="blur-corner">Difuminar esquina específica</option>
                        <option value="custom-box">Zona delogo personalizada (%)</option>
                      </select>
                    </label>

                    {wmCleanPreset === "blur-corner" && (
                      <label className="space-y-1">
                        <span className="text-[11px] font-medium text-muted-foreground">Esquina a difuminar</span>
                        <select
                          value={wmCorner}
                          onChange={(e) =>
                            setWmCorner(
                              e.target.value as
                                | "bottom-right"
                                | "top-left"
                                | "top-right"
                                | "bottom-left"
                            )
                          }
                          className="h-9 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground outline-none focus:border-brand"
                        >
                          <option value="bottom-right">Abajo derecha</option>
                          <option value="top-left">Arriba izquierda</option>
                          <option value="top-right">Arriba derecha</option>
                          <option value="bottom-left">Abajo izquierda</option>
                        </select>
                      </label>
                    )}
                  </div>

                  {wmCleanPreset === "custom-box" && (
                    <div className="grid grid-cols-4 gap-2 rounded-xl border border-border bg-elevated/60 p-3">
                      <label className="space-y-1">
                        <span className="text-[10px] text-muted-foreground">X (%)</span>
                        <input
                          type="number"
                          min="0"
                          max="90"
                          value={wmBoxX}
                          onChange={(e) => setWmBoxX(Number(e.target.value))}
                          className="h-8 w-full rounded border border-border bg-card px-2 text-xs text-foreground"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[10px] text-muted-foreground">Y (%)</span>
                        <input
                          type="number"
                          min="0"
                          max="90"
                          value={wmBoxY}
                          onChange={(e) => setWmBoxY(Number(e.target.value))}
                          className="h-8 w-full rounded border border-border bg-card px-2 text-xs text-foreground"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[10px] text-muted-foreground">Ancho (%)</span>
                        <input
                          type="number"
                          min="5"
                          max="60"
                          value={wmBoxW}
                          onChange={(e) => setWmBoxW(Number(e.target.value))}
                          className="h-8 w-full rounded border border-border bg-card px-2 text-xs text-foreground"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[10px] text-muted-foreground">Alto (%)</span>
                        <input
                          type="number"
                          min="4"
                          max="40"
                          value={wmBoxH}
                          onChange={(e) => setWmBoxH(Number(e.target.value))}
                          className="h-8 w-full rounded border border-border bg-card px-2 text-xs text-foreground"
                        />
                      </label>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={wmBusy}
                      className="flex h-9 items-center gap-2 rounded-lg bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
                    >
                      {wmBusy ? <Loader2 className="size-4 animate-spin" /> : <Eraser className="size-4" />}
                      {wmBusy ? "Procesando video…" : "Limpiar marca de agua"}
                    </button>
                  </div>

                  {wmOutput && (
                    <div className="space-y-3 rounded-xl border border-brand/40 bg-elevated/60 p-4">
                      <video
                        src={wmOutput.url}
                        controls
                        className="max-h-72 w-full rounded-lg bg-black object-contain"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveArtifact(wmOutput, setWmOutput)}
                          className="flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
                        >
                          {wmOutput.savedAssetId ? <Check className="size-3.5" /> : <Database className="size-3.5" />}
                          {wmOutput.savedAssetId ? "Guardado en Biblioteca" : "Añadir a Biblioteca de Assets"}
                        </button>
                        <a
                          href={wmOutput.url}
                          download={wmOutput.name}
                          className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:border-brand/60"
                        >
                          <Download className="size-3.5" />
                          Descargar MP4
                        </a>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </section>
          )}

          {/* ==================== 4. UNIVERSAL DOWNLOADER ==================== */}
          {activeTool === "downloader" && (
            <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <Globe className="size-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    Descargador Universal desde URL
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Compatible con YouTube, TikTok sin marca, Facebook, Instagram, X, Reddit, Vimeo (+1,800 sitios con yt-dlp local) o enlaces directos MP4/MP3/WebM.
                  </p>
                </div>
              </div>

              <form onSubmit={handleProbeUrl} className="flex flex-wrap gap-2">
                <input
                  type="url"
                  required
                  value={dlUrl}
                  onChange={(e) => setDlUrl(e.target.value)}
                  placeholder="https://youtube.com/... · tiktok.com/... · facebook.com/... · instagram.com/..."
                  className="h-10 min-w-[220px] flex-1 rounded-lg border border-border bg-elevated px-3.5 text-sm text-foreground outline-none focus:border-brand"
                />
                <button
                  type="submit"
                  disabled={dlProbing}
                  className="flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
                >
                  {dlProbing ? <Loader2 className="size-4 animate-spin" /> : <Link2 className="size-4" />}
                  {dlProbing ? "Inspeccionando…" : "Analizar y detectar"}
                </button>
              </form>

              {dlCandidates.length > 0 && (
                <div className="space-y-3 border-t border-border pt-4">
                  <div className="text-xs font-semibold text-foreground">
                    {dlPageTitle} · {dlCandidates.length} recursos encontrados
                  </div>
                  <div className="space-y-2">
                    {dlCandidates.map((cand, idx) => (
                      <div
                        key={`${cand.url}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-elevated/60 p-3"
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                            <span className="rounded bg-brand/15 px-1.5 py-0.5 text-[10px] uppercase text-brand">
                              {cand.kind}
                            </span>
                            {cand.label}
                            {cand.size ? (
                              <span className="font-mono text-[10px] text-muted-foreground">
                                {formatBytes(cand.size)}
                              </span>
                            ) : null}
                          </div>
                          <div className="truncate font-mono text-[11px] text-muted-foreground">
                            {cand.url}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={dlWorkingUrl === `${cand.url}-${idx}`}
                            onClick={async () => {
                              setDlWorkingUrl(`${cand.url}-${idx}`);
                              try {
                                await downloadRemoteViaProxyToLibrary(
                                  cand.url,
                                  dlPageTitle.slice(0, 32) || "recurso-web",
                                  cand.kind,
                                  false,
                                  {
                                    mode: cand.mode || (cand.kind === "audio" ? "audio" : "video"),
                                    useYtDlp: cand.useYtDlp,
                                  }
                                );
                              } catch (err: unknown) {
                                onNotify(err instanceof Error ? err.message : "No se pudo descargar.");
                              } finally {
                                setDlWorkingUrl(null);
                              }
                            }}
                            className="flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
                          >
                            {dlWorkingUrl === `${cand.url}-${idx}` ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Database className="size-3.5" />
                            )}
                            A Biblioteca
                          </button>
                          <button
                            type="button"
                            disabled={dlWorkingUrl === `${cand.url}-${idx}`}
                            onClick={async () => {
                              setDlWorkingUrl(`${cand.url}-${idx}`);
                              try {
                                await downloadRemoteViaProxyToLibrary(
                                  cand.url,
                                  dlPageTitle.slice(0, 32) || "recurso-web",
                                  cand.kind,
                                  true,
                                  {
                                    mode: cand.mode || (cand.kind === "audio" ? "audio" : "video"),
                                    useYtDlp: cand.useYtDlp,
                                  }
                                );
                              } catch (err: unknown) {
                                onNotify(err instanceof Error ? err.message : "Error descargando.");
                              } finally {
                                setDlWorkingUrl(null);
                              }
                            }}
                            className="flex h-8 items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:border-brand/60 disabled:opacity-50"
                          >
                            <Download className="size-3.5" />
                            PC
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ==================== 5. AI TRANSCRIBER ==================== */}
          {activeTool === "transcribe" && (
            <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <Subtitles className="size-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    Transcriptor de Audio y Video IA
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Convierte voz de videos o audios en texto limpio, archivo .SRT y subtítulos virales listos para tu línea de tiempo.
                  </p>
                </div>
              </div>

              <form onSubmit={handleTranscribe} className="space-y-4">
                <div className="space-y-2">
                  <div className="flex gap-1 rounded-lg border border-border bg-elevated p-1">
                    {(
                      [
                        ["asset", "Desde Biblioteca"],
                        ["file", "Subir archivo"],
                        ["url", "Desde URL directa"],
                      ] as const
                    ).map(([m, label]) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setTrSourceMode(m)}
                        className={`h-7 flex-1 rounded-md text-xs font-semibold ${
                          trSourceMode === m
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {trSourceMode === "asset" && (
                    <select
                      value={trAssetId}
                      onChange={(e) => setTrAssetId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                    >
                      <option value="">Selecciona un audio o video de tu Biblioteca…</option>
                      {videoAndAudioAssets.map((a) => (
                        <option key={a.id} value={a.id}>
                          [{a.kind.toUpperCase()}] {a.name} ({formatBytes(a.size)})
                        </option>
                      ))}
                    </select>
                  )}

                  {trSourceMode === "file" && (
                    <input
                      type="file"
                      accept="video/*,audio/*"
                      onChange={(e) => setTrFile(e.target.files?.[0] || null)}
                      className="block w-full rounded-lg border border-border bg-elevated px-3 py-2 text-xs text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-brand file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
                    />
                  )}

                  {trSourceMode === "url" && (
                    <input
                      type="url"
                      value={trUrl}
                      onChange={(e) => setTrUrl(e.target.value)}
                      placeholder="https://... (YouTube/TikTok extrae subtítulos gratis, o MP4 directo)"
                      className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-2 text-xs text-muted-foreground">
                      Idioma:
                      <select
                        value={trLanguage}
                        onChange={(e) => setTrLanguage(e.target.value)}
                        className="h-8 rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground outline-none focus:border-brand"
                      >
                        <option value="español">Español</option>
                        <option value="inglés">Inglés</option>
                        <option value="portugués">Portugués</option>
                        <option value="francés">Francés</option>
                        <option value="automático">Detección automática</option>
                      </select>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
                      <input
                        type="checkbox"
                        checked={trIncludeSubs}
                        onChange={(e) => setTrIncludeSubs(e.target.checked)}
                        className="size-4 accent-brand"
                      />
                      Generar subtítulos .SRT con tiempos
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={trBusy}
                    className="flex h-9 items-center gap-2 rounded-lg bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
                  >
                    {trBusy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                    {trBusy ? "Transcribiendo…" : "Transcribir ahora"}
                  </button>
                </div>
              </form>

              {trText && (
                <div className="space-y-3 border-t border-border pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      Transcripción obtenida ({trText.split(/\s+/).filter(Boolean).length} palabras)
                      {trProvider ? (
                        <span className="ml-1.5 font-mono text-[10px] font-normal text-muted-foreground">
                          · {trProvider === "yt-dlp-captions" ? "Subtítulos gratis (0 cuota IA)" : trProvider}
                        </span>
                      ) : null}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(trText).catch(() => {});
                          setTrCopied(true);
                          setTimeout(() => setTrCopied(false), 1600);
                          onNotify("Texto copiado.");
                        }}
                        className="flex h-7 items-center gap-1 rounded-md border border-border bg-elevated px-2.5 text-[11px] font-medium text-foreground hover:border-brand/60"
                      >
                        {trCopied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                        Copiar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const b = new Blob([trText], { type: "text/plain;charset=utf-8" });
                          const u = URL.createObjectURL(b);
                          const a = document.createElement("a");
                          a.href = u;
                          a.download = "transcripcion.txt";
                          a.click();
                          setTimeout(() => URL.revokeObjectURL(u), 1000);
                        }}
                        className="flex h-7 items-center gap-1 rounded-md border border-border bg-elevated px-2.5 text-[11px] font-medium text-foreground hover:border-brand/60"
                      >
                        <FileText className="size-3" />
                        .TXT
                      </button>
                      {trSrt && (
                        <button
                          type="button"
                          onClick={() => {
                            const b = new Blob([trSrt], { type: "application/x-subrip;charset=utf-8" });
                            const u = URL.createObjectURL(b);
                            const a = document.createElement("a");
                            a.href = u;
                            a.download = "subtitulos.srt";
                            a.click();
                            setTimeout(() => URL.revokeObjectURL(u), 1000);
                          }}
                          className="flex h-7 items-center gap-1 rounded-md border border-border bg-elevated px-2.5 text-[11px] font-medium text-foreground hover:border-brand/60"
                        >
                          <Subtitles className="size-3" />
                          .SRT
                        </button>
                      )}
                    </div>
                  </div>

                  <textarea
                    rows={5}
                    value={trText}
                    onChange={(e) => setTrText(e.target.value)}
                    className="w-full rounded-xl border border-border bg-elevated p-3 text-xs leading-relaxed text-foreground outline-none focus:border-brand"
                  />

                  {trCues.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-foreground">
                          Bloques de subtítulos ({trCues.length})
                        </span>
                        <button
                          type="button"
                          onClick={handleCreateReelFromTranscript}
                          className="flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
                        >
                          <Film className="size-3.5" />
                          Crear Reel con Subtítulos Virales
                        </button>
                      </div>
                      <div className="max-h-44 space-y-1 overflow-y-auto rounded-xl border border-border bg-elevated/50 p-2.5">
                        {trCues.map((cue) => (
                          <div
                            key={cue.index}
                            className="flex items-start gap-2.5 rounded-lg bg-card/80 px-2.5 py-1.5 text-xs"
                          >
                            <span className="shrink-0 font-mono text-[10px] text-brand tabular-nums">
                              {cue.start.toFixed(1)}s–{cue.end.toFixed(1)}s
                            </span>
                            <span className="text-foreground">{cue.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}
        </div>

        {/* LIVE BIBLIOTECA DE ASSETS PANEL (5 cols) */}
        <aside className="space-y-3 rounded-2xl border border-border bg-card p-4 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="size-4 text-brand" />
              <h3 className="text-sm font-bold text-foreground">Biblioteca de Assets</h3>
              <span className="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
                {assets.length}
              </span>
            </div>

            <div>
              <input
                ref={uploadAssetInputRef}
                type="file"
                multiple
                accept="video/*,audio/*,image/*"
                onChange={(e) => {
                  handleLibraryUpload(e.target.files);
                  e.target.value = "";
                }}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingAsset}
                onClick={() => uploadAssetInputRef.current?.click()}
                className="flex h-8 items-center gap-1.5 rounded-lg bg-elevated px-3 text-xs font-semibold text-foreground hover:border-brand/60 hover:bg-brand hover:text-white disabled:opacity-50"
              >
                <Upload className="size-3.5" />
                {uploadingAsset ? "Subiendo…" : "Subir"}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-border bg-elevated/70 p-0.5">
            {(
              [
                ["todos", "Todo"],
                ["video", "Videos"],
                ["audio", "Audio"],
                ["image", "Imágenes"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setAssetFilter(k)}
                className={`h-7 flex-1 rounded-md text-[11px] font-semibold transition-colors ${
                  assetFilter === k
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filteredAssets.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-elevated/30 px-4 py-10 text-center">
              <Film className="size-6 text-muted-foreground" />
              <p className="text-xs font-semibold text-foreground">
                Sin archivos en esta vista
              </p>
              <p className="text-[11px] text-muted-foreground">
                Sube un video o guarda cualquier descarga/extracción desde las herramientas de la izquierda. Todo queda listo también en el editor.
              </p>
            </div>
          ) : (
            <div className="max-h-[620px] space-y-2.5 overflow-y-auto pr-1">
              {filteredAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="overflow-hidden rounded-xl border border-border bg-elevated/50"
                >
                  <div className="h-32 w-full overflow-hidden bg-black/40">
                    <AssetMiniMedia asset={asset} />
                  </div>
                  <div className="space-y-2 p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-foreground">
                          {asset.name}
                        </div>
                        <div className="font-mono text-[10px] text-muted-foreground tabular-nums">
                          {asset.kind.toUpperCase()}
                          {asset.duration ? ` · ${asset.duration.toFixed(1)}s` : ""}
                          {asset.width && asset.height ? ` · ${asset.width}×${asset.height}` : ""}
                          {` · ${formatBytes(asset.size)}`}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={async () => {
                            const u = await resolveMediaUrl(`indexeddb://${asset.id}`);
                            if (!u) return;
                            const a = document.createElement("a");
                            a.href = u;
                            a.download = asset.name;
                            a.click();
                          }}
                          title="Descargar"
                          className="flex size-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground"
                        >
                          <Download className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteMediaAsset(asset.id);
                            await refreshAssets();
                            onNotify("Asset eliminado de la biblioteca.");
                          }}
                          title="Eliminar"
                          className="flex size-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-danger"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Quick Chain Actions */}
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenAssetInEditor(asset)}
                        className="flex h-7 items-center gap-1 rounded-md bg-brand px-2.5 text-[11px] font-semibold text-white hover:bg-brand-hover"
                      >
                        <Play className="size-3" />
                        {asset.kind === "image" ? "Diseñar" : "Al Editor"}
                      </button>
                      {asset.kind === "video" && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setAudioSourceMode("asset");
                              setAudioSelectedAssetId(asset.id);
                              setActiveTool("extract-audio");
                            }}
                            className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60"
                          >
                            <AudioLines className="size-3" />
                            Audio
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTiktokMode("ffmpeg");
                              setWmSourceMode("asset");
                              setWmAssetId(asset.id);
                              setActiveTool("tiktok");
                            }}
                            className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60"
                          >
                            <Eraser className="size-3" />
                            Sin marca
                          </button>
                        </>
                      )}
                      {(asset.kind === "video" || asset.kind === "audio") && (
                        <button
                          type="button"
                          onClick={() => {
                            setTrSourceMode("asset");
                            setTrAssetId(asset.id);
                            setActiveTool("transcribe");
                          }}
                          className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60"
                        >
                          <Subtitles className="size-3" />
                          Transcribir
                        </button>
                      )}
                      {asset.kind === "image" && (
                        <button
                          type="button"
                          onClick={onOpenAssetsTab}
                          className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60"
                        >
                          <ImageIcon className="size-3" />
                          Ver en Assets
                          <ArrowRight className="size-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
