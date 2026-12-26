import type { CanvasElement } from "./types";

export type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

export type SnapGuide = {
  axis: "x" | "y";
  pos: number;
};

const MIN_SIZE = 20;
const MIN_TEXT_W = 60;

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function resizeElement(
  orig: CanvasElement,
  handle: Handle,
  dxCanvas: number,
  dyCanvas: number,
  shift: boolean
): CanvasElement {
  // Convert pointer delta into element's local rotated space
  const rad = (-orig.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = dxCanvas * cos - dyCanvas * sin;
  const dy = dxCanvas * sin + dyCanvas * cos;

  if (orig.type === "text") {
    if (handle === "e") {
      return { ...orig, w: Math.max(MIN_TEXT_W, Math.round(orig.w + dx)) };
    }
    if (handle === "w") {
      const nextW = Math.max(MIN_TEXT_W, Math.round(orig.w - dx));
      return { ...orig, w: nextW, x: Math.round(orig.x + (orig.w - nextW)) };
    }
    // Corner resize scales font size proportionally
    const delta = handle.includes("w") ? -dx : dx;
    const k = Math.max(0.2, (orig.w + delta) / Math.max(1, orig.w));
    const nextW = Math.max(MIN_TEXT_W, Math.round(orig.w * k));
    const nextH = Math.max(24, Math.round(orig.h * k));
    const nextFont = Math.max(8, Math.round(orig.fontSize * k));
    return {
      ...orig,
      w: nextW,
      h: nextH,
      fontSize: nextFont,
      x: handle.includes("w") ? Math.round(orig.x + (orig.w - nextW)) : orig.x,
      y: handle.includes("n") ? Math.round(orig.y + (orig.h - nextH)) : orig.y,
    };
  }

  const left = handle.includes("w");
  const right = handle.includes("e");
  const top = handle.includes("n");
  const bottom = handle.includes("s");

  let w = orig.w + (left ? -dx : right ? dx : 0);
  let h = orig.h + (top ? -dy : bottom ? dy : 0);

  w = Math.max(MIN_SIZE, w);
  h = Math.max(orig.type === "shape" && orig.shapeKind === "line" ? 4 : MIN_SIZE, h);

  const isCorner = (left || right) && (top || bottom);
  const keepRatio =
    isCorner &&
    (orig.type === "image" || orig.type === "video" ? !shift : shift);

  if (keepRatio && orig.h > 0) {
    const ratio = orig.w / orig.h;
    if (Math.abs(dx) > Math.abs(dy)) {
      h = Math.max(MIN_SIZE, w / ratio);
    } else {
      w = Math.max(MIN_SIZE, h * ratio);
    }
  }

  return {
    ...orig,
    x: Math.round(left ? orig.x + (orig.w - w) : orig.x),
    y: Math.round(top ? orig.y + (orig.h - h) : orig.y),
    w: Math.round(w),
    h: Math.round(h),
  };
}

export function computeSnap(
  moving: { x: number; y: number; w: number; h: number },
  others: CanvasElement[],
  canvasW: number,
  canvasH: number,
  threshold = 8
): { dx: number; dy: number; guides: SnapGuide[] } {
  const xTargets = [0, canvasW / 2, canvasW];
  const yTargets = [0, canvasH / 2, canvasH];

  for (const el of others) {
    if (!el.visible) continue;
    xTargets.push(el.x, el.x + el.w / 2, el.x + el.w);
    yTargets.push(el.y, el.y + el.h / 2, el.y + el.h);
  }

  const mXs = [moving.x, moving.x + moving.w / 2, moving.x + moving.w];
  const mYs = [moving.y, moving.y + moving.h / 2, moving.y + moving.h];

  let bestDx = 0;
  let minDx = threshold + 1;
  let guideX: number | null = null;

  for (const mx of mXs) {
    for (const tx of xTargets) {
      const diff = tx - mx;
      if (Math.abs(diff) < minDx) {
        minDx = Math.abs(diff);
        bestDx = diff;
        guideX = tx;
      }
    }
  }

  let bestDy = 0;
  let minDy = threshold + 1;
  let guideY: number | null = null;

  for (const my of mYs) {
    for (const ty of yTargets) {
      const diff = ty - my;
      if (Math.abs(diff) < minDy) {
        minDy = Math.abs(diff);
        bestDy = diff;
        guideY = ty;
      }
    }
  }

  const guides: SnapGuide[] = [];
  if (guideX !== null && minDx <= threshold) guides.push({ axis: "x", pos: guideX });
  if (guideY !== null && minDy <= threshold) guides.push({ axis: "y", pos: guideY });

  return {
    dx: guideX !== null && minDx <= threshold ? bestDx : 0,
    dy: guideY !== null && minDy <= threshold ? bestDy : 0,
    guides,
  };
}

export function normalizeAngle(deg: number): number {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return Math.round(a);
}
