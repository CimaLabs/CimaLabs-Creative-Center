import { useState } from "react";
import {
  BookmarkPlus,
  ChevronLeft,
  Database,
  Download,
  Grid,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  Play,
  Plus,
  Presentation,
  Redo2,
  Scan,
  Sun,
  Undo2,
} from "lucide-react";
import { LogoMark } from "./Logo";
import type { StudioTheme } from "@/src/lib/storage";
import { FORMAT_PRESETS } from "@/src/lib/types";

export function TopBar({
  studioMode,
  title,
  width,
  height,
  zoom,
  canUndo,
  canRedo,
  showGrid,
  theme,
  workspaceFullscreen,
  onBack,
  onRename,
  onResize,
  onUndo,
  onRedo,
  onZoomChange,
  onFitZoom,
  onToggleGrid,
  onToggleTheme,
  onToggleWorkspaceFullscreen,
  onPresent,
  onPlayFullscreen,
  onOpenAssets,
  onOpenSaveTemplate,
  onOpenExport,
}: {
  studioMode: "design" | "video";
  title: string;
  width: number;
  height: number;
  zoom: number;
  canUndo: boolean;
  canRedo: boolean;
  showGrid: boolean;
  theme: StudioTheme;
  workspaceFullscreen: boolean;
  onBack: () => void;
  onRename: (next: string) => void;
  onResize: (w: number, h: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onZoomChange: (z: number) => void;
  onFitZoom: () => void;
  onToggleGrid: () => void;
  onToggleTheme: () => void;
  onToggleWorkspaceFullscreen: () => void;
  onPresent: () => void;
  onPlayFullscreen: () => void;
  onOpenAssets?: () => void;
  onOpenSaveTemplate: () => void;
  onOpenExport: () => void;
}) {
  const [sizeOpen, setSizeOpen] = useState(false);
  const [cw, setCw] = useState(width);
  const [ch, setCh] = useState(height);
  const isVideo = studioMode === "video";
  const presets = FORMAT_PRESETS.filter((p) =>
    isVideo ? p.category === "video" : p.category !== "video"
  );

  return (
    <header
      className={`relative z-30 flex shrink-0 items-center justify-between gap-3 border-b border-border bg-panel px-3 ${
        isVideo ? "h-11" : "h-13"
      }`}
    >
      {/* Left: back + logo + studio context + inline title + (in video mode: quick Undo/Redo & Format) */}
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          title={isVideo ? "Volver a Reels y Video" : "Volver a Diseño y Blog"}
          className="flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground shrink-0 whitespace-nowrap"
        >
          <ChevronLeft className="size-4" />
          <LogoMark className="size-4.5" />
          <span className="hidden sm:inline">{isVideo ? "Proyectos" : "Diseño y Blog"}</span>
        </button>
        <span className="h-4 w-px bg-border shrink-0" />
        <input
          type="text"
          value={title}
          onChange={(e) => onRename(e.target.value)}
          aria-label="Título del proyecto"
          className="h-7 w-36 rounded-md bg-transparent px-2 text-xs font-semibold text-foreground outline-none hover:bg-elevated focus:bg-elevated sm:w-48 truncate"
        />

        {isVideo && (
          <div className="hidden items-center gap-1 border-l border-border pl-2 md:flex">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Deshacer (Ctrl+Z)"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground disabled:opacity-35"
            >
              <Undo2 className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Rehacer (Ctrl+Y)"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground disabled:opacity-35"
            >
              <Redo2 className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Center: Format resize (+ Undo/Redo + Zoom in Design mode; Format selector in Video mode) */}
      <div className="hidden items-center gap-1.5 md:flex">
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setCw(width);
              setCh(height);
              setSizeOpen((v) => !v);
            }}
            className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 font-mono text-[11px] font-medium text-foreground tabular-nums transition-colors hover:bg-elevated whitespace-nowrap"
          >
            {width} × {height}
          </button>
          {sizeOpen && (
            <div className="absolute top-9 left-0 z-50 w-72 space-y-3 rounded-xl border border-border-strong bg-card p-3 shadow-2xl">
              <div className="text-xs font-semibold text-foreground">
                {isVideo ? "Formato de video" : "Redimensionar lienzo"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {presets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onResize(p.width, p.height);
                      setSizeOpen(false);
                    }}
                    className={`rounded-md border px-2 py-1.5 text-left text-[11px] transition-colors ${
                      p.width === width && p.height === height
                        ? "border-brand bg-brand/10 text-foreground"
                        : "border-border bg-elevated text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className="truncate font-medium text-foreground">{p.shortLabel}</div>
                    <div className="font-mono text-[10px] tabular-nums">{p.hint}</div>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 border-t border-border pt-2.5">
                <input
                  type="number"
                  value={cw}
                  onChange={(e) => setCw(Number(e.target.value))}
                  className="h-7 w-full rounded-md border border-border bg-elevated px-2 font-mono text-[11px] text-foreground tabular-nums"
                />
                <span className="text-xs text-muted-foreground">×</span>
                <input
                  type="number"
                  value={ch}
                  onChange={(e) => setCh(Number(e.target.value))}
                  className="h-7 w-full rounded-md border border-border bg-elevated px-2 font-mono text-[11px] text-foreground tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (cw >= 200 && ch >= 200) {
                      onResize(Math.min(4096, cw), Math.min(4096, ch));
                      setSizeOpen(false);
                    }
                  }}
                  className="h-7 rounded-md bg-brand px-2.5 text-[11px] font-semibold text-brand-foreground shrink-0"
                >
                  Aplicar
                </button>
              </div>
            </div>
          )}
        </div>

        {!isVideo && (
          <>
            <span className="mx-1 h-4 w-px bg-border" />

            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Deshacer (Ctrl+Z)"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground disabled:opacity-35"
            >
              <Undo2 className="size-4" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Rehacer (Ctrl+Y)"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground disabled:opacity-35"
            >
              <Redo2 className="size-4" />
            </button>

            <span className="mx-1 h-4 w-px bg-border" />

            <div className="flex items-center gap-0.5 rounded-lg border border-border bg-card px-1">
              <button
                type="button"
                onClick={() => onZoomChange(Math.max(0.15, zoom - 0.1))}
                title="Alejar"
                className="flex size-7 items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="w-11 text-center font-mono text-[11px] text-foreground tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => onZoomChange(Math.min(2.5, zoom + 0.1))}
                title="Acercar"
                className="flex size-7 items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                <Plus className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={onFitZoom}
                title="Ajustar a pantalla"
                className="flex size-7 items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                <Scan className="size-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleGrid}
              title="Mostrar u ocultar cuadrícula de tercios"
              className={`flex size-8 items-center justify-center rounded-lg transition-colors ${
                showGrid
                  ? "bg-brand/15 text-brand"
                  : "text-muted-foreground hover:bg-elevated hover:text-foreground"
              }`}
            >
              <Grid className="size-4" />
            </button>
          </>
        )}
      </div>

      {/* Right: Direct Assets + Workspace Fullscreen + (Present/Play in Design) + Theme + Save Template + Export */}
      <div className="flex items-center gap-1.5 shrink-0">
        {onOpenAssets && (
          <button
            type="button"
            onClick={onOpenAssets}
            title="Acceso directo a la Biblioteca de Assets"
            className="flex h-7 items-center gap-1.5 rounded-md border border-brand/45 bg-brand/10 px-2.5 text-[11px] font-semibold text-brand transition-colors hover:bg-brand/20 whitespace-nowrap"
          >
            <Database className="size-3.5" />
            <span className="hidden md:inline">Assets</span>
          </button>
        )}
        <button
          type="button"
          onClick={onToggleWorkspaceFullscreen}
          title={
            workspaceFullscreen
              ? "Salir de pantalla completa del área de trabajo (Esc)"
              : "Expandir área de trabajo a pantalla completa"
          }
          className={`flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
            workspaceFullscreen
              ? "border-brand bg-brand/15 text-brand"
              : "border-border bg-card text-foreground hover:border-brand/60 hover:bg-elevated"
          }`}
        >
          {workspaceFullscreen ? (
            <Minimize2 className="size-3.5" />
          ) : (
            <Maximize2 className="size-3.5" />
          )}
          <span className="hidden xl:inline">
            {workspaceFullscreen ? "Salir" : "Pantalla completa"}
          </span>
        </button>
        {!isVideo && (
          <>
            <button
              type="button"
              onClick={onPresent}
              title="Ver presentación (pasar página por página)"
              className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors hover:border-brand/60 hover:bg-elevated whitespace-nowrap"
            >
              <Presentation className="size-3.5" />
              <span className="hidden lg:inline">Presentar</span>
            </button>
            <button
              type="button"
              onClick={onPlayFullscreen}
              title="Reproducir en pantalla completa"
              className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors hover:border-brand/60 hover:bg-elevated whitespace-nowrap"
            >
              <Play className="size-3.5 text-brand" />
              <span className="hidden lg:inline">Reproducir</span>
            </button>
          </>
        )}
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === "dark" ? "Modo claro cálido" : "Modo estudio oscuro"}
          className="flex size-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
        >
          {theme === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
        </button>
        <button
          type="button"
          onClick={onOpenSaveTemplate}
          title="Convertir este proyecto en plantilla reutilizable"
          className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors hover:border-brand/60 hover:bg-elevated whitespace-nowrap"
        >
          <BookmarkPlus className="size-3.5 text-brand" />
          <span className="hidden lg:inline">Plantilla</span>
        </button>
        <button
          type="button"
          onClick={onOpenExport}
          className="flex h-7 items-center gap-1.5 rounded-md bg-brand px-3.5 text-[11px] font-semibold text-brand-foreground transition-colors hover:bg-brand-hover whitespace-nowrap"
        >
          <Download className="size-3.5" />
          Exportar
        </button>
      </div>
    </header>
  );
}
