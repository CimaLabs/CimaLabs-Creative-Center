import { useMemo, useRef, useState } from "react";
import {
  BookmarkPlus,
  Camera,
  Check,
  ChevronRight,
  Copy,
  Dices,
  FolderSync,
  ImagePlus,
  Layers,
  Loader2,
  Paintbrush,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { ResolvedImage } from "./MediaTag";
import {
  ASPECT_DIMENSIONS,
  IMAGE_LENS_OPTIONS,
  IMAGE_LIGHTING_OPTIONS,
  IMAGE_MODEL_ENGINES,
  IMAGE_STYLE_PRESETS,
  buildImageProjectFromLabVariant,
} from "@/src/lib/contentLabPresets";
import { getLabVisual } from "@/src/lib/labVisualAssets";
import { loadImageLabJobs, probeImageFile, saveImageLabJobs, saveMediaBlob } from "@/src/lib/storage";
import { STOCK_PHOTOS } from "@/src/lib/templates";
import {
  newId,
  type ContentLabAspect,
  type ContentLabImageJob,
  type ContentLabImageVariant,
  type EcosystemChannelKey,
  type EcosystemProject,
  type LicensedAsset,
  type StudioProject,
  type VirtualModel,
} from "@/src/lib/types";

const ASPECT_OPTIONS: ContentLabAspect[] = ["1:1", "4:5", "9:16", "16:9", "1200x630"];

const CHANNELS: { id: EcosystemChannelKey; label: string }[] = [
  { id: "instagram", label: "Instagram" },
  { id: "facebook", label: "Facebook" },
  { id: "website", label: "Website / Blog" },
  { id: "twitter", label: "X / Twitter" },
  { id: "tiktok", label: "TikTok" },
  { id: "youtube", label: "YouTube" },
];

export function ImageLabTab({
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
  const [aspect, setAspect] = useState<ContentLabAspect>("1:1");
  const [engineId, setEngineId] = useState<string>(IMAGE_MODEL_ENGINES[0].id);
  const [stylePresetId, setStylePresetId] = useState<string>(IMAGE_STYLE_PRESETS[0].id);
  const [lensId, setLensId] = useState<string>("50mm");
  const [lightingId, setLightingId] = useState<string>("softbox");
  const [variantCount, setVariantCount] = useState<2 | 4>(4);
  const [seed, setSeed] = useState<string>(() => String(Math.floor(100000 + Math.random() * 899999)));

  const [targetEcoId, setTargetEcoId] = useState<string>(ecosystems[0]?.id || "");
  const [channel, setChannel] = useState<EcosystemChannelKey>("instagram");

  const [referenceSrc, setReferenceSrc] = useState<string>("");
  const [referenceName, setReferenceName] = useState<string>("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [modelModalOpen, setModelModalOpen] = useState(false);
  const [canvasTab, setCanvasTab] = useState<"results" | "explore">(() =>
    loadImageLabJobs().length > 0 ? "results" : "explore"
  );

  const [jobs, setJobs] = useState<ContentLabImageJob[]>(() => loadImageLabJobs());
  const [activeJobId, setActiveJobId] = useState<string>(() => loadImageLabJobs()[0]?.id || "");
  const [historyFilter, setHistoryFilter] = useState<"all" | ContentLabAspect>("all");
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeJob = useMemo(
    () => jobs.find((j) => j.id === activeJobId) || jobs[0] || null,
    [jobs, activeJobId]
  );

  const activeEngine = IMAGE_MODEL_ENGINES.find((e) => e.id === engineId) || IMAGE_MODEL_ENGINES[0];
  const activeStyle =
    IMAGE_STYLE_PRESETS.find((s) => s.id === stylePresetId) || IMAGE_STYLE_PRESETS[0];
  const activeLens = IMAGE_LENS_OPTIONS.find((l) => l.id === lensId) || IMAGE_LENS_OPTIONS[2];
  const activeLight =
    IMAGE_LIGHTING_OPTIONS.find((l) => l.id === lightingId) || IMAGE_LIGHTING_OPTIONS[0];

  const handleSelectStylePreset = (
    st: (typeof IMAGE_STYLE_PRESETS)[number],
    alsoApplyPrompt = false
  ) => {
    setStylePresetId(st.id);
    setLensId(st.defaultLensId);
    setLightingId(st.defaultLightingId);
    if (alsoApplyPrompt) {
      setEngineId(st.recommendedEngine);
      setPrompt(st.samplePrompt);
      onNotify(`Estilo "${st.label}" y prompt cargados.`);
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
      onNotify("Imagen de referencia lista.");
    } catch {
      onNotify("No se pudo leer la imagen.");
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) {
      setErrorMsg("Describe el producto, escena o campaña que quieres generar.");
      return;
    }

    setGenerating(true);
    setErrorMsg(null);
    const targetEco = ecosystems.find((x) => x.id === targetEcoId);

    try {
      const res = await fetch("/api/ai/content-lab/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: cleanPrompt,
          aspect,
          engineLabel: activeEngine.label,
          engineSyntax: activeEngine.syntaxHint,
          styleLabel: activeStyle.label,
          lensLabel: activeLens.label,
          lightingLabel: activeLight.label,
          variantCount,
          referenceName: referenceName || undefined,
          ecosystemName: targetEco?.name,
          channel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "No se pudieron generar las variantes visuales.");
      }

      const rawVariants = Array.isArray(data.variants) ? data.variants : [];
      const variants: ContentLabImageVariant[] = rawVariants.map(
        (v: Partial<ContentLabImageVariant>, idx: number) => ({
          id: String(v.id || `var-${idx + 1}`),
          label: String(v.label || `Concepto ${idx + 1}`),
          headline: String(v.headline || cleanPrompt.slice(0, 38)),
          subtitle: String(v.subtitle || ""),
          cta: String(v.cta || "Ver más"),
          caption: String(v.caption || ""),
          altText: String(v.altText || cleanPrompt),
          slug: String(v.slug || `concepto-${idx + 1}`),
          imagePrompt: String(v.imagePrompt || cleanPrompt),
          negativePrompt: String(v.negativePrompt || "blurry, watermark, distorted"),
          cameraSpec: String(v.cameraSpec || activeLens.label),
          lightingSpec: String(v.lightingSpec || activeLight.label),
          composition: String(v.composition || "Balanced commercial framing"),
          palette:
            Array.isArray(v.palette) && v.palette.length >= 2
              ? v.palette
              : ["#E8452C", "#F2B632", "#121318", "#F6F4EF"],
        })
      );

      const newJob: ContentLabImageJob = {
        id: newId(),
        prompt: cleanPrompt,
        aspect,
        engineId: activeEngine.id,
        engineLabel: activeEngine.label,
        stylePresetId: activeStyle.id,
        lensId,
        lightingId,
        seed,
        referenceSrc: referenceSrc || undefined,
        referenceName: referenceName || undefined,
        ecosystemId: targetEcoId || undefined,
        channel,
        variants,
        createdAt: Date.now(),
      };

      const next = [newJob, ...jobs].slice(0, 30);
      setJobs(next);
      saveImageLabJobs(next);
      setActiveJobId(newJob.id);
      setCanvasTab("results");
      onNotify(`${variants.length} conceptos creados en Image Lab.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error inesperado al generar.");
    } finally {
      setGenerating(false);
    }
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedKey(key);
      onNotify("Prompt copiado.");
      window.setTimeout(() => setCopiedKey(null), 1600);
    });
  };

  const handleSyncVariant = (job: ContentLabImageJob, variant: ContentLabImageVariant) => {
    const ecoId = targetEcoId || job.ecosystemId;
    const eco = ecosystems.find((x) => x.id === ecoId);
    const proj = buildImageProjectFromLabVariant(job, variant, ecoId, channel);
    if (eco) {
      proj.title = `${eco.name} · ${variant.label} (${job.aspect})`;
      onSyncProjectsBatch([proj], `Enviado y sincronizado con "${eco.name}" (${channel}) y MCP.`);
    } else {
      onSyncProjectsBatch([proj], `Guardado en Diseño como "${proj.title}".`);
    }
  };

  const handleSyncAllVariants = (job: ContentLabImageJob) => {
    const ecoId = targetEcoId || job.ecosystemId;
    const eco = ecosystems.find((x) => x.id === ecoId);
    const projs = job.variants.map((v) => {
      const p = buildImageProjectFromLabVariant(job, v, ecoId, channel);
      if (eco) p.title = `${eco.name} · ${v.label}`;
      return p;
    });
    onSyncProjectsBatch(
      projs,
      eco
        ? `${projs.length} diseños sincronizados con "${eco.name}" y servidor MCP.`
        : `${projs.length} diseños guardados en tu galería.`
    );
  };

  const handleDeleteJob = (id: string) => {
    const next = jobs.filter((j) => j.id !== id);
    setJobs(next);
    saveImageLabJobs(next);
    if (activeJobId === id) setActiveJobId(next[0]?.id || "");
    onNotify("Lote eliminado del historial.");
  };

  const visibleJobs =
    historyFilter === "all" ? jobs : jobs.filter((j) => j.aspect === historyFilter);

  const previewAspectClass = (fmt: ContentLabAspect) => {
    switch (fmt) {
      case "9:16":
        return "aspect-[9/14]";
      case "4:5":
        return "aspect-[4/5]";
      case "16:9":
        return "aspect-video";
      case "1200x630":
        return "aspect-[1200/630]";
      case "1:1":
      default:
        return "aspect-square";
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUploadRef}
      />

      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Image Lab
          </h1>
          <p className="text-sm text-muted-foreground">
            Estudio generativo de dirección de arte para campañas, e-commerce, posts y portadas. Convierte cada concepto en plantilla reutilizable o envíalo sincronizado a tus proyectos.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
          <span>{jobs.length} lotes guardados</span>
          <span aria-hidden="true">·</span>
          <span>Motor IA activo (gemini-helium)</span>
        </div>
      </div>

      {/* Main Split Workspace: All Functions (Left) + Output Canvas (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr] lg:items-start">
        {/* Left Art Direction Rail */}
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
          {/* Format Grid */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">Formato</span>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {ASPECT_DIMENSIONS[aspect].width}×{ASPECT_DIMENSIONS[aspect].height}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {ASPECT_OPTIONS.map((fmt) => {
                const active = aspect === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setAspect(fmt)}
                    className={`rounded-lg border px-1 py-2 text-center font-mono text-[10px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? "border-brand bg-brand/12 text-brand"
                        : "border-border bg-elevated/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {ASPECT_DIMENSIONS[fmt].short}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-muted-foreground">{ASPECT_DIMENSIONS[aspect].useCase}</p>
          </div>

          {/* Prompt */}
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-foreground">Prompt o concepto</span>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ej: Sérum facial en frasco ámbar sobre piedra travertino con gotas de agua, estética lujo minimalista para campaña de lanzamiento…"
              className="w-full resize-none rounded-lg border border-border bg-elevated/70 p-3 text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-brand"
            />
          </label>

          {/* Reference Photo / Virtual Model */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">Imagen / modelo ancla</span>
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
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-stage">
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

          {/* Visual Model Selector Card */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">Modelo visual disponible</span>
              <button
                type="button"
                onClick={() => setModelModalOpen(true)}
                className="text-[11px] font-semibold text-brand hover:underline"
              >
                Ver {IMAGE_MODEL_ENGINES.length} modelos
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

          {/* Visual Image Types / Style Presets (Higgsfield Thumbnail Grid) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">
                Tipo de imagen y estilo
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">
                {activeStyle.label}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {IMAGE_STYLE_PRESETS.map((st) => {
                const active = stylePresetId === st.id;
                const vis = getLabVisual(st.visualKey);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleSelectStylePreset(st, false)}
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

          {/* Lens & Lighting */}
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-foreground">Óptica</span>
              <select
                value={lensId}
                onChange={(e) => setLensId(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-elevated px-2 text-xs text-foreground outline-none focus:border-brand"
              >
                {IMAGE_LENS_OPTIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label} · {l.desc}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-foreground">Iluminación</span>
              <select
                value={lightingId}
                onChange={(e) => setLightingId(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-elevated px-2 text-xs text-foreground outline-none focus:border-brand"
              >
                {IMAGE_LIGHTING_OPTIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Variant Count & Seed */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <span className="block text-xs font-semibold text-foreground">Variantes</span>
              <div className="grid grid-cols-2 gap-1">
                {([2, 4] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setVariantCount(cnt)}
                    className={`h-9 rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${
                      variantCount === cnt
                        ? "border-brand bg-brand/12 text-brand"
                        : "border-border bg-elevated/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cnt} piezas
                  </button>
                ))}
              </div>
            </div>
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

          {/* Destination Ecosystem Sync */}
          <div className="space-y-2 border-t border-border pt-3">
            <span className="block text-xs font-semibold text-foreground">
              Sincronización a proyecto
            </span>
            <div className="grid grid-cols-[1fr_115px] gap-2">
              <select
                value={targetEcoId}
                onChange={(e) => setTargetEcoId(e.target.value)}
                className="h-9 rounded-lg border border-border bg-elevated px-2 text-xs text-foreground outline-none focus:border-brand"
              >
                <option value="">Solo Diseño</option>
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
                  Creando dirección de arte…
                </>
              ) : (
                <>
                  <Wand2 className="size-4" />
                  Generar {variantCount} conceptos
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right Variant Showcase & Higgsfield Visual Explore Canvas */}
        <div className="flex flex-col gap-5 lg:sticky lg:top-4 lg:self-start">
          {/* Top Canvas Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Sparkles className="size-3.5 text-brand" />
              <span className="font-semibold text-foreground">{activeEngine.label}</span>
              <span aria-hidden="true">·</span>
              <span>{activeStyle.label}</span>
              <span aria-hidden="true">·</span>
              <span>{activeLens.label}</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-border bg-elevated/70 p-0.5">
              <button
                type="button"
                onClick={() => setCanvasTab("explore")}
                className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  canvasTab === "explore" || !activeJob
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Estilos y modelos
              </button>
              <button
                type="button"
                disabled={!activeJob && !generating}
                onClick={() => setCanvasTab("results")}
                className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap disabled:opacity-45 ${
                  canvasTab === "results" && (activeJob || generating)
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Resultados {activeJob ? `(${activeJob.variants.length})` : ""}
              </button>
            </div>
          </div>

          {generating && canvasTab === "results" && !activeJob ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-xl border border-border bg-[#0d0e12] text-white">
              <Loader2 className="size-7 animate-spin text-brand" />
              <p className="text-sm font-semibold">Diseñando variantes visuales…</p>
              <p className="text-xs text-white/60">
                {activeEngine.label} · {aspect} · {activeStyle.label}
              </p>
            </div>
          ) : canvasTab === "explore" || !activeJob ? (
            <div className="space-y-6 rounded-2xl border border-border bg-[#0b0c10] p-5 text-white">
              {/* Available Visual Models Showcase */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold tracking-tight text-white">
                      Modelos de imagen disponibles
                    </h2>
                    <p className="text-xs text-white/60">
                      Elige el motor visual que define textura, fidelidad tipográfica y acabado fotográfico.
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-white/55 tabular-nums">
                    {IMAGE_MODEL_ENGINES.length} motores listos
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
                  {IMAGE_MODEL_ENGINES.map((eng) => {
                    const selected = eng.id === engineId;
                    const vis = getLabVisual(eng.visualKey);
                    return (
                      <button
                        key={eng.id}
                        type="button"
                        onClick={() => {
                          setEngineId(eng.id);
                          onNotify(`Modelo "${eng.label}" seleccionado.`);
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
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                          <span className="absolute bottom-2 left-2.5 right-2.5 truncate text-[10px] font-medium text-white/80">
                            {eng.tierLabel} · {eng.bestFor}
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

              {/* Image Types & Styles Gallery */}
              <div className="space-y-3 border-t border-white/10 pt-5">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold tracking-tight text-white">
                      Tipos de imagen y dirección visual
                    </h2>
                    <p className="text-xs text-white/60">
                      Cada preset ajusta automáticamente óptica, esquema de luz y motor recomendado. Haz clic para aplicar estilo y prompt base.
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-white/55 tabular-nums">
                    {IMAGE_STYLE_PRESETS.length} estilos visuales
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {IMAGE_STYLE_PRESETS.map((st) => {
                    const selected = st.id === stylePresetId;
                    const vis = getLabVisual(st.visualKey);
                    const recLens = IMAGE_LENS_OPTIONS.find((l) => l.id === st.defaultLensId);
                    const recLight = IMAGE_LIGHTING_OPTIONS.find(
                      (l) => l.id === st.defaultLightingId
                    );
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
                          onClick={() => handleSelectStylePreset(st, true)}
                          className="relative aspect-[4/3] w-full overflow-hidden text-left"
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
                            <span className="truncate">
                              {recLens?.label} · {recLight?.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSelectStylePreset(st, true)}
                              className="shrink-0 font-semibold text-brand hover:underline"
                            >
                              Usar
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Optics & Lighting Visual Strip */}
              <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 md:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Camera className="size-3.5 text-brand" />
                    <span>Ópticas y profundidad de campo</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {IMAGE_LENS_OPTIONS.map((l) => {
                      const active = l.id === lensId;
                      return (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setLensId(l.id)}
                          className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                            active
                              ? "border-brand bg-brand/15 text-white"
                              : "border-white/10 bg-white/[0.03] text-white/75 hover:border-white/25 hover:text-white"
                          }`}
                        >
                          <div className="font-mono text-[11px] font-bold">{l.label}</div>
                          <div className="text-[10px] opacity-70">{l.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Sun className="size-3.5 text-brand" />
                    <span>Esquemas de iluminación</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {IMAGE_LIGHTING_OPTIONS.map((l) => {
                      const active = l.id === lightingId;
                      return (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setLightingId(l.id)}
                          className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                            active
                              ? "border-brand bg-brand/15 text-white"
                              : "border-white/10 bg-white/[0.03] text-white/75 hover:border-white/25 hover:text-white"
                          }`}
                        >
                          <span
                            className="size-3 shrink-0 rounded-full border border-white/25"
                            style={{ backgroundColor: l.accent }}
                          />
                          <div className="min-w-0">
                            <div className="truncate text-[11px] font-semibold">{l.label}</div>
                            <div className="truncate text-[10px] opacity-70">{l.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            activeJob && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold text-foreground">
                      {activeJob.prompt}
                    </h2>
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
                      <span>{activeJob.engineLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeJob.aspect}</span>
                      <span aria-hidden="true">·</span>
                      <span>Seed {activeJob.seed}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSyncAllVariants(activeJob)}
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand hover:text-brand whitespace-nowrap"
                  >
                    <FolderSync className="size-3.5" />
                    Sincronizar todo el lote
                  </button>
                </div>

                {/* Variants Grid */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {activeJob.variants.map((variant, idx) => {
                    const accent = variant.palette[0] || "#E8452C";
                    const secondary = variant.palette[1] || "#F2B632";
                    const darkBg = variant.palette[2] || "#121318";
                    return (
                      <div
                        key={variant.id || idx}
                        className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
                      >
                        {/* Live Artboard Preview */}
                        <div
                          className={`relative w-full overflow-hidden bg-[#0d0e12] ${previewAspectClass(
                            activeJob.aspect
                          )}`}
                        >
                          {activeJob.referenceSrc ? (
                            <ResolvedImage
                              src={activeJob.referenceSrc}
                              alt={variant.altText || variant.label}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className="h-full w-full"
                              style={{
                                background: `radial-gradient(circle at ${idx % 2 === 0 ? "25% 22%" : "78% 28%"}, ${accent}88, ${darkBg} 64%, #090a0e 100%)`,
                              }}
                            />
                          )}
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/32 to-black/15" />

                          {/* Top palette bar */}
                          <div className="absolute top-3 left-3 flex items-center gap-1">
                            {variant.palette.slice(0, 4).map((hex, i) => (
                              <span
                                key={`${hex}-${i}`}
                                title={hex}
                                className="h-2.5 w-6 rounded-full border border-white/20"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>

                          <span className="absolute top-3 right-3 font-mono text-[10px] font-semibold text-white/80">
                            {activeJob.aspect}
                          </span>

                          {/* Composed Overlay Typography */}
                          <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-4 text-left">
                            <div className="text-[10px] font-semibold text-white/75">
                              {variant.label}
                            </div>
                            <h3 className="text-lg font-extrabold leading-tight text-white">
                              {variant.headline}
                            </h3>
                            {variant.subtitle && (
                              <p className="line-clamp-2 text-xs text-white/82">
                                {variant.subtitle}
                              </p>
                            )}
                            {variant.cta && (
                              <div className="pt-1">
                                <span
                                  className="inline-block rounded-full px-3 py-1 text-[11px] font-bold text-[#121318]"
                                  style={{ backgroundColor: secondary }}
                                >
                                  {variant.cta}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Metadata & Technical Prompt */}
                        <div className="flex flex-1 flex-col gap-2.5 border-t border-border p-3.5">
                          <p className="line-clamp-2 font-mono text-[10px] leading-relaxed text-muted-foreground">
                            {variant.imagePrompt}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-muted-foreground">
                            <span>{variant.cameraSpec}</span>
                            <span aria-hidden="true">·</span>
                            <span>{variant.lightingSpec}</span>
                          </div>

                          {/* Real Actions */}
                          <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2 border-t border-border">
                            <button
                              type="button"
                              onClick={() => {
                                const proj = buildImageProjectFromLabVariant(
                                  activeJob,
                                  variant,
                                  targetEcoId || activeJob.ecosystemId,
                                  channel
                                );
                                onCreateProject(proj);
                                onNotify(`"${variant.label}" abierto en el editor.`);
                              }}
                              className="flex h-8 items-center gap-1 rounded-lg bg-brand px-2.5 text-[11px] font-semibold text-white hover:bg-brand-hover whitespace-nowrap"
                            >
                              <Paintbrush className="size-3" />
                              Editar diseño
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSyncVariant(activeJob, variant)}
                              className="flex h-8 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 text-[11px] font-medium text-foreground hover:border-brand hover:text-brand whitespace-nowrap"
                            >
                              <FolderSync className="size-3" />
                              Sincronizar
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onRequestSaveTemplate(
                                  buildImageProjectFromLabVariant(
                                    activeJob,
                                    variant,
                                    targetEcoId || activeJob.ecosystemId,
                                    channel
                                  )
                                )
                              }
                              className="flex h-8 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 text-[11px] font-medium text-foreground hover:border-brand hover:text-brand whitespace-nowrap"
                            >
                              <BookmarkPlus className="size-3" />
                              Plantilla
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                copyText(
                                  variant.id,
                                  `PROMPT: ${variant.imagePrompt}\nNEGATIVE: ${variant.negativePrompt}\nALT: ${variant.altText}\nCAPTION: ${variant.caption}`
                                )
                              }
                              title="Copiar prompt y metadatos SEO"
                              className="ml-auto flex size-8 items-center justify-center rounded-lg border border-border bg-elevated text-muted-foreground hover:text-foreground"
                            >
                              {copiedKey === variant.id ? (
                                <Check className="size-3.5 text-success" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )
          )}

          {/* History Gallery */}
          {jobs.length > 0 && (
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">
                  Historial de lotes{" "}
                  <span className="ml-1 font-mono text-xs font-normal text-muted-foreground tabular-nums">
                    {visibleJobs.length}
                  </span>
                </h3>
                <div className="flex items-center gap-1 rounded-lg border border-border bg-elevated/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => setHistoryFilter("all")}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                      historyFilter === "all"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Todos
                  </button>
                  {ASPECT_OPTIONS.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setHistoryFilter(fmt)}
                      className={`rounded-md px-2 py-1 font-mono text-[10px] font-medium whitespace-nowrap ${
                        historyFilter === fmt
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {ASPECT_DIMENSIONS[fmt].short}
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
                      className={`flex items-start justify-between gap-2 rounded-xl border p-3 transition-colors ${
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
                          setCanvasTab("results");
                        }}
                        className="flex min-w-0 flex-1 items-start gap-3 text-left"
                      >
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#0d0e12]">
                          {job.referenceSrc ? (
                            <ResolvedImage
                              src={job.referenceSrc}
                              alt={job.prompt}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className="h-full w-full"
                              style={{
                                background: `linear-gradient(135deg, ${job.variants[0]?.palette[0] || "#E8452C"}, ${job.variants[0]?.palette[2] || "#121318"})`,
                              }}
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-foreground">
                            {job.prompt}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
                            {job.aspect} · {job.variants.length} piezas
                          </div>
                          <div className="truncate text-[10px] text-muted-foreground/80">
                            {job.engineLabel}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job.id)}
                        title="Eliminar lote"
                        className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reference Picker Modal */}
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
                  Usa tus modelos de Model Studio, fotos del Banco o sube un archivo.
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
                          className="overflow-hidden rounded-lg border border-border bg-elevated text-left hover:border-brand"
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
                        className="overflow-hidden rounded-lg border border-border bg-elevated text-left hover:border-brand"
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
                      className="overflow-hidden rounded-lg border border-border bg-elevated text-left hover:border-brand"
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

      {/* Higgsfield Visual Model Selector Modal */}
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
                    Modelos visuales de imagen
                  </h3>
                  <p className="text-xs text-white/65">
                    Selecciona el motor para calibrar composición, texturas y prompt técnico.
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
              {IMAGE_MODEL_ENGINES.map((eng) => {
                const selected = eng.id === engineId;
                const vis = getLabVisual(eng.visualKey);
                return (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => {
                      setEngineId(eng.id);
                      setModelModalOpen(false);
                      onNotify(`Modelo "${eng.label}" activo.`);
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
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                      {selected && (
                        <span className="absolute top-2.5 right-2.5 flex size-6 items-center justify-center rounded-full bg-brand text-white shadow">
                          <Check className="size-3.5" />
                        </span>
                      )}
                      <div className="absolute bottom-2.5 left-3 right-3 text-[11px] font-semibold text-white/85">
                        {eng.tierLabel} · {eng.bestFor}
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
