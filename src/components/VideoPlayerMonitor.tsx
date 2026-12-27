import type { ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Grid,
  Maximize2,
  Minus,
  Pause,
  Play,
  Plus,
  Scan,
  ShieldCheck,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { formatTimecode } from "@/src/lib/types";

const QUICK_RATIOS: { label: string; w: number; h: number }[] = [
  { label: "9:16", w: 1080, h: 1920 },
  { label: "16:9", w: 1920, h: 1080 },
  { label: "1:1", w: 1080, h: 1080 },
  { label: "4:5", w: 1080, h: 1350 },
];

export function VideoPlayerMonitor({
  stageBoxRef,
  children,
  sceneIndex,
  scenesCount,
  sceneName,
  width,
  height,
  zoom,
  playhead,
  totalDuration,
  isPlaying,
  showGrid,
  showSafeZone,
  onPlayToggle,
  onSeek,
  onPrevScene,
  onNextScene,
  onResize,
  onZoomChange,
  onFitZoom,
  onToggleGrid,
  onToggleSafeZone,
  onPlayFullscreen,
}: {
  stageBoxRef: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
  sceneIndex: number;
  scenesCount: number;
  sceneName: string;
  width: number;
  height: number;
  zoom: number;
  playhead: number;
  totalDuration: number;
  isPlaying: boolean;
  showGrid: boolean;
  showSafeZone: boolean;
  onPlayToggle: () => void;
  onSeek: (t: number) => void;
  onPrevScene: () => void;
  onNextScene: () => void;
  onResize: (w: number, h: number) => void;
  onZoomChange: (z: number) => void;
  onFitZoom: () => void;
  onToggleGrid: () => void;
  onToggleSafeZone: () => void;
  onPlayFullscreen: () => void;
}) {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-stage">
      {/* Player Header Bar (CapCut "Reproductor" bar) */}
      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border bg-panel px-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-[11px] font-semibold text-foreground whitespace-nowrap">
            Reproductor
          </span>
          <span aria-hidden="true" className="text-muted-foreground/50">
            ·
          </span>
          <span className="truncate font-mono text-[10px] text-muted-foreground tabular-nums">
            Escena {sceneIndex + 1}/{scenesCount} · {sceneName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Quick Ratio Switcher */}
          <div className="hidden items-center gap-0.5 rounded-md border border-border bg-elevated p-0.5 sm:flex">
            {QUICK_RATIOS.map((r) => {
              const active = r.w === width && r.h === height;
              return (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => onResize(r.w, r.h)}
                  title={`Cambiar formato a ${r.label} (${r.w}×${r.h})`}
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                    active
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleSafeZone}
            title="Mostrar u ocultar zona segura de Reels / TikTok"
            className={`flex h-6 items-center gap-1 rounded-md border px-2 text-[10px] font-medium transition-colors whitespace-nowrap ${
              showSafeZone
                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-500"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShieldCheck className="size-3" />
            <span className="hidden lg:inline">Zona segura</span>
          </button>

          <button
            type="button"
            onClick={onToggleGrid}
            title="Cuadrícula de tercios"
            className={`flex size-6 items-center justify-center rounded-md border transition-colors ${
              showGrid
                ? "border-brand/50 bg-brand/15 text-brand"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <Grid className="size-3" />
          </button>
        </div>
      </div>

      {/* Player Canvas Monitor Surface */}
      <div
        ref={stageBoxRef}
        className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#0a0b0f]/95 dark:bg-[#090a0d]"
      >
        {children}
      </div>

      {/* CapCut Transport Bar directly under Player */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-t border-border bg-panel px-3">
        {/* Left: Live Tabular Timecode */}
        <div className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] tabular-nums">
          <span className="font-semibold text-brand">{formatTimecode(playhead)}</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-muted-foreground">{formatTimecode(totalDuration)}</span>
        </div>

        {/* Center: Transport Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrevScene}
            disabled={sceneIndex <= 0}
            title="Escena anterior"
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground disabled:opacity-30"
          >
            <SkipBack className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onSeek(Math.max(0, playhead - 0.1))}
            title="Retroceder 0.1s"
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground"
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onPlayToggle}
            title="Reproducir / Pausar (Espacio)"
            className="mx-1 flex size-8 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-sm transition-transform hover:bg-brand-hover active:scale-95"
          >
            {isPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={() => onSeek(Math.min(totalDuration, playhead + 0.1))}
            title="Avanzar 0.1s"
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground"
          >
            <ChevronRight className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onNextScene}
            disabled={sceneIndex >= scenesCount - 1}
            title="Escena siguiente"
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground disabled:opacity-30"
          >
            <SkipForward className="size-3.5" />
          </button>
        </div>

        {/* Right: Monitor Zoom & Fullscreen */}
        <div className="flex items-center gap-1 shrink-0">
          <div className="hidden items-center gap-0.5 rounded-md border border-border bg-card px-1 sm:flex">
            <button
              type="button"
              onClick={() => onZoomChange(Math.max(0.15, zoom - 0.08))}
              title="Alejar vista"
              className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <Minus className="size-3" />
            </button>
            <span className="w-10 text-center font-mono text-[10px] text-foreground tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => onZoomChange(Math.min(2.2, zoom + 0.08))}
              title="Acercar vista"
              className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <Plus className="size-3" />
            </button>
            <button
              type="button"
              onClick={onFitZoom}
              title="Ajustar al reproductor"
              className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <Scan className="size-3" />
            </button>
          </div>
          <button
            type="button"
            onClick={onPlayFullscreen}
            title="Vista previa a pantalla completa"
            className="flex size-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:border-brand/60 hover:text-foreground"
          >
            <Maximize2 className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
