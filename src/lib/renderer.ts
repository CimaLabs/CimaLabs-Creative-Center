import { getImageMaskPathD, getShapeSvgPathD } from "./shapes";
import { resolveMediaUrl } from "./storage";
import { getColorFilterCss } from "./videoFx";
import {
  filtersToCss,
  getSceneAtTime,
  getTotalDuration,
  type AnimationType,
  type CanvasElement,
  type FillStyle,
  type Scene,
  type ShapeElement,
  type StudioProject,
} from "./types";

function fillCanvasBackground(
  ctx: CanvasRenderingContext2D,
  fill: FillStyle,
  w: number,
  h: number
) {
  if (fill.kind === "solid") {
    ctx.fillStyle = fill.color;
    ctx.fillRect(0, 0, w, h);
    return;
  }
  if (fill.radial) {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.65);
    grad.addColorStop(0, fill.from);
    grad.addColorStop(1, fill.to);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    return;
  }
  const rad = ((fill.angle - 90) * Math.PI) / 180;
  const cx = w / 2;
  const cy = h / 2;
  const len = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
  const x0 = cx - (Math.cos(rad) * len) / 2;
  const y0 = cy - (Math.sin(rad) * len) / 2;
  const x1 = cx + (Math.cos(rad) * len) / 2;
  const y1 = cy + (Math.sin(rad) * len) / 2;
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, fill.from);
  grad.addColorStop(1, fill.to);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function makeShapeFill(
  ctx: CanvasRenderingContext2D,
  fill: FillStyle,
  w: number,
  h: number
): string | CanvasGradient {
  if (fill.kind === "solid") return fill.color;
  if (fill.radial) {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.65);
    grad.addColorStop(0, fill.from);
    grad.addColorStop(1, fill.to);
    return grad;
  }
  const rad = ((fill.angle - 90) * Math.PI) / 180;
  const cx = w / 2;
  const cy = h / 2;
  const len = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
  const grad = ctx.createLinearGradient(
    cx - (Math.cos(rad) * len) / 2,
    cy - (Math.sin(rad) * len) / 2,
    cx + (Math.cos(rad) * len) / 2,
    cy + (Math.sin(rad) * len) / 2
  );
  grad.addColorStop(0, fill.from);
  grad.addColorStop(1, fill.to);
  return grad;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawShapeOnContext(ctx: CanvasRenderingContext2D, el: ShapeElement) {
  const { w, h, shapeKind, radius, fill, borderColor, borderWidth } = el;
  const fillVal = makeShapeFill(ctx, fill, w, h);

  if (shapeKind === "dashed-line") {
    ctx.save();
    ctx.strokeStyle = fillVal;
    ctx.lineWidth = Math.max(3, h);
    ctx.lineCap = "round";
    ctx.setLineDash([Math.max(10, h * 2), Math.max(8, h * 1.4)]);
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const d = getShapeSvgPathD(shapeKind, w, h, radius, 0);
  const path = new Path2D(d);
  ctx.fillStyle = fillVal;
  if (shapeKind === "ring") ctx.fill(path, "evenodd");
  else ctx.fill(path);

  if (borderWidth > 0) {
    ctx.shadowColor = "transparent";
    ctx.lineWidth = borderWidth;
    ctx.lineJoin = "round";
    ctx.strokeStyle = borderColor;
    ctx.stroke(path);
  }
}

export function computeAnimationTransform(
  anim: AnimationType,
  progress: number, // 0..1 (0 = hidden/start, 1 = resting)
  kind: "in" | "out" | "ken"
): { opacity: number; tx: number; ty: number; scale: number } {
  const p = Math.max(0, Math.min(1, progress));
  if (anim === "none") return { opacity: 1, tx: 0, ty: 0, scale: 1 };
  if (kind === "ken") {
    return { opacity: 1, tx: 0, ty: 0, scale: 1 + 0.1 * p };
  }
  const eased = 1 - Math.pow(1 - p, 3);
  const inv = 1 - eased;
  switch (anim) {
    case "fade":
      return { opacity: eased, tx: 0, ty: 0, scale: 1 };
    case "slide-up":
      return { opacity: eased, tx: 0, ty: inv * 64, scale: 1 };
    case "slide-down":
      return { opacity: eased, tx: 0, ty: -inv * 64, scale: 1 };
    case "slide-left":
      return { opacity: eased, tx: inv * 80, ty: 0, scale: 1 };
    case "slide-right":
      return { opacity: eased, tx: -inv * 80, ty: 0, scale: 1 };
    case "zoom-in":
      return { opacity: eased, tx: 0, ty: 0, scale: 0.78 + 0.22 * eased };
    case "zoom-out":
      return { opacity: eased, tx: 0, ty: 0, scale: 1.24 - 0.24 * eased };
    case "pop": {
      const overshoot = 1 + Math.sin(p * Math.PI) * 0.14;
      return { opacity: Math.min(1, p * 2.2), tx: 0, ty: 0, scale: eased * overshoot };
    }
    case "ken-burns":
    default:
      return { opacity: 1, tx: 0, ty: 0, scale: 1 };
  }
}

export function getElementAnimState(
  el: CanvasElement,
  localTime: number,
  sceneDuration: number
): { visible: boolean; opacity: number; tx: number; ty: number; scale: number } {
  if (!el.visible) return { visible: false, opacity: 0, tx: 0, ty: 0, scale: 1 };
  const start = el.startTime || 0;
  const end = el.endTime !== null ? Math.min(el.endTime, sceneDuration) : sceneDuration;
  if (localTime < start || localTime > end + 0.01) {
    return { visible: false, opacity: 0, tx: 0, ty: 0, scale: 1 };
  }
  const dur = Math.max(0.1, el.animationDuration || 0.6);
  let opacity = 1;
  let tx = 0;
  let ty = 0;
  let scale = 1;

  if (el.animationIn === "ken-burns") {
    const clipLen = Math.max(0.5, end - start);
    const kb = computeAnimationTransform("ken-burns", (localTime - start) / clipLen, "ken");
    scale *= kb.scale;
  } else if (el.animationIn !== "none" && localTime - start < dur) {
    const st = computeAnimationTransform(el.animationIn, (localTime - start) / dur, "in");
    opacity *= st.opacity;
    tx += st.tx;
    ty += st.ty;
    scale *= st.scale;
  }

  if (el.animationOut !== "none" && end - localTime < dur) {
    const st = computeAnimationTransform(el.animationOut, (end - localTime) / dur, "out");
    opacity *= st.opacity;
    tx += st.tx;
    ty += st.ty;
    scale *= st.scale;
  }

  return { visible: true, opacity, tx, ty, scale };
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];
  for (const para of paragraphs) {
    if (!para) {
      lines.push("");
      continue;
    }
    const words = para.split(" ");
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawCoverOrContain(
  ctx: CanvasRenderingContext2D,
  media: HTMLImageElement | HTMLVideoElement,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  fit: "cover" | "contain"
) {
  if (!srcW || !srcH) return;
  if (fit === "contain") {
    const scale = Math.min(dstW / srcW, dstH / srcH);
    const dw = srcW * scale;
    const dh = srcH * scale;
    ctx.drawImage(media, (dstW - dw) / 2, (dstH - dh) / 2, dw, dh);
    return;
  }
  const srcRatio = srcW / srcH;
  const dstRatio = dstW / dstH;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / dstRatio;
    sy = (srcH - sh) / 2;
  }
  ctx.drawImage(media, sx, sy, sw, sh, 0, 0, dstW, dstH);
}

const imageCache = new Map<string, HTMLImageElement>();
const videoCache = new Map<string, HTMLVideoElement>();

export async function getCachedImage(src: string): Promise<HTMLImageElement | null> {
  const url = await resolveMediaUrl(src);
  if (!url) return null;
  if (imageCache.has(url)) {
    const img = imageCache.get(url)!;
    if (img.complete && img.naturalWidth > 0) return img;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageCache.set(url, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function getCachedVideo(src: string): Promise<HTMLVideoElement | null> {
  const url = await resolveMediaUrl(src);
  if (!url) return null;
  if (videoCache.has(url)) return videoCache.get(url)!;
  return new Promise((resolve) => {
    const v = document.createElement("video");
    v.crossOrigin = "anonymous";
    v.preload = "auto";
    v.playsInline = true;
    v.muted = true;
    v.onloadeddata = () => {
      videoCache.set(url, v);
      resolve(v);
    };
    v.onerror = () => resolve(null);
    v.src = url;
  });
}

export async function renderSceneToContext(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  width: number,
  height: number,
  localTime: number | null, // null = static poster frame (all elements visible)
  seekVideos = false
): Promise<void> {
  ctx.save();
  const sceneLut = getColorFilterCss(scene.colorFilter);
  if (sceneLut !== "none") {
    ctx.filter = sceneLut;
  }
  fillCanvasBackground(ctx, scene.background, width, height);

  for (const el of scene.elements) {
    if (!el.visible) continue;
    let animOpacity = 1;
    let animTx = 0;
    let animTy = 0;
    let animScale = 1;

    if (localTime !== null) {
      const st = getElementAnimState(el, localTime, scene.duration);
      if (!st.visible) continue;
      animOpacity = st.opacity;
      animTx = st.tx;
      animTy = st.ty;
      animScale = st.scale;
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, el.opacity * animOpacity));

    const cx = el.x + el.w / 2 + animTx;
    const cy = el.y + el.h / 2 + animTy;
    ctx.translate(cx, cy);
    ctx.rotate((el.rotation * Math.PI) / 180);
    ctx.scale(animScale, animScale);
    ctx.translate(-el.w / 2, -el.h / 2);

    if (el.shadow?.enabled) {
      ctx.shadowColor = el.shadow.color;
      ctx.shadowBlur = el.shadow.blur;
      ctx.shadowOffsetX = el.shadow.x;
      ctx.shadowOffsetY = el.shadow.y;
    }

    if (el.type === "shape") {
      drawShapeOnContext(ctx, el);
    } else if (el.type === "image") {
      const img = await getCachedImage(el.src);
      if (img) {
        const maskPath =
          el.mask && el.mask !== "none"
            ? new Path2D(getImageMaskPathD(el.mask, el.w, el.h, el.radius))
            : null;
        ctx.save();
        if (maskPath) {
          ctx.clip(maskPath);
        } else {
          drawRoundedRectPath(ctx, 0, 0, el.w, el.h, el.radius);
          ctx.clip();
        }
        if (el.flipX || el.flipY) {
          ctx.translate(el.flipX ? el.w : 0, el.flipY ? el.h : 0);
          ctx.scale(el.flipX ? -1 : 1, el.flipY ? -1 : 1);
        }
        ctx.filter = filtersToCss(el.filters);
        drawCoverOrContain(ctx, img, img.naturalWidth, img.naturalHeight, el.w, el.h, el.fit);
        ctx.filter = "none";
        if (el.filters.vignette > 0) {
          const vg = ctx.createRadialGradient(
            el.w / 2,
            el.h / 2,
            Math.min(el.w, el.h) * 0.25,
            el.w / 2,
            el.h / 2,
            Math.max(el.w, el.h) * 0.72
          );
          vg.addColorStop(0, "rgba(0,0,0,0)");
          vg.addColorStop(1, `rgba(0,0,0,${(el.filters.vignette / 100) * 0.8})`);
          ctx.fillStyle = vg;
          ctx.fillRect(0, 0, el.w, el.h);
        }
        ctx.restore();
        if (el.borderWidth > 0 && !maskPath) {
          drawRoundedRectPath(ctx, 0, 0, el.w, el.h, el.radius);
          ctx.lineWidth = el.borderWidth;
          ctx.strokeStyle = el.borderColor;
          ctx.stroke();
        }
      }
    } else if (el.type === "video") {
      const vid = await getCachedVideo(el.src);
      if (vid) {
        const t = localTime !== null ? localTime : 0;
        const rel = Math.max(0, t - (el.startTime || 0)) * (el.speed || 1);
        const targetTime = Math.min(
          Math.max(0, vid.duration - 0.05),
          (el.mediaStart || 0) + rel
        );
        if (seekVideos && Math.abs(vid.currentTime - targetTime) > 0.08) {
          await new Promise<void>((res) => {
            const onSeek = () => {
              vid.removeEventListener("seeked", onSeek);
              res();
            };
            vid.addEventListener("seeked", onSeek);
            vid.currentTime = targetTime;
            setTimeout(onSeek, 120);
          });
        }
        ctx.save();
        drawRoundedRectPath(ctx, 0, 0, el.w, el.h, el.radius);
        ctx.clip();
        if (el.flipX || el.flipY) {
          ctx.translate(el.flipX ? el.w : 0, el.flipY ? el.h : 0);
          ctx.scale(el.flipX ? -1 : 1, el.flipY ? -1 : 1);
        }
        ctx.filter = filtersToCss(el.filters);
        drawCoverOrContain(ctx, vid, vid.videoWidth, vid.videoHeight, el.w, el.h, el.fit);
        ctx.filter = "none";
        ctx.restore();
      }
    } else if (el.type === "text") {
      const content = el.uppercase ? el.text.toUpperCase() : el.text;
      ctx.font = `${el.italic ? "italic " : ""}${el.fontWeight} ${el.fontSize}px "${el.fontFamily}", sans-serif`;
      ctx.textBaseline = "top";
      ctx.textAlign = el.align;

      const lines = wrapTextLines(ctx, content, Math.max(40, el.w));
      const lineH = el.fontSize * el.lineHeight;
      const totalH = lines.length * lineH;

      if (el.bgEnabled) {
        const maxLineW = Math.max(
          ...lines.map((l) => ctx.measureText(l).width + Math.max(0, l.length - 1) * el.letterSpacing),
          40
        );
        let bx = 0;
        if (el.align === "center") bx = (el.w - maxLineW) / 2;
        else if (el.align === "right") bx = el.w - maxLineW;
        ctx.save();
        ctx.fillStyle = el.bgColor;
        drawRoundedRectPath(
          ctx,
          bx - el.bgPadding,
          -el.bgPadding * 0.65,
          maxLineW + el.bgPadding * 2,
          totalH + el.bgPadding * 1.1,
          el.bgRadius
        );
        ctx.fill();
        ctx.restore();
      }

      const drawX = el.align === "center" ? el.w / 2 : el.align === "right" ? el.w : 0;
      lines.forEach((line, idx) => {
        const ly = idx * lineH;
        if ("letterSpacing" in ctx) {
          (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${el.letterSpacing}px`;
        }
        if (el.strokeWidth > 0) {
          ctx.strokeStyle = el.strokeColor;
          ctx.lineWidth = el.strokeWidth * 2;
          ctx.lineJoin = "round";
          ctx.strokeText(line, drawX, ly);
        }
        ctx.fillStyle = el.color;
        ctx.fillText(line, drawX, ly);
      });
    }

    ctx.restore();
  }

  // Scene-level overlays & effects for exported images/videos
  ctx.filter = "none";
  if (scene.effect === "vignette") {
    const grad = ctx.createRadialGradient(
      width / 2,
      height * 0.48,
      Math.min(width, height) * 0.25,
      width / 2,
      height * 0.48,
      Math.max(width, height) * 0.72
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.72)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else if (scene.effect === "scanlines" || scene.effect === "vhs") {
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    for (let y = 0; y < height; y += 6) {
      ctx.fillRect(0, y, width, 2);
    }
  } else if (scene.effect === "light-leak") {
    const leak = ctx.createRadialGradient(width * 0.18, height * 0.26, 20, width * 0.18, height * 0.26, width * 0.75);
    leak.addColorStop(0, "rgba(255,140,40,0.34)");
    leak.addColorStop(0.5, "rgba(255,210,90,0.12)");
    leak.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = leak;
    ctx.fillRect(0, 0, width, height);
  }

  if (scene.overlay === "letterbox") {
    const barH = Math.round(height * (height > width ? 0.11 : 0.125));
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, barH);
    ctx.fillRect(0, height - barH, width, barH);
  } else if (scene.overlay === "progress-bar") {
    const barH = Math.max(8, Math.round(height * 0.01));
    const ratio = localTime !== null ? Math.max(0, Math.min(1, localTime / Math.max(0.5, scene.duration))) : 0.4;
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(0, height - barH, width, barH);
    ctx.fillStyle = "#E8452C";
    ctx.fillRect(0, height - barH, width * ratio, barH);
  } else if (scene.overlay === "news-frame") {
    const pad = Math.round(Math.min(width, height) * 0.026);
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = Math.max(3, Math.round(Math.min(width, height) * 0.004));
    ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
  }

  ctx.restore();
}

export async function renderSceneToBlob(
  scene: Scene,
  width: number,
  height: number,
  format: "image/png" | "image/jpeg" | "image/webp",
  quality = 0.9,
  scale = 1
): Promise<Blob> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  await renderSceneToContext(ctx, scene, width, height, null, true);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No se pudo exportar la imagen."))),
      format,
      quality
    );
  });
}

export async function createThumbnailDataUrl(
  scene: Scene,
  width: number,
  height: number
): Promise<string> {
  const maxW = 360;
  const scale = Math.min(1, maxW / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  await renderSceneToContext(ctx, scene, width, height, null, false);
  return canvas.toDataURL("image/jpeg", 0.72);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Exports the entire multi-scene project (with animations, transitions, videos, and audio tracks)
 * to a real downloadable .webm video file using Canvas captureStream + MediaRecorder.
 */
export async function exportProjectToWebM(
  project: StudioProject,
  options: { scale: number; fps: number; onProgress: (pct: number) => void }
): Promise<Blob> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  const outW = Math.round((project.width * options.scale) / 2) * 2;
  const outH = Math.round((project.height * options.scale) / 2) * 2;
  const drawScaleX = outW / project.width;
  const drawScaleY = outH / project.height;

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d")!;

  const offPrev = document.createElement("canvas");
  offPrev.width = outW;
  offPrev.height = outH;
  const ctxPrev = offPrev.getContext("2d")!;

  const totalDur = getTotalDuration(project);
  const stream = canvas.captureStream(options.fps);

  // Mix any audio tracks via Web Audio API
  let audioCtx: AudioContext | null = null;
  const activeAudioNodes: AudioBufferSourceNode[] = [];
  if (project.audioTracks.some((t) => !t.muted)) {
    try {
      audioCtx = new AudioContext();
      const dest = audioCtx.createMediaStreamDestination();
      for (const track of project.audioTracks) {
        if (track.muted) continue;
        const url = await resolveMediaUrl(track.src);
        if (!url) continue;
        const resp = await fetch(url);
        const buf = await audioCtx.decodeAudioData(await resp.arrayBuffer());
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const gain = audioCtx.createGain();
        gain.gain.value = track.volume;
        if (track.fadeIn > 0) {
          gain.gain.setValueAtTime(0, audioCtx.currentTime + track.startTime);
          gain.gain.linearRampToValueAtTime(
            track.volume,
            audioCtx.currentTime + track.startTime + track.fadeIn
          );
        }
        src.connect(gain);
        gain.connect(dest);
        src.start(audioCtx.currentTime + track.startTime, 0, track.duration);
        activeAudioNodes.push(src);
      }
      for (const track of dest.stream.getAudioTracks()) {
        stream.addTrack(track);
      }
    } catch {
      // Proceed with silent video export if browser rejects audio context
    }
  }

  const mimeCandidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=vp9",
    "video/webm",
  ];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm";
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 6_000_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const donePromise = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
    recorder.onerror = () => reject(new Error("Error al grabar el video."));
  });

  recorder.start(100);
  const frameInterval = 1000 / options.fps;
  const startWall = performance.now();

  let t = 0;
  while (t <= totalDur) {
    const info = getSceneAtTime(project, t);
    const transDur = info.scene.transitionDuration ?? 0.45;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, outW, outH);

    if (info.prevScene && info.scene.transition !== "none" && info.localTime < transDur) {
      const p = Math.max(0, Math.min(1, info.localTime / transDur));
      const ease = 1 - Math.pow(1 - p, 3);
      ctxPrev.setTransform(drawScaleX, 0, 0, drawScaleY, 0, 0);
      await renderSceneToContext(
        ctxPrev,
        info.prevScene,
        project.width,
        project.height,
        info.prevScene.duration,
        true
      );
      ctx.drawImage(offPrev, 0, 0);

      ctxPrev.setTransform(1, 0, 0, 1, 0, 0);
      ctxPrev.clearRect(0, 0, outW, outH);
      ctxPrev.setTransform(drawScaleX, 0, 0, drawScaleY, 0, 0);
      await renderSceneToContext(ctxPrev, info.scene, project.width, project.height, info.localTime, true);

      ctx.save();
      if (info.scene.transition === "fade") {
        ctx.globalAlpha = ease;
        ctx.drawImage(offPrev, 0, 0);
      } else if (info.scene.transition === "dip-black") {
        ctx.globalAlpha = p < 0.35 ? 0 : Math.min(1, (p - 0.35) / 0.65);
        ctx.drawImage(offPrev, 0, 0);
        ctx.globalAlpha = Math.sin(p * Math.PI);
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, outW, outH);
      } else if (info.scene.transition === "flash") {
        ctx.globalAlpha = Math.min(1, p * 2.2);
        ctx.drawImage(offPrev, 0, 0);
        const flashA = Math.max(0, 1 - Math.abs(p - 0.18) * 3.1);
        ctx.globalAlpha = flashA;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, outW, outH);
      } else if (info.scene.transition === "slide-left") {
        ctx.drawImage(offPrev, (1 - ease) * outW, 0);
      } else if (info.scene.transition === "slide-right") {
        ctx.drawImage(offPrev, -(1 - ease) * outW, 0);
      } else if (info.scene.transition === "wipe-left") {
        ctx.beginPath();
        ctx.rect(0, 0, ease * outW, outH);
        ctx.clip();
        ctx.drawImage(offPrev, 0, 0);
      } else if (info.scene.transition === "wipe-up") {
        ctx.beginPath();
        ctx.rect(0, (1 - ease) * outH, outW, ease * outH);
        ctx.clip();
        ctx.drawImage(offPrev, 0, 0);
      } else if (info.scene.transition === "zoom" || info.scene.transition === "blur-zoom") {
        const s = 1.15 - 0.15 * ease;
        ctx.globalAlpha = ease;
        if (info.scene.transition === "blur-zoom") {
          ctx.filter = `blur(${(1 - ease) * 10}px)`;
        }
        ctx.translate(outW / 2, outH / 2);
        ctx.scale(s, s);
        ctx.drawImage(offPrev, -outW / 2, -outH / 2);
      } else if (info.scene.transition === "spin") {
        const s = 0.86 + 0.14 * ease;
        ctx.globalAlpha = Math.min(1, p * 1.5);
        ctx.translate(outW / 2, outH / 2);
        ctx.rotate(((1 - ease) * -12 * Math.PI) / 180);
        ctx.scale(s, s);
        ctx.drawImage(offPrev, -outW / 2, -outH / 2);
      }
      ctx.restore();
    } else {
      ctx.setTransform(drawScaleX, 0, 0, drawScaleY, 0, 0);
      await renderSceneToContext(ctx, info.scene, project.width, project.height, info.localTime, true);
    }

    options.onProgress(Math.min(100, Math.round((t / totalDur) * 100)));

    const expectedWall = startWall + t * 1000;
    const wait = expectedWall - performance.now();
    if (wait > 4) {
      await new Promise((r) => setTimeout(r, Math.min(wait, frameInterval * 1.5)));
    } else {
      await new Promise((r) => setTimeout(r, 8));
    }
    t += 1 / options.fps;
  }

  recorder.stop();
  activeAudioNodes.forEach((n) => {
    try {
      n.stop();
    } catch {
      // ignore
    }
  });
  if (audioCtx) {
    audioCtx.close().catch(() => {});
  }

  options.onProgress(100);
  return donePromise;
}
