import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookmarkPlus,
  Check,
  ChevronRight,
  Copy,
  Dices,
  Film,
  FolderSync,
  ImagePlus,
  Layers,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { ResolvedImage } from "./MediaTag";
import {
  ASPECT_DIMENSIONS,
  AUDIO_MOOD_OPTIONS,
  CAMERA_MOTION_PRESETS,
  VIDEO_MODEL_ENGINES,
  VIDEO_STYLE_PRESETS,
  buildVideoProjectFromLabJob,
  type CameraMotionPreset,
} from "@/src/lib/contentLabPresets";
import { getLabVisual } from "@/src/lib/labVisualAssets";
import { loadVideoLabJobs, probeImageFile, saveMediaBlob, saveVideoLabJobs } from "@/src/lib/storage";
import { STOCK_PHOTOS } from "@/src/lib/templates";
import { getColorFilterCss } from "@/src/lib/videoFx";
import {
  newId,
  type ContentLabVideoJob,
  type ContentLabVideoShot,
  type EcosystemChannelKey,
  type EcosystemProject,
  type LicensedAsset,
  type StudioProject,
  type VirtualModel,
} from "@/src/lib/types";

function CameraGlyph({ glyph }: { glyph: CameraMotionPreset["glyph"] }) {
  const stroke = "currentColor";
  switch (glyph) {
    case "zoom-in":
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <rect x="2" y="2" width="24" height="16" rx="2" strokeOpacity="0.4" />
          <rect x="8" y="6" width="12" height="8" rx="1" />
          <path d="M5 4l3 2M23 4l-3 2M5 16l3-2M23 16l-3-2" strokeLinecap="round" />
        </svg>
      );
    case "dolly-out":
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <rect x="2" y="2" width="24" height="16" rx="2" />
          <rect x="9" y="6.5" width="10" height="7" rx="1" strokeOpacity="0.45" />
          <path d="M9 6.5L5 3.5M19 6.5L23 3.5M9 13.5L5 16.5M19 13.5L23 16.5" strokeLinecap="round" />
        </svg>
      );
    case "orbit":
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <ellipse cx="14" cy="11" rx="10" ry="5" strokeDasharray="3 2" />
          <circle cx="14" cy="9" r="2.5" fill="currentColor" />
          <path d="M21 7.5l2.8 1.4-2.2 2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "fpv":
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <path d="M3 16C7 6 15 15 24 4" strokeLinecap="round" />
          <path d="M19.5 4H24v4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "bullet":
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <path d="M4 13a10 7 0 0 0 20 0" strokeDasharray="2.5 2" />
          <circle cx="14" cy="10" r="3" />
          <path d="M14 2v3M6 5l2 2M22 5l-2 2" strokeLinecap="round" />
        </svg>
      );
    case "whip":
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <path d="M3 6h14M6 10h19M4 14h12" strokeLinecap="round" />
          <path d="M21 7l4 3-4 3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "handheld":
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <path d="M3 11l4-3 4 5 5-7 4 6 5-3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "push":
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <path d="M14 17V4" strokeLinecap="round" />
          <path d="M9.5 8.5L14 4l4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 17h16" strokeOpacity="0.4" strokeLinecap="round" />
        </svg>
      );
    case "low":
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <path d="M4 17h20" strokeOpacity="0.4" strokeLinecap="round" />
          <path d="M14 16L6 5h16L14 16z" strokeLinejoin="round" />
        </svg>
      );
    case "rack":
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <circle cx="9" cy="10" r="4" strokeOpacity="0.4" />
          <circle cx="19" cy="10" r="4" />
          <circle cx="19" cy="10" r="1.2" fill="currentColor" />
        </svg>
      );
    case "static":
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <rect x="6" y="4" width="16" height="10" rx="1.5" />
          <path d="M14 14v4M10 18h8" strokeLinecap="round" />
        </svg>
      );
    case "crane":
    default:
      return (
        <svg viewBox="0 0 28 20" className="h-4 w-6" fill="none" stroke={stroke} strokeWidth="1.6">
          <path d="M6 17V10L21 4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="21" cy="4" r="2" fill="currentColor" />
          <path d="M3 17h10" strokeOpacity="0.4" strokeLinecap="round" />
        </svg>
      );
  }
}

const CHANNELS: { id: EcosystemChannelKey; label: string }[] = [
  { id: "tiktok", label: "TikTok" },
  { id: "instagram", label: "Instagram" },
  { id: "youtube", label: "YouTube" },
  { id: "facebook", label: "Facebook" },
  { id: "website", label: "Website" },
  { id: "twitter", label: "X" },
];

export function VideoContentLab({
  ecosystems,
  licensedAssets,
  models,
  onCreateProject,
  onSyncProjectsBatch,
  onRequestSaveTemplate,
  onNotify,
}: {
  ecosystems: EcosystemProject[];
  licensedAssets: LicensedAsset[];
  models: VirtualModel[];
  onCreateProject: (proj: StudioProject) => void;
  onSyncProjectsBatch: (projs: StudioProject[], message: string) => void;
  onRequestSaveTemplate: (proj: StudioProject) => void;
  onNotify: (msg: string) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [aspect, setAspect] = useState<"9:16" | "1:1" | "16:9">("9:16");
  const [engineId, setEngineId] = useState<string>(VIDEO_MODEL_ENGINES[0].id);
  const [cameraPresetId, setCameraPresetId] = useState<string>(CAMERA_MOTION_PRESETS[0].id);
  const [stylePresetId, setStylePresetId] = useState<string>(VIDEO_STYLE_PRESETS[0].id);
  const [duration, setDuration] = useState<number>(12);
  const [motionIntensity, setMotionIntensity] = useState<number>(7);
  const [audioMood, setAudioMood] = useState<string>(AUDIO_MOOD_OPTIONS[0]);
  const [seed, setSeed] = useState<string>(() => String(Math.floor(100000 + Math.random() * 899999)));

  const [targetEcoId, setTargetEcoId] = useState<string>(ecosystems[0]?.id || "");
  const [syncAllProjects, setSyncAllProjects] = useState<boolean>(false);
  const [channel, setChannel] = useState<EcosystemChannelKey>("tiktok");

  const [referenceSrc, setReferenceSrc] = useState<string>("");
  const [referenceName, setReferenceName] = useState<string>("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [modelModalOpen, setModelModalOpen] = useState(false);
  const [canvasTab, setCanvasTab] = useState<"monitor" | "explore">("monitor");

  const [jobs, setJobs] = useState<ContentLabVideoJob[]>(() => loadVideoLabJobs());
  const [activeJobId, setActiveJobId] = useState<string>(() => loadVideoLabJobs()[0]?.id || "");
  const [historyFilter, setHistoryFilter] = useState<"all" | "9:16" | "1:1" | "16:9">("all");
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Storyboard monitor playback state
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [previewAspect, setPreviewAspect] = useState<"9:16" | "1:1" | "16:9">("9:16");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeJob = useMemo(
    () => jobs.find((j) => j.id === activeJobId) || jobs[0] || null,
    [jobs, activeJobId]
  );

  useEffect(() => {
    if (activeJob) {
      setPreviewAspect(activeJob.aspect);
      setActiveShotIdx(0);
      setPlaying(false);
    }
  }, [activeJob?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync live output preview aspect when user changes format before/without locking a job
  useEffect(() => {
    if (!activeJob) {
      setPreviewAspect(aspect);
    }
  }, [aspect, activeJob]);

  // Auto-advance storyboard preview
  useEffect(() => {
    if (!playing || !activeJob || activeJob.shots.length === 0) return;
    const shot = activeJob.shots[activeShotIdx] || activeJob.shots[0];
    const ms = Math.max(1800, Math.min(8000, (Number(shot?.duration) || 3) * 1000));
    const timer = window.setTimeout(() => {
      setActiveShotIdx((prev) => (prev + 1) % activeJob.shots.length);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [playing, activeShotIdx, activeJob]);

  const activeEngine = VIDEO_MODEL_ENGINES.find((e) => e.id === engineId) || VIDEO_MODEL_ENGINES[0];
  const activeCamera =
    CAMERA_MOTION_PRESETS.find((c) => c.id === cameraPresetId) || CAMERA_MOTION_PRESETS[0];
  const activeStyle =
    VIDEO_STYLE_PRESETS.find((s) => s.id === stylePresetId) || VIDEO_STYLE_PRESETS[0];

  const handleSelectVideoStyle = (
    st: (typeof VIDEO_STYLE_PRESETS)[number],
    alsoApplyPrompt = false
  ) => {
    setStylePresetId(st.id);
    if (alsoApplyPrompt) {
      setEngineId(st.recommendedEngine);
      setPrompt(st.samplePrompt);
      onNotify(`Estética "${st.label}" y escena cargadas.`);
    }
  };

  const handleUploadRef = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dims = await probeImageFile(file);
      const saved = await saveMediaBlob(file, {
        name: file.name,
        kind: "image",
        mimeType: file.type || "image/png",
        width: dims.width,
        height: dims.height,
      });
      setReferenceSrc(saved.src);
      setReferenceName(file.name);
      setPickerOpen(false);
      onNotify("Referencia visual cargada para Video Content Lab.");
    } catch {
      onNotify("No se pudo leer la imagen.");
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) {
      setErrorMsg("Escribe qué video quieres dirigir antes de generar.");
      return;
    }

    setGenerating(true);
    setErrorMsg(null);
    const targetEco = ecosystems.find((x) => x.id === targetEcoId);

    try {
      const res = await fetch("/api/ai/content-lab/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: cleanPrompt,
          aspect,
          engineLabel: activeEngine.label,
          engineSyntax: activeEngine.syntaxHint,
          cameraLabel: activeCamera.label,
          cameraCue: activeCamera.promptCue,
          styleLabel: activeStyle.label,
          duration,
          motionIntensity,
          audioMood,
          referenceName: referenceName || undefined,
          ecosystemName: syncAllProjects ? "Todos los proyectos" : targetEco?.name,
          channel,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "No se pudo generar el plan cinematográfico.");
      }

      const rawShots = Array.isArray(data.shots) ? data.shots : [];
      const shots: ContentLabVideoShot[] = rawShots.map((s: Partial<ContentLabVideoShot>, i: number) => ({
        index: Number(s.index) || i + 1,
        title: String(s.title || `Escena ${i + 1}`),
        duration: Math.max(2, Math.min(15, Number(s.duration) || 3)),
        caption: String(s.caption || data.hook || cleanPrompt),
        visualPrompt: String(s.visualPrompt || data.masterPrompt || cleanPrompt),
        cameraAction: String(s.cameraAction || activeCamera.label),
        transition: (s.transition || "fade") as ContentLabVideoShot["transition"],
        effect: (s.effect || "none") as ContentLabVideoShot["effect"],
        colorFilter: String(s.colorFilter || "cinema"),
        overlay: (s.overlay || "progress-bar") as ContentLabVideoShot["overlay"],
        soundCue: String(s.soundCue || audioMood),
      }));

      const newJob: ContentLabVideoJob = {
        id: newId(),
        prompt: cleanPrompt,
        aspect,
        engineId: activeEngine.id,
        engineLabel: activeEngine.label,
        cameraPresetId: activeCamera.id,
        stylePresetId: activeStyle.id,
        duration,
        motionIntensity,
        audioMood,
        seed,
        referenceSrc: referenceSrc || undefined,
        referenceName: referenceName || undefined,
        ecosystemId: syncAllProjects ? undefined : targetEcoId || undefined,
        syncAllProjects,
        channel,
        title: String(data.title || cleanPrompt.slice(0, 42)),
        hook: String(data.hook || ""),
        masterPrompt: String(data.masterPrompt || cleanPrompt),
        negativePrompt: String(data.negativePrompt || "blurry, watermark, distorted"),
        lightingRecipe: String(data.lightingRecipe || ""),
        aspectNotes: {
          vertical: String(data.aspectNotes?.vertical || "Encuadre 9:16 centrado en zona segura."),
          square: String(data.aspectNotes?.square || "Composición 1:1 equilibrada."),
          horizontal: String(data.aspectNotes?.horizontal || "Plano panorámico 16:9 con aire lateral."),
        },
        shots,
        palette: Array.isArray(data.palette) && data.palette.length >= 2 ? data.palette : ["#E8452C", "#F2B632", "#121318"],
        createdAt: Date.now(),
      };

      const next = [newJob, ...jobs].slice(0, 30);
      setJobs(next);
      saveVideoLabJobs(next);
      setActiveJobId(newJob.id);
      setPreviewAspect(aspect);
      setActiveShotIdx(0);
      setPlaying(true);
      setCanvasTab("monitor");
      onNotify(`Storyboard "${newJob.title}" listo en Content Lab.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error inesperado al generar.";
      setErrorMsg(msg);
    } finally {
      setGenerating(false);
    }
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedKey(key);
      onNotify("Copiado al portapapeles.");
      window.setTimeout(() => setCopiedKey(null), 1600);
    });
  };

  const handleOpenInEditor = (job: ContentLabVideoJob, fmt: "9:16" | "1:1" | "16:9") => {
    const ecoId = syncAllProjects ? ecosystems[0]?.id : targetEcoId || job.ecosystemId;
    const proj = buildVideoProjectFromLabJob(job, fmt, ecoId, channel);
    onCreateProject(proj);
    onNotify(`Video ${fmt} abierto en el editor.`);
  };

  const handleBatchAllFormats = (job: ContentLabVideoJob) => {
    const formats: ("9:16" | "1:1" | "16:9")[] = ["9:16", "1:1", "16:9"];
    const targetEcos =
      syncAllProjects && ecosystems.length > 0
        ? ecosystems
        : targetEcoId
          ? ecosystems.filter((e) => e.id === targetEcoId)
          : [];

    const created: StudioProject[] = [];
    if (targetEcos.length > 0) {
      for (const eco of targetEcos) {
        for (const fmt of formats) {
          const ch: EcosystemChannelKey =
            fmt === "9:16" ? "tiktok" : fmt === "16:9" ? "youtube" : "instagram";
          created.push({
            ...buildVideoProjectFromLabJob(job, fmt, eco.id, ch),
            title: `${eco.name} · ${job.title} (${fmt})`,
          });
        }
      }
      onSyncProjectsBatch(
        created,
        `${created.length} videos (9:16, 1:1 y 16:9) creados y sincronizados.`
      );
    } else {
      for (const fmt of formats) {
        created.push(buildVideoProjectFromLabJob(job, fmt));
      }
      onSyncProjectsBatch(created, "Pack de 3 formatos (9:16, 1:1 y 16:9) guardado en Video.");
    }
  };

  const handleSyncSingle = (job: ContentLabVideoJob) => {
    const targetEcos =
      syncAllProjects && ecosystems.length > 0
        ? ecosystems
        : ecosystems.filter((e) => e.id === (targetEcoId || job.ecosystemId));

    if (targetEcos.length === 0) {
      const proj = buildVideoProjectFromLabJob(job, previewAspect);
      onSyncProjectsBatch([proj], "Video guardado en tu espacio local.");
      return;
    }

    const created = targetEcos.map((eco) => ({
      ...buildVideoProjectFromLabJob(job, previewAspect, eco.id, channel),
      title: `${eco.name} · ${job.title} (${previewAspect})`,
    }));

    onSyncProjectsBatch(
      created,
      `Sincronizado con ${targetEcos.length} ${targetEcos.length === 1 ? "proyecto" : "proyectos"} y servidor MCP.`
    );
  };

  const handleDeleteJob = (id: string) => {
    const next = jobs.filter((j) => j.id !== id);
    setJobs(next);
    saveVideoLabJobs(next);
    if (activeJobId === id) {
      setActiveJobId(next[0]?.id || "");
    }
    onNotify("Toma eliminada del historial.");
  };

  const visibleJobs =
    historyFilter === "all" ? jobs : jobs.filter((j) => j.aspect === historyFilter);

  const currentShot = activeJob?.shots[activeShotIdx] || activeJob?.shots[0] || null;
  const monitorRatioClass =
    previewAspect === "9:16"
      ? "aspect-[9/16] max-h-[460px] w-auto"
      : previewAspect === "1:1"
        ? "aspect-square max-h-[420px] w-auto"
        : "aspect-video w-full max-w-[680px]";

  return (
    <div className="space-y-6 pb-10">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUploadRef}
      />

      {/* Top Studio Header Strip */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">
            Content Lab
          </h2>
          <p className="text-xs text-muted-foreground">
            Dirección cinematográfica para video vertical (9:16), cuadrado (1:1) y horizontal (16:9). Motor IA activo (gemini-helium) + prompts calibrados para Wan, LTX, Hunyuan, Kling y Veo.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
          <span>{jobs.length} tomas guardadas</span>
          <span aria-hidden="true">·</span>
          <span>{ecosystems.length} ecosistemas disponibles</span>
        </div>
      </div>

      {/* Main Split Workspace: All Functions (Left) + Output Canvas (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr] lg:items-start">
        {/* Left Director Rail — sticky scrollable panel with pinned Generate action */}
        <form
          onSubmit={handleGenerate}
          className="flex flex-col overflow-hidden rounded-xl border border-border bg-card lg:sticky lg:top-4 lg:max-h-[calc(100vh-110px)]"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <span className="text-xs font-bold text-foreground">Controles de creación</span>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {ASPECT_DIMENSIONS[aspect].width}×{ASPECT_DIMENSIONS[aspect].height}
            </span>
          </div>

          <div className="flex flex-col gap-4 overflow-y-auto p-4">
            {/* 1. Aspect Ratio Switcher */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">Formato</span>
                <span className="text-[11px] text-muted-foreground">
                  {aspect === "9:16" ? "Reels / TikTok" : aspect === "1:1" ? "Feed cuadrado" : "YouTube / Web"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["9:16", "1:1", "16:9"] as const).map((fmt) => {
                  const active = aspect === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => {
                        setAspect(fmt);
                        setPreviewAspect(fmt);
                      }}
                      className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-center transition-colors ${
                        active
                          ? "border-brand bg-brand/10 text-foreground"
                          : "border-border bg-elevated/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span
                        className={`block rounded-[3px] border-2 ${
                          active ? "border-brand bg-brand/20" : "border-current opacity-60"
                        } ${fmt === "9:16" ? "h-4.5 w-2.5" : fmt === "1:1" ? "h-3.5 w-3.5" : "h-2.5 w-4.5"}`}
                      />
                      <span className="font-mono text-[10px] font-semibold leading-none whitespace-nowrap">
                        {fmt}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Prompt / Script */}
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">Guión o escena</span>
                <button
                  type="button"
                  onClick={() => {
                    setPrompt(activeStyle.samplePrompt);
                    setErrorMsg(null);
                  }}
                  className="text-[11px] font-medium text-brand hover:underline whitespace-nowrap"
                >
                  Usar ejemplo
                </button>
              </div>
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ej: Comercial rápido de audífonos inalámbricos negros sobre mesa de concreto, gotas de agua en cámara lenta, cierre con precio flash y garantía…"
                className="w-full resize-none rounded-lg border border-border bg-elevated/70 p-3 text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-brand"
              />
            </label>

            {/* 3. Reference Image / Model */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  Imagen / modelo ancla
                </span>
                {referenceSrc && (
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceSrc("");
                      setReferenceName("");
                    }}
                    className="text-[11px] text-muted-foreground hover:text-danger"
                  >
                    Quitar
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                {referenceSrc ? (
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-stage">
                    <ResolvedImage
                      src={referenceSrc}
                      alt={referenceName || "Referencia"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-border-strong bg-elevated/50 text-muted-foreground">
                    <ImagePlus className="size-4" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-medium text-foreground">
                    {referenceName || "Opcional (Banco o Model Studio)"}
                  </div>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setPickerOpen(true)}
                      className="text-[11px] font-semibold text-brand hover:underline"
                    >
                      Elegir foto
                    </button>
                    <span aria-hidden="true" className="text-[11px] text-muted-foreground">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      Subir PC
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Visual Model Selector Card */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">Modelo de video disponible</span>
                <button
                  type="button"
                  onClick={() => setModelModalOpen(true)}
                  className="text-[11px] font-semibold text-brand hover:underline"
                >
                  Ver {VIDEO_MODEL_ENGINES.length} modelos
                </button>
              </div>
              <button
                type="button"
                onClick={() => setModelModalOpen(true)}
                className="group flex w-full items-center gap-3 overflow-hidden rounded-xl border border-border bg-elevated/70 p-2 text-left transition-colors hover:border-brand/70"
              >
                <div
                  className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br ${getLabVisual(activeEngine.visualKey).gradient}`}
                >
                  <img
                    src={getLabVisual(activeEngine.visualKey).src}
                    alt={activeEngine.label}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-bold text-foreground">
                      {activeEngine.label}
                    </span>
                    <ChevronRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
                  </div>
                  <div className="truncate text-[10px] font-medium text-brand">
                    {activeEngine.tierLabel} · {activeEngine.bestFor}
                  </div>
                  <div className="truncate text-[10px] text-muted-foreground">
                    {activeEngine.visualSignature}
                  </div>
                </div>
              </button>
            </div>

            {/* 5. Visual Style Thumbnails */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">Tipo y estética visual</span>
                <span className="text-[11px] text-muted-foreground">{activeStyle.label}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {VIDEO_STYLE_PRESETS.map((st) => {
                  const active = st.id === stylePresetId;
                  const vis = getLabVisual(st.visualKey);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleSelectVideoStyle(st, false)}
                      title={st.visualDesc}
                      className={`group relative aspect-[16/10] overflow-hidden rounded-lg border text-left transition-all ${
                        active
                          ? "border-brand ring-1 ring-brand/50"
                          : "border-border hover:border-border-strong"
                      }`}
                    >
                      <div className={`h-full w-full bg-gradient-to-br ${vis.gradient}`}>
                        <img
                          src={vis.src}
                          alt={st.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15" />
                      {active && (
                        <span className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-brand text-white shadow">
                          <Check className="size-2.5" />
                        </span>
                      )}
                      <div className="absolute inset-x-0 bottom-0 p-2">
                        <div className="truncate text-[11px] font-bold leading-tight text-white">
                          {st.label}
                        </div>
                        <div className="truncate text-[9px] leading-tight text-white/75">
                          {st.hint}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] leading-snug text-muted-foreground">
                {activeStyle.visualDesc}
              </p>
            </div>

            {/* 6. Camera Motion Grid */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">Movimiento de cámara</span>
                <span className="text-[11px] text-muted-foreground">{activeCamera.label}</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {CAMERA_MOTION_PRESETS.map((cam) => {
                  const active = cam.id === cameraPresetId;
                  return (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => setCameraPresetId(cam.id)}
                      className={`flex flex-col items-center gap-1 rounded-lg border px-1.5 py-2 text-center transition-colors ${
                        active
                          ? "border-brand bg-brand/10 text-brand"
                          : "border-border bg-elevated/50 text-muted-foreground hover:border-border-strong hover:text-foreground"
                      }`}
                    >
                      <CameraGlyph glyph={cam.glyph} />
                      <span className="w-full truncate text-[10px] font-semibold text-foreground">
                        {cam.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 7. Duration & Motion Intensity */}
            <div className="space-y-2.5">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-foreground">Duración</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[5, 8, 12, 15].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDuration(sec)}
                      className={`h-9 rounded-lg border font-mono text-[11px] font-semibold tabular-nums transition-colors ${
                        duration === sec
                          ? "border-brand bg-brand/12 text-brand"
                          : "border-border bg-elevated/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">Intensidad de movimiento</span>
                  <span className="font-mono text-xs text-foreground tabular-nums">
                    {motionIntensity}/10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={motionIntensity}
                  onChange={(e) => setMotionIntensity(Number(e.target.value))}
                  className="studio-slider w-full"
                />
              </div>
            </div>

            {/* 8. Audio & Seed */}
            <div className="grid grid-cols-[1fr_110px] gap-2.5">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-foreground">Ritmo / audio</span>
                <select
                  value={audioMood}
                  onChange={(e) => setAudioMood(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-elevated px-2 text-xs text-foreground outline-none focus:border-brand"
                >
                  {AUDIO_MOOD_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-foreground">Seed</span>
                <div className="flex h-9 items-center overflow-hidden rounded-lg border border-border bg-elevated">
                  <input
                    type="text"
                    value={seed}
                    onChange={(e) => setSeed(e.target.value.replace(/\D/g, "").slice(0, 9))}
                    className="w-full bg-transparent px-2 font-mono text-[11px] text-foreground tabular-nums outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setSeed(String(Math.floor(100000 + Math.random() * 899999)))}
                    title="Semilla aleatoria"
                    className="flex h-full w-8 shrink-0 items-center justify-center border-l border-border text-muted-foreground hover:text-foreground"
                  >
                    <Dices className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 9. Ecosystem Project Routing */}
            <div className="space-y-2 border-t border-border pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">Sincronización a proyecto</span>
                <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={syncAllProjects}
                    onChange={(e) => setSyncAllProjects(e.target.checked)}
                    className="accent-[var(--brand)]"
                  />
                  Todos ({ecosystems.length})
                </label>
              </div>
              <div className="grid grid-cols-[1fr_110px] gap-2">
                <select
                  disabled={syncAllProjects}
                  value={targetEcoId}
                  onChange={(e) => setTargetEcoId(e.target.value)}
                  className="h-9 rounded-lg border border-border bg-elevated px-2 text-xs text-foreground outline-none focus:border-brand disabled:opacity-50"
                >
                  <option value="">Solo espacio Video</option>
                  {ecosystems.map((eco) => (
                    <option key={eco.id} value={eco.id}>
                      {eco.name}
                    </option>
                  ))}
                </select>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as EcosystemChannelKey)}
                  className="h-9 rounded-lg border border-border bg-elevated px-2 text-xs text-foreground outline-none focus:border-brand"
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Pinned Generate Footer inside left rail */}
          <div className="space-y-2 border-t border-border bg-card p-3.5">
            {errorMsg && (
              <div className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
                {errorMsg}
              </div>
            )}
            <button
              type="submit"
              disabled={generating}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Dirigiendo storyboard IA…
                </>
              ) : (
                <>
                  <Wand2 className="size-4" />
                  Generar toma y storyboard
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right Output Canvas — sticky so the live output stays visible while adjusting controls */}
        <div className="flex flex-col gap-5 lg:sticky lg:top-4 lg:self-start">
          {/* Top Output Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2">
            <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              <Sparkles className="size-3.5 shrink-0 text-brand" />
              <span className="truncate font-semibold text-foreground">
                {activeEngine.label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{activeStyle.label}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{activeCamera.label}</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden font-mono text-[11px] tabular-nums sm:inline">
                {duration}s
              </span>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-border bg-elevated/70 p-0.5">
              <button
                type="button"
                onClick={() => setCanvasTab("monitor")}
                className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  canvasTab === "monitor"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Output {activeJob ? `(${activeJob.shots.length} planos)` : ""}
              </button>
              <button
                type="button"
                onClick={() => setCanvasTab("explore")}
                className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  canvasTab === "explore"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Estilos y modelos
              </button>
            </div>
          </div>

          {generating && canvasTab === "monitor" ? (
            <div className="flex min-h-[440px] flex-col items-center justify-center gap-3 rounded-xl border border-border bg-[#0d0e12] text-white">
              <Loader2 className="size-7 animate-spin text-brand" />
              <p className="text-sm font-semibold">Componiendo planos, cámara y guión…</p>
              <p className="text-xs text-white/60">
                {activeEngine.label} · {aspect} · {activeCamera.label} · {duration}s
              </p>
            </div>
          ) : canvasTab === "monitor" && !activeJob ? (
            /* Live Framing Output Preview before first generation */
            <div className="overflow-hidden rounded-xl border border-border bg-[#0d0e12] text-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white">
                    Vista previa del output
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-white/60 tabular-nums">
                    <span>{ASPECT_DIMENSIONS[aspect].width}×{ASPECT_DIMENSIONS[aspect].height}</span>
                    <span aria-hidden="true">·</span>
                    <span>{duration}s</span>
                    <span aria-hidden="true">·</span>
                    <span>Intensidad {motionIntensity}/10</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-0.5">
                  {(["9:16", "1:1", "16:9"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => {
                        setAspect(fmt);
                        setPreviewAspect(fmt);
                      }}
                      className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        aspect === fmt
                          ? "bg-brand text-white"
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex min-h-[380px] items-center justify-center bg-[#07080b] p-5">
                <div
                  className={`relative flex overflow-hidden rounded-lg border border-white/15 bg-black shadow-2xl transition-all ${monitorRatioClass}`}
                >
                  {referenceSrc ? (
                    <ResolvedImage
                      src={referenceSrc}
                      alt={referenceName || "Referencia"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className={`h-full w-full bg-gradient-to-br ${getLabVisual(activeStyle.visualKey).gradient}`}
                    >
                      <img
                        src={getLabVisual(activeStyle.visualKey).src}
                        alt={activeStyle.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover opacity-85"
                      />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/35" />

                  <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-3 font-mono text-[10px] text-white/80 tabular-nums">
                    <span>{activeEngine.label}</span>
                    <span>{aspect} · {duration}s</span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-4 text-left">
                    <div className="text-[10px] font-medium text-white/75">
                      {activeStyle.label} · {activeCamera.label}
                    </div>
                    <p className="line-clamp-3 text-sm font-bold leading-snug text-white drop-shadow-md sm:text-base">
                      {prompt.trim() || "Escribe tu guión a la izquierda y pulsa Generar para ver el storyboard y los planos aquí."}
                    </p>
                    <div className="text-[10px] text-white/65">
                      Audio: {audioMood}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#101218] px-4 py-3">
                <p className="text-xs text-white/65">
                  Todos los controles de la izquierda actualizan este encuadre en vivo antes de generar.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPrompt(activeStyle.samplePrompt);
                      setErrorMsg(null);
                    }}
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/15 whitespace-nowrap"
                  >
                    <Sparkles className="size-3.5 text-brand" />
                    Cargar guión de ejemplo
                  </button>
                  <button
                    type="button"
                    onClick={() => setCanvasTab("explore")}
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-white/85 transition-colors hover:bg-white/12 whitespace-nowrap"
                  >
                    Explorar estilos y modelos
                  </button>
                </div>
              </div>
            </div>
          ) : canvasTab === "explore" ? (
            <div className="space-y-6 rounded-2xl border border-border bg-[#0b0c10] p-5 text-white">
              {/* Available Video Model Showcase */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold tracking-tight text-white">
                      Modelos de video disponibles
                    </h3>
                    <p className="text-xs text-white/60">
                      Selecciona el motor cinematográfico que calibrará física de cámara, grano y ritmo del storyboard.
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-white/55 tabular-nums">
                    {VIDEO_MODEL_ENGINES.length} motores
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
                  {VIDEO_MODEL_ENGINES.map((eng) => {
                    const selected = eng.id === engineId;
                    const vis = getLabVisual(eng.visualKey);
                    return (
                      <button
                        key={eng.id}
                        type="button"
                        onClick={() => {
                          setEngineId(eng.id);
                          onNotify(`Motor de video "${eng.label}" seleccionado.`);
                        }}
                        className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all ${
                          selected
                            ? "border-brand bg-white/[0.06] ring-1 ring-brand/40"
                            : "border-white/10 bg-white/[0.025] hover:border-white/30"
                        }`}
                      >
                        <div
                          className={`relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br ${vis.gradient}`}
                        >
                          <img
                            src={vis.src}
                            alt={eng.label}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/25 to-transparent" />
                          <span className="absolute bottom-2 left-2.5 right-2.5 truncate text-[10px] font-medium text-white/80">
                            {eng.tierLabel} · hasta {eng.maxDuration}s
                          </span>
                          {selected && (
                            <span className="absolute top-2 right-2 flex size-5 items-center justify-center rounded-full bg-brand text-white shadow">
                              <Check className="size-3" />
                            </span>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col gap-1 p-2.5">
                          <div className="truncate text-xs font-bold text-white">
                            {eng.label}
                          </div>
                          <p className="line-clamp-2 text-[10px] leading-relaxed text-white/65">
                            {eng.visualSignature}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Video Visual Aesthetics Showcase */}
              <div className="space-y-3 border-t border-white/10 pt-5">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold tracking-tight text-white">
                      Estilos visuales y formatos de toma
                    </h3>
                    <p className="text-xs text-white/60">
                      Haz clic en una estética visual para seleccionarla junto con su motor recomendado y un guión inicial.
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-white/55 tabular-nums">
                    {VIDEO_STYLE_PRESETS.length} estéticas
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {VIDEO_STYLE_PRESETS.map((st) => {
                    const selected = st.id === stylePresetId;
                    const vis = getLabVisual(st.visualKey);
                    const recModel = VIDEO_MODEL_ENGINES.find((m) => m.id === st.recommendedEngine);
                    return (
                      <div
                        key={st.id}
                        className={`group flex flex-col overflow-hidden rounded-xl border transition-all ${
                          selected
                            ? "border-brand bg-white/[0.06] ring-1 ring-brand/40"
                            : "border-white/10 bg-white/[0.025] hover:border-white/30"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectVideoStyle(st, true)}
                          className="relative aspect-video w-full overflow-hidden text-left"
                        >
                          <div className={`h-full w-full bg-gradient-to-br ${vis.gradient}`}>
                            <img
                              src={vis.src}
                              alt={st.label}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/35 to-black/10" />
                          {selected && (
                            <span className="absolute top-2.5 right-2.5 flex size-5 items-center justify-center rounded-full bg-brand text-white shadow">
                              <Check className="size-3" />
                            </span>
                          )}
                          <div className="absolute inset-x-0 bottom-0 space-y-0.5 p-3">
                            <div className="text-xs font-bold text-white">{st.label}</div>
                            <div className="text-[10px] text-white/75">{st.hint}</div>
                          </div>
                        </button>
                        <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                          <p className="text-[11px] leading-relaxed text-white/75">
                            {st.visualDesc}
                          </p>
                          <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2 text-[10px] text-white/55">
                            <span className="truncate">{recModel?.label}</span>
                            <button
                              type="button"
                              onClick={() => handleSelectVideoStyle(st, true)}
                              className="shrink-0 font-semibold text-brand hover:underline"
                            >
                              Usar estética
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            activeJob && (
              <>
                {/* Monitor Card */}
                <div className="overflow-hidden rounded-xl border border-border bg-[#0d0e12] text-white">
                  {/* Monitor Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-white">
                        {activeJob.title}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-white/60 tabular-nums">
                        <span>{activeJob.engineLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeJob.shots.length} planos</span>
                        <span aria-hidden="true">·</span>
                        <span>Seed {activeJob.seed}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-0.5">
                      {(["9:16", "1:1", "16:9"] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setPreviewAspect(fmt)}
                          className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            previewAspect === fmt
                              ? "bg-brand text-white"
                              : "text-white/70 hover:text-white"
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Viewport Stage */}
                  <div className="flex min-h-[320px] items-center justify-center bg-[#07080b] p-5">
                    <div
                      className={`relative flex overflow-hidden rounded-lg border border-white/15 bg-black shadow-2xl transition-all ${monitorRatioClass}`}
                    >
                      {activeJob.referenceSrc ? (
                        <ResolvedImage
                          src={activeJob.referenceSrc}
                          alt={activeJob.title}
                          className={`h-full w-full object-cover transition-transform duration-[2200ms] ease-out ${
                            playing ? "scale-110" : "scale-100"
                          }`}
                          style={{ filter: getColorFilterCss(currentShot?.colorFilter) }}
                        />
                      ) : (
                        <div
                          className="h-full w-full"
                          style={{
                            background: `radial-gradient(circle at ${activeShotIdx % 2 === 0 ? "28% 25%" : "72% 30%"}, ${activeJob.palette[0] || "#E8452C"}55, ${activeJob.palette[2] || "#121318"} 62%, #07080b 100%)`,
                          }}
                        />
                      )}

                      {/* Measured Scrim */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/35" />

                      {/* Top safe zone label */}
                      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-3 text-[10px] font-mono text-white/80 tabular-nums">
                        <span>
                          Plano {activeShotIdx + 1}/{activeJob.shots.length}
                        </span>
                        <span>{previewAspect} · {currentShot?.duration || 3}s</span>
                      </div>

                      {/* Live Caption Overlay */}
                      <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-4 text-left">
                        <div className="text-[10px] font-medium text-white/75">
                          {currentShot?.cameraAction} · {currentShot?.transition}
                        </div>
                        <p className="text-base font-extrabold leading-tight text-white drop-shadow-md sm:text-lg">
                          {currentShot?.caption}
                        </p>
                        <div className="text-[10px] text-white/65">
                          {currentShot?.soundCue}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Shot Timeline Strip & Playback Controls */}
                  <div className="space-y-3 border-t border-white/10 bg-[#101218] px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPlaying((p) => !p)}
                        className="flex h-8 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20"
                      >
                        {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                        {playing ? "Pausar" : "Previsualizar"}
                      </button>

                      <div className="flex flex-1 gap-1.5 overflow-x-auto">
                        {activeJob.shots.map((shot, idx) => (
                          <button
                            key={`${shot.index}-${idx}`}
                            type="button"
                            onClick={() => {
                              setActiveShotIdx(idx);
                              setPlaying(false);
                            }}
                            className={`shrink-0 rounded-md border px-2.5 py-1 text-left transition-colors ${
                              activeShotIdx === idx
                                ? "border-brand bg-brand/20 text-white"
                                : "border-white/10 bg-white/5 text-white/70 hover:text-white"
                            }`}
                          >
                            <div className="text-[11px] font-semibold whitespace-nowrap">
                              {idx + 1}. {shot.title}
                            </div>
                            <div className="font-mono text-[10px] opacity-70 tabular-nums">
                              {shot.duration}s · {shot.colorFilter}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Primary Production Actions */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenInEditor(activeJob, previewAspect)}
                        className="flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-hover whitespace-nowrap"
                      >
                        <Film className="size-3.5" />
                        Abrir en editor ({previewAspect})
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBatchAllFormats(activeJob)}
                        className="flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/15 whitespace-nowrap"
                      >
                        <Layers className="size-3.5" />
                        Generar 3 formatos
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSyncSingle(activeJob)}
                        className="flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-white transition-colors hover:bg-white/12 whitespace-nowrap"
                      >
                        <FolderSync className="size-3.5" />
                        Sincronizar a proyecto
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onRequestSaveTemplate(
                            buildVideoProjectFromLabJob(activeJob, previewAspect, targetEcoId || undefined, channel)
                          )
                        }
                        className="flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-white transition-colors hover:bg-white/12 whitespace-nowrap"
                      >
                        <BookmarkPlus className="size-3.5" />
                        Convertir en plantilla
                      </button>
                    </div>
                  </div>
                </div>

                {/* Director Prompt & Multi-Format Notes */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2.5 rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-semibold text-foreground">
                        Prompt maestro ({activeJob.engineLabel})
                      </h3>
                      <button
                        type="button"
                        onClick={() => copyText("master", activeJob.masterPrompt)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
                      >
                        {copiedKey === "master" ? (
                          <Check className="size-3" />
                        ) : (
                          <Copy className="size-3" />
                        )}
                        Copiar
                      </button>
                    </div>
                    <p className="font-mono text-[11px] leading-relaxed text-muted-foreground">
                      {activeJob.masterPrompt}
                    </p>
                    <div className="border-t border-border pt-2 text-[11px] text-muted-foreground">
                      <span className="font-semibold text-foreground">Negativo: </span>
                      {activeJob.negativePrompt}
                    </div>
                    <div className="flex items-center justify-between border-t border-border pt-2">
                      <span className="text-[11px] text-muted-foreground">
                        Iluminación: {activeJob.lightingRecipe}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText("json", JSON.stringify(activeJob, null, 2))
                        }
                        className="text-[11px] font-medium text-muted-foreground hover:text-foreground whitespace-nowrap"
                      >
                        Copiar JSON
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5 rounded-xl border border-border bg-card p-4">
                    <h3 className="text-xs font-semibold text-foreground">
                      Adaptación automática por formato
                    </h3>
                    <div className="space-y-2 text-[11px] text-muted-foreground">
                      <div>
                        <span className="font-mono font-semibold text-foreground">9:16 </span>
                        {activeJob.aspectNotes.vertical}
                      </div>
                      <div className="border-t border-border pt-2">
                        <span className="font-mono font-semibold text-foreground">1:1 </span>
                        {activeJob.aspectNotes.square}
                      </div>
                      <div className="border-t border-border pt-2">
                        <span className="font-mono font-semibold text-foreground">16:9 </span>
                        {activeJob.aspectNotes.horizontal}
                      </div>
                    </div>
                    {activeJob.hook && (
                      <div className="border-t border-border pt-2 text-[11px]">
                        <span className="font-semibold text-foreground">Gancho 3s: </span>
                        <span className="text-muted-foreground">“{activeJob.hook}”</span>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )
          )}

          {/* Generation History Gallery */}
          {jobs.length > 0 && (
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">
                  Historial de tomas{" "}
                  <span className="ml-1 font-mono text-xs font-normal text-muted-foreground tabular-nums">
                    {visibleJobs.length}
                  </span>
                </h3>
                <div className="flex items-center gap-1 rounded-lg border border-border bg-elevated/70 p-0.5">
                  {(["all", "9:16", "1:1", "16:9"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setHistoryFilter(f)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                        historyFilter === f
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {f === "all" ? "Todas" : f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {visibleJobs.map((job) => {
                  const active = activeJob?.id === job.id;
                  return (
                    <div
                      key={job.id}
                      className={`group flex items-start justify-between gap-2 rounded-xl border p-3 transition-colors ${
                        active
                          ? "border-brand bg-brand/5"
                          : "border-border bg-card hover:border-border-strong"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveJobId(job.id);
                          setPrompt(job.prompt);
                          setCanvasTab("monitor");
                        }}
                        className="flex min-w-0 flex-1 items-start gap-3 text-left"
                      >
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#0d0e12]">
                          {job.referenceSrc ? (
                            <ResolvedImage
                              src={job.referenceSrc}
                              alt={job.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className="h-full w-full"
                              style={{
                                background: `linear-gradient(135deg, ${job.palette[0] || "#E8452C"}, ${job.palette[2] || "#121318"})`,
                              }}
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-foreground">
                            {job.title}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
                            {job.aspect} · {job.duration}s · {job.shots.length} planos
                          </div>
                          <div className="truncate text-[10px] text-muted-foreground/80">
                            {job.engineLabel}
                          </div>
                        </div>
                      </button>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPrompt(job.prompt);
                            setAspect(job.aspect);
                            setEngineId(job.engineId);
                            setCameraPresetId(job.cameraPresetId);
                            setStylePresetId(job.stylePresetId);
                            setSeed(job.seed);
                            onNotify("Ajustes cargados para re-generar.");
                          }}
                          title="Reutilizar ajustes"
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground"
                        >
                          <RefreshCw className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteJob(job.id)}
                          title="Eliminar toma"
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reference Asset Picker Modal (Banco + Licenciadas + Model Studio) */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setPickerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border-strong bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Elegir imagen o modelo de referencia
                </h3>
                <p className="text-xs text-muted-foreground">
                  Selecciona un ancla desde Model Studio, tu Banco o sube un archivo.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
                >
                  <Upload className="size-3.5" />
                  Subir PC
                </button>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {models.some((m) => m.masterImageSrc) && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-foreground">Model Studio</h4>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {models
                      .filter((m) => m.masterImageSrc)
                      .map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setReferenceSrc(m.masterImageSrc!);
                            setReferenceName(m.name);
                            setPickerOpen(false);
                          }}
                          className="group overflow-hidden rounded-lg border border-border bg-elevated text-left hover:border-brand"
                        >
                          <div className="aspect-square overflow-hidden bg-stage">
                            <ResolvedImage
                              src={m.masterImageSrc!}
                              alt={m.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="truncate px-2 py-1 text-[10px] font-semibold text-foreground">
                            {m.name}
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {licensedAssets.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-foreground">Licenciadas</h4>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {licensedAssets.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setReferenceSrc(a.src);
                          setReferenceName(a.name);
                          setPickerOpen(false);
                        }}
                        className="group overflow-hidden rounded-lg border border-border bg-elevated text-left hover:border-brand"
                      >
                        <div className="aspect-square overflow-hidden bg-stage">
                          <ResolvedImage
                            src={a.src}
                            alt={a.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="truncate px-2 py-1 text-[10px] font-semibold text-foreground">
                          {a.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-foreground">Banco local</h4>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {STOCK_PHOTOS.map((p) => (
                    <button
                      key={p.src}
                      type="button"
                      onClick={() => {
                        setReferenceSrc(p.src);
                        setReferenceName(p.label);
                        setPickerOpen(false);
                      }}
                      className="group overflow-hidden rounded-lg border border-border bg-elevated text-left hover:border-brand"
                    >
                      <div className="aspect-square overflow-hidden bg-stage">
                        <ResolvedImage
                          src={p.src}
                          alt={p.label}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="truncate px-2 py-1 text-[10px] font-semibold text-foreground">
                        {p.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Higgsfield Video Model Selector Modal */}
      {modelModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setModelModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0e1015] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Layers className="size-5 text-brand" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    Modelos visuales de video
                  </h3>
                  <p className="text-xs text-white/65">
                    Elige el motor que definirá el movimiento, textura y lenguaje cinematográfico del storyboard.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModelModalOpen(false)}
                className="flex size-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2 lg:grid-cols-3">
              {VIDEO_MODEL_ENGINES.map((eng) => {
                const selected = eng.id === engineId;
                const vis = getLabVisual(eng.visualKey);
                return (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => {
                      setEngineId(eng.id);
                      setModelModalOpen(false);
                      onNotify(`Modelo de video "${eng.label}" activo.`);
                    }}
                    className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all ${
                      selected
                        ? "border-brand bg-white/[0.08] ring-1 ring-brand/50"
                        : "border-white/10 bg-white/[0.03] hover:border-white/30"
                    }`}
                  >
                    <div
                      className={`relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br ${vis.gradient}`}
                    >
                      <img
                        src={vis.src}
                        alt={eng.label}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/25 to-transparent" />
                      {selected && (
                        <span className="absolute top-2.5 right-2.5 flex size-6 items-center justify-center rounded-full bg-brand text-white shadow">
                          <Check className="size-3.5" />
                        </span>
                      )}
                      <div className="absolute bottom-2.5 left-3 right-3 text-[11px] font-semibold text-white/85">
                        {eng.tierLabel} · hasta {eng.maxDuration}s
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col gap-1.5 p-3.5">
                      <div className="text-sm font-bold text-white">{eng.label}</div>
                      <div className="text-[11px] text-white/60">{eng.provider}</div>
                      <p className="text-xs leading-relaxed text-white/80">
                        {eng.strengths}
                      </p>
                      <div className="mt-auto border-t border-white/10 pt-2 text-[10px] text-brand">
                        {eng.visualSignature}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
