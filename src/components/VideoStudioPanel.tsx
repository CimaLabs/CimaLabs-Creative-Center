import { useState } from "react";
import {
  Check,
  Film,
  Gauge,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
  Subtitles,
  Volume2,
  VolumeX,
  Wand2,
} from "lucide-react";
import {
  VIDEO_EFFECTS,
  VIDEO_LUT_PRESETS,
  VIDEO_OVERLAYS,
  VIDEO_TRANSITIONS,
  VIRAL_CAPTION_PRESETS,
  buildCaptionElement,
  buildTimedCaptionsFromScript,
  type ViralCaptionPreset,
} from "@/src/lib/videoFx";
import type {
  CanvasElement,
  ImageElement,
  Scene,
  TextElement,
  VideoElement,
} from "@/src/lib/types";

export type FxSubTab = "transitions" | "effects" | "captions" | "filters" | "overlays" | "pro";

const SUB_TABS: { id: FxSubTab; label: string }[] = [
  { id: "transitions", label: "Transic." },
  { id: "effects", label: "Efectos" },
  { id: "captions", label: "Subtít." },
  { id: "filters", label: "Filtros" },
  { id: "overlays", label: "Overlays" },
  { id: "pro", label: "Pro" },
];

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function VideoStudioPanel({
  scene,
  scenesCount,
  canvasWidth,
  canvasHeight,
  selectedMedia,
  showSafeZone,
  forcedSubTab,
  onToggleSafeZone,
  onUpdateScene,
  onApplyToAllScenes,
  onAddTextElement,
  onAddTimedElements,
  onUpdateSelectedMedia,
  onPreviewTransition,
  onNotify,
}: {
  scene: Scene;
  scenesCount: number;
  canvasWidth: number;
  canvasHeight: number;
  selectedMedia: VideoElement | ImageElement | null;
  showSafeZone: boolean;
  forcedSubTab?: FxSubTab;
  onToggleSafeZone: () => void;
  onUpdateScene: (patch: Partial<Scene>) => void;
  onApplyToAllScenes: (patch: Partial<Scene>, label: string) => void;
  onAddTextElement: (el: TextElement) => void;
  onAddTimedElements: (els: TextElement[]) => void;
  onUpdateSelectedMedia: (id: string, patch: Partial<CanvasElement>) => void;
  onPreviewTransition: () => void;
  onNotify: (msg: string) => void;
}) {
  const [internalSubTab, setSubTab] = useState<FxSubTab>("transitions");
  const subTab = forcedSubTab ?? internalSubTab;
  const [scriptText, setScriptText] = useState("");
  const [wordsPerChunk, setWordsPerChunk] = useState(3);
  const [selectedCaptionId, setSelectedCaptionId] = useState(VIRAL_CAPTION_PRESETS[0].id);
  const [filterTarget, setFilterTarget] = useState<"scene" | "layer">("scene");

  const activeCaptionPreset: ViralCaptionPreset =
    VIRAL_CAPTION_PRESETS.find((p) => p.id === selectedCaptionId) || VIRAL_CAPTION_PRESETS[0];

  const handleInsertCaption = (preset: ViralCaptionPreset) => {
    const el = buildCaptionElement(preset, preset.sample, canvasWidth, canvasHeight);
    onAddTextElement(el);
    onNotify(`Subtítulo "${preset.label}" añadido.`);
  };

  const handleGenerateTimedCaptions = () => {
    const generated = buildTimedCaptionsFromScript(
      scriptText,
      activeCaptionPreset,
      scene.duration,
      canvasWidth,
      canvasHeight,
      wordsPerChunk
    );
    if (generated.length === 0) {
      onNotify("Pega primero un texto o guion breve para dividir.");
      return;
    }
    onAddTimedElements(generated);
    setScriptText("");
    onNotify(`${generated.length} subtítulos temporizados creados en la escena.`);
  };

  const currentTransDur = scene.transitionDuration ?? 0.45;
  const currentEffect = scene.effect || "none";
  const currentOverlay = scene.overlay || "none";
  const currentLut = scene.colorFilter || "normal";
  const selectedVideo = selectedMedia?.type === "video" ? selectedMedia : null;

  return (
    <div className="space-y-3">
      {/* Compact sub-tab bar (hidden when CapCut top bin already selects the category) */}
      {!forcedSubTab && (
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-elevated p-1">
          {SUB_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`rounded-md py-1.5 text-[10px] font-semibold transition-colors ${
                subTab === t.id
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* 1. TRANSICIONES */}
      {subTab === "transitions" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-foreground">
              Transición de entrada
            </span>
            <button
              type="button"
              onClick={onPreviewTransition}
              className="flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-brand hover:border-brand/60"
            >
              <Play className="size-2.5" />
              Probar
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {VIDEO_TRANSITIONS.map((tr) => {
              const active = scene.transition === tr.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => onUpdateScene({ transition: tr.id })}
                  className={`flex flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-colors ${
                    active
                      ? "border-brand bg-brand/10 text-foreground"
                      : "border-border bg-card text-foreground hover:border-brand/40 hover:bg-elevated"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-mono text-[9px] font-bold tracking-wider text-brand">
                      {tr.badge}
                    </span>
                    {active && <Check className="size-3 text-brand" />}
                  </div>
                  <span className="mt-1 text-[11px] font-semibold leading-tight">{tr.label}</span>
                  <span className="text-[9px] text-muted-foreground">{tr.hint}</span>
                </button>
              );
            })}
          </div>

          <label className="block space-y-1.5 rounded-lg border border-border bg-card p-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-muted-foreground">Duración</span>
              <span className="font-mono font-semibold text-foreground tabular-nums">
                {currentTransDur.toFixed(2)}s
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1.4}
              step={0.05}
              value={currentTransDur}
              onChange={(e) => onUpdateScene({ transitionDuration: Number(e.target.value) })}
              className="studio-slider w-full"
            />
          </label>

          {scenesCount > 1 && (
            <button
              type="button"
              onClick={() =>
                onApplyToAllScenes(
                  { transition: scene.transition, transitionDuration: currentTransDur },
                  "Transición aplicada a todas las escenas."
                )
              }
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-[11px] font-semibold text-foreground hover:border-brand/60"
            >
              <Layers className="size-3 text-brand" />
              Aplicar a las {scenesCount} escenas
            </button>
          )}
        </div>
      )}

      {/* 2. EFECTOS */}
      {subTab === "effects" && (
        <div className="space-y-3">
          <div className="text-[11px] font-semibold text-foreground">
            Efectos de escena en tiempo real
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {VIDEO_EFFECTS.map((ef) => {
              const active = currentEffect === ef.id;
              return (
                <button
                  key={ef.id}
                  type="button"
                  onClick={() => onUpdateScene({ effect: ef.id })}
                  className={`group overflow-hidden rounded-lg border text-left transition-colors ${
                    active ? "border-brand ring-1 ring-brand/40" : "border-border hover:border-brand/40"
                  }`}
                >
                  <div className="relative h-12 w-full" style={{ background: ef.swatch }}>
                    {active && (
                      <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-brand text-white shadow">
                        <Check className="size-2.5" />
                      </span>
                    )}
                  </div>
                  <div className="bg-card px-2 py-1.5">
                    <div className="truncate text-[11px] font-semibold text-foreground">{ef.label}</div>
                    <div className="truncate text-[9px] text-muted-foreground">{ef.hint}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {scenesCount > 1 && (
            <button
              type="button"
              onClick={() =>
                onApplyToAllScenes(
                  { effect: currentEffect },
                  "Efecto aplicado a todas las escenas."
                )
              }
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-[11px] font-semibold text-foreground hover:border-brand/60"
            >
              Aplicar efecto a todas
            </button>
          )}
        </div>
      )}

      {/* 3. SUBTÍTULOS VIRALES */}
      {subTab === "captions" && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
            <Subtitles className="size-3.5 text-brand" />
            Galería de subtítulos virales
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            {VIRAL_CAPTION_PRESETS.map((preset) => {
              const selected = selectedCaptionId === preset.id;
              return (
                <div
                  key={preset.id}
                  onClick={() => setSelectedCaptionId(preset.id)}
                  className={`cursor-pointer overflow-hidden rounded-lg border transition-colors ${
                    selected ? "border-brand ring-1 ring-brand/40" : "border-border hover:border-brand/40"
                  }`}
                >
                  <div
                    className="flex h-12 items-center justify-center px-2"
                    style={{ background: preset.previewBg }}
                  >
                    <span
                      className="truncate text-center text-sm leading-tight"
                      style={{
                        fontFamily: `"${preset.style.fontFamily || "DM Sans"}", sans-serif`,
                        fontWeight: preset.style.fontWeight || 700,
                        fontStyle: preset.style.italic ? "italic" : "normal",
                        textTransform: preset.style.uppercase ? "uppercase" : "none",
                        color: preset.style.color || "#FFFFFF",
                        backgroundColor: preset.style.bgEnabled ? preset.style.bgColor : undefined,
                        padding: preset.style.bgEnabled ? "2px 8px" : undefined,
                        borderRadius: preset.style.bgEnabled ? 6 : undefined,
                        WebkitTextStroke:
                          (preset.style.strokeWidth || 0) > 0
                            ? `1px ${preset.style.strokeColor || "#000"}`
                            : undefined,
                      }}
                    >
                      {preset.sample}
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-card px-2 py-1.5">
                    <div>
                      <span className="text-[11px] font-semibold text-foreground">{preset.label}</span>
                      <span className="ml-1.5 rounded bg-elevated px-1 py-0.5 text-[9px] font-medium text-muted-foreground">
                        {preset.tag}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleInsertCaption(preset);
                      }}
                      className="rounded bg-brand px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-brand-hover"
                    >
                      + Usar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Local Script → Timed Subtitles Generator */}
          <div className="space-y-2 rounded-lg border border-border bg-card p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
              <Sparkles className="size-3.5 text-brand" />
              Guion → Subtítulos con tiempo
            </div>
            <p className="text-[10px] leading-snug text-muted-foreground">
              Pega tu frase y la dividimos automáticamente en bloques animados durante los{" "}
              <strong className="text-foreground">{scene.duration.toFixed(1)}s</strong> de esta escena.
            </p>
            <textarea
              rows={3}
              value={scriptText}
              onChange={(e) => setScriptText(e.target.value)}
              placeholder="Ej: Hoy descubrimos tres trucos clave para editar noticias virales en minutos..."
              className="w-full resize-none rounded-md border border-border bg-elevated p-2 text-[11px] text-foreground outline-none focus:border-brand"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-muted-foreground">Palabras por bloque</span>
              <select
                value={wordsPerChunk}
                onChange={(e) => setWordsPerChunk(Number(e.target.value))}
                className="h-7 rounded border border-border bg-elevated px-2 text-[10px] font-medium text-foreground"
              >
                <option value={2}>2 (rápido)</option>
                <option value={3}>3 (viral)</option>
                <option value={4}>4 (claro)</option>
                <option value={6}>6 (editorial)</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleGenerateTimedCaptions}
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-brand text-[11px] font-semibold text-white hover:bg-brand-hover"
            >
              <Wand2 className="size-3" />
              Generar con "{activeCaptionPreset.label}"
            </button>
          </div>
        </div>
      )}

      {/* 4. FILTROS / LUTs */}
      {subTab === "filters" && (
        <div className="space-y-3">
          {selectedMedia && (
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-elevated p-1">
              <button
                type="button"
                onClick={() => setFilterTarget("scene")}
                className={`rounded-md py-1 text-[10px] font-semibold ${
                  filterTarget === "scene" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
                }`}
              >
                Toda la escena
              </button>
              <button
                type="button"
                onClick={() => setFilterTarget("layer")}
                className={`rounded-md py-1 text-[10px] font-semibold ${
                  filterTarget === "layer" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
                }`}
              >
                Capa selec.
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            {VIDEO_LUT_PRESETS.map((lut) => {
              const active = filterTarget === "scene" && currentLut === lut.id;
              return (
                <button
                  key={lut.id}
                  type="button"
                  onClick={() => {
                    if (filterTarget === "layer" && selectedMedia) {
                      onUpdateSelectedMedia(selectedMedia.id, { filters: { ...lut.filters } });
                      onNotify(`Filtro "${lut.label}" aplicado a la capa.`);
                    } else {
                      onUpdateScene({ colorFilter: lut.id });
                    }
                  }}
                  className={`overflow-hidden rounded-lg border text-left transition-colors ${
                    active ? "border-brand ring-1 ring-brand/40" : "border-border hover:border-brand/40"
                  }`}
                >
                  <div
                    className="relative h-11 w-full"
                    style={{
                      background:
                        "linear-gradient(135deg,#0f172a 0%,#e8452c 48%,#f2b632 100%)",
                      filter: lut.cssFilter,
                    }}
                  >
                    {active && (
                      <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-brand text-white">
                        <Check className="size-2.5" />
                      </span>
                    )}
                  </div>
                  <div className="bg-card px-2 py-1.5">
                    <div className="truncate text-[10px] font-semibold text-foreground">{lut.label}</div>
                    <div className="truncate text-[9px] text-muted-foreground">{lut.hint}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {scenesCount > 1 && filterTarget === "scene" && (
            <button
              type="button"
              onClick={() =>
                onApplyToAllScenes(
                  { colorFilter: currentLut },
                  "Filtro LUT aplicado a todas las escenas."
                )
              }
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-[11px] font-semibold text-foreground hover:border-brand/60"
            >
              Aplicar filtro a las {scenesCount} escenas
            </button>
          )}
        </div>
      )}

      {/* 5. OVERLAYS + ZONA SEGURA */}
      {subTab === "overlays" && (
        <div className="space-y-3">
          <div className="text-[11px] font-semibold text-foreground">
            Capas visuales (Overlays)
          </div>

          <div className="space-y-1.5">
            {VIDEO_OVERLAYS.map((ov) => {
              const active = currentOverlay === ov.id;
              return (
                <button
                  key={ov.id}
                  type="button"
                  onClick={() => onUpdateScene({ overlay: ov.id })}
                  className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left transition-colors ${
                    active
                      ? "border-brand bg-brand/10 text-foreground"
                      : "border-border bg-card text-foreground hover:border-brand/40 hover:bg-elevated"
                  }`}
                >
                  <div>
                    <div className="text-[11px] font-semibold">{ov.label}</div>
                    <div className="text-[9px] text-muted-foreground">{ov.hint}</div>
                  </div>
                  {active && <Check className="size-3.5 text-brand" />}
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-border bg-card p-2.5">
            <button
              type="button"
              onClick={onToggleSafeZone}
              className={`flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-[11px] font-semibold transition-colors ${
                showSafeZone
                  ? "bg-emerald-500/15 text-emerald-500"
                  : "bg-elevated text-foreground hover:bg-muted"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5" />
                Guía zona segura {canvasHeight > canvasWidth ? "9:16" : "16:9"}
              </span>
              <span className="font-mono text-[9px] uppercase">
                {showSafeZone ? "ON" : "OFF"}
              </span>
            </button>
            <p className="mt-1.5 text-[10px] leading-snug text-muted-foreground">
              Solo visible al editar (no se exporta). Evita que los botones de TikTok o Reels tapen tus subtítulos.
            </p>
          </div>
        </div>
      )}

      {/* 6. PRO / RITMO Y HOJA DE RUTA */}
      {subTab === "pro" && (
        <div className="space-y-3">
          {selectedVideo ? (
            <div className="space-y-2.5 rounded-lg border border-border bg-card p-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                <Gauge className="size-3.5 text-brand" />
                Clip seleccionado: velocidad
              </div>
              <div className="grid grid-cols-3 gap-1">
                {SPEED_OPTIONS.map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => onUpdateSelectedMedia(selectedVideo.id, { speed: sp })}
                    className={`rounded-md border py-1.5 font-mono text-[10px] font-semibold ${
                      Math.abs((selectedVideo.speed || 1) - sp) < 0.05
                        ? "border-brand bg-brand/10 text-brand"
                        : "border-border bg-elevated text-foreground hover:border-brand/40"
                    }`}
                  >
                    {sp}×
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSelectedMedia(selectedVideo.id, { muted: !selectedVideo.muted })
                  }
                  className="flex h-7 items-center gap-1 rounded border border-border bg-elevated px-2 text-[10px] font-semibold text-foreground hover:border-brand/50"
                >
                  {selectedVideo.muted ? (
                    <VolumeX className="size-3 text-brand" />
                  ) : (
                    <Volume2 className="size-3" />
                  )}
                  {selectedVideo.muted ? "Silenciado" : "Con audio"}
                </button>
                <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                  {Math.round((selectedVideo.volume ?? 1) * 100)}%
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border-strong bg-card/60 p-3 text-center text-[10px] text-muted-foreground">
              <Film className="mx-auto mb-1 size-4 text-brand" />
              Selecciona un clip de video en el lienzo para ajustar velocidad y audio.
            </div>
          )}

          {scenesCount > 1 && (
            <button
              type="button"
              onClick={() =>
                onApplyToAllScenes(
                  {
                    transition: scene.transition,
                    transitionDuration: currentTransDur,
                    effect: currentEffect,
                    overlay: currentOverlay,
                    colorFilter: currentLut,
                  },
                  "Estilo completo copiado a todas las escenas."
                )
              }
              className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-brand text-[11px] font-semibold text-white hover:bg-brand-hover"
            >
              <Sparkles className="size-3.5" />
              Unificar estilo en todo el video
            </button>
          )}

          <div className="space-y-1.5 rounded-lg border border-border bg-elevated/70 p-2.5 text-[10px] leading-relaxed text-muted-foreground">
            <div className="font-semibold text-foreground">
              Siguientes poderes gratis que puedes conectar
            </div>
            <p>
              • <strong className="text-foreground">Whisper (local / Groq gratis):</strong>{" "}
              transcripción automática de voz a subtítulos con tiempos exactos.
            </p>
            <p>
              • <strong className="text-foreground">FFmpeg.wasm:</strong> exportación nativa a MP4
              H.264 sin salir del navegador.
            </p>
            <p>
              • <strong className="text-foreground">Overlays WebM / PNG:</strong> humo, fugas de luz
              y marcos de noticiero en tu Bucket.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
