import { useEffect, useState } from "react";
import { Download, FileJson, Film, Image as ImageIcon, Loader2, X } from "lucide-react";
import {
  downloadBlob,
  exportProjectToWebM,
  renderSceneToBlob,
} from "@/src/lib/renderer";
import { exportProjectJson } from "@/src/lib/storage";
import { getTotalDuration, type StudioProject } from "@/src/lib/types";

type ExportTab = "image" | "video" | "backup";
type ImageFormat = "image/webp" | "image/png" | "image/jpeg";

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function ExportModal({
  studioMode,
  project,
  activeSceneIndex,
  onClose,
  onNotify,
}: {
  studioMode: "design" | "video";
  project: StudioProject;
  activeSceneIndex: number;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const isVideo = studioMode === "video";
  const [tab, setTab] = useState<ExportTab>(isVideo ? "video" : "image");
  const [imgFormat, setImgFormat] = useState<ImageFormat>("image/webp");
  const [quality, setQuality] = useState(0.86);
  const [scale, setScale] = useState(1);
  const [estimatedBytes, setEstimatedBytes] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);

  const [videoScale, setVideoScale] = useState(0.67);
  const [fps, setFps] = useState(24);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const activeScene = project.scenes[activeSceneIndex] || project.scenes[0];
  const slug = project.title.toLowerCase().replace(/[^a-z0-9]+/gi, "-") || "spark-design";
  const ext = imgFormat === "image/png" ? "png" : imgFormat === "image/jpeg" ? "jpg" : "webp";

  // Live size preview for blog WebP/JPEG optimization
  useEffect(() => {
    if (tab !== "image") return;
    let cancelled = false;
    const timer = setTimeout(() => {
      renderSceneToBlob(activeScene, project.width, project.height, imgFormat, quality, scale)
        .then((blob) => {
          if (!cancelled) setEstimatedBytes(blob.size);
        })
        .catch(() => {
          if (!cancelled) setEstimatedBytes(null);
        });
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [tab, activeScene, project.width, project.height, imgFormat, quality, scale]);

  const handleDownloadCurrentImage = async () => {
    setExporting(true);
    setError(null);
    try {
      const blob = await renderSceneToBlob(
        activeScene,
        project.width,
        project.height,
        imgFormat,
        quality,
        scale
      );
      downloadBlob(blob, `${slug}-${activeSceneIndex + 1}.${ext}`);
      onNotify(`Descargada imagen ${ext.toUpperCase()} (${formatKb(blob.size)}).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al exportar imagen.");
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadAllScenes = async () => {
    setExporting(true);
    setError(null);
    try {
      for (let i = 0; i < project.scenes.length; i++) {
        const s = project.scenes[i];
        const blob = await renderSceneToBlob(s, project.width, project.height, imgFormat, quality, scale);
        downloadBlob(blob, `${slug}-${String(i + 1).padStart(2, "0")}.${ext}`);
        await new Promise((r) => setTimeout(r, 250));
      }
      onNotify(`${project.scenes.length} láminas descargadas en ${ext.toUpperCase()}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al exportar escenas.");
    } finally {
      setExporting(false);
    }
  };

  const handleExportVideo = async () => {
    setExporting(true);
    setProgress(0);
    setError(null);
    try {
      const blob = await exportProjectToWebM(project, {
        scale: videoScale,
        fps,
        onProgress: setProgress,
      });
      downloadBlob(blob, `${slug}.webm`);
      onNotify(`Video WebM exportado (${formatKb(blob.size)}).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo exportar el video.");
    } finally {
      setExporting(false);
    }
  };

  const outW = Math.round((project.width * videoScale) / 2) * 2;
  const outH = Math.round((project.height * videoScale) / 2) * 2;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-border-strong bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h3 className="text-base font-bold text-foreground">Exportar proyecto</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Mode tabs */}
        <div className="px-5 pt-4">
          <div
            className={`grid gap-1 rounded-lg bg-elevated p-1 ${
              isVideo ? "grid-cols-3" : "grid-cols-2"
            }`}
          >
            {(isVideo
              ? ([
                  ["video", "Video WebM", Film],
                  ["image", "Portada (Imagen)", ImageIcon],
                  ["backup", "Respaldo JSON", FileJson],
                ] as const)
              : ([
                  ["image", "Imagen / Blog", ImageIcon],
                  ["backup", "Respaldo JSON", FileJson],
                ] as const)
            ).map(([k, label, Icon]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  tab === k
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="size-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 p-5">
          {tab === "image" && (
            <>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">Formato</span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["image/webp", "WebP", "Ideal para blogs"],
                      ["image/png", "PNG", "Máxima nitidez"],
                      ["image/jpeg", "JPEG", "Universal"],
                    ] as const
                  ).map(([fmt, title, desc]) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setImgFormat(fmt)}
                      className={`rounded-lg border p-2.5 text-left transition-colors ${
                        imgFormat === fmt
                          ? "border-brand bg-brand/10"
                          : "border-border bg-elevated hover:border-border-strong"
                      }`}
                    >
                      <div className="text-xs font-bold text-foreground">{title}</div>
                      <div className="text-[10px] text-muted-foreground">{desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Escala</span>
                  <div className="grid grid-cols-2 gap-1 rounded-lg bg-elevated p-1">
                    {[1, 2].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setScale(s)}
                        className={`rounded py-1 font-mono text-xs ${
                          scale === s ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                        }`}
                      >
                        {s}× ({project.width * s}px)
                      </button>
                    ))}
                  </div>
                </div>

                {imgFormat !== "image/png" && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Calidad</span>
                      <span className="font-mono tabular-nums">{Math.round(quality * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.4}
                      max={1}
                      step={0.02}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="studio-slider mt-2 w-full"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border bg-elevated px-3.5 py-2.5 text-xs">
                <span className="text-muted-foreground">
                  Peso estimado {isVideo ? "escena" : "página"} {activeSceneIndex + 1}
                </span>
                <span className="font-mono font-semibold text-foreground tabular-nums">
                  {estimatedBytes !== null ? formatKb(estimatedBytes) : "Calculando…"}
                </span>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleDownloadCurrentImage}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-xs font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
                >
                  {exporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                  {isVideo
                    ? `Descargar portada (${ext.toUpperCase()})`
                    : `Descargar página actual (${ext.toUpperCase()})`}
                </button>
                {project.scenes.length > 1 && (
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={handleDownloadAllScenes}
                    className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border bg-elevated text-xs font-medium text-foreground hover:border-brand/60 disabled:opacity-50"
                  >
                    {isVideo
                      ? `Descargar fotogramas de escenas (${project.scenes.length})`
                      : `Descargar carrusel completo (${project.scenes.length} páginas)`}
                  </button>
                )}
              </div>
            </>
          )}

          {tab === "video" && (
            <>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Renderiza todas las escenas ({project.scenes.length}) con animaciones, transiciones, clips de video y pista de audio en un archivo <span className="font-mono text-foreground">.webm</span>.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-medium text-muted-foreground">Resolución</span>
                  <select
                    value={videoScale}
                    onChange={(e) => setVideoScale(Number(e.target.value))}
                    className="h-9 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground"
                  >
                    <option value={0.5}>Rápida (50%)</option>
                    <option value={0.67}>HD equilibrada (67%)</option>
                    <option value={1}>Original (100%)</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-muted-foreground">Cuadros / seg</span>
                  <select
                    value={fps}
                    onChange={(e) => setFps(Number(e.target.value))}
                    className="h-9 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground"
                  >
                    <option value={24}>24 fps (Cine)</option>
                    <option value={30}>30 fps (Redes)</option>
                  </select>
                </label>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border bg-elevated px-3.5 py-2.5 text-xs">
                <span className="text-muted-foreground">Salida estimada</span>
                <span className="font-mono font-semibold text-foreground tabular-nums">
                  {outW} × {outH} · {getTotalDuration(project).toFixed(1)}s
                </span>
              </div>

              {exporting && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Renderizando video…</span>
                    <span className="font-mono tabular-nums">{progress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-elevated">
                    <div
                      className="h-full bg-brand transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={exporting}
                onClick={handleExportVideo}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-xs font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
              >
                {exporting ? <Loader2 className="size-4 animate-spin" /> : <Film className="size-4" />}
                {exporting ? `Exportando (${progress}%)…` : "Exportar video (.webm)"}
              </button>
            </>
          )}

          {tab === "backup" && (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Descarga la estructura completa de este proyecto en formato JSON para guardarla como respaldo o importarla más tarde desde la pantalla principal.
              </p>
              <button
                type="button"
                onClick={() => {
                  exportProjectJson(project);
                  onNotify("Respaldo JSON descargado.");
                }}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
              >
                <FileJson className="size-4" />
                Descargar proyecto (.spark.json)
              </button>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-danger/30 bg-danger/10 p-2.5 text-xs text-danger">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
