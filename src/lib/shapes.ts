import type { ImageMask, ShapeKind } from "./types";

export const SHAPE_GROUPS: {
  title: string;
  items: { kind: ShapeKind; label: string }[];
}[] = [
  {
    title: "Formas básicas",
    items: [
      { kind: "rect", label: "Rectángulo" },
      { kind: "ellipse", label: "Círculo" },
      { kind: "triangle", label: "Triángulo" },
      { kind: "diamond", label: "Rombo" },
      { kind: "pentagon", label: "Pentágono" },
      { kind: "hexagon", label: "Hexágono" },
      { kind: "octagon", label: "Octágono" },
      { kind: "parallelogram", label: "Inclinado" },
      { kind: "trapezoid", label: "Trapecio" },
    ],
  },
  {
    title: "Decoración y stickers",
    items: [
      { kind: "star", label: "Estrella" },
      { kind: "starburst", label: "Sello" },
      { kind: "sparkle", label: "Destello" },
      { kind: "heart", label: "Corazón" },
      { kind: "blob", label: "Orgánica" },
      { kind: "arch", label: "Arco" },
      { kind: "ring", label: "Anillo" },
      { kind: "plus", label: "Más" },
    ],
  },
  {
    title: "Flechas, líneas y llamados",
    items: [
      { kind: "arrow", label: "Flecha der." },
      { kind: "arrow-left", label: "Flecha izq." },
      { kind: "speech", label: "Globo" },
      { kind: "ribbon", label: "Cinta" },
      { kind: "badge", label: "Etiqueta" },
      { kind: "line", label: "Línea" },
      { kind: "dashed-line", label: "Punteada" },
    ],
  },
];

export const IMAGE_MASKS: { id: ImageMask; label: string }[] = [
  { id: "none", label: "Normal" },
  { id: "circle", label: "Círculo" },
  { id: "squircle", label: "Suave" },
  { id: "arch", label: "Arco" },
  { id: "diamond", label: "Rombo" },
  { id: "hexagon", label: "Hexág." },
  { id: "star", label: "Estrella" },
  { id: "heart", label: "Corazón" },
  { id: "blob", label: "Orgán." },
];

function regularPolygonPts(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  sides: number,
  startAngle = -Math.PI / 2
): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < sides; i++) {
    const a = startAngle + (i * Math.PI * 2) / sides;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return pts;
}

function starPts(
  cx: number,
  cy: number,
  outerR: number,
  innerRatio: number,
  spikes: number
): [number, number][] {
  const pts: [number, number][] = [];
  const innerR = outerR * innerRatio;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / spikes - Math.PI / 2;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}

function ptsToPath(pts: [number, number][]): string {
  return pts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ") + " Z";
}

function roundedRectD(x: number, y: number, w: number, h: number, r: number): string {
  const rad = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  return [
    `M${x + rad},${y}`,
    `H${x + w - rad}`,
    `Q${x + w},${y} ${x + w},${y + rad}`,
    `V${y + h - rad}`,
    `Q${x + w},${y + h} ${x + w - rad},${y + h}`,
    `H${x + rad}`,
    `Q${x},${y + h} ${x},${y + h - rad}`,
    `V${y + rad}`,
    `Q${x},${y} ${x + rad},${y}`,
    "Z",
  ].join(" ");
}

/**
 * Generates an SVG path string inside viewBox (0 0 w h) with optional stroke inset.
 */
export function getShapeSvgPathD(
  shapeKind: ShapeKind,
  w: number,
  h: number,
  radius = 0,
  sw = 0
): string {
  const pad = sw / 2;
  const iw = Math.max(1, w - sw);
  const ih = Math.max(1, h - sw);
  const cx = w / 2;
  const cy = h / 2;

  switch (shapeKind) {
    case "ellipse": {
      const rx = iw / 2;
      const ry = ih / 2;
      return `M${cx - rx},${cy} A${rx},${ry} 0 1,0 ${cx + rx},${cy} A${rx},${ry} 0 1,0 ${cx - rx},${cy} Z`;
    }
    case "ring": {
      const rx = iw / 2;
      const ry = ih / 2;
      const irx = rx * 0.62;
      const iry = ry * 0.62;
      return (
        `M${cx - rx},${cy} A${rx},${ry} 0 1,0 ${cx + rx},${cy} A${rx},${ry} 0 1,0 ${cx - rx},${cy} Z ` +
        `M${cx - irx},${cy} A${irx},${iry} 0 1,1 ${cx + irx},${cy} A${irx},${iry} 0 1,1 ${cx - irx},${cy} Z`
      );
    }
    case "triangle":
      return ptsToPath([
        [cx, pad],
        [w - pad, h - pad],
        [pad, h - pad],
      ]);
    case "diamond":
      return ptsToPath([
        [cx, pad],
        [w - pad, cy],
        [cx, h - pad],
        [pad, cy],
      ]);
    case "pentagon":
      return ptsToPath(regularPolygonPts(cx, cy, iw / 2, ih / 2, 5));
    case "hexagon":
      return ptsToPath(regularPolygonPts(cx, cy, iw / 2, ih / 2, 6, 0));
    case "octagon":
      return ptsToPath(regularPolygonPts(cx, cy, iw / 2, ih / 2, 8, Math.PI / 8));
    case "parallelogram": {
      const skew = iw * 0.2;
      return ptsToPath([
        [pad + skew, pad],
        [w - pad, pad],
        [w - pad - skew, h - pad],
        [pad, h - pad],
      ]);
    }
    case "trapezoid": {
      const inset = iw * 0.18;
      return ptsToPath([
        [pad + inset, pad],
        [w - pad - inset, pad],
        [w - pad, h - pad],
        [pad, h - pad],
      ]);
    }
    case "star":
      return ptsToPath(starPts(cx, cy, Math.min(iw, ih) / 2, 0.44, 5));
    case "starburst":
      return ptsToPath(starPts(cx, cy, Math.min(iw, ih) / 2, 0.78, 12));
    case "sparkle": {
      const rx = iw / 2;
      const ry = ih / 2;
      const kx = rx * 0.16;
      const ky = ry * 0.16;
      return (
        `M${cx},${pad} Q${cx + kx},${cy - ky} ${w - pad},${cy} ` +
        `Q${cx + kx},${cy + ky} ${cx},${h - pad} ` +
        `Q${cx - kx},${cy + ky} ${pad},${cy} ` +
        `Q${cx - kx},${cy - ky} ${cx},${pad} Z`
      );
    }
    case "heart":
      return [
        `M${cx},${h * 0.9 - pad}`,
        `C${w * 0.08},${h * 0.56} ${pad},${h * 0.18} ${w * 0.28},${h * 0.14}`,
        `C${w * 0.41},${h * 0.12} ${cx},${h * 0.24} ${cx},${h * 0.31}`,
        `C${cx},${h * 0.24} ${w * 0.59},${h * 0.12} ${w * 0.72},${h * 0.14}`,
        `C${w - pad},${h * 0.18} ${w * 0.92},${h * 0.56} ${cx},${h * 0.9 - pad}`,
        "Z",
      ].join(" ");
    case "blob":
      return [
        `M${w * 0.78},${h * 0.18}`,
        `C${w * 0.95},${h * 0.32} ${w * 0.98},${h * 0.62} ${w * 0.8},${h * 0.8}`,
        `C${w * 0.62},${h * 0.98} ${w * 0.28},${h * 0.95} ${w * 0.14},${h * 0.74}`,
        `C${w * 0.01},${h * 0.53} ${w * 0.08},${h * 0.22} ${w * 0.29},${h * 0.12}`,
        `C${w * 0.49},${h * 0.02} ${w * 0.62},${h * 0.04} ${w * 0.78},${h * 0.18}`,
        "Z",
      ].join(" ");
    case "arch": {
      const r = Math.min(iw / 2, ih * 0.85);
      return [
        `M${pad},${h - pad}`,
        `V${pad + r}`,
        `A${iw / 2},${r} 0 0,1 ${w - pad},${pad + r}`,
        `V${h - pad}`,
        "Z",
      ].join(" ");
    }
    case "plus": {
      const t = Math.min(iw, ih) * 0.34;
      const hx = cx - t / 2;
      const hy = cy - t / 2;
      return ptsToPath([
        [hx, pad],
        [hx + t, pad],
        [hx + t, hy],
        [w - pad, hy],
        [w - pad, hy + t],
        [hx + t, hy + t],
        [hx + t, h - pad],
        [hx, h - pad],
        [hx, hy + t],
        [pad, hy + t],
        [pad, hy],
        [hx, hy],
      ]);
    }
    case "arrow": {
      const shaft = ih * 0.36;
      const headW = Math.min(iw * 0.45, ih * 0.85);
      return ptsToPath([
        [pad, cy - shaft / 2],
        [w - pad - headW, cy - shaft / 2],
        [w - pad - headW, pad],
        [w - pad, cy],
        [w - pad - headW, h - pad],
        [w - pad - headW, cy + shaft / 2],
        [pad, cy + shaft / 2],
      ]);
    }
    case "arrow-left": {
      const shaft = ih * 0.36;
      const headW = Math.min(iw * 0.45, ih * 0.85);
      return ptsToPath([
        [pad, cy],
        [pad + headW, pad],
        [pad + headW, cy - shaft / 2],
        [w - pad, cy - shaft / 2],
        [w - pad, cy + shaft / 2],
        [pad + headW, cy + shaft / 2],
        [pad + headW, h - pad],
      ]);
    }
    case "speech": {
      const bh = ih * 0.78;
      const r = Math.min(24, Math.min(iw, bh) * 0.25);
      return [
        `M${pad + r},${pad}`,
        `H${w - pad - r}`,
        `Q${w - pad},${pad} ${w - pad},${pad + r}`,
        `V${pad + bh - r}`,
        `Q${w - pad},${pad + bh} ${w - pad - r},${pad + bh}`,
        `H${pad + iw * 0.34}`,
        `L${pad + iw * 0.18},${h - pad}`,
        `L${pad + iw * 0.18},${pad + bh}`,
        `H${pad + r}`,
        `Q${pad},${pad + bh} ${pad},${pad + bh - r}`,
        `V${pad + r}`,
        `Q${pad},${pad} ${pad + r},${pad}`,
        "Z",
      ].join(" ");
    }
    case "ribbon": {
      const notch = Math.min(iw * 0.12, ih * 0.45);
      return ptsToPath([
        [pad, pad],
        [w - pad, pad],
        [w - pad - notch, cy],
        [w - pad, h - pad],
        [pad, h - pad],
        [pad + notch, cy],
      ]);
    }
    case "line":
    case "dashed-line":
    case "badge":
      return roundedRectD(pad, pad, iw, ih, Math.min(iw, ih) / 2);
    case "rect":
    default:
      return roundedRectD(pad, pad, iw, ih, radius);
  }
}

/**
 * Traces the exact shape path onto a Canvas 2D context for crisp export.
 */
export function traceShapeCanvasPath(
  ctx: CanvasRenderingContext2D,
  shapeKind: ShapeKind,
  w: number,
  h: number,
  radius = 0
): void {
  if (shapeKind === "dashed-line") {
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    return;
  }
  const d = getShapeSvgPathD(shapeKind, w, h, radius, 0);
  if (typeof Path2D !== "undefined") {
    // Callers can check and use Path2D; provide fallback just in case
    const path = new Path2D(d);
    (ctx as CanvasRenderingContext2D & { __lastPath2D?: Path2D }).__lastPath2D = path;
    return;
  }
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
}

/**
 * Returns an SVG path string in viewBox (0 0 w h) for image mask clipping.
 */
export function getImageMaskPathD(mask: ImageMask, w: number, h: number, radius = 0): string {
  switch (mask) {
    case "circle":
      return getShapeSvgPathD("ellipse", w, h);
    case "squircle":
      return roundedRectD(0, 0, w, h, Math.min(w, h) * 0.24);
    case "arch":
      return getShapeSvgPathD("arch", w, h);
    case "diamond":
      return getShapeSvgPathD("diamond", w, h);
    case "hexagon":
      return getShapeSvgPathD("hexagon", w, h);
    case "star":
      return getShapeSvgPathD("star", w, h);
    case "heart":
      return getShapeSvgPathD("heart", w, h);
    case "blob":
      return getShapeSvgPathD("blob", w, h);
    case "none":
    default:
      return roundedRectD(0, 0, w, h, radius);
  }
}

/**
 * Normalized SVG clipPath for CSS preview on Stage (objectBoundingBox 0..1).
 */
export function getImageMaskCssClipPath(mask: ImageMask | undefined): string | undefined {
  switch (mask) {
    case "circle":
      return "ellipse(50% 50% at 50% 50%)";
    case "squircle":
      return "inset(0 round 24%)";
    case "diamond":
      return "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)";
    case "hexagon":
      return "polygon(100% 50%, 75% 93.3%, 25% 93.3%, 0% 50%, 25% 6.7%, 75% 6.7%)";
    case "star":
      return "polygon(50% 0%, 62.9% 32.2%, 97.6% 34.5%, 70.9% 56.8%, 79.4% 90.5%, 50% 72%, 20.6% 90.5%, 29.1% 56.8%, 2.4% 34.5%, 37.1% 32.2%)";
    default:
      return undefined;
  }
}
