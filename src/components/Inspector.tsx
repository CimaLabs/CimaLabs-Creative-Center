import { useState } from "react";
import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignLeft,
  AlignRight,
  AlignStartHorizontal,
  AlignStartVertical,
  ArrowDown,
  ArrowUp,
  Copy,
  Eraser,
  ExternalLink,
  FlipHorizontal2,
  FlipVertical2,
  Italic,
  Link2,
  Lock,
  Maximize,
  RotateCcw,
  Trash2,
  Unlock,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from "lucide-react";
import { FillPicker, SolidColorPicker } from "./ColorPicker";
import { detectMediaLinkInfo, sanitizeExternalUrl } from "@/src/lib/links";
import { IMAGE_MASKS, getImageMaskPathD } from "@/src/lib/shapes";
import {
  ANIMATION_OPTIONS,
  CANVAS_FONTS,
  DEFAULT_FILTERS,
  FILTER_PRESETS,
  TRANSITION_OPTIONS,
  type AnimationType,
  type BrandKit,
  type CanvasElement,
  type FillStyle,
  type ImageFilters,
  type Scene,
  type TransitionType,
} from "@/src/lib/types";

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display?: string;
  onChange: (n: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{label}</span>
        <span className="font-mono tabular-nums">{display ?? value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-slider w-full"
      />
    </div>
  );
}

function FilterControls({
  filters,
  onChange,
  onAutoEnhance,
  onOpenRemoveBg,
  isVideo,
}: {
  filters: ImageFilters;
  onChange: (f: ImageFilters) => void;
  onAutoEnhance?: () => void;
  onOpenRemoveBg?: () => void;
  isVideo?: boolean;
}) {
  return (
    <div className="space-y-3 border-t border-border pt-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-foreground">
          {isVideo ? "Color y filtros de video" : "Edición y mejoras"}
        </span>
        <button
          type="button"
          onClick={() => onChange({ ...DEFAULT_FILTERS })}
          className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3" /> Reset
        </button>
      </div>

      {!isVideo && (onAutoEnhance || onOpenRemoveBg) && (
        <div className="grid grid-cols-2 gap-1.5">
          {onAutoEnhance && (
            <button
              type="button"
              onClick={onAutoEnhance}
              className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-[11px] font-medium text-foreground hover:border-brand/60"
            >
              <Wand2 className="size-3.5 text-brand" />
              Auto-mejora
            </button>
          )}
          {onOpenRemoveBg && (
            <button
              type="button"
              onClick={onOpenRemoveBg}
              className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-[11px] font-medium text-foreground hover:border-brand/60"
            >
              <Eraser className="size-3.5 text-sun" />
              Quitar fondo
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-4 gap-1">
        {FILTER_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onChange({ ...preset.filters })}
            className="rounded-md border border-border bg-elevated px-1 py-1.5 text-[10px] font-medium text-muted-foreground hover:border-brand/60 hover:text-foreground truncate"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        <SliderRow
          label="Brillo"
          value={filters.brightness}
          min={40}
          max={180}
          display={`${filters.brightness}%`}
          onChange={(brightness) => onChange({ ...filters, brightness })}
        />
        <SliderRow
          label="Contraste"
          value={filters.contrast}
          min={40}
          max={180}
          display={`${filters.contrast}%`}
          onChange={(contrast) => onChange({ ...filters, contrast })}
        />
        <SliderRow
          label="Saturación"
          value={filters.saturate}
          min={0}
          max={200}
          display={`${filters.saturate}%`}
          onChange={(saturate) => onChange({ ...filters, saturate })}
        />
        <SliderRow
          label="Tono / Temperatura"
          value={filters.hueRotate}
          min={-60}
          max={60}
          display={`${filters.hueRotate}°`}
          onChange={(hueRotate) => onChange({ ...filters, hueRotate })}
        />
        <SliderRow
          label="Sepia"
          value={filters.sepia}
          min={0}
          max={100}
          display={`${filters.sepia}%`}
          onChange={(sepia) => onChange({ ...filters, sepia })}
        />
        <SliderRow
          label="Blanco y negro"
          value={filters.grayscale}
          min={0}
          max={100}
          display={`${filters.grayscale}%`}
          onChange={(grayscale) => onChange({ ...filters, grayscale })}
        />
        <SliderRow
          label="Desenfoque"
          value={filters.blur}
          min={0}
          max={20}
          step={0.5}
          display={`${filters.blur}px`}
          onChange={(blur) => onChange({ ...filters, blur })}
        />
        {!isVideo && (
          <SliderRow
            label="Viñeta"
            value={filters.vignette}
            min={0}
            max={100}
            display={`${filters.vignette}%`}
            onChange={(vignette) => onChange({ ...filters, vignette })}
          />
        )}
      </div>
    </div>
  );
}

export function Inspector({
  studioMode,
  scene,
  canvasWidth,
  canvasHeight,
  selectedIds,
  brandKit,
  projectExternalUrl,
  projectExternalLabel,
  onUpdateProjectLink,
  onUpdateElement,
  onUpdateScene,
  onAlign,
  onReorder,
  onDuplicate,
  onDelete,
  onFillCanvas,
  onAutoEnhance,
  onOpenRemoveBg,
}: {
  studioMode: "design" | "video";
  scene: Scene;
  canvasWidth: number;
  canvasHeight: number;
  selectedIds: string[];
  brandKit: BrandKit;
  projectExternalUrl?: string;
  projectExternalLabel?: string;
  onUpdateProjectLink?: (url: string, label: string) => void;
  onUpdateElement: (id: string, patch: Partial<CanvasElement>, groupKey?: string) => void;
  onUpdateScene: (patch: Partial<Scene>) => void;
  onAlign: (mode: "left" | "centerX" | "right" | "top" | "centerY" | "bottom") => void;
  onReorder: (dir: "up" | "down") => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onFillCanvas: () => void;
  onAutoEnhance: (id: string) => void;
  onOpenRemoveBg: (id: string) => void;
}) {
  const isVideo = studioMode === "video";
  const selected =
    selectedIds.length === 1
      ? scene.elements.find((el) => el.id === selectedIds[0]) || null
      : null;

  const [sceneTab, setSceneTab] = useState<"scene" | "link">("scene");
  const [elemTab, setElemTab] = useState<"basic" | "audio" | "speed" | "adjust" | "anim" | "link">("basic");

  const availableElemTabs: { id: typeof elemTab; label: string }[] = selected
    ? selected.type === "video"
      ? [
          { id: "basic", label: "Video" },
          { id: "audio", label: "Audio" },
          { id: "speed", label: "Veloc." },
          { id: "adjust", label: "Ajuste" },
          { id: "anim", label: "Anim." },
          { id: "link", label: "Enlace" },
        ]
      : selected.type === "image"
        ? [
            { id: "basic", label: "Básico" },
            { id: "adjust", label: "Ajuste" },
            { id: "anim", label: "Anim." },
            { id: "link", label: "Enlace" },
          ]
        : [
            { id: "basic", label: selected.type === "text" ? "Texto" : "Forma" },
            { id: "anim", label: "Anim." },
            { id: "link", label: "Enlace" },
          ]
    : [];

  const activeElemTab: typeof elemTab =
    !isVideo || availableElemTabs.some((t) => t.id === elemTab) ? elemTab : "basic";

  const showBasic = !isVideo || activeElemTab === "basic";
  const showAudio = !isVideo || activeElemTab === "audio";
  const showSpeed = !isVideo || activeElemTab === "speed";
  const showAdjust = !isVideo || activeElemTab === "adjust";
  const showAnim = !isVideo || activeElemTab === "anim";
  const showLink = !isVideo || activeElemTab === "link";

  return (
    <aside
      className={`flex shrink-0 flex-col border-l border-border bg-panel ${
        isVideo ? "w-[292px] xl:w-[310px]" : "w-[276px]"
      }`}
    >
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-border px-3.5">
        <div className="min-w-0">
          <span className="block truncate text-xs font-semibold text-foreground">
            {isVideo
              ? selectedIds.length > 1
                ? `Detalles · ${selectedIds.length} capas`
                : selected
                  ? `Detalles · ${selected.name}`
                  : "Detalles · Escena"
              : selectedIds.length > 1
                ? `${selectedIds.length} capas seleccionadas`
                : selected
                  ? selected.name
                  : "Hoja y lienzo"}
          </span>
        </div>
        {selected && (
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onUpdateElement(selected.id, { locked: !selected.locked })}
              title={selected.locked ? "Desbloquear" : "Bloquear"}
              className="rounded p-1 text-muted-foreground hover:bg-elevated hover:text-foreground"
            >
              {selected.locked ? <Lock className="size-3.5 text-sun" /> : <Unlock className="size-3.5" />}
            </button>
            <button
              type="button"
              onClick={onDuplicate}
              title="Duplicar (Ctrl+D)"
              className="rounded p-1 text-muted-foreground hover:bg-elevated hover:text-foreground"
            >
              <Copy className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              title="Eliminar"
              className="rounded p-1 text-muted-foreground hover:bg-elevated hover:text-danger"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* CapCut Horizontal Inspector Tabs in Video Studio mode */}
      {isVideo && selectedIds.length === 0 && (
        <div className="flex shrink-0 items-center gap-1 border-b border-border bg-panel px-2.5 py-1.5">
          {(
            [
              ["scene", "Escena"],
              ["link", "Enlace y info"],
            ] as const
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setSceneTab(k)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                sceneTab === k
                  ? "bg-brand/15 text-brand"
                  : "text-muted-foreground hover:bg-elevated hover:text-foreground"
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      )}

      {isVideo && selected && (
        <div className="flex shrink-0 flex-wrap items-center gap-0.5 border-b border-border bg-panel px-2 py-1.5">
          {availableElemTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setElemTab(t.id)}
              className={`rounded-md px-2 py-1 text-[10px] font-semibold transition-colors ${
                activeElemTab === t.id
                  ? "bg-brand/15 text-brand"
                  : "text-muted-foreground hover:bg-elevated hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* No selection: Scene & Canvas settings */}
        {selectedIds.length === 0 && (
          <>
            {(!isVideo || sceneTab === "scene") && (
              <>
                <div className="space-y-2">
                  <span className="block text-[11px] font-semibold text-muted-foreground">
                    {isVideo ? "Fondo de la escena" : "Fondo de la hoja"}
                  </span>
                  <FillPicker
                    value={scene.background}
                    onChange={(background: FillStyle) => onUpdateScene({ background })}
                    brandColors={brandKit.colors}
                  />
                </div>

                {isVideo && (
                  <div className="space-y-3 border-t border-border pt-3">
                    <span className="block text-[11px] font-semibold text-muted-foreground">
                      Propiedades de escena (video)
                    </span>
                    <SliderRow
                      label="Duración"
                      value={scene.duration}
                      min={1}
                      max={30}
                      step={0.5}
                      display={`${scene.duration.toFixed(1)}s`}
                      onChange={(duration) => onUpdateScene({ duration })}
                    />
                    <label className="block space-y-1">
                      <span className="text-[11px] text-muted-foreground">Transición de entrada</span>
                      <select
                        value={scene.transition}
                        onChange={(e) =>
                          onUpdateScene({ transition: e.target.value as TransitionType })
                        }
                        className="h-8 w-full rounded-md border border-border bg-elevated px-2 text-xs text-foreground outline-none"
                      >
                        {TRANSITION_OPTIONS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}
              </>
            )}

            {(!isVideo || sceneTab === "link") && (
              <>
                {onUpdateProjectLink && (() => {
                  const safeUrl = sanitizeExternalUrl(projectExternalUrl || "");
                  const info = safeUrl ? detectMediaLinkInfo(safeUrl) : null;
                  return (
                    <div className={`space-y-2 ${!isVideo ? "border-t border-border pt-3" : ""}`}>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                          <Link2 className="size-3.5 text-brand" />
                          {isVideo ? "Enlace del reel / video" : "Enlace del diseño"}
                        </span>
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-medium text-brand hover:underline"
                          >
                            Abrir <ExternalLink className="size-2.5" />
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={projectExternalUrl || ""}
                        onChange={(e) => onUpdateProjectLink(e.target.value, projectExternalLabel || "")}
                        placeholder="https://instagram.com/reel/... o YouTube"
                        className="h-8 w-full rounded-md border border-border bg-elevated px-2.5 text-[11px] text-foreground placeholder:text-muted-foreground outline-none focus:border-brand"
                      />
                      <input
                        type="text"
                        value={projectExternalLabel || ""}
                        onChange={(e) => onUpdateProjectLink(projectExternalUrl || "", e.target.value)}
                        placeholder="Etiqueta opcional (ej. Reel publicado)"
                        className="h-7 w-full rounded-md border border-border bg-elevated px-2.5 text-[11px] text-foreground placeholder:text-muted-foreground outline-none focus:border-brand"
                      />
                      {info && (
                        <div className="text-[10px] text-muted-foreground">
                          Detectado: <span className="font-semibold text-foreground">{info.platformName}</span>
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="border-t border-border pt-3 text-[11px] text-muted-foreground space-y-1">
                  <div className="flex justify-between">
                    <span>Resolución</span>
                    <span className="font-mono tabular-nums">
                      {canvasWidth} × {canvasHeight} px
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{isVideo ? "Capas en escena" : "Capas en la hoja"}</span>
                    <span className="font-mono tabular-nums">{scene.elements.length}</span>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* Multi-selection */}
        {selectedIds.length > 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <span className="block text-[11px] font-semibold text-muted-foreground">
                Alinear selección
              </span>
              <div className="grid grid-cols-6 gap-1">
                {(
                  [
                    ["left", AlignStartHorizontal, "Izquierda"],
                    ["centerX", AlignCenterHorizontal, "Centro H"],
                    ["right", AlignEndHorizontal, "Derecha"],
                    ["top", AlignStartVertical, "Arriba"],
                    ["centerY", AlignCenterVertical, "Centro V"],
                    ["bottom", AlignEndVertical, "Abajo"],
                  ] as const
                ).map(([mode, Icon, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onAlign(mode)}
                    title={label}
                    className="flex h-8 items-center justify-center rounded-md border border-border bg-elevated text-foreground hover:border-brand/60"
                  >
                    <Icon className="size-3.5" />
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onDuplicate}
                className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-xs font-medium text-foreground hover:border-brand/60"
              >
                <Copy className="size-3.5" /> Duplicar
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-danger/40 bg-danger/10 text-xs font-medium text-danger hover:bg-danger/20"
              >
                <Trash2 className="size-3.5" /> Borrar
              </button>
            </div>
          </div>
        )}

        {/* Single element */}
        {selected && (
          <>
            {showBasic && (
              <>
            {/* Quick align & order */}
            <div className="grid grid-cols-6 gap-1">
              {(
                [
                  ["left", AlignStartHorizontal, "Izquierda"],
                  ["centerX", AlignCenterHorizontal, "Centro H"],
                  ["right", AlignEndHorizontal, "Derecha"],
                  ["top", AlignStartVertical, "Arriba"],
                  ["centerY", AlignCenterVertical, "Centro V"],
                  ["bottom", AlignEndVertical, "Abajo"],
                ] as const
              ).map(([mode, Icon, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onAlign(mode)}
                  title={label}
                  className="flex h-7 items-center justify-center rounded-md border border-border bg-elevated text-muted-foreground hover:border-brand/60 hover:text-foreground"
                >
                  <Icon className="size-3.5" />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onReorder("up")}
                className="flex h-7 flex-1 items-center justify-center gap-1 rounded-md border border-border bg-elevated text-[11px] font-medium text-foreground hover:border-brand/60"
              >
                <ArrowUp className="size-3" /> Adelante
              </button>
              <button
                type="button"
                onClick={() => onReorder("down")}
                className="flex h-7 flex-1 items-center justify-center gap-1 rounded-md border border-border bg-elevated text-[11px] font-medium text-foreground hover:border-brand/60"
              >
                <ArrowDown className="size-3" /> Atrás
              </button>
              <button
                type="button"
                onClick={onFillCanvas}
                title="Ajustar al lienzo completo"
                className="flex h-7 items-center justify-center rounded-md border border-border bg-elevated px-2 text-muted-foreground hover:border-brand/60 hover:text-foreground"
              >
                <Maximize className="size-3.5" />
              </button>
            </div>

            {/* Transform coordinates */}
            <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
              <label className="flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2 py-1 text-[11px]">
                <span className="text-muted-foreground">X</span>
                <input
                  type="number"
                  value={Math.round(selected.x)}
                  onChange={(e) => onUpdateElement(selected.id, { x: Number(e.target.value) }, "pos")}
                  className="w-full bg-transparent text-right font-mono text-foreground tabular-nums outline-none"
                />
              </label>
              <label className="flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2 py-1 text-[11px]">
                <span className="text-muted-foreground">Y</span>
                <input
                  type="number"
                  value={Math.round(selected.y)}
                  onChange={(e) => onUpdateElement(selected.id, { y: Number(e.target.value) }, "pos")}
                  className="w-full bg-transparent text-right font-mono text-foreground tabular-nums outline-none"
                />
              </label>
              <label className="flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2 py-1 text-[11px]">
                <span className="text-muted-foreground">An</span>
                <input
                  type="number"
                  value={Math.round(selected.w)}
                  onChange={(e) =>
                    onUpdateElement(selected.id, { w: Math.max(20, Number(e.target.value)) }, "size")
                  }
                  className="w-full bg-transparent text-right font-mono text-foreground tabular-nums outline-none"
                />
              </label>
              <label className="flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2 py-1 text-[11px]">
                <span className="text-muted-foreground">Al</span>
                <input
                  type="number"
                  value={Math.round(selected.h)}
                  onChange={(e) =>
                    onUpdateElement(selected.id, { h: Math.max(10, Number(e.target.value)) }, "size")
                  }
                  className="w-full bg-transparent text-right font-mono text-foreground tabular-nums outline-none"
                />
              </label>
            </div>

            <div className="space-y-2.5">
              <SliderRow
                label="Rotación"
                value={selected.rotation}
                min={-180}
                max={180}
                display={`${selected.rotation}°`}
                onChange={(rotation) => onUpdateElement(selected.id, { rotation }, "rot")}
              />
              <SliderRow
                label="Opacidad"
                value={Math.round(selected.opacity * 100)}
                min={0}
                max={100}
                display={`${Math.round(selected.opacity * 100)}%`}
                onChange={(v) => onUpdateElement(selected.id, { opacity: v / 100 }, "op")}
              />
            </div>

            {/* TEXT PROPERTIES */}
            {selected.type === "text" && (
              <div className="space-y-3 border-t border-border pt-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-muted-foreground">Texto</span>
                  <textarea
                    rows={3}
                    value={selected.text}
                    onChange={(e) =>
                      onUpdateElement(selected.id, { text: e.target.value }, "text")
                    }
                    className="w-full resize-none rounded-md border border-border bg-elevated p-2 text-xs text-foreground outline-none focus:border-brand"
                  />
                </label>

                <select
                  value={selected.fontFamily}
                  onChange={(e) =>
                    onUpdateElement(selected.id, { fontFamily: e.target.value })
                  }
                  className="h-8 w-full rounded-md border border-border bg-elevated px-2 text-xs text-foreground outline-none"
                >
                  {CANVAS_FONTS.map((f) => (
                    <option key={f} value={f} style={{ fontFamily: f }}>
                      {f}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center justify-between rounded-md border border-border bg-elevated px-2 py-1 text-[11px]">
                    <span className="text-muted-foreground">Tam</span>
                    <input
                      type="number"
                      min={8}
                      max={500}
                      value={selected.fontSize}
                      onChange={(e) =>
                        onUpdateElement(
                          selected.id,
                          { fontSize: Math.max(8, Number(e.target.value)) },
                          "fs"
                        )
                      }
                      className="w-12 bg-transparent text-right font-mono text-foreground tabular-nums outline-none"
                    />
                  </label>
                  <select
                    value={selected.fontWeight}
                    onChange={(e) =>
                      onUpdateElement(selected.id, { fontWeight: Number(e.target.value) })
                    }
                    className="h-7 rounded-md border border-border bg-elevated px-2 text-[11px] text-foreground outline-none"
                  >
                    <option value={400}>Regular</option>
                    <option value={500}>Medium</option>
                    <option value={600}>SemiBold</option>
                    <option value={700}>Bold</option>
                    <option value={800}>ExtraBold</option>
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  {(
                    [
                      ["left", AlignLeft],
                      ["center", AlignCenter],
                      ["right", AlignRight],
                    ] as const
                  ).map(([a, Icon]) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => onUpdateElement(selected.id, { align: a })}
                      className={`flex h-7 flex-1 items-center justify-center rounded-md border ${
                        selected.align === a
                          ? "border-brand bg-brand/15 text-brand"
                          : "border-border bg-elevated text-muted-foreground"
                      }`}
                    >
                      <Icon className="size-3.5" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onUpdateElement(selected.id, { italic: !selected.italic })}
                    className={`flex h-7 w-9 items-center justify-center rounded-md border ${
                      selected.italic
                        ? "border-brand bg-brand/15 text-brand"
                        : "border-border bg-elevated text-muted-foreground"
                    }`}
                  >
                    <Italic className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateElement(selected.id, { uppercase: !selected.uppercase })}
                    className={`flex h-7 w-9 items-center justify-center rounded-md border text-[10px] font-bold ${
                      selected.uppercase
                        ? "border-brand bg-brand/15 text-brand"
                        : "border-border bg-elevated text-muted-foreground"
                    }`}
                  >
                    AA
                  </button>
                </div>

                <SliderRow
                  label="Interlineado"
                  value={selected.lineHeight}
                  min={0.8}
                  max={2.2}
                  step={0.05}
                  display={selected.lineHeight.toFixed(2)}
                  onChange={(lineHeight) => onUpdateElement(selected.id, { lineHeight }, "lh")}
                />
                <SliderRow
                  label="Espaciado letras"
                  value={selected.letterSpacing}
                  min={-4}
                  max={20}
                  step={0.5}
                  display={`${selected.letterSpacing}px`}
                  onChange={(letterSpacing) =>
                    onUpdateElement(selected.id, { letterSpacing }, "ls")
                  }
                />

                <SolidColorPicker
                  label="Color de texto"
                  value={selected.color}
                  onChange={(color) => onUpdateElement(selected.id, { color }, "tc")}
                />

                {/* Subtitle background pill */}
                <div className="space-y-2 border-t border-border pt-2.5">
                  <label className="flex cursor-pointer items-center justify-between text-xs text-foreground">
                    <span>Fondo de subtítulo</span>
                    <input
                      type="checkbox"
                      checked={selected.bgEnabled}
                      onChange={(e) =>
                        onUpdateElement(selected.id, { bgEnabled: e.target.checked })
                      }
                      className="accent-brand"
                    />
                  </label>
                  {selected.bgEnabled && (
                    <div className="space-y-2">
                      <SolidColorPicker
                        value={selected.bgColor}
                        onChange={(bgColor) => onUpdateElement(selected.id, { bgColor }, "tbg")}
                      />
                      <SliderRow
                        label="Relleno"
                        value={selected.bgPadding}
                        min={4}
                        max={44}
                        display={`${selected.bgPadding}px`}
                        onChange={(bgPadding) =>
                          onUpdateElement(selected.id, { bgPadding }, "tbgp")
                        }
                      />
                      <SliderRow
                        label="Redondeo"
                        value={selected.bgRadius}
                        min={0}
                        max={99}
                        display={`${selected.bgRadius}px`}
                        onChange={(bgRadius) =>
                          onUpdateElement(selected.id, { bgRadius }, "tbgr")
                        }
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2 border-t border-border pt-2.5">
                  <SliderRow
                    label="Contorno"
                    value={selected.strokeWidth}
                    min={0}
                    max={12}
                    step={0.5}
                    display={`${selected.strokeWidth}px`}
                    onChange={(strokeWidth) =>
                      onUpdateElement(selected.id, { strokeWidth }, "tsw")
                    }
                  />
                  {selected.strokeWidth > 0 && (
                    <SolidColorPicker
                      value={selected.strokeColor}
                      onChange={(strokeColor) =>
                        onUpdateElement(selected.id, { strokeColor }, "tsc")
                      }
                    />
                  )}
                </div>
              </div>
            )}

            {/* SHAPE PROPERTIES */}
            {selected.type === "shape" && (
              <div className="space-y-3 border-t border-border pt-3">
                <span className="block text-[11px] font-semibold text-muted-foreground">
                  Relleno de forma
                </span>
                <FillPicker
                  value={selected.fill}
                  onChange={(fill) => onUpdateElement(selected.id, { fill }, "sf")}
                  brandColors={brandKit.colors}
                />
                {selected.shapeKind === "rect" && (
                  <SliderRow
                    label="Esquinas"
                    value={selected.radius}
                    min={0}
                    max={200}
                    display={`${selected.radius}px`}
                    onChange={(radius) => onUpdateElement(selected.id, { radius }, "sr")}
                  />
                )}
                <SliderRow
                  label="Grosor de borde"
                  value={selected.borderWidth}
                  min={0}
                  max={24}
                  display={`${selected.borderWidth}px`}
                  onChange={(borderWidth) =>
                    onUpdateElement(selected.id, { borderWidth }, "sbw")
                  }
                />
                {selected.borderWidth > 0 && (
                  <SolidColorPicker
                    label="Color de borde"
                    value={selected.borderColor}
                    onChange={(borderColor) =>
                      onUpdateElement(selected.id, { borderColor }, "sbc")
                    }
                  />
                )}
              </div>
            )}

            {/* IMAGE PROPERTIES (Design mode) */}
            {!isVideo && selected.type === "image" && (
              <>
                <div className="space-y-2.5 border-t border-border pt-3">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateElement(selected.id, {
                          fit: selected.fit === "cover" ? "contain" : "cover",
                        })
                      }
                      className="h-8 rounded-md border border-border bg-elevated text-[11px] font-medium text-foreground hover:border-brand/60"
                    >
                      Ajuste: {selected.fit === "cover" ? "Rellenar" : "Contener"}
                    </button>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => onUpdateElement(selected.id, { flipX: !selected.flipX })}
                        title="Voltear horizontal"
                        className={`flex h-8 flex-1 items-center justify-center rounded-md border ${
                          selected.flipX
                            ? "border-brand bg-brand/15 text-brand"
                            : "border-border bg-elevated text-foreground"
                        }`}
                      >
                        <FlipHorizontal2 className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateElement(selected.id, { flipY: !selected.flipY })}
                        title="Voltear vertical"
                        className={`flex h-8 flex-1 items-center justify-center rounded-md border ${
                          selected.flipY
                            ? "border-brand bg-brand/15 text-brand"
                            : "border-border bg-elevated text-foreground"
                        }`}
                      >
                        <FlipVertical2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <span className="block text-[11px] font-medium text-muted-foreground">
                      Marco / Recorte de foto
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {IMAGE_MASKS.map((m) => {
                        const active = (selected.mask || "none") === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => onUpdateElement(selected.id, { mask: m.id })}
                            className={`flex flex-col items-center justify-center gap-1 rounded-md border py-1.5 text-[10px] transition-colors ${
                              active
                                ? "border-brand bg-brand/12 text-foreground font-semibold"
                                : "border-border bg-elevated text-muted-foreground hover:border-brand/50 hover:text-foreground"
                            }`}
                          >
                            <svg width="20" height="20" viewBox="0 0 24 24" className="block">
                              <path
                                d={getImageMaskPathD(m.id, 24, 24, 3)}
                                fill="currentColor"
                                opacity={active ? 0.95 : 0.6}
                              />
                            </svg>
                            <span>{m.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {(!selected.mask || selected.mask === "none") && (
                    <SliderRow
                      label="Redondeo"
                      value={selected.radius}
                      min={0}
                      max={200}
                      display={`${selected.radius}px`}
                      onChange={(radius) => onUpdateElement(selected.id, { radius }, "ir")}
                    />
                  )}
                </div>

                <FilterControls
                  filters={selected.filters}
                  onChange={(filters) => onUpdateElement(selected.id, { filters }, "if")}
                  onAutoEnhance={() => onAutoEnhance(selected.id)}
                  onOpenRemoveBg={() => onOpenRemoveBg(selected.id)}
                />
              </>
            )}

            {/* IMAGE BASIC PROPERTIES (Video mode) */}
            {isVideo && selected.type === "image" && (
              <div className="space-y-2.5 border-t border-border pt-3">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateElement(selected.id, {
                        fit: selected.fit === "cover" ? "contain" : "cover",
                      })
                    }
                    className="h-8 rounded-md border border-border bg-elevated text-[11px] font-medium text-foreground hover:border-brand/60"
                  >
                    Ajuste: {selected.fit === "cover" ? "Rellenar" : "Contener"}
                  </button>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => onUpdateElement(selected.id, { flipX: !selected.flipX })}
                      title="Voltear horizontal"
                      className={`flex h-8 flex-1 items-center justify-center rounded-md border ${
                        selected.flipX
                          ? "border-brand bg-brand/15 text-brand"
                          : "border-border bg-elevated text-foreground"
                      }`}
                    >
                      <FlipHorizontal2 className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateElement(selected.id, { flipY: !selected.flipY })}
                      title="Voltear vertical"
                      className={`flex h-8 flex-1 items-center justify-center rounded-md border ${
                        selected.flipY
                          ? "border-brand bg-brand/15 text-brand"
                          : "border-border bg-elevated text-foreground"
                      }`}
                    >
                      <FlipVertical2 className="size-3.5" />
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-medium text-muted-foreground">
                    Marco / Recorte de foto
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {IMAGE_MASKS.map((m) => {
                      const active = (selected.mask || "none") === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onUpdateElement(selected.id, { mask: m.id })}
                          className={`flex flex-col items-center justify-center gap-1 rounded-md border py-1.5 text-[10px] transition-colors ${
                            active
                              ? "border-brand bg-brand/12 text-foreground font-semibold"
                              : "border-border bg-elevated text-muted-foreground hover:border-brand/50 hover:text-foreground"
                          }`}
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" className="block">
                            <path
                              d={getImageMaskPathD(m.id, 24, 24, 3)}
                              fill="currentColor"
                              opacity={active ? 0.95 : 0.6}
                            />
                          </svg>
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                {(!selected.mask || selected.mask === "none") && (
                  <SliderRow
                    label="Redondeo"
                    value={selected.radius}
                    min={0}
                    max={200}
                    display={`${selected.radius}px`}
                    onChange={(radius) => onUpdateElement(selected.id, { radius }, "ir")}
                  />
                )}
              </div>
            )}

            {/* VIDEO BASIC PROPERTIES */}
            {selected.type === "video" && (
              <div className="space-y-3 border-t border-border pt-3">
                <span className="block text-[11px] font-semibold text-foreground">
                  Encuadre y recorte (trim)
                </span>
                <SliderRow
                  label="Inicio en el video (trim)"
                  value={selected.mediaStart}
                  min={0}
                  max={Math.max(0.5, selected.mediaDuration - 0.5)}
                  step={0.1}
                  display={`${selected.mediaStart.toFixed(1)}s`}
                  onChange={(mediaStart) =>
                    onUpdateElement(selected.id, { mediaStart }, "vm")
                  }
                />
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateElement(selected.id, {
                        fit: selected.fit === "cover" ? "contain" : "cover",
                      })
                    }
                    className="h-8 flex-1 rounded-md border border-border bg-elevated text-[11px] font-medium text-foreground"
                  >
                    {selected.fit === "cover" ? "Rellenar" : "Contener"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateElement(selected.id, { flipX: !selected.flipX })}
                    className="flex h-8 w-10 items-center justify-center rounded-md border border-border bg-elevated text-foreground"
                  >
                    <FlipHorizontal2 className="size-3.5" />
                  </button>
                </div>
                <SliderRow
                  label="Redondeo"
                  value={selected.radius}
                  min={0}
                  max={120}
                  display={`${selected.radius}px`}
                  onChange={(radius) => onUpdateElement(selected.id, { radius }, "vr")}
                />
              </div>
            )}

            {/* SHADOW */}
            <div className="space-y-2 border-t border-border pt-3">
              <label className="flex cursor-pointer items-center justify-between text-xs text-foreground">
                <span>Sombra</span>
                <input
                  type="checkbox"
                  checked={selected.shadow.enabled}
                  onChange={(e) =>
                    onUpdateElement(selected.id, {
                      shadow: { ...selected.shadow, enabled: e.target.checked },
                    })
                  }
                  className="accent-brand"
                />
              </label>
              {selected.shadow.enabled && (
                <div className="space-y-2">
                  <SliderRow
                    label="Difuminado"
                    value={selected.shadow.blur}
                    min={0}
                    max={60}
                    display={`${selected.shadow.blur}px`}
                    onChange={(blur) =>
                      onUpdateElement(selected.id, { shadow: { ...selected.shadow, blur } }, "shb")
                    }
                  />
                  <SliderRow
                    label="Desplaz. Y"
                    value={selected.shadow.y}
                    min={-40}
                    max={40}
                    display={`${selected.shadow.y}px`}
                    onChange={(y) =>
                      onUpdateElement(selected.id, { shadow: { ...selected.shadow, y } }, "shy")
                    }
                  />
                </div>
              )}
            </div>
            </>
            )}

            {/* AUDIO TAB (Video element) */}
            {selected.type === "video" && showAudio && (
              <div className={`space-y-3 ${!isVideo ? "border-t border-border pt-3" : ""}`}>
                <span className="block text-[11px] font-semibold text-foreground">
                  Audio del clip
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateElement(selected.id, { muted: !selected.muted })}
                    className="flex h-8 items-center gap-1.5 rounded-md border border-border bg-elevated px-2.5 text-[11px] font-medium text-foreground"
                  >
                    {selected.muted ? (
                      <VolumeX className="size-3.5 text-danger" />
                    ) : (
                      <Volume2 className="size-3.5 text-brand" />
                    )}
                    {selected.muted ? "Silenciado" : "Activo"}
                  </button>
                </div>
                <SliderRow
                  label="Volumen"
                  value={Math.round(selected.volume * 100)}
                  min={0}
                  max={100}
                  display={`${Math.round(selected.volume * 100)}%`}
                  onChange={(v) =>
                    onUpdateElement(selected.id, { volume: v / 100, muted: false }, "vv")
                  }
                />
              </div>
            )}

            {/* SPEED TAB (Video element) */}
            {selected.type === "video" && showSpeed && (
              <div className={`space-y-3 ${!isVideo ? "border-t border-border pt-3" : ""}`}>
                <span className="block text-[11px] font-semibold text-foreground">
                  Velocidad de reproducción
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => onUpdateElement(selected.id, { speed: sp }, "vs")}
                      className={`rounded-md border py-1.5 font-mono text-[11px] font-semibold ${
                        Math.abs((selected.speed || 1) - sp) < 0.05
                          ? "border-brand bg-brand/15 text-brand"
                          : "border-border bg-elevated text-foreground"
                      }`}
                    >
                      {sp}×
                    </button>
                  ))}
                </div>
                <SliderRow
                  label="Velocidad fina"
                  value={selected.speed}
                  min={0.5}
                  max={2}
                  step={0.1}
                  display={`${selected.speed.toFixed(1)}x`}
                  onChange={(speed) => onUpdateElement(selected.id, { speed }, "vs")}
                />
              </div>
            )}

            {/* ADJUST / FILTERS TAB (Video or Video-mode Image) */}
            {isVideo && selected.type === "image" && showAdjust && (
              <FilterControls
                filters={selected.filters}
                onChange={(filters) => onUpdateElement(selected.id, { filters }, "if")}
                onAutoEnhance={() => onAutoEnhance(selected.id)}
                onOpenRemoveBg={() => onOpenRemoveBg(selected.id)}
              />
            )}
            {selected.type === "video" && showAdjust && (
              <FilterControls
                isVideo
                filters={selected.filters}
                onChange={(filters) => onUpdateElement(selected.id, { filters }, "vf")}
              />
            )}

            {/* LINK / URL (Images, Reels, Videos, Text, Shapes) */}
            {showLink && (() => {
              const safeLink = sanitizeExternalUrl(selected.linkUrl || "");
              const linkInfo = safeLink ? detectMediaLinkInfo(safeLink) : null;
              const isMedia = selected.type === "image" || selected.type === "video";
              const currentSrc = isMedia && !selected.src.startsWith("indexeddb://") ? selected.src : "";
              return (
                <div className="space-y-2 border-t border-border pt-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                      <Link2 className="size-3.5 text-brand" />
                      Enlace / URL
                    </span>
                    {safeLink && (
                      <div className="flex items-center gap-1.5">
                        <a
                          href={safeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-medium text-brand hover:underline"
                        >
                          Abrir <ExternalLink className="size-2.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateElement(selected.id, { linkUrl: "", linkLabel: "" }, "link")
                          }
                          title="Quitar enlace"
                          className="text-muted-foreground hover:text-danger"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    )}
                  </div>
                  <input
                    type="url"
                    value={selected.linkUrl || ""}
                    onChange={(e) =>
                      onUpdateElement(selected.id, { linkUrl: e.target.value }, "link")
                    }
                    placeholder="https://... (web, reel, video o artículo)"
                    className="h-8 w-full rounded-md border border-border bg-elevated px-2.5 text-[11px] text-foreground placeholder:text-muted-foreground outline-none focus:border-brand"
                  />
                  <input
                    type="text"
                    value={selected.linkLabel || ""}
                    onChange={(e) =>
                      onUpdateElement(selected.id, { linkLabel: e.target.value }, "link")
                    }
                    placeholder="Texto del enlace (ej. Ver Reel)"
                    className="h-7 w-full rounded-md border border-border bg-elevated px-2.5 text-[11px] text-foreground placeholder:text-muted-foreground outline-none focus:border-brand"
                  />
                  {linkInfo && (
                    <div className="text-[10px] text-muted-foreground">
                      Destino: <span className="font-semibold text-foreground">{linkInfo.platformName}</span>
                    </div>
                  )}

                  {isMedia && (
                    <label className="block space-y-1 pt-1">
                      <span className="text-[10px] font-medium text-muted-foreground">
                        {selected.type === "video"
                          ? "URL de origen del video / reel"
                          : "URL de origen de la imagen"}
                      </span>
                      <input
                        type="url"
                        value={currentSrc}
                        onChange={(e) => {
                          const next = e.target.value.trim();
                          if (next) {
                            onUpdateElement(selected.id, { src: next }, "src");
                          }
                        }}
                        placeholder={
                          selected.src.startsWith("indexeddb://")
                            ? "Archivo local (pega URL para reemplazar)"
                            : "https://..."
                        }
                        className="h-7 w-full rounded-md border border-border bg-elevated px-2 text-[10px] font-mono text-foreground placeholder:text-muted-foreground outline-none focus:border-brand"
                      />
                    </label>
                  )}
                </div>
              );
            })()}

            {/* SHADOW & END OF BASIC */}

            {/* ANIMATION & TIMING (video studio only) */}
            {isVideo && showAnim && (
              <div className="space-y-2.5 pb-4">
                <span className="block text-[11px] font-semibold text-foreground">
                  Animación y tiempo en escena
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-[10px] text-muted-foreground">Entrada</span>
                    <select
                      value={selected.animationIn}
                      onChange={(e) =>
                        onUpdateElement(selected.id, {
                          animationIn: e.target.value as AnimationType,
                        })
                      }
                      className="h-7 w-full rounded-md border border-border bg-elevated px-1.5 text-[11px] text-foreground outline-none"
                    >
                      {ANIMATION_OPTIONS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[10px] text-muted-foreground">Salida</span>
                    <select
                      value={selected.animationOut}
                      onChange={(e) =>
                        onUpdateElement(selected.id, {
                          animationOut: e.target.value as AnimationType,
                        })
                      }
                      className="h-7 w-full rounded-md border border-border bg-elevated px-1.5 text-[11px] text-foreground outline-none"
                    >
                      {ANIMATION_OPTIONS.filter((o) => o.id !== "ken-burns").map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <SliderRow
                  label="Duración animación"
                  value={selected.animationDuration}
                  min={0.2}
                  max={Math.max(1, scene.duration)}
                  step={0.1}
                  display={`${selected.animationDuration.toFixed(1)}s`}
                  onChange={(animationDuration) =>
                    onUpdateElement(selected.id, { animationDuration }, "ad")
                  }
                />
                <SliderRow
                  label="Aparece en"
                  value={selected.startTime}
                  min={0}
                  max={Math.max(0, scene.duration - 0.3)}
                  step={0.1}
                  display={`${selected.startTime.toFixed(1)}s`}
                  onChange={(startTime) =>
                    onUpdateElement(selected.id, { startTime }, "st")
                  }
                />
                <SliderRow
                  label="Desaparece en"
                  value={selected.endTime ?? scene.duration}
                  min={Math.min(scene.duration, selected.startTime + 0.3)}
                  max={scene.duration}
                  step={0.1}
                  display={`${(selected.endTime ?? scene.duration).toFixed(1)}s`}
                  onChange={(endTime) =>
                    onUpdateElement(selected.id, { endTime }, "et")
                  }
                />
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
