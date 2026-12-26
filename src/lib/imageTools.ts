import type { ImageFilters } from "./types";

export function loadHtmlImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("No se pudo cargar la imagen."));
    img.src = url;
  });
}

export type RemoveBgOptions = {
  targetColor: { r: number; g: number; b: number };
  tolerance: number; // 0..150
  softness: number; // 0..60 feathering band
  edgeFloodFill: boolean; // only remove connected background from borders
  invert: boolean;
};

export function sampleAverageCornerColor(img: HTMLImageElement): { r: number; g: number; b: number } {
  const c = document.createElement("canvas");
  const w = Math.min(200, img.naturalWidth || 200);
  const h = Math.min(200, img.naturalHeight || 200);
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return { r: 255, g: 255, b: 255 };
  ctx.drawImage(img, 0, 0, w, h);
  const points = [
    [2, 2],
    [w - 3, 2],
    [2, h - 3],
    [w - 3, h - 3],
  ];
  let r = 0;
  let g = 0;
  let b = 0;
  for (const [x, y] of points) {
    const d = ctx.getImageData(x, y, 1, 1).data;
    r += d[0];
    g += d[1];
    b += d[2];
  }
  return {
    r: Math.round(r / 4),
    g: Math.round(g / 4),
    b: Math.round(b / 4),
  };
}

/**
 * Local client-side background removal using color distance + optional border flood-fill
 * alpha matting and feathering. Returns a canvas with genuine RGBA transparency.
 */
export function processRemoveBackground(
  img: HTMLImageElement,
  opts: RemoveBgOptions,
  maxDim = 1200
): HTMLCanvasElement {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const scale = Math.min(1, maxDim / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const { r: tr, g: tg, b: tb } = opts.targetColor;
  const tol = opts.tolerance;
  const soft = Math.max(1, opts.softness);

  const colorDist = (idx: number) => {
    const dr = data[idx] - tr;
    const dg = data[idx + 1] - tg;
    const db = data[idx + 2] - tb;
    return Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11) * 1.85;
  };

  if (opts.edgeFloodFill) {
    const total = w * h;
    const visited = new Uint8Array(total);
    const alphaMask = new Float32Array(total);
    alphaMask.fill(1);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const tryPush = (x: number, y: number) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const p = y * w + x;
      if (visited[p]) return;
      const d = colorDist(p * 4);
      if (d <= tol + soft) {
        visited[p] = 1;
        if (d <= tol) {
          alphaMask[p] = 0;
          queue[tail++] = p;
        } else {
          // Soft transition edge pixel (do not flood deeply past feather zone)
          alphaMask[p] = Math.min(alphaMask[p], (d - tol) / soft);
        }
      }
    };

    for (let x = 0; x < w; x++) {
      tryPush(x, 0);
      tryPush(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      tryPush(0, y);
      tryPush(w - 1, y);
    }

    while (head < tail) {
      const p = queue[head++];
      const x = p % w;
      const y = (p - x) / w;
      tryPush(x + 1, y);
      tryPush(x - 1, y);
      tryPush(x, y + 1);
      tryPush(x, y - 1);
    }

    for (let p = 0; p < total; p++) {
      const a = opts.invert ? 1 - alphaMask[p] : alphaMask[p];
      data[p * 4 + 3] = Math.round(data[p * 4 + 3] * a);
    }
  } else {
    const total = w * h;
    for (let p = 0; p < total; p++) {
      const idx = p * 4;
      const d = colorDist(idx);
      let a = 1;
      if (d <= tol) a = 0;
      else if (d < tol + soft) a = (d - tol) / soft;
      const finalA = opts.invert ? 1 - a : a;
      data[idx + 3] = Math.round(data[idx + 3] * finalA);
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("No se pudo generar la imagen PNG."));
    }, "image/png");
  });
}

/**
 * Analyzes luminance histogram of an image and computes balanced ImageFilters
 * for instant one-click "Auto-mejora".
 */
export function computeAutoEnhance(img: HTMLImageElement): ImageFilters {
  const c = document.createElement("canvas");
  const w = Math.min(160, img.naturalWidth || 160);
  const h = Math.min(160, img.naturalHeight || 160);
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) {
    return {
      brightness: 106,
      contrast: 112,
      saturate: 114,
      blur: 0,
      sepia: 0,
      grayscale: 0,
      hueRotate: 0,
      vignette: 0,
    };
  }
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const hist = new Uint32Array(256);
  let sumLum = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 40) continue;
    const lum = Math.min(255, Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]));
    hist[lum]++;
    sumLum += lum;
    count++;
  }
  const avgLum = count > 0 ? sumLum / count : 128;
  // Find 5th and 95th percentile spread
  let acc = 0;
  let p5 = 0;
  let p95 = 255;
  for (let i = 0; i < 256; i++) {
    acc += hist[i];
    if (acc >= count * 0.05 && p5 === 0) p5 = i;
    if (acc >= count * 0.95) {
      p95 = i;
      break;
    }
  }
  const spread = Math.max(40, p95 - p5);
  const brightness = Math.round(Math.max(92, Math.min(126, 100 + (132 - avgLum) * 0.35)));
  const contrast = Math.round(Math.max(104, Math.min(128, (220 / spread) * 100)));
  const saturate = 114;

  return {
    brightness,
    contrast,
    saturate,
    blur: 0,
    sepia: 0,
    grayscale: 0,
    hueRotate: 0,
    vignette: 8,
  };
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/**
 * Extracts dominant distinct colors from an image locally using quantized RGB buckets.
 */
export function extractPaletteFromImage(img: HTMLImageElement, count = 5): string[] {
  const c = document.createElement("canvas");
  const maxS = 96;
  const natW = img.naturalWidth || maxS;
  const natH = img.naturalHeight || maxS;
  const ratio = Math.min(1, maxS / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * ratio));
  const h = Math.max(1, Math.round(natH * ratio));
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return ["#121318", "#E8452C", "#F2B632", "#F6F1E7", "#2B4BD6"];
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 120) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const qr = Math.round(r / 24) * 24;
    const qg = Math.round(g / 24) * 24;
    const qb = Math.round(b / 24) * 24;
    const key = `${qr},${qg},${qb}`;
    const prev = buckets.get(key);
    if (prev) {
      prev.r += r;
      prev.g += g;
      prev.b += b;
      prev.n += 1;
    } else {
      buckets.set(key, { r, g, b, n: 1 });
    }
  }

  const sorted = Array.from(buckets.values())
    .sort((a, b) => b.n - a.n)
    .map((b) => ({
      r: Math.round(b.r / b.n),
      g: Math.round(b.g / b.n),
      b: Math.round(b.b / b.n),
    }));

  const picked: { r: number; g: number; b: number }[] = [];
  for (const cand of sorted) {
    const tooClose = picked.some(
      (p) =>
        Math.hypot(p.r - cand.r, p.g - cand.g, p.b - cand.b) < 56
    );
    if (!tooClose) picked.push(cand);
    if (picked.length >= count) break;
  }

  if (picked.length === 0) return ["#121318", "#E8452C", "#F2B632", "#F6F1E7", "#2B4BD6"];
  return picked.map((p) => rgbToHex(p.r, p.g, p.b));
}

/**
 * Resizes and compresses an image directly in the browser for blog/web optimization.
 */
export function compressImageLocal(
  img: HTMLImageElement,
  opts: {
    format: "image/webp" | "image/jpeg" | "image/png";
    quality: number;
    maxWidth: number;
  }
): Promise<{ blob: Blob; width: number; height: number }> {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const scale = natW > opts.maxWidth ? opts.maxWidth / natW : 1;
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  if (opts.format === "image/jpeg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(img, 0, 0, w, h);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve({ blob, width: w, height: h });
        else reject(new Error("No se pudo comprimir la imagen."));
      },
      opts.format,
      opts.quality
    );
  });
}

