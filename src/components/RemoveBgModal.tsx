import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Pipette, X } from "lucide-react";
import {
  canvasToPngBlob,
  hexToRgb,
  loadHtmlImage,
  processRemoveBackground,
  rgbToHex,
  sampleAverageCornerColor,
} from "@/src/lib/imageTools";
import { downloadBlob } from "@/src/lib/renderer";
import { resolveMediaUrl, saveMediaBlob } from "@/src/lib/storage";

export function RemoveBgModal({
  imageSrc,
  imageName,
  standalone = false,
  onClose,
  onApply,
}: {
  imageSrc: string;
  imageName: string;
  standalone?: boolean;
  onClose: () => void;
  onApply: (newSrc: string, asNewLayer: boolean) => void;
}) {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [colorHex, setColorHex] = useState("#FFFFFF");
  const [tolerance, setTolerance] = useState(38);
  const [softness, setSoftness] = useState(14);
  const [edgeFloodFill, setEdgeFloodFill] = useState(true);
  const [invert, setInvert] = useState(false);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let active = true;
    resolveMediaUrl(imageSrc)
      .then((url) => loadHtmlImage(url))
      .then((loaded) => {
        if (!active) return;
        setImgEl(loaded);
        const avg = sampleAverageCornerColor(loaded);
        setColorHex(rgbToHex(avg.r, avg.g, avg.b));
      })
      .catch(() => {
        if (active) setError("No se pudo cargar la imagen para procesarla.");
      });
    return () => {
      active = false;
    };
  }, [imageSrc]);

  useEffect(() => {
    if (!imgEl || !previewRef.current) return;
    const processed = processRemoveBackground(
      imgEl,
      {
        targetColor: hexToRgb(colorHex),
        tolerance,
        softness,
        edgeFloodFill,
        invert,
      },
      760
    );
    const dst = previewRef.current;
    dst.width = processed.width;
    dst.height = processed.height;
    const ctx = dst.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, dst.width, dst.height);
      ctx.drawImage(processed, 0, 0);
    }
  }, [imgEl, colorHex, tolerance, softness, edgeFloodFill, invert]);

  const handleCanvasPick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!picking || !imgEl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const tmp = document.createElement("canvas");
    tmp.width = imgEl.naturalWidth;
    tmp.height = imgEl.naturalHeight;
    const ctx = tmp.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(imgEl, 0, 0);
    const d = ctx.getImageData(
      Math.max(0, Math.min(tmp.width - 1, Math.round(nx * tmp.width))),
      Math.max(0, Math.min(tmp.height - 1, Math.round(ny * tmp.height))),
      1,
      1
    ).data;
    setColorHex(rgbToHex(d[0], d[1], d[2]));
    setPicking(false);
  };

  const buildHiResBlob = async () => {
    const hiRes = processRemoveBackground(
      imgEl!,
      {
        targetColor: hexToRgb(colorHex),
        tolerance,
        softness,
        edgeFloodFill,
        invert,
      },
      1400
    );
    const blob = await canvasToPngBlob(hiRes);
    return { hiRes, blob };
  };

  const handleConfirm = async (asNewLayer: boolean) => {
    if (!imgEl) return;
    setSaving(true);
    setError(null);
    try {
      const { hiRes, blob } = await buildHiResBlob();
      const { src } = await saveMediaBlob(blob, {
        name: `${imageName.replace(/\.[^.]+$/, "")}-sin-fondo.png`,
        kind: "image",
        mimeType: "image/png",
        width: hiRes.width,
        height: hiRes.height,
      });
      onApply(src, asNewLayer);
      onClose();
    } catch {
      setError("No se pudo guardar el recorte transparente.");
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadOnly = async () => {
    if (!imgEl) return;
    setSaving(true);
    setError(null);
    try {
      const { blob } = await buildHiResBlob();
      downloadBlob(blob, `${imageName.replace(/\.[^.]+$/, "")}-sin-fondo.png`);
    } catch {
      setError("No se pudo descargar el PNG transparente.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border-strong bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div>
            <h3 className="text-base font-bold text-foreground">Quitar fondo (procesado local)</h3>
            <p className="text-xs text-muted-foreground">
              Detecta automáticamente el color de fondo o usa el cuentagotas para ajustar el recorte transparente.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-[1fr_240px]">
          <div className="checkerboard flex min-h-[300px] max-h-[440px] items-center justify-center overflow-hidden rounded-xl border border-border p-3">
            {!imgEl && !error ? (
              <Loader2 className="size-6 animate-spin text-brand" />
            ) : error ? (
              <p className="text-xs text-danger">{error}</p>
            ) : (
              <canvas
                ref={previewRef}
                onClick={handleCanvasPick}
                className={`max-h-[410px] w-auto max-w-full rounded ${
                  picking ? "cursor-crosshair" : "cursor-default"
                }`}
              />
            )}
          </div>

          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">Color a eliminar</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={colorHex}
                    onChange={(e) => setColorHex(e.target.value)}
                    className="size-8 cursor-pointer rounded border border-border bg-transparent p-0"
                  />
                  <button
                    type="button"
                    onClick={() => setPicking((p) => !p)}
                    className={`flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      picking
                        ? "border-brand bg-brand/15 text-brand"
                        : "border-border bg-elevated text-foreground hover:border-brand/60"
                    }`}
                  >
                    <Pipette className="size-3.5" />
                    {picking ? "Clic en la foto..." : "Cuentagotas"}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Tolerancia</span>
                  <span className="font-mono tabular-nums">{tolerance}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={140}
                  value={tolerance}
                  onChange={(e) => setTolerance(Number(e.target.value))}
                  className="studio-slider w-full"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Suavizado de bordes</span>
                  <span className="font-mono tabular-nums">{softness}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  value={softness}
                  onChange={(e) => setSoftness(Number(e.target.value))}
                  className="studio-slider w-full"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
                <input
                  type="checkbox"
                  checked={edgeFloodFill}
                  onChange={(e) => setEdgeFloodFill(e.target.checked)}
                  className="accent-brand"
                />
                Solo bordes conectados (protege sujeto)
              </label>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
                <input
                  type="checkbox"
                  checked={invert}
                  onChange={(e) => setInvert(e.target.checked)}
                  className="accent-brand"
                />
                Invertir máscara
              </label>
            </div>

            <div className="space-y-2 border-t border-border pt-3">
              {!standalone && (
                <button
                  type="button"
                  disabled={!imgEl || saving}
                  onClick={() => handleConfirm(false)}
                  className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand text-xs font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
                >
                  {saving && <Loader2 className="size-3.5 animate-spin" />}
                  Reemplazar imagen
                </button>
              )}
              <button
                type="button"
                disabled={!imgEl || saving}
                onClick={() => handleConfirm(true)}
                className={`flex w-full items-center justify-center gap-2 rounded-lg text-xs font-semibold disabled:opacity-50 ${
                  standalone
                    ? "h-9 bg-brand text-brand-foreground hover:bg-brand-hover"
                    : "h-8 border border-border bg-elevated font-medium text-foreground hover:border-brand/60"
                }`}
              >
                {standalone && saving && <Loader2 className="size-3.5 animate-spin" />}
                {standalone ? "Insertar en el lienzo" : "Añadir como capa nueva"}
              </button>
              <button
                type="button"
                disabled={!imgEl || saving}
                onClick={handleDownloadOnly}
                className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-xs font-medium text-foreground hover:border-brand/60 disabled:opacity-50"
              >
                <Download className="size-3.5 text-sun" />
                Descargar PNG transparente
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
