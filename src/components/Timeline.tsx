import { useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowLeftToLine,
  ArrowRightToLine,
  ArrowUpToLine,
  ChevronDown,
  ChevronUp,
  Copy,
  Database,
  Film,
  GripHorizontal,
  Layers,
  Maximize2,
  Minus,
  Move,
  Music,
  Pause,
  Play,
  Plus,
  Redo2,
  Scissors,
  SkipBack,
  Trash2,
  Type,
  Undo2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { probeAudioFile, saveMediaBlob } from "@/src/lib/storage";
import {
  fillToCss,
  formatTimecode,
  getTotalDuration,
  type AudioTrack,
  type CanvasElement,
  type Scene,
  type StudioProject,
} from "@/src/lib/types";

export type TimelineDock = "bottom" | "top" | "left" | "right" | "floating";

export type TimelineLayoutState = {
  dock: TimelineDock;
  height: number; // px for bottom/top/floating
  sideWidth: number; // px for left/right
  floatX: number;
  floatY: number;
  floatW: number;
};

export function Timeline({
  project,
  activeSceneIndex,
  playhead,
  isPlaying,
  selectedIds,
  collapsed,
  layout,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onDeleteSelected,
  onLayoutChange,
  onToggleCollapse,
  onPlayToggle,
  onSeek,
  onSelectScene,
  onAddScene,
  onDuplicateScene,
  onDeleteScene,
  onSplitScene,
  onUpdateSceneDuration,
  onSelectElement,
  onUpdateElementTiming,
  onAddAudioTrack,
  onUpdateAudioTrack,
  onDeleteAudioTrack,
  onOpenAssets,
  onPlayFullscreen,
}: {
  project: StudioProject;
  activeSceneIndex: number;
  playhead: number;
  isPlaying: boolean;
  selectedIds: string[];
  collapsed: boolean;
  layout: TimelineLayoutState;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onDeleteSelected?: () => void;
  onLayoutChange: (updater: (prev: TimelineLayoutState) => TimelineLayoutState) => void;
  onToggleCollapse: () => void;
  onPlayToggle: () => void;
  onSeek: (t: number) => void;
  onSelectScene: (idx: number) => void;
  onAddScene: () => void;
  onDuplicateScene: (idx: number) => void;
  onDeleteScene: (idx: number) => void;
  onSplitScene: () => void;
  onUpdateSceneDuration: (idx: number, duration: number, groupKey?: string) => void;
  onSelectElement: (id: string) => void;
  onUpdateElementTiming: (
    sceneIdx: number,
    elId: string,
    startTime: number,
    endTime: number,
    groupKey?: string
  ) => void;
  onAddAudioTrack: (src: string, name: string, duration: number) => void;
  onUpdateAudioTrack: (id: string, patch: Partial<AudioTrack>) => void;
  onDeleteAudioTrack: (id: string) => void;
  onOpenAssets: () => void;
  onPlayFullscreen: () => void;
}) {
  const [pxPerSec, setPxPerSec] = useState(56);
  const trackAreaRef = useRef<HTMLDivElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const totalDur = getTotalDuration(project);
  const timelineWidth = Math.max(760, totalDur * pxPerSec + 140);

  const sceneOffsets: number[] = [];
  let cursor = 0;
  for (const s of project.scenes) {
    sceneOffsets.push(cursor);
    cursor += Math.max(0.5, s.duration);
  }
  const activeScene: Scene = project.scenes[activeSceneIndex] || project.scenes[0];
  const activeSceneOffset = sceneOffsets[activeSceneIndex] || 0;

  const seekFromPointer = (clientX: number) => {
    const el = trackAreaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left + el.scrollLeft;
    const t = Math.max(0, Math.min(totalDur, x / pxPerSec));
    onSeek(t);
  };

  const handleRulerDown = (e: React.PointerEvent) => {
    seekFromPointer(e.clientX);
    const onMove = (ev: PointerEvent) => seekFromPointer(ev.clientX);
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const startSceneTrim = (e: React.PointerEvent, idx: number, origDur: number) => {
    e.stopPropagation();
    const startX = e.clientX;
    const key = `trim-scene-${idx}-${Date.now()}`;
    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const next = Math.max(0.5, Math.min(30, origDur + dx / pxPerSec));
      onUpdateSceneDuration(idx, Math.round(next * 10) / 10, key);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const startLayerDrag = (
    e: React.PointerEvent,
    el: CanvasElement,
    mode: "move" | "left" | "right"
  ) => {
    e.stopPropagation();
    const startX = e.clientX;
    const origStart = el.startTime || 0;
    const origEnd =
      el.endTime !== null ? Math.min(el.endTime, activeScene.duration) : activeScene.duration;
    const clipLen = origEnd - origStart;
    const key = `layer-time-${el.id}-${Date.now()}`;

    const onMove = (ev: PointerEvent) => {
      const dt = (ev.clientX - startX) / pxPerSec;
      if (mode === "move") {
        const s = Math.max(0, Math.min(activeScene.duration - clipLen, origStart + dt));
        onUpdateElementTiming(
          activeSceneIndex,
          el.id,
          Math.round(s * 10) / 10,
          Math.round((s + clipLen) * 10) / 10,
          key
        );
      } else if (mode === "left") {
        const s = Math.max(0, Math.min(origEnd - 0.3, origStart + dt));
        onUpdateElementTiming(
          activeSceneIndex,
          el.id,
          Math.round(s * 10) / 10,
          origEnd,
          key
        );
      } else {
        const end = Math.max(origStart + 0.3, Math.min(activeScene.duration, origEnd + dt));
        onUpdateElementTiming(
          activeSceneIndex,
          el.id,
          origStart,
          Math.round(end * 10) / 10,
          key
        );
      }
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // Drag resize for docked heights (bottom / top) or docked widths (left / right)
  const startDockResize = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const origHeight = layout.height;
    const origSideWidth = layout.sideWidth;
    const maxH = Math.max(320, Math.round(window.innerHeight * 0.65));
    const maxW = Math.max(420, Math.round(window.innerWidth * 0.55));

    const onMove = (ev: PointerEvent) => {
      if (layout.dock === "bottom") {
        const dy = startY - ev.clientY;
        onLayoutChange((prev) => ({
          ...prev,
          height: Math.max(150, Math.min(maxH, Math.round(origHeight + dy))),
        }));
      } else if (layout.dock === "top") {
        const dy = ev.clientY - startY;
        onLayoutChange((prev) => ({
          ...prev,
          height: Math.max(150, Math.min(maxH, Math.round(origHeight + dy))),
        }));
      } else if (layout.dock === "left") {
        const dx = ev.clientX - startX;
        onLayoutChange((prev) => ({
          ...prev,
          sideWidth: Math.max(280, Math.min(maxW, Math.round(origSideWidth + dx))),
        }));
      } else if (layout.dock === "right") {
        const dx = startX - ev.clientX;
        onLayoutChange((prev) => ({
          ...prev,
          sideWidth: Math.max(280, Math.min(maxW, Math.round(origSideWidth + dx))),
        }));
      }
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // Drag whole floating timeline window
  const startFloatingMove = (e: React.PointerEvent) => {
    if (layout.dock !== "floating") return;
    if ((e.target as HTMLElement).closest("button, input, select")) return;
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = layout.floatX;
    const origY = layout.floatY;

    const onMove = (ev: PointerEvent) => {
      const nextX = Math.max(
        12,
        Math.min(window.innerWidth - Math.min(layout.floatW, window.innerWidth - 24) - 12, origX + (ev.clientX - startX))
      );
      const nextY = Math.max(
        56,
        Math.min(window.innerHeight - 64, origY + (ev.clientY - startY))
      );
      onLayoutChange((prev) => ({ ...prev, floatX: Math.round(nextX), floatY: Math.round(nextY) }));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // Resize floating timeline box
  const startFloatingResize = (
    e: React.PointerEvent,
    axes: { horizontal?: boolean; vertical?: boolean }
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const origW = layout.floatW;
    const origH = layout.height;

    const onMove = (ev: PointerEvent) => {
      const maxW = Math.max(460, window.innerWidth - layout.floatX - 16);
      const maxH = Math.max(240, window.innerHeight - layout.floatY - 16);
      onLayoutChange((prev) => ({
        ...prev,
        floatW: axes.horizontal
          ? Math.max(380, Math.min(maxW, Math.round(origW + (ev.clientX - startX))))
          : prev.floatW,
        height: axes.vertical
          ? Math.max(175, Math.min(maxH, Math.round(origH + (ev.clientY - startY))))
          : prev.height,
      }));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const adjustSizeStep = (delta: number) => {
    onLayoutChange((prev) => {
      if (prev.dock === "left" || prev.dock === "right") {
        const maxW = Math.round(window.innerWidth * 0.55);
        return { ...prev, sideWidth: Math.max(280, Math.min(maxW, prev.sideWidth + delta)) };
      }
      const maxH = Math.round(window.innerHeight * 0.65);
      return { ...prev, height: Math.max(150, Math.min(maxH, prev.height + delta)) };
    });
  };

  const handleAudioUpload = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("audio/")) return;
    const { duration } = await probeAudioFile(file);
    const { src } = await saveMediaBlob(file, {
      name: file.name,
      kind: "audio",
      mimeType: file.type,
      duration,
    });
    onAddAudioTrack(src, file.name, duration);
  };

  const rulerTicks: number[] = [];
  for (let s = 0; s <= Math.ceil(totalDur) + 1; s++) {
    rulerTicks.push(s);
  }

  const isSideDock = layout.dock === "left" || layout.dock === "right";
  const isFloating = layout.dock === "floating";

  const containerStyle: React.CSSProperties = isFloating
    ? {
        position: "fixed",
        left: layout.floatX,
        top: layout.floatY,
        width: Math.min(layout.floatW, typeof window !== "undefined" ? window.innerWidth - 24 : layout.floatW),
        height: collapsed ? 44 : layout.height,
        zIndex: 42,
      }
    : isSideDock
      ? {
          width: collapsed ? 44 : layout.sideWidth,
          height: "100%",
        }
      : {
          height: collapsed ? 42 : layout.height,
        };

  const borderClass =
    layout.dock === "top"
      ? "border-b border-border"
      : layout.dock === "left"
        ? "border-r border-border"
        : layout.dock === "right"
          ? "border-l border-border"
          : layout.dock === "floating"
            ? "rounded-2xl border border-border-strong shadow-2xl overflow-hidden"
            : "border-t border-border";

  if (isSideDock && collapsed) {
    return (
      <section
        style={containerStyle}
        className={`flex shrink-0 flex-col items-center justify-between bg-panel py-3 ${borderClass}`}
      >
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Expandir línea de tiempo"
          className="flex size-8 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:border-brand/60"
        >
          <Film className="size-4 text-brand" />
        </button>
        <span className="[writing-mode:vertical-rl] rotate-180 text-[11px] font-semibold text-muted-foreground">
          Línea de tiempo
        </span>
        <button
          type="button"
          onClick={() => onLayoutChange((p) => ({ ...p, dock: "bottom" }))}
          title="Mover línea de tiempo abajo"
          className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
        >
          <ArrowDownToLine className="size-4" />
        </button>
      </section>
    );
  }

  return (
    <section
      style={containerStyle}
      className={`relative flex shrink-0 flex-col bg-timeline select-none ${borderClass}`}
    >
      {/* Drag Splitter Handles for Docked Positions */}
      {!collapsed && layout.dock === "bottom" && (
        <div
          onPointerDown={startDockResize}
          title="Arrastra arriba o abajo para aumentar o disminuir la línea de tiempo"
          className="group absolute -top-1.5 right-0 left-0 z-30 flex h-3 cursor-ns-resize items-center justify-center"
        >
          <div className="h-1 w-14 rounded-full bg-border-strong transition-colors group-hover:bg-brand" />
        </div>
      )}
      {!collapsed && layout.dock === "top" && (
        <div
          onPointerDown={startDockResize}
          title="Arrastra arriba o abajo para aumentar o disminuir la línea de tiempo"
          className="group absolute right-0 -bottom-1.5 left-0 z-30 flex h-3 cursor-ns-resize items-center justify-center"
        >
          <div className="h-1 w-14 rounded-full bg-border-strong transition-colors group-hover:bg-brand" />
        </div>
      )}
      {!collapsed && layout.dock === "left" && (
        <div
          onPointerDown={startDockResize}
          title="Arrastra para ampliar o reducir el ancho de la línea de tiempo"
          className="group absolute top-0 -right-1.5 bottom-0 z-30 flex w-3 cursor-ew-resize items-center justify-center"
        >
          <div className="h-14 w-1 rounded-full bg-border-strong transition-colors group-hover:bg-brand" />
        </div>
      )}
      {!collapsed && layout.dock === "right" && (
        <div
          onPointerDown={startDockResize}
          title="Arrastra para ampliar o reducir el ancho de la línea de tiempo"
          className="group absolute top-0 bottom-0 -left-1.5 z-30 flex w-3 cursor-ew-resize items-center justify-center"
        >
          <div className="h-14 w-1 rounded-full bg-border-strong transition-colors group-hover:bg-brand" />
        </div>
      )}

      {/* Toolbar (also serves as drag handle when floating) */}
      <div
        onPointerDown={startFloatingMove}
        className={`flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-panel px-3 py-1 ${
          isFloating ? "cursor-move" : ""
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {isFloating && (
            <span
              title="Arrastra desde aquí para mover la línea de tiempo por la pantalla"
              className="flex items-center gap-1 rounded bg-elevated px-1.5 py-0.5 text-[10px] font-semibold text-brand"
            >
              <GripHorizontal className="size-3.5" />
              Mover
            </span>
          )}
          <button
            type="button"
            onClick={() => onSeek(0)}
            title="Ir al inicio"
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground"
          >
            <SkipBack className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onPlayToggle}
            title="Reproducir / Pausar (Espacio)"
            className="flex size-7 items-center justify-center rounded-md bg-brand text-brand-foreground hover:bg-brand-hover"
          >
            {isPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5 ml-0.5" />}
          </button>
          <span className="ml-0.5 font-mono text-[11px] font-medium text-foreground tabular-nums">
            {formatTimecode(playhead)}{" "}
            <span className="text-muted-foreground">/ {formatTimecode(totalDur)}</span>
          </span>

          <span className="mx-1 h-4 w-px bg-border" />

          {onUndo && (
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Deshacer (Ctrl+Z)"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground disabled:opacity-35"
            >
              <Undo2 className="size-3.5" />
            </button>
          )}
          {onRedo && (
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Rehacer (Ctrl+Y)"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground disabled:opacity-35"
            >
              <Redo2 className="size-3.5" />
            </button>
          )}

          {(onUndo || onRedo) && <span className="mx-0.5 h-4 w-px bg-border" />}

          <button
            type="button"
            onClick={onSplitScene}
            title="Dividir escena en el cabezal (S)"
            className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60 whitespace-nowrap"
          >
            <Scissors className="size-3 text-brand" />
            <span className={isSideDock ? "hidden" : "inline"}>Dividir</span>
          </button>
          <button
            type="button"
            onClick={() => onDuplicateScene(activeSceneIndex)}
            title="Duplicar escena"
            className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground whitespace-nowrap"
          >
            <Copy className="size-3" />
            <span className={isSideDock ? "hidden" : "hidden sm:inline"}>Duplicar</span>
          </button>
          <button
            type="button"
            onClick={onAddScene}
            className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60 whitespace-nowrap"
          >
            <Plus className="size-3" />
            Escena
          </button>
          {selectedIds.length > 0 && onDeleteSelected ? (
            <button
              type="button"
              onClick={onDeleteSelected}
              title="Borrar capa seleccionada (Supr)"
              className="flex h-7 items-center gap-1 rounded-md border border-danger/35 bg-danger/10 px-2 text-[11px] font-medium text-danger hover:bg-danger/20 whitespace-nowrap"
            >
              <Trash2 className="size-3" />
              <span className={isSideDock ? "hidden" : "hidden sm:inline"}>Borrar capa</span>
            </button>
          ) : (
            project.scenes.length > 1 && (
              <button
                type="button"
                onClick={() => onDeleteScene(activeSceneIndex)}
                title="Eliminar escena actual"
                className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
              >
                <Trash2 className="size-3.5" />
              </button>
            )
          )}
        </div>

        {/* Right Controls: Direct Assets + Audio + Size/Dock Flexibility + Zoom + Collapse */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenAssets}
            title="Abrir Biblioteca de Assets directamente en el editor"
            className="flex h-7 items-center gap-1 rounded-md border border-brand/40 bg-brand/10 px-2 text-[11px] font-semibold text-brand transition-colors hover:bg-brand/20 whitespace-nowrap"
          >
            <Database className="size-3" />
            <span>Assets</span>
          </button>

          <input
            ref={audioInputRef}
            type="file"
            accept="audio/*"
            onChange={(e) => handleAudioUpload(e.target.files?.[0])}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            title="Subir música o narración a la pista"
            className="hidden h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60 sm:flex whitespace-nowrap"
          >
            <Music className="size-3 text-sun" />
            + Audio
          </button>

          {/* Height / Width step controls (disminuir / aumentar panel) */}
          {!collapsed && (
            <div
              className="flex items-center rounded-md border border-border bg-card"
              title="Disminuir o aumentar tamaño de la línea de tiempo"
            >
              <button
                type="button"
                onClick={() => adjustSizeStep(-48)}
                title="Disminuir altura/tamaño"
                className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <Minus className="size-3" />
              </button>
              <span className="px-1 font-mono text-[10px] text-muted-foreground tabular-nums">
                {isSideDock ? `${layout.sideWidth}` : `${layout.height}`}
              </span>
              <button
                type="button"
                onClick={() => adjustSizeStep(48)}
                title="Aumentar altura/tamaño"
                className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <Plus className="size-3" />
              </button>
            </div>
          )}

          {/* Dock position switcher (Mover: Abajo / Arriba / Izquierda / Derecha / Flotante) */}
          <div className="flex items-center rounded-md border border-border bg-elevated p-0.5">
            {(
              [
                ["bottom", "Acoplar abajo", ArrowDownToLine],
                ["top", "Mover arriba", ArrowUpToLine],
                ["left", "Mover a izquierda", ArrowLeftToLine],
                ["right", "Mover a derecha", ArrowRightToLine],
                ["floating", "Modo flotante libre", Move],
              ] as const
            ).map(([dockKey, titleText, Icon]) => {
              const active = layout.dock === dockKey;
              return (
                <button
                  key={dockKey}
                  type="button"
                  onClick={() => onLayoutChange((prev) => ({ ...prev, dock: dockKey }))}
                  title={titleText}
                  className={`flex size-6 items-center justify-center rounded transition-colors ${
                    active
                      ? "bg-brand text-white shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3" />
                </button>
              );
            })}
          </div>

          {!collapsed && !isSideDock && (
            <div className="hidden items-center gap-1 md:flex">
              <span className="text-[10px] text-muted-foreground">Zoom</span>
              <input
                type="range"
                min={28}
                max={140}
                value={pxPerSec}
                onChange={(e) => setPxPerSec(Number(e.target.value))}
                className="studio-slider w-16"
              />
            </div>
          )}

          <button
            type="button"
            onClick={onPlayFullscreen}
            title="Reproducir en pantalla completa"
            className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60 whitespace-nowrap"
          >
            <Maximize2 className="size-3 text-brand" />
            <span className={isSideDock ? "hidden" : "hidden lg:inline"}>Pantalla completa</span>
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? "Expandir línea de tiempo" : "Contraer línea de tiempo"}
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground"
          >
            {collapsed ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
        </div>
      </div>

      {/* Tracks area */}
      {!collapsed && (
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Left fixed CapCut track headers */}
          <div className="flex w-28 shrink-0 flex-col border-r border-border bg-panel text-[11px] font-medium text-muted-foreground sm:w-36">
            <div className="flex h-6 shrink-0 items-center border-b border-border px-2.5 text-[10px] font-mono tabular-nums text-muted-foreground/80">
              Pistas
            </div>
            <div className="flex h-16 shrink-0 items-center justify-between gap-1.5 border-b border-border px-2.5">
              <span className="flex items-center gap-1.5 truncate text-foreground font-semibold">
                <Film className="size-3.5 shrink-0 text-brand" />
                <span className="truncate">Principal</span>
              </span>
              <span className="font-mono text-[9px] text-muted-foreground tabular-nums">
                {project.scenes.length}
              </span>
            </div>
            <div className="flex min-h-[56px] flex-1 items-center justify-between gap-1.5 border-b border-border px-2.5">
              <span className="flex items-center gap-1.5 truncate">
                <Layers className="size-3.5 shrink-0 text-selection" />
                <span className="truncate">Superposic.</span>
              </span>
              <span className="font-mono text-[9px] text-muted-foreground tabular-nums">
                {activeScene.elements.length}
              </span>
            </div>
            <div className="flex h-12 shrink-0 items-center justify-between gap-1.5 px-2.5">
              <span className="flex items-center gap-1.5 truncate">
                <Music className="size-3.5 shrink-0 text-sun" />
                <span className="truncate">Audio</span>
              </span>
              <span className="font-mono text-[9px] text-muted-foreground tabular-nums">
                {project.audioTracks.length}
              </span>
            </div>
          </div>

          {/* Scrollable tracks */}
          <div ref={trackAreaRef} className="relative flex-1 overflow-x-auto overflow-y-hidden">
            <div className="relative flex h-full flex-col" style={{ width: timelineWidth }}>
              {/* Time ruler */}
              <div
                onPointerDown={handleRulerDown}
                className="relative h-6 shrink-0 cursor-ew-resize border-b border-border bg-panel/70 select-none"
              >
                {rulerTicks.map((s) => (
                  <div
                    key={s}
                    className="absolute top-0 bottom-0 border-l border-border-strong/60"
                    style={{ left: s * pxPerSec }}
                  >
                    <span className="ml-1 font-mono text-[9px] text-muted-foreground tabular-nums">
                      {s}s
                    </span>
                  </div>
                ))}
              </div>

              {/* Main Video / Scenes track */}
              <div className="relative flex h-16 shrink-0 items-center border-b border-border py-1.5">
                {project.scenes.map((scene, idx) => {
                  const isActive = idx === activeSceneIndex;
                  const wPx = Math.max(48, scene.duration * pxPerSec);
                  return (
                    <div
                      key={scene.id}
                      onClick={() => {
                        onSelectScene(idx);
                        onSeek(sceneOffsets[idx]);
                      }}
                      className={`group relative h-full shrink-0 cursor-pointer overflow-hidden rounded-md border-2 transition-colors ${
                        isActive
                          ? "border-brand ring-1 ring-brand/40"
                          : "border-border hover:border-border-strong"
                      }`}
                      style={{
                        width: wPx,
                        background: fillToCss(scene.background),
                      }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                      {idx > 0 && scene.transition !== "none" && (
                        <div
                          title={`Transición: ${scene.transition}`}
                          className="absolute top-1.5 left-1.5 flex size-4 items-center justify-center rounded bg-black/70 text-brand"
                        >
                          <ArrowLeftRight className="size-2.5" />
                        </div>
                      )}
                      <div className="relative flex h-full flex-col justify-between p-1.5 text-white">
                        <span className={`truncate text-[10px] font-semibold ${idx > 0 && scene.transition !== "none" ? "pl-5" : ""}`}>
                          {idx + 1}. {scene.name}
                        </span>
                        <span className="font-mono text-[9px] text-white/85 tabular-nums">
                          {scene.duration.toFixed(1)}s
                          {idx > 0 && scene.transition !== "none" ? ` · ${scene.transition}` : ""}
                        </span>
                      </div>

                      <div
                        onPointerDown={(e) => startSceneTrim(e, idx, scene.duration)}
                        title="Arrastra para ajustar duración"
                        className="absolute top-0 right-0 bottom-0 w-2.5 cursor-ew-resize bg-white/0 transition-colors group-hover:bg-white/20 hover:bg-brand/90"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Overlay / Layers track (grows flexibly with timeline height) */}
              <div className="relative min-h-[56px] flex-1 overflow-y-auto border-b border-border py-1.5">
                {activeScene.elements.length === 0 ? (
                  <div className="flex h-full items-center gap-2 pl-3 text-[10px] text-muted-foreground">
                    <span>Sin capas en esta escena.</span>
                    <button
                      type="button"
                      onClick={onOpenAssets}
                      className="font-semibold text-brand underline"
                    >
                      Añadir desde Assets
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {activeScene.elements.map((el) => {
                      const s = el.startTime || 0;
                      const e =
                        el.endTime !== null
                          ? Math.min(el.endTime, activeScene.duration)
                          : activeScene.duration;
                      const leftPx = (activeSceneOffset + s) * pxPerSec;
                      const widthPx = Math.max(24, (e - s) * pxPerSec);
                      const isSel = selectedIds.includes(el.id);
                      const barColor =
                        el.type === "text"
                          ? "bg-selection/90"
                          : el.type === "video"
                            ? "bg-brand/90"
                            : el.type === "image"
                              ? "bg-emerald-600/90"
                              : "bg-zinc-500/85";

                      return (
                        <div key={el.id} className="relative h-6">
                          <div
                            onClick={() => onSelectElement(el.id)}
                            onPointerDown={(ev) => startLayerDrag(ev, el, "move")}
                            className={`absolute top-0 bottom-0 flex cursor-grab items-center overflow-hidden rounded-md px-1.5 text-[10px] font-medium text-white active:cursor-grabbing ${barColor} ${
                              isSel ? "ring-2 ring-white" : ""
                            }`}
                            style={{ left: leftPx, width: widthPx }}
                          >
                            <div
                              onPointerDown={(ev) => startLayerDrag(ev, el, "left")}
                              className="absolute top-0 bottom-0 left-0 w-1.5 cursor-ew-resize hover:bg-white/45"
                            />
                            {el.type === "text" && <Type className="size-3 shrink-0 opacity-85 mr-1" />}
                            {el.type === "video" && <Film className="size-3 shrink-0 opacity-85 mr-1" />}
                            <span className="truncate">{el.name}</span>
                            <div
                              onPointerDown={(ev) => startLayerDrag(ev, el, "right")}
                              className="absolute top-0 right-0 bottom-0 w-1.5 cursor-ew-resize hover:bg-white/45"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Audio tracks with CapCut waveform styling */}
              <div className="relative h-12 shrink-0 py-1.5">
                {project.audioTracks.length === 0 ? (
                  <div className="flex h-full items-center gap-2 pl-2">
                    <button
                      type="button"
                      onClick={() => audioInputRef.current?.click()}
                      className="flex h-full items-center gap-1.5 rounded-md border border-dashed border-border-strong px-3 text-[10px] text-muted-foreground hover:border-sun hover:text-foreground"
                    >
                      <Music className="size-3" /> Añadir música o narración (MP3 / WAV)
                    </button>
                    <button
                      type="button"
                      onClick={onOpenAssets}
                      className="flex h-full items-center gap-1 rounded-md border border-border bg-card px-2.5 text-[10px] font-semibold text-brand hover:border-brand/60"
                    >
                      <Database className="size-3" />
                      Desde Assets
                    </button>
                  </div>
                ) : (
                  project.audioTracks.map((track) => (
                    <div
                      key={track.id}
                      className="relative flex items-center gap-2 overflow-hidden rounded-md border border-sun/45 bg-sun/18 px-2 text-[10px] text-foreground"
                      style={{
                        position: "absolute",
                        top: 6,
                        bottom: 6,
                        left: track.startTime * pxPerSec,
                        width: Math.max(96, Math.min(totalDur, track.duration) * pxPerSec),
                      }}
                    >
                      {/* Subtle audio waveform background */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-25"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(90deg, currentColor 0px, currentColor 2px, transparent 2px, transparent 6px)",
                          maskImage:
                            "linear-gradient(to bottom, transparent 20%, black 50%, transparent 80%)",
                          WebkitMaskImage:
                            "linear-gradient(to bottom, transparent 20%, black 50%, transparent 80%)",
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateAudioTrack(track.id, { muted: !track.muted })}
                        className="relative z-10 shrink-0 text-foreground"
                      >
                        {track.muted ? (
                          <VolumeX className="size-3 text-danger" />
                        ) : (
                          <Volume2 className="size-3 text-sun" />
                        )}
                      </button>
                      <span className="relative z-10 flex-1 truncate font-medium">{track.name}</span>
                      <button
                        type="button"
                        onClick={() => onDeleteAudioTrack(track.id)}
                        className="relative z-10 shrink-0 text-muted-foreground hover:text-danger"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* CapCut Playhead indicator */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-foreground dark:bg-white shadow-sm"
                style={{ left: playhead * pxPerSec }}
              >
                <div className="size-2.5 -translate-x-1 rotate-45 bg-brand shadow" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating free resize handles */}
      {isFloating && !collapsed && (
        <>
          <div
            onPointerDown={(e) => startFloatingResize(e, { horizontal: true })}
            title="Ajustar ancho"
            className="absolute top-10 right-0 bottom-3 z-30 w-2 cursor-ew-resize"
          />
          <div
            onPointerDown={(e) => startFloatingResize(e, { vertical: true })}
            title="Ajustar alto"
            className="absolute right-3 bottom-0 left-0 z-30 h-2 cursor-ns-resize"
          />
          <div
            onPointerDown={(e) => startFloatingResize(e, { horizontal: true, vertical: true })}
            title="Arrastra para redimensionar ancho y alto"
            className="absolute right-0 bottom-0 z-40 flex size-4 cursor-nwse-resize items-end justify-end p-0.5"
          >
            <div className="size-2 border-r-2 border-b-2 border-brand/80" />
          </div>
        </>
      )}
    </section>
  );
}
