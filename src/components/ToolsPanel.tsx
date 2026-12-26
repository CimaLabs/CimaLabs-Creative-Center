import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  Copy,
  Download,
  Eraser,
  FileImage,
  Globe,
  Loader2,
  Maximize2,
  Palette,
  QrCode,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import {
  compressImageLocal,
  extractPaletteFromImage,
  loadHtmlImage,
} from "@/src/lib/imageTools";
import { downloadBlob } from "@/src/lib/renderer";
import { resolveMediaUrl, saveMediaBlob } from "@/src/lib/storage";
import {
  FORMAT_PRESETS,
  type BrandKit,
  type FillStyle,
  type ImageElement,
} from "@/src/lib/types";

type SeoResult = {
  metaTitle: string;
  metaDescription: string;
  altText: string;
  slug: string;
  palette: string[];
};

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return kb < 1024 ? `${kb.toFixed(1)} KB` : `${(kb / 1024).toFixed(2)} MB`;
}

export function ToolsPanel({
  studioMode,
  selectedImage,
  brandKit,
  onBrandKitChange,
  onOpenRemoveBgForSelected,
  onOpenRemoveBgFile,
  onAutoEnhanceSelected,
  onAddImage,
  onSetBackground,
  onResizeCanvas,
  onNotify,
}: {
  studioMode: "design" | "video";
  selectedImage: ImageElement | null;
  brandKit: BrandKit;
  onBrandKitChange: (kit: BrandKit) => void;
  onOpenRemoveBgForSelected: () => void;
  onOpenRemoveBgFile: (src: string, name: string) => void;
  onAutoEnhanceSelected: () => void;
  onAddImage: (src: string, name: string, ratio: number) => void;
  onSetBackground: (fill: FillStyle) => void;
  onResizeCanvas: (w: number, h: number) => void;
  onNotify: (msg: string) => void;
}) {
  const bgUploadRef = useRef<HTMLInputElement>(null);
  const compUploadRef = useRef<HTMLInputElement>(null);
  const palUploadRef = useRef<HTMLInputElement>(null);

  // Local image compressor state
  const [compFmt, setCompFmt] = useState<"image/webp" | "image/jpeg" | "image/png">("image/webp");
  const [compQuality, setCompQuality] = useState(0.82);
  const [compMaxW, setCompMaxW] = useState(1200);
  const [compBusy, setCompBusy] = useState(false);
  const [compResult, setCompResult] = useState<{
    blob: Blob;
    name: string;
    width: number;
    height: number;
    origSize: number | null;
  } | null>(null);

  // Palette extractor state
  const [paletteColors, setPaletteColors] = useState<string[]>([]);
  const [paletteBusy, setPaletteBusy] = useState(false);

  // QR generator state
  const [qrText, setQrText] = useState("https://");
  const [qrColor, setQrColor] = useState("#121318");
  const [qrPreview, setQrPreview] = useState<string | null>(null);

  // Free-tier SEO & Palette AI state
  const [seoTopic, setSeoTopic] = useState("");
  const [seoBusy, setSeoBusy] = useState(false);
  const [seoResult, setSeoResult] = useState<SeoResult | null>(null);
  const [seoError, setSeoError] = useState<string | null>(null);

  // Live QR preview
  useEffect(() => {
    const val = qrText.trim();
    if (!val || val === "https://") {
      setQrPreview(null);
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(val, {
      width: 320,
      margin: 2,
      color: { dark: qrColor, light: "#FFFFFF" },
    })
      .then((url) => {
        if (!cancelled) setQrPreview(url);
      })
      .catch(() => {
        if (!cancelled) setQrPreview(null);
      });
    return () => {
      cancelled = true;
    };
  }, [qrText, qrColor]);

  const handleStandaloneBgUpload = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const { src } = await saveMediaBlob(file, {
      name: file.name,
      kind: "image",
      mimeType: file.type,
    });
    onOpenRemoveBgFile(src, file.name);
  };

  const compressFromUrl = async (url: string, name: string, origSize: number | null) => {
    setCompBusy(true);
    try {
      const img = await loadHtmlImage(url);
      const out = await compressImageLocal(img, {
        format: compFmt,
        quality: compQuality,
        maxWidth: compMaxW,
      });
      setCompResult({ ...out, name, origSize });
    } catch {
      onNotify("No se pudo comprimir la imagen.");
    } finally {
      setCompBusy(false);
    }
  };

  const handleCompressSelected = async () => {
    if (!selectedImage) return;
    const url = await resolveMediaUrl(selectedImage.src);
    await compressFromUrl(url, selectedImage.name, null);
  };

  const handleCompressFile = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const objUrl = URL.createObjectURL(file);
    try {
      await compressFromUrl(objUrl, file.name, file.size);
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  };

  const handleExtractFromUrl = async (url: string) => {
    setPaletteBusy(true);
    try {
      const img = await loadHtmlImage(url);
      const colors = extractPaletteFromImage(img, 5);
      setPaletteColors(colors);
      onNotify("Paleta de 5 colores extraída.");
    } catch {
      onNotify("No se pudo analizar los colores.");
    } finally {
      setPaletteBusy(false);
    }
  };

  const handleExtractSelected = async () => {
    if (!selectedImage) return;
    const url = await resolveMediaUrl(selectedImage.src);
    await handleExtractFromUrl(url);
  };

  const handleExtractFile = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const objUrl = URL.createObjectURL(file);
    try {
      await handleExtractFromUrl(objUrl);
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  };

  const savePaletteToBrand = (colors: string[]) => {
    const merged = Array.from(new Set([...brandKit.colors, ...colors])).slice(0, 18);
    onBrandKitChange({ ...brandKit, colors: merged });
    onNotify("Colores guardados en tu Kit de Marca.");
  };

  const handleInsertQr = async () => {
    if (!qrText.trim() || qrText.trim() === "https://") return;
    const dataUrl = await QRCode.toDataURL(qrText.trim(), {
      width: 640,
      margin: 2,
      color: { dark: qrColor, light: "#FFFFFF" },
    });
    const blob = await (await fetch(dataUrl)).blob();
    const { src } = await saveMediaBlob(blob, {
      name: "codigo-qr.png",
      kind: "image",
      mimeType: "image/png",
      width: 640,
      height: 640,
    });
    onAddImage(src, "Código QR", 1);
    onNotify("Código QR añadido al lienzo.");
  };

  const handleDownloadQr = async () => {
    if (!qrText.trim() || qrText.trim() === "https://") return;
    const dataUrl = await QRCode.toDataURL(qrText.trim(), {
      width: 800,
      margin: 2,
      color: { dark: qrColor, light: "#FFFFFF" },
    });
    const blob = await (await fetch(dataUrl)).blob();
    downloadBlob(blob, "spark-qr.png");
    onNotify("Código QR descargado.");
  };

  const handleGenerateSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seoTopic.trim()) return;
    setSeoBusy(true);
    setSeoError(null);
    try {
      const res = await fetch("/api/ai/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: seoTopic.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSeoError(data.error || "No se pudo generar el paquete SEO.");
        return;
      }
      setSeoResult(data as SeoResult);
    } catch {
      setSeoError("Error de red al consultar el asistente SEO.");
    } finally {
      setSeoBusy(false);
    }
  };

  const copyTxt = (txt: string, label = "Copiado") => {
    navigator.clipboard?.writeText(txt).then(() => onNotify(`${label} al portapapeles.`));
  };

  const quickPresets = FORMAT_PRESETS.filter((p) =>
    studioMode === "video" ? p.category === "video" : p.category !== "video"
  ).slice(0, 6);

  const compExt =
    compFmt === "image/png" ? "png" : compFmt === "image/jpeg" ? "jpg" : "webp";

  return (
    <div className="space-y-4">
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Utilidades gratuitas integradas que corren directo en tu navegador (sin límites ni créditos) y apoyo editorial en capa gratuita.
      </p>

      {/* 1. Background remover */}
      <section className="space-y-2 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Eraser className="size-3.5 text-sun" />
          Quitar fondo (gratis local)
        </div>
        <p className="text-[10px] leading-relaxed text-muted-foreground">
          Recorta fondos sólidos o de estudio con cuentagotas y suavizado de bordes directamente en tu navegador.
        </p>
        <div className="space-y-1.5">
          <button
            type="button"
            disabled={!selectedImage}
            onClick={onOpenRemoveBgForSelected}
            className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-brand text-[11px] font-semibold text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-45"
          >
            <Eraser className="size-3.5" />
            {selectedImage ? "Quitar fondo a la capa elegida" : "Selecciona una imagen en el lienzo"}
          </button>
          <input
            ref={bgUploadRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              handleStandaloneBgUpload(e.target.files?.[0]);
              e.target.value = "";
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => bgUploadRef.current?.click()}
            className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-[11px] font-medium text-foreground hover:border-brand/60"
          >
            <Upload className="size-3.5 text-muted-foreground" />
            Subir otra foto para recortar
          </button>
        </div>
      </section>

      {/* 2. One-click Auto-Enhance */}
      <section className="space-y-2 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Wand2 className="size-3.5 text-brand" />
          Auto-mejora rápida
        </div>
        <button
          type="button"
          disabled={!selectedImage}
          onClick={onAutoEnhanceSelected}
          className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-[11px] font-medium text-foreground hover:border-brand/60 disabled:opacity-45"
        >
          <Wand2 className="size-3.5 text-brand" />
          {selectedImage ? "Equilibrar luz y contraste" : "Selecciona una foto"}
        </button>
      </section>

      {/* 3. Compressor & Converter WebP */}
      <section className="space-y-2.5 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <FileImage className="size-3.5 text-brand" />
          Compresor / Conversor WebP
        </div>
        <div className="grid grid-cols-3 gap-1">
          {(
            [
              ["image/webp", "WebP"],
              ["image/jpeg", "JPEG"],
              ["image/png", "PNG"],
            ] as const
          ).map(([fmt, label]) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setCompFmt(fmt)}
              className={`rounded-md border py-1 text-[10px] font-medium ${
                compFmt === fmt
                  ? "border-brand bg-brand/12 text-foreground"
                  : "border-border bg-elevated text-muted-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-0.5">
            <span className="text-[10px] text-muted-foreground">Ancho máx.</span>
            <select
              value={compMaxW}
              onChange={(e) => setCompMaxW(Number(e.target.value))}
              className="h-7 w-full rounded border border-border bg-elevated px-1.5 font-mono text-[10px] text-foreground"
            >
              <option value={800}>800px Web</option>
              <option value={1080}>1080px IG</option>
              <option value={1200}>1200px Blog</option>
              <option value={1600}>1600px HD</option>
            </select>
          </label>
          <div className="space-y-0.5">
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>Calidad</span>
              <span className="font-mono tabular-nums">{Math.round(compQuality * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={1}
              step={0.05}
              value={compQuality}
              onChange={(e) => setCompQuality(Number(e.target.value))}
              className="studio-slider mt-1.5 w-full"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={!selectedImage || compBusy}
            onClick={handleCompressSelected}
            className="flex h-8 items-center justify-center rounded-lg border border-border bg-elevated px-2 text-[10px] font-medium text-foreground hover:border-brand/60 disabled:opacity-45"
          >
            {compBusy ? <Loader2 className="size-3.5 animate-spin" /> : "Capa elegida"}
          </button>
          <input
            ref={compUploadRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              handleCompressFile(e.target.files?.[0]);
              e.target.value = "";
            }}
            className="hidden"
          />
          <button
            type="button"
            disabled={compBusy}
            onClick={() => compUploadRef.current?.click()}
            className="flex h-8 items-center justify-center rounded-lg border border-border bg-elevated px-2 text-[10px] font-medium text-foreground hover:border-brand/60"
          >
            Subir foto
          </button>
        </div>

        {compResult && (
          <div className="space-y-1.5 rounded-lg border border-border bg-elevated p-2 text-[10px]">
            <div className="flex justify-between text-foreground">
              <span className="font-mono tabular-nums">
                {compResult.width}×{compResult.height}
              </span>
              <span className="font-mono font-semibold text-brand tabular-nums">
                {formatKb(compResult.blob.size)}
              </span>
            </div>
            {compResult.origSize !== null && compResult.origSize > compResult.blob.size && (
              <div className="text-muted-foreground">
                Ahorro: {Math.round((1 - compResult.blob.size / compResult.origSize) * 100)}% menos peso
              </div>
            )}
            <div className="flex gap-1.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  downloadBlob(
                    compResult.blob,
                    `${compResult.name.replace(/\.[^.]+$/, "")}.${compExt}`
                  )
                }
                className="flex h-7 flex-1 items-center justify-center gap-1 rounded bg-brand text-[10px] font-semibold text-brand-foreground"
              >
                <Download className="size-3" /> Descargar
              </button>
              <button
                type="button"
                onClick={async () => {
                  const { src } = await saveMediaBlob(compResult.blob, {
                    name: `${compResult.name.replace(/\.[^.]+$/, "")}.${compExt}`,
                    kind: "image",
                    mimeType: compFmt,
                    width: compResult.width,
                    height: compResult.height,
                  });
                  onAddImage(src, compResult.name, compResult.width / compResult.height);
                  onNotify("Imagen optimizada añadida al lienzo.");
                }}
                className="flex h-7 flex-1 items-center justify-center rounded border border-border bg-card text-[10px] font-medium text-foreground"
              >
                Al lienzo
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4. Color palette extractor */}
      <section className="space-y-2.5 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Palette className="size-3.5 text-sun" />
          Extractor de paleta
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={!selectedImage || paletteBusy}
            onClick={handleExtractSelected}
            className="flex h-8 items-center justify-center rounded-lg border border-border bg-elevated px-2 text-[10px] font-medium text-foreground hover:border-brand/60 disabled:opacity-45"
          >
            {paletteBusy ? <Loader2 className="size-3.5 animate-spin" /> : "De la foto"}
          </button>
          <input
            ref={palUploadRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              handleExtractFile(e.target.files?.[0]);
              e.target.value = "";
            }}
            className="hidden"
          />
          <button
            type="button"
            disabled={paletteBusy}
            onClick={() => palUploadRef.current?.click()}
            className="flex h-8 items-center justify-center rounded-lg border border-border bg-elevated px-2 text-[10px] font-medium text-foreground hover:border-brand/60"
          >
            Subir foto
          </button>
        </div>

        {paletteColors.length > 0 && (
          <div className="space-y-2">
            <div className="grid grid-cols-5 gap-1">
              {paletteColors.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => {
                    onSetBackground({ kind: "solid", color: hex });
                    copyTxt(hex, `Color ${hex}`);
                  }}
                  title={`Aplicar fondo y copiar ${hex}`}
                  className="group flex flex-col items-center gap-0.5"
                >
                  <span
                    className="h-8 w-full rounded-md border border-border-strong"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="font-mono text-[8px] text-muted-foreground group-hover:text-foreground">
                    {hex}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => savePaletteToBrand(paletteColors)}
              className="h-7 w-full rounded-md border border-border bg-elevated text-[10px] font-medium text-foreground hover:border-brand/60"
            >
              Guardar paleta en Marca
            </button>
          </div>
        )}
      </section>

      {/* 5. Offline QR Code Generator */}
      <section className="space-y-2.5 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <QrCode className="size-3.5 text-brand" />
          Generador de código QR
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={qrText}
            onChange={(e) => setQrText(e.target.value)}
            placeholder="https://tublog.com/articulo"
            className="h-8 flex-1 rounded-md border border-border bg-elevated px-2 text-[11px] text-foreground outline-none focus:border-brand"
          />
          <input
            type="color"
            value={qrColor}
            onChange={(e) => setQrColor(e.target.value)}
            title="Color del QR"
            className="size-8 cursor-pointer rounded border border-border bg-transparent p-0"
          />
        </div>
        {qrPreview && (
          <div className="flex items-center gap-2.5 rounded-lg border border-border bg-white p-2">
            <img src={qrPreview} alt="Vista previa QR" className="size-16 shrink-0" />
            <div className="flex flex-1 flex-col gap-1.5">
              <button
                type="button"
                onClick={handleInsertQr}
                className="h-7 rounded-md bg-brand text-[10px] font-semibold text-brand-foreground"
              >
                Insertar en lienzo
              </button>
              <button
                type="button"
                onClick={handleDownloadQr}
                className="h-7 rounded-md border border-zinc-300 text-[10px] font-medium text-zinc-800 hover:bg-zinc-100"
              >
                Descargar PNG
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 6. Free-tier AI SEO, Alt-text & Palette */}
      <section className="space-y-2.5 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Globe className="size-3.5 text-brand" />
          SEO y Alt-Text (IA gratis)
        </div>
        <form onSubmit={handleGenerateSeo} className="space-y-2">
          <input
            type="text"
            value={seoTopic}
            onChange={(e) => setSeoTopic(e.target.value)}
            placeholder="Tema del artículo o foto..."
            className="h-8 w-full rounded-md border border-border bg-elevated px-2.5 text-[11px] text-foreground outline-none focus:border-brand"
          />
          <button
            type="submit"
            disabled={seoBusy || !seoTopic.trim()}
            className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-brand text-[11px] font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
          >
            {seoBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
            Generar SEO y paleta
          </button>
        </form>
        {seoError && (
          <p className="text-[10px] text-danger">{seoError}</p>
        )}
        {seoResult && (
          <div className="space-y-2 border-t border-border pt-2 text-[10px]">
            {(
              [
                ["Meta título", seoResult.metaTitle],
                ["Meta descripción", seoResult.metaDescription],
                ["Alt-text imagen", seoResult.altText],
                ["Slug URL", seoResult.slug],
              ] as const
            ).map(([label, val]) => (
              <div key={label} className="space-y-0.5">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>{label}</span>
                  <button
                    type="button"
                    onClick={() => copyTxt(val, label)}
                    className="inline-flex items-center gap-0.5 text-brand hover:underline"
                  >
                    <Copy className="size-2.5" /> Copiar
                  </button>
                </div>
                <p className="rounded bg-elevated px-2 py-1 text-foreground">{val}</p>
              </div>
            ))}
            <div className="space-y-1.5 pt-1">
              <div className="grid grid-cols-5 gap-1">
                {seoResult.palette.slice(0, 5).map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => {
                      onSetBackground({ kind: "solid", color: hex });
                      copyTxt(hex, `Color ${hex}`);
                    }}
                    title={hex}
                    className="h-6 rounded border border-border-strong"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => savePaletteToBrand(seoResult.palette.slice(0, 5))}
                className="h-7 w-full rounded border border-border bg-elevated text-[10px] font-medium text-foreground hover:border-brand/60"
              >
                Guardar paleta sugerida en Marca
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 7. Quick Format Adapter */}
      <section className="space-y-2 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Maximize2 className="size-3.5 text-muted-foreground" />
          Adaptar tamaño rápido
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {quickPresets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onResizeCanvas(p.width, p.height)}
              className="rounded-md border border-border bg-elevated px-2 py-1.5 text-left transition-colors hover:border-brand/60"
            >
              <div className="truncate text-[10px] font-semibold text-foreground">
                {p.shortLabel}
              </div>
              <div className="font-mono text-[9px] text-muted-foreground tabular-nums">
                {p.hint}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
