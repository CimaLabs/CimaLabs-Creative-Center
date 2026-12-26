import { useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Film,
  Layers,
  Maximize2,
  Music,
  Pause,
  Play,
  Plus,
  Scissors,
  SkipBack,
  Trash2,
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

export function Timeline({
  project,
  activeSceneIndex,
  playhead,
  isPlaying,
  selectedIds,
  collapsed,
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
  onPlayFullscreen,
}: {
  project: StudioProject;
  activeSceneIndex: number;
  playhead: number;
  isPlaying: boolean;
  selectedIds: string[];
  collapsed: boolean;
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
  onPlayFullscreen: () => void;
}) {
  const [pxPerSec, setPxPerSec] = useState(56);
  const trackAreaRef = useRef<HTMLDivElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const totalDur = getTotalDuration(project);
  const timelineWidth = Math.max(760, totalDur * pxPerSec + 140);

  // Compute scene cumulative offsets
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
    const origEnd = el.endTime !== null ? Math.min(el.endTime, activeScene.duration) : activeScene.duration;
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

  return (
    <section
      className={`flex shrink-0 flex-col border-t border-border bg-timeline transition-all ${
        collapsed ? "h-10" : "h-[238px]"
      }`}
    >
      {/* Toolbar */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-3 border-b border-border bg-panel px-3">
        <div className="flex items-center gap-1.5">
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
          <span className="ml-1 font-mono text-[11px] font-medium text-foreground tabular-nums">
            {formatTimecode(playhead)}{" "}
            <span className="text-muted-foreground">/ {formatTimecode(totalDur)}</span>
          </span>

          <span className="mx-1.5 h-4 w-px bg-border" />

          <button
            type="button"
            onClick={onSplitScene}
            title="Dividir escena en el cabezal (S)"
            className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60 whitespace-nowrap"
          >
            <Scissors className="size-3" />
            Dividir
          </button>
          <button
            type="button"
            onClick={() => onDuplicateScene(activeSceneIndex)}
            title="Duplicar escena"
            className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground whitespace-nowrap"
          >
            <Copy className="size-3" />
            <span className="hidden sm:inline">Duplicar</span>
          </button>
          <button
            type="button"
            onClick={onAddScene}
            className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60 whitespace-nowrap"
          >
            <Plus className="size-3" />
            Escena
          </button>
          {project.scenes.length > 1 && (
            <button
              type="button"
              onClick={() => onDeleteScene(activeSceneIndex)}
              title="Eliminar escena actual"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
            >
              <Trash2 className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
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
            className="hidden h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground hover:border-brand/60 sm:flex whitespace-nowrap"
          >
            <Music className="size-3 text-sun" />
            + Audio
          </button>

          {!collapsed && (
            <div className="hidden items-center gap-1.5 md:flex">
              <span className="text-[10px] text-muted-foreground">Zoom</span>
              <input
                type="range"
                min={28}
                max={120}
                value={pxPerSec}
                onChange={(e) => setPxPerSec(Number(e.target.value))}
                className="studio-slider w-20"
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
            <span className="hidden sm:inline">Pantalla completa</span>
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
        <div className="flex flex-1 overflow-hidden">
          {/* Left fixed track labels */}
          <div className="flex w-28 shrink-0 flex-col border-r border-border bg-panel text-[11px] font-medium text-muted-foreground">
            <div className="h-6 border-b border-border" />
            <div className="flex h-14 items-center gap-1.5 border-b border-border px-2.5">
              <Film className="size-3.5 text-brand" />
              <span className="truncate">Escenas</span>
            </div>
            <div className="flex flex-1 items-center gap-1.5 border-b border-border px-2.5">
              <Layers className="size-3.5 text-selection" />
              <span className="truncate">Capas</span>
            </div>
            <div className="flex h-11 items-center gap-1.5 px-2.5">
              <Music className="size-3.5 text-sun" />
              <span className="truncate">Audio</span>
            </div>
          </div>

          {/* Scrollable tracks */}
          <div ref={trackAreaRef} className="relative flex-1 overflow-x-auto overflow-y-hidden">
            <div className="relative flex h-full flex-col" style={{ width: timelineWidth }}>
              {/* Time ruler */}
              <div
                onPointerDown={handleRulerDown}
                className="relative h-6 shrink-0 cursor-ew-resize border-b border-border bg-panel/60 select-none"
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

              {/* Scenes track */}
              <div className="relative flex h-14 shrink-0 items-center border-b border-border py-1.5">
                {project.scenes.map((scene, idx) => {
                  const isActive = idx === activeSceneIndex;
                  const wPx = Math.max(44, scene.duration * pxPerSec);
                  return (
                    <div
                      key={scene.id}
                      onClick={() => {
                        onSelectScene(idx);
                        onSeek(sceneOffsets[idx]);
                      }}
                      className={`group relative h-full shrink-0 cursor-pointer overflow-hidden rounded-md border-2 transition-colors ${
                        isActive ? "border-brand" : "border-border hover:border-border-strong"
                      }`}
                      style={{
                        width: wPx,
                        background: fillToCss(scene.background),
                      }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                      <div className="relative flex h-full flex-col justify-between p-1.5 text-white">
                        <span className="truncate text-[10px] font-semibold">
                          {idx + 1}. {scene.name}
                        </span>
                        <span className="font-mono text-[9px] text-white/80 tabular-nums">
                          {scene.duration.toFixed(1)}s
                          {idx > 0 && scene.transition !== "none" ? ` · ${scene.transition}` : ""}
                        </span>
                      </div>

                      {/* Right edge duration trim handle */}
                      <div
                        onPointerDown={(e) => startSceneTrim(e, idx, scene.duration)}
                        title="Arrastra para ajustar duración"
                        className="absolute top-0 right-0 bottom-0 w-2 cursor-ew-resize bg-white/0 transition-colors hover:bg-brand/90"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Active scene layers timing bars */}
              <div className="relative flex-1 overflow-y-auto border-b border-border py-1">
                {activeScene.elements.length === 0 ? (
                  <div className="flex h-full items-center pl-3 text-[10px] text-muted-foreground">
                    Sin capas en esta escena
                  </div>
                ) : (
                  <div className="space-y-1">
                    {activeScene.elements.slice(0, 6).map((el) => {
                      const s = el.startTime || 0;
                      const e = el.endTime !== null ? Math.min(el.endTime, activeScene.duration) : activeScene.duration;
                      const leftPx = (activeSceneOffset + s) * pxPerSec;
                      const widthPx = Math.max(24, (e - s) * pxPerSec);
                      const isSel = selectedIds.includes(el.id);
                      const barColor =
                        el.type === "text"
                          ? "bg-selection/85"
                          : el.type === "video"
                            ? "bg-brand/85"
                            : el.type === "image"
                              ? "bg-emerald-600/85"
                              : "bg-zinc-500/80";

                      return (
                        <div key={el.id} className="relative h-5">
                          <div
                            onClick={() => onSelectElement(el.id)}
                            onPointerDown={(ev) => startLayerDrag(ev, el, "move")}
                            className={`absolute top-0 bottom-0 flex cursor-grab items-center overflow-hidden rounded px-1.5 text-[10px] font-medium text-white active:cursor-grabbing ${barColor} ${
                              isSel ? "ring-1 ring-white" : ""
                            }`}
                            style={{ left: leftPx, width: widthPx }}
                          >
                            <div
                              onPointerDown={(ev) => startLayerDrag(ev, el, "left")}
                              className="absolute top-0 bottom-0 left-0 w-1.5 cursor-ew-resize hover:bg-white/40"
                            />
                            <span className="truncate px-1">{el.name}</span>
                            <div
                              onPointerDown={(ev) => startLayerDrag(ev, el, "right")}
                              className="absolute top-0 right-0 bottom-0 w-1.5 cursor-ew-resize hover:bg-white/40"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Audio tracks */}
              <div className="relative h-11 shrink-0 py-1.5">
                {project.audioTracks.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => audioInputRef.current?.click()}
                    className="ml-2 flex h-full items-center gap-1.5 rounded-md border border-dashed border-border-strong px-3 text-[10px] text-muted-foreground hover:border-sun hover:text-foreground"
                  >
                    <Music className="size-3" /> Añadir música o narración (MP3 / WAV)
                  </button>
                ) : (
                  project.audioTracks.map((track) => (
                    <div
                      key={track.id}
                      className="absolute top-1.5 bottom-1.5 flex items-center gap-2 rounded-md border border-sun/40 bg-sun/20 px-2 text-[10px] text-foreground"
                      style={{
                        left: track.startTime * pxPerSec,
                        width: Math.max(96, Math.min(totalDur, track.duration) * pxPerSec),
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onUpdateAudioTrack(track.id, { muted: !track.muted })}
                        className="shrink-0 text-foreground"
                      >
                        {track.muted ? (
                          <VolumeX className="size-3 text-danger" />
                        ) : (
                          <Volume2 className="size-3 text-sun" />
                        )}
                      </button>
                      <span className="truncate font-medium flex-1">{track.name}</span>
                      <button
                        type="button"
                        onClick={() => onDeleteAudioTrack(track.id)}
                        className="shrink-0 text-muted-foreground hover:text-danger"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Playhead indicator */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-brand"
                style={{ left: playhead * pxPerSec }}
              >
                <div className="size-2.5 -translate-x-1 rotate-45 bg-brand" />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
