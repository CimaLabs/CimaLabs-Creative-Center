import { useCallback, useEffect, useRef, useState } from "react";
import {
  Download,
  Eraser,
  Focus,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { canvasToPngBlob, loadHtmlImage } from "@/src/lib/imageTools";
import { downloadBlob } from "@/src/lib/renderer";
import { resolveMediaUrl, saveMediaBlob } from "@/src/lib/storage";
import { STOCK_PHOTOS } from "@/src/lib/templates";

type MagicMode = "erase" | "isolate";

type StrokePoint = { x: number; y: number };
type MaskStroke = { points: StrokePoint[]; size: number };

const MAX_WORK_DIM = 760;
const MAX_EXPORT_DIM = 1400;

function fitDimensions(w: number, h: number, maxDim: number) {
  const scale = Math.min(1, maxDim / Math.max(w, h, 1));
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
  };
}

/**
 * Local multi-pass boundary-diffusion inpainting.
 * Repeatedly fills masked pixels with the weighted average of already-known
 * neighboring pixels from the outside inward, then blends softly at edges.
 */
function runLocalInpaint(
  img: HTMLImageElement,
  strokes: MaskStroke[],
  workW: number,
  workH: number,
  maxDim: number
): HTMLCanvasElement {
  const { width, height } = fitDimensions(img.naturalWidth || workW, img.naturalHeight || workH, maxDim);
  const scaleX = width / workW;
  const scaleY = height / workH;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, width, height);

  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // Build binary mask canvas
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = width;
  maskCanvas.height = height;
  const mctx = maskCanvas.getContext("2d")!;
  mctx.lineCap = "round";
  mctx.lineJoin = "round";
  mctx.strokeStyle = "#fff";
  mctx.fillStyle = "#fff";
  for (const s of strokes) {
    if (s.points.length === 0) continue;
    const lw = Math.max(2, s.size * ((scaleX + scaleY) / 2));
    if (s.points.length === 1) {
      mctx.beginPath();
      mctx.arc(s.points[0].x * scaleX, s.points[0].y * scaleY, lw / 2, 0, Math.PI * 2);
      mctx.fill();
    } else {
      mctx.lineWidth = lw;
      mctx.beginPath();
      mctx.moveTo(s.points[0].x * scaleX, s.points[0].y * scaleY);
      for (let i = 1; i < s.points.length; i++) {
        mctx.lineTo(s.points[i].x * scaleX, s.points[i].y * scaleY);
      }
      mctx.stroke();
    }
  }

  const mData = mctx.getImageData(0, 0, width, height).data;
  const total = width * height;
  // 0 = known, 1 = needs fill
  const mask = new Uint8Array(total);
  const nextMask = new Uint8Array(total);
  let remaining = 0;

  for (let i = 0; i < total; i++) {
    if (mData[i * 4 + 3] > 60) {
      mask[i] = 1;
      remaining++;
    }
  }

  if (remaining === 0) return canvas;

  const origMask = mask.slice();

  // Iterative boundary dilation (8-neighbor average)
  const dx = [-1, 0, 1, -1, 1, -1, 0, 1];
  const dy = [-1, -1, -1, 0, 0, 1, 1, 1];
  const maxPasses = Math.max(width, height);

  for (let pass = 0; pass < maxPasses && remaining > 0; pass++) {
    nextMask.set(mask);
    const updates: number[] = [];

    for (let y = 0; y < height; y++) {
      const row = y * width;
      for (let x = 0; x < width; x++) {
        const idx = row + x;
        if (mask[idx] !== 1) continue;

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let wSum = 0;

        for (let k = 0; k < 8; k++) {
          const nx = x + dx[k];
          const ny = y + dy[k];
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const nIdx = ny * width + nx;
          if (mask[nIdx] === 0) {
            const w = k === 1 || k === 3 || k === 4 || k === 6 ? 1.4 : 1;
            const p = nIdx * 4;
            rSum += data[p] * w;
            gSum += data[p + 1] * w;
            bSum += data[p + 2] * w;
            wSum += w;
          }
        }

        if (wSum > 0) {
          updates.push(idx, rSum / wSum, gSum / wSum, bSum / wSum);
        }
      }
    }

    if (updates.length === 0) break;

    for (let i = 0; i < updates.length; i += 4) {
      const idx = updates[i];
      const p = idx * 4;
      data[p] = Math.round(updates[i + 1]);
      data[p + 1] = Math.round(updates[i + 2]);
      data[p + 2] = Math.round(updates[i + 3]);
      data[p + 3] = 255;
      nextMask[idx] = 0;
      remaining--;
    }
    mask.set(nextMask);
  }

  // Light smoothing passes inside original mask so gradient transitions look natural
  const buf = new Uint8ClampedArray(data);
  for (let s = 0; s < 3; s++) {
    buf.set(data);
    for (let y = 1; y < height - 1; y++) {
      const row = y * width;
      for (let x = 1; x < width - 1; x++) {
        const idx = row + x;
        if (origMask[idx] !== 1) continue;
        const p = idx * 4;
        const up = (idx - width) * 4;
        const dn = (idx + width) * 4;
        const lf = (idx - 1) * 4;
        const rt = (idx + 1) * 4;
        data[p] = (buf[p] * 2 + buf[up] + buf[dn] + buf[lf] + buf[rt]) / 6;
        data[p + 1] = (buf[p + 1] * 2 + buf[up + 1] + buf[dn + 1] + buf[lf + 1] + buf[rt + 1]) / 6;
        data[p + 2] = (buf[p + 2] * 2 + buf[up + 2] + buf[dn + 2] + buf[lf + 2] + buf[rt + 2]) / 6;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function runLocalIsolate(
  img: HTMLImageElement,
  strokes: MaskStroke[],
  workW: number,
  workH: number,
  useCenterEllipse: boolean,
  outputMode: "transparent" | "bokeh",
  bokehBlur: number,
  feather: number,
  maxDim: number
): HTMLCanvasElement {
  const { width, height } = fitDimensions(img.naturalWidth || workW, img.naturalHeight || workH, maxDim);
  const scaleX = width / workW;
  const scaleY = height / workH;

  // Build feathered subject keep-mask
  const rawMask = document.createElement("canvas");
  rawMask.width = width;
  rawMask.height = height;
  const rmctx = rawMask.getContext("2d")!;
  rmctx.fillStyle = "#fff";
  rmctx.strokeStyle = "#fff";
  rmctx.lineCap = "round";
  rmctx.lineJoin = "round";

  if (useCenterEllipse && strokes.length === 0) {
    rmctx.beginPath();
    rmctx.ellipse(width / 2, height * 0.48, width * 0.27, height * 0.42, 0, 0, Math.PI * 2);
    rmctx.fill();
  } else {
    for (const s of strokes) {
      if (s.points.length === 0) continue;
      const lw = Math.max(4, s.size * ((scaleX + scaleY) / 2));
      if (s.points.length === 1) {
        rmctx.beginPath();
        rmctx.arc(s.points[0].x * scaleX, s.points[0].y * scaleY, lw / 2, 0, Math.PI * 2);
        rmctx.fill();
      } else {
        rmctx.lineWidth = lw;
        rmctx.beginPath();
        rmctx.moveTo(s.points[0].x * scaleX, s.points[0].y * scaleY);
        for (let i = 1; i < s.points.length; i++) {
          rmctx.lineTo(s.points[i].x * scaleX, s.points[i].y * scaleY);
        }
        rmctx.stroke();
      }
    }
  }

  const featheredMask = document.createElement("canvas");
  featheredMask.width = width;
  featheredMask.height = height;
  const fmctx = featheredMask.getContext("2d")!;
  fmctx.filter = feather > 0 ? `blur(${Math.round(feather * (width / 700))}px)` : "none";
  fmctx.drawImage(rawMask, 0, 0);
  fmctx.filter = "none";

  // Cutout sharp subject
  const subject = document.createElement("canvas");
  subject.width = width;
  subject.height = height;
  const sctx = subject.getContext("2d")!;
  sctx.drawImage(img, 0, 0, width, height);
  sctx.globalCompositeOperation = "destination-in";
  sctx.drawImage(featheredMask, 0, 0);
  sctx.globalCompositeOperation = "source-over";

  if (outputMode === "transparent") {
    return subject;
  }

  // Bokeh composite
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const octx = out.getContext("2d")!;
  octx.filter = `blur(${Math.max(2, Math.round(bokehBlur * (width / 700)))}px) brightness(0.92)`;
  octx.drawImage(img, -12, -12, width + 24, height + 24);
  octx.filter = "none";
  octx.drawImage(subject, 0, 0);
  return out;
}

export function QuickMagicToolModal({
  mode,
  initialImageSrc,
  initialImageName,
  onClose,
  onOpenInDesign,
  onNotify,
}: {
  mode: MagicMode;
  initialImageSrc?: string;
  initialImageName?: string;
  onClose: () => void;
  onOpenInDesign: (src: string, name: string, w: number, h: number) => void;
  onNotify: (msg: string) => void;
}) {
  const [sourceSrc, setSourceSrc] = useState(initialImageSrc || "");
  const [sourceName, setSourceName] = useState(initialImageName || "imagen.png");
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [loadingImg, setLoadingImg] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [brushSize, setBrushSize] = useState(mode === "erase" ? 42 : 64);
  const [strokes, setStrokes] = useState<MaskStroke[]>([]);
  const [useCenterEllipse, setUseCenterEllipse] = useState(mode === "isolate");
  const [outputMode, setOutputMode] = useState<"transparent" | "bokeh">("bokeh");
  const [bokehBlur, setBokehBlur] = useState(18);
  const [feather, setFeather] = useState(14);

  const [previewCanvas, setPreviewCanvas] = useState<HTMLCanvasElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);

  const workDimsRef = useRef({ width: 640, height: 480 });
  const baseCanvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const resultCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const activeStrokeRef = useRef<MaskStroke | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isErase = mode === "erase";

  useEffect(() => {
    if (!sourceSrc) {
      setImgEl(null);
      return;
    }
    let active = true;
    setLoadingImg(true);
    setError(null);
    setPreviewCanvas(null);
    setStrokes([]);
    resolveMediaUrl(sourceSrc)
      .then((url) => loadHtmlImage(url))
      .then((loaded) => {
        if (!active) return;
        setImgEl(loaded);
        workDimsRef.current = fitDimensions(
          loaded.naturalWidth || 800,
          loaded.naturalHeight || 600,
          MAX_WORK_DIM
        );
      })
      .catch(() => {
        if (active) setError("No se pudo cargar la imagen seleccionada.");
      })
      .finally(() => {
        if (active) setLoadingImg(false);
      });
    return () => {
      active = false;
    };
  }, [sourceSrc]);

  const redrawBaseAndMask = useCallback(() => {
    if (!imgEl || !baseCanvasRef.current || !maskCanvasRef.current) return;
    const { width, height } = workDimsRef.current;

    const base = baseCanvasRef.current;
    base.width = width;
    base.height = height;
    const bctx = base.getContext("2d");
    if (bctx) {
      bctx.clearRect(0, 0, width, height);
      bctx.drawImage(imgEl, 0, 0, width, height);
    }

    const mask = maskCanvasRef.current;
    mask.width = width;
    mask.height = height;
    const mctx = mask.getContext("2d");
    if (!mctx) return;
    mctx.clearRect(0, 0, width, height);

    const tint = isErase ? "rgba(232, 69, 44, 0.52)" : "rgba(47, 168, 102, 0.42)";
    mctx.strokeStyle = tint;
    mctx.fillStyle = tint;
    mctx.lineCap = "round";
    mctx.lineJoin = "round";

    if (!isErase && useCenterEllipse && strokes.length === 0) {
      mctx.beginPath();
      mctx.ellipse(width / 2, height * 0.48, width * 0.27, height * 0.42, 0, 0, Math.PI * 2);
      mctx.fill();
      mctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      mctx.setLineDash([8, 6]);
      mctx.lineWidth = 2;
      mctx.stroke();
      mctx.setLineDash([]);
      return;
    }

    for (const s of strokes) {
      if (s.points.length === 0) continue;
      if (s.points.length === 1) {
        mctx.beginPath();
        mctx.arc(s.points[0].x, s.points[0].y, s.size / 2, 0, Math.PI * 2);
        mctx.fill();
      } else {
        mctx.lineWidth = s.size;
        mctx.beginPath();
        mctx.moveTo(s.points[0].x, s.points[0].y);
        for (let i = 1; i < s.points.length; i++) {
          mctx.lineTo(s.points[i].x, s.points[i].y);
        }
        mctx.stroke();
      }
    }
  }, [imgEl, isErase, strokes, useCenterEllipse]);

  useEffect(() => {
    if (!previewCanvas) {
      redrawBaseAndMask();
    }
  }, [previewCanvas, redrawBaseAndMask]);

  useEffect(() => {
    if (!previewCanvas || !resultCanvasRef.current) return;
    const dst = resultCanvasRef.current;
    dst.width = previewCanvas.width;
    dst.height = previewCanvas.height;
    const ctx = dst.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, dst.width, dst.height);
      ctx.drawImage(previewCanvas, 0, 0);
    }
  }, [previewCanvas]);

  const getPointerPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const { width, height } = workDimsRef.current;
    return {
      x: ((e.clientX - rect.left) / rect.width) * width,
      y: ((e.clientY - rect.top) / rect.height) * height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!imgEl || previewCanvas) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    setUseCenterEllipse(false);
    const pt = getPointerPoint(e);
    const stroke: MaskStroke = { points: [pt], size: brushSize };
    activeStrokeRef.current = stroke;
    setStrokes((prev) => [...prev, stroke]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !activeStrokeRef.current) return;
    const pt = getPointerPoint(e);
    activeStrokeRef.current.points.push(pt);
    redrawBaseAndMask();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    activeStrokeRef.current = null;
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSourceSrc(String(reader.result));
      setSourceName(file.name);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleProcess = () => {
    if (!imgEl) return;
    if (isErase && strokes.length === 0) {
      onNotify("Pinta primero sobre la persona u objeto que quieres borrar.");
      return;
    }
    if (!isErase && strokes.length === 0 && !useCenterEllipse) {
      onNotify("Pinta sobre la persona que quieres dejar o pulsa Enfoque central.");
      return;
    }
    setProcessing(true);
    window.setTimeout(() => {
      try {
        const { width, height } = workDimsRef.current;
        const result = isErase
          ? runLocalInpaint(imgEl, strokes, width, height, MAX_WORK_DIM)
          : runLocalIsolate(
              imgEl,
              strokes,
              width,
              height,
              useCenterEllipse,
              outputMode,
              bokehBlur,
              feather,
              MAX_WORK_DIM
            );
        setPreviewCanvas(result);
      } catch {
        setError("Ocurrió un error al procesar la imagen en tu navegador.");
      } finally {
        setProcessing(false);
      }
    }, 30);
  };

  const buildHiResCanvas = (): HTMLCanvasElement => {
    const { width, height } = workDimsRef.current;
    return isErase
      ? runLocalInpaint(imgEl!, strokes, width, height, MAX_EXPORT_DIM)
      : runLocalIsolate(
          imgEl!,
          strokes,
          width,
          height,
          useCenterEllipse,
          outputMode,
          bokehBlur,
          feather,
          MAX_EXPORT_DIM
        );
  };

  const handleDownload = async () => {
    if (!imgEl) return;
    setSaving(true);
    try {
      const hiRes = buildHiResCanvas();
      const blob = await canvasToPngBlob(hiRes);
      const suffix = isErase ? "sin-objeto" : "sujeto-aislado";
      downloadBlob(blob, `${sourceName.replace(/\.[^.]+$/, "")}-${suffix}.png`);
      onNotify("PNG descargado en tu equipo.");
    } catch {
      setError("No se pudo generar el PNG final.");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenInDesign = async () => {
    if (!imgEl) return;
    setSaving(true);
    try {
      const hiRes = buildHiResCanvas();
      const blob = await canvasToPngBlob(hiRes);
      const outName = `${sourceName.replace(/\.[^.]+$/, "")}-${isErase ? "sin-objeto" : "aislado"}.png`;
      const { src } = await saveMediaBlob(blob, {
        name: outName,
        kind: "image",
        mimeType: "image/png",
        width: hiRes.width,
        height: hiRes.height,
      });
      onOpenInDesign(src, outName, hiRes.width, hiRes.height);
      onClose();
    } catch {
      setError("No se pudo guardar el resultado en el navegador.");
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
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border-strong bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-brand/15 text-brand">
              {isErase ? <Eraser className="size-4" /> : <Focus className="size-4" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">
                {isErase
                  ? "Borrar personas u objetos (local)"
                  : "Dejar una sola persona (local)"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {isErase
                  ? "Pinta sobre lo que deseas eliminar y la herramienta rellena el área usando los píxeles vecinos."
                  : "Marca al protagonista para conservarlo nítido con fondo transparente o desenfocado (bokeh)."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
            aria-label="Cerrar"
          >
            <X className="size-4" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleUploadFile}
          className="hidden"
        />

        {!sourceSrc ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 p-8">
            <div className="flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-border-strong bg-elevated/40 p-8 text-center">
              <Upload className="size-8 text-brand" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  Sube una imagen desde tu equipo
                </p>
                <p className="text-xs text-muted-foreground">
                  Procesado 100 % gratis en tu navegador, sin subir tus fotos a ningún servidor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-1 flex h-9 items-center gap-2 rounded-lg bg-brand px-5 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
              >
                Elegir imagen
              </button>
            </div>

            <div className="w-full max-w-xl space-y-2">
              <p className="text-center text-xs font-medium text-muted-foreground">
                O prueba al instante con una foto del banco editorial:
              </p>
              <div className="grid grid-cols-5 gap-2">
                {STOCK_PHOTOS.map((photo) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => {
                      setSourceSrc(photo.src);
                      setSourceName(`${photo.label}.jpg`);
                    }}
                    className="group overflow-hidden rounded-lg border border-border bg-stage transition-colors hover:border-brand"
                  >
                    <img
                      src={photo.src}
                      alt={photo.label}
                      className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 md:grid-cols-[1fr_260px]">
            <div className="checkerboard relative flex min-h-[320px] max-h-[500px] items-center justify-center overflow-hidden rounded-xl border border-border p-3">
              {loadingImg ? (
                <Loader2 className="size-6 animate-spin text-brand" />
              ) : error ? (
                <p className="text-xs text-danger">{error}</p>
              ) : previewCanvas ? (
                <canvas
                  ref={resultCanvasRef}
                  className="max-h-[470px] w-auto max-w-full rounded shadow-md"
                />
              ) : (
                <div className="relative inline-block leading-none">
                  <canvas
                    ref={baseCanvasRef}
                    className="block max-h-[470px] w-auto max-w-full rounded shadow-md"
                  />
                  <canvas
                    ref={maskCanvasRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="absolute inset-0 h-full w-full cursor-crosshair touch-none rounded"
                  />
                </div>
              )}

              {processing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 backdrop-blur-xs">
                  <Loader2 className="size-6 animate-spin text-brand" />
                  <span className="text-xs font-medium text-white">Procesando localmente…</span>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-xs font-medium text-foreground hover:border-brand/60"
                >
                  <Upload className="size-3.5" />
                  Cambiar imagen
                </button>

                {!previewCanvas && (
                  <>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Tamaño del pincel</span>
                        <span className="font-mono tabular-nums">{brushSize} px</span>
                      </div>
                      <input
                        type="range"
                        min={12}
                        max={120}
                        value={brushSize}
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        className="studio-slider w-full"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={strokes.length === 0}
                        onClick={() => setStrokes((prev) => prev.slice(0, -1))}
                        className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-xs font-medium text-foreground hover:border-brand/60 disabled:opacity-40"
                      >
                        <Undo2 className="size-3.5" />
                        Deshacer
                      </button>
                      <button
                        type="button"
                        disabled={strokes.length === 0 && !useCenterEllipse}
                        onClick={() => {
                          setStrokes([]);
                          setUseCenterEllipse(false);
                        }}
                        className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-xs font-medium text-foreground hover:border-danger/60 disabled:opacity-40"
                      >
                        <Trash2 className="size-3.5" />
                        Limpiar
                      </button>
                    </div>

                    {!isErase && (
                      <button
                        type="button"
                        onClick={() => {
                          setStrokes([]);
                          setUseCenterEllipse(true);
                        }}
                        className={`flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors ${
                          useCenterEllipse && strokes.length === 0
                            ? "border-brand bg-brand/15 text-brand"
                            : "border-border bg-elevated text-foreground hover:border-brand/60"
                        }`}
                      >
                        <Focus className="size-3.5" />
                        Enfoque central rápido
                      </button>
                    )}
                  </>
                )}

                {!isErase && (
                  <div className="space-y-3 border-t border-border pt-3">
                    <div className="space-y-1.5">
                      <span className="text-xs font-medium text-muted-foreground">Salida</span>
                      <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-border bg-elevated p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setOutputMode("bokeh");
                            setPreviewCanvas(null);
                          }}
                          className={`rounded-md py-1 text-xs font-medium transition-colors ${
                            outputMode === "bokeh"
                              ? "bg-card text-foreground shadow-sm"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Fondo bokeh
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOutputMode("transparent");
                            setPreviewCanvas(null);
                          }}
                          className={`rounded-md py-1 text-xs font-medium transition-colors ${
                            outputMode === "transparent"
                              ? "bg-card text-foreground shadow-sm"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          PNG transp.
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Suavizado de borde</span>
                        <span className="font-mono tabular-nums">{feather}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={40}
                        value={feather}
                        onChange={(e) => {
                          setFeather(Number(e.target.value));
                          setPreviewCanvas(null);
                        }}
                        className="studio-slider w-full"
                      />
                    </div>

                    {outputMode === "bokeh" && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Desenfoque fondo</span>
                          <span className="font-mono tabular-nums">{bokehBlur}px</span>
                        </div>
                        <input
                          type="range"
                          min={4}
                          max={40}
                          value={bokehBlur}
                          onChange={(e) => {
                            setBokehBlur(Number(e.target.value));
                            setPreviewCanvas(null);
                          }}
                          className="studio-slider w-full"
                        />
                      </div>
                    )}
                  </div>
                )}

                <p className="rounded-lg border border-border bg-elevated/60 p-2.5 text-[11px] leading-relaxed text-muted-foreground">
                  {isErase
                    ? "Procesado rápido en navegador ideal para objetos, manchas y textos pequeños. Para escenas complejas revisa LaMa / IOPaint en Modelos gratis."
                    : "Procesado local sin créditos. Para recorte automático exacto por persona revisa SAM 2 o MediaPipe en Modelos gratis."}
                </p>
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                {!previewCanvas ? (
                  <button
                    type="button"
                    disabled={!imgEl || processing}
                    onClick={handleProcess}
                    className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand text-xs font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
                  >
                    <Sparkles className="size-3.5" />
                    {isErase ? "Borrar área marcada" : "Aplicar aislamiento"}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleOpenInDesign}
                      className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand text-xs font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
                    >
                      {saving && <Loader2 className="size-3.5 animate-spin" />}
                      Abrir en Diseño
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleDownload}
                      className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-xs font-medium text-foreground hover:border-brand/60 disabled:opacity-50"
                    >
                      <Download className="size-3.5 text-sun" />
                      Descargar PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewCanvas(null)}
                      className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground"
                    >
                      <RotateCcw className="size-3.5" />
                      Volver a editar máscara
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
