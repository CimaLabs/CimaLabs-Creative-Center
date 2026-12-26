import {
  DEFAULT_FILTERS,
  makeText,
  type ImageFilters,
  type SceneEffectType,
  type SceneOverlayType,
  type TextElement,
  type TransitionType,
} from "./types";

export type VideoTransitionMeta = {
  id: TransitionType;
  label: string;
  hint: string;
  badge: string;
};

export const VIDEO_TRANSITIONS: VideoTransitionMeta[] = [
  { id: "none", label: "Corte seco", hint: "Directo", badge: "CUT" },
  { id: "fade", label: "Fundido", hint: "Suave", badge: "FADE" },
  { id: "dip-black", label: "A negro", hint: "Dramático", badge: "DIP" },
  { id: "flash", label: "Flash blanco", hint: "Viral / TV", badge: "FLASH" },
  { id: "slide-left", label: "Deslizar izq.", hint: "Dinámico", badge: "←" },
  { id: "slide-right", label: "Deslizar der.", hint: "Dinámico", badge: "→" },
  { id: "wipe-left", label: "Cortinilla", hint: "Noticiero", badge: "WIPE" },
  { id: "wipe-up", label: "Barrido arriba", hint: "Reel", badge: "↑" },
  { id: "zoom", label: "Zoom suave", hint: "Enfoque", badge: "ZOOM" },
  { id: "blur-zoom", label: "Zoom blur", hint: "Transición Pro", badge: "BLUR" },
  { id: "spin", label: "Giro rápido", hint: "Impacto", badge: "SPIN" },
];

export type VideoEffectMeta = {
  id: SceneEffectType;
  label: string;
  hint: string;
  swatch: string;
};

export const VIDEO_EFFECTS: VideoEffectMeta[] = [
  {
    id: "none",
    label: "Ninguno",
    hint: "Escena limpia",
    swatch: "linear-gradient(135deg,#232630,#3b4152)",
  },
  {
    id: "film-grain",
    label: "Grano cine",
    hint: "Textura 35mm",
    swatch: "radial-gradient(circle,#6b7280,#1f2937)",
  },
  {
    id: "vhs",
    label: "VHS Retro",
    hint: "Cinta 90s",
    swatch: "linear-gradient(135deg,#2b1d42,#d946ef,#0ea5e9)",
  },
  {
    id: "light-leak",
    label: "Light Leak",
    hint: "Destello cálido",
    swatch: "linear-gradient(120deg,#1f1b24,#f97316,#fde047)",
  },
  {
    id: "scanlines",
    label: "Scanlines TV",
    hint: "Monitor / Nota",
    swatch: "repeating-linear-gradient(0deg,#111827 0px,#111827 3px,#334155 4px)",
  },
  {
    id: "vignette",
    label: "Viñeta intensa",
    hint: "Foco al centro",
    swatch: "radial-gradient(circle,#e2e8f0 10%,#090a0d 90%)",
  },
  {
    id: "glitch",
    label: "Glitch pulso",
    hint: "Corte digital",
    swatch: "linear-gradient(90deg,#ef4444,#06b6d4,#111827)",
  },
  {
    id: "pulse",
    label: "Zoom rítmico",
    hint: "Respiración beat",
    swatch: "radial-gradient(circle,#ef5238,#1b1a22)",
  },
];

export type VideoLutPreset = {
  id: string;
  label: string;
  hint: string;
  filters: ImageFilters;
  cssFilter: string;
};

export const VIDEO_LUT_PRESETS: VideoLutPreset[] = [
  {
    id: "normal",
    label: "Original",
    hint: "Sin cambio",
    filters: { ...DEFAULT_FILTERS },
    cssFilter: "none",
  },
  {
    id: "news-cool",
    label: "Noticiero Frío",
    hint: "TV limpia",
    filters: { ...DEFAULT_FILTERS, contrast: 112, saturate: 90, brightness: 103, hueRotate: 8 },
    cssFilter: "contrast(112%) saturate(90%) brightness(103%) hue-rotate(8deg)",
  },
  {
    id: "teal-orange",
    label: "Teal & Orange",
    hint: "Cine viral",
    filters: { ...DEFAULT_FILTERS, contrast: 118, saturate: 122, sepia: 14, hueRotate: -8, vignette: 24 },
    cssFilter: "contrast(118%) saturate(122%) sepia(14%) hue-rotate(-8deg)",
  },
  {
    id: "cinema",
    label: "Cine Oscuro",
    hint: "Dramático",
    filters: { ...DEFAULT_FILTERS, contrast: 124, saturate: 82, brightness: 94, vignette: 38 },
    cssFilter: "contrast(124%) saturate(82%) brightness(94%)",
  },
  {
    id: "editorial",
    label: "Editorial",
    hint: "Revista",
    filters: { ...DEFAULT_FILTERS, contrast: 110, saturate: 86, brightness: 104, vignette: 16 },
    cssFilter: "contrast(110%) saturate(86%) brightness(104%)",
  },
  {
    id: "sunset",
    label: "Sunset Viral",
    hint: "Dorado cálido",
    filters: { ...DEFAULT_FILTERS, brightness: 105, saturate: 128, sepia: 22, hueRotate: -10 },
    cssFilter: "brightness(105%) saturate(128%) sepia(22%) hue-rotate(-10deg)",
  },
  {
    id: "vivid",
    label: "Vibrante",
    hint: "Pop redes",
    filters: { ...DEFAULT_FILTERS, brightness: 106, contrast: 115, saturate: 140 },
    cssFilter: "brightness(106%) contrast(115%) saturate(140%)",
  },
  {
    id: "vhs-90s",
    label: "VHS 90s",
    hint: "Retro lavado",
    filters: { ...DEFAULT_FILTERS, contrast: 92, brightness: 106, sepia: 28, saturate: 118 },
    cssFilter: "contrast(92%) brightness(106%) sepia(28%) saturate(118%)",
  },
  {
    id: "noir",
    label: "Noir B/N",
    hint: "Alto drama",
    filters: { ...DEFAULT_FILTERS, grayscale: 100, contrast: 132, brightness: 98, vignette: 30 },
    cssFilter: "grayscale(100%) contrast(132%) brightness(98%)",
  },
  {
    id: "high-contrast",
    label: "Alto Contraste",
    hint: "Titulares",
    filters: { ...DEFAULT_FILTERS, contrast: 138, saturate: 108, brightness: 102 },
    cssFilter: "contrast(138%) saturate(108%) brightness(102%)",
  },
];

export type VideoOverlayMeta = {
  id: SceneOverlayType;
  label: string;
  hint: string;
};

export const VIDEO_OVERLAYS: VideoOverlayMeta[] = [
  { id: "none", label: "Sin overlay", hint: "Limpio" },
  { id: "letterbox", label: "Barras Cine", hint: "Franjas 2.35:1" },
  { id: "rec-live", label: "REC / En Vivo", hint: "HUD cámara" },
  { id: "progress-bar", label: "Barra progreso", hint: "Retención" },
  { id: "news-frame", label: "Marco TV", hint: "Borde estudio" },
  { id: "warm-bokeh", label: "Bokeh cálido", hint: "Atmósfera luz" },
  { id: "dust-soft", label: "Polvo suave", hint: "Cine orgánico" },
];

export type ViralCaptionPreset = {
  id: string;
  label: string;
  sample: string;
  tag: string;
  previewBg: string;
  style: Partial<TextElement>;
};

export const VIRAL_CAPTION_PRESETS: ViralCaptionPreset[] = [
  {
    id: "hormozi-yellow",
    label: "Hormozi Amarillo",
    sample: "ESTO CAMBIA TODO",
    tag: "Viral",
    previewBg: "linear-gradient(135deg,#111827,#1f2937)",
    style: {
      fontFamily: "Anton",
      fontSize: 78,
      fontWeight: 400,
      uppercase: true,
      color: "#FACC15",
      align: "center",
      lineHeight: 1.02,
      letterSpacing: 1.5,
      strokeColor: "#000000",
      strokeWidth: 7,
      bgEnabled: false,
      shadow: { enabled: true, color: "rgba(0,0,0,0.85)", blur: 16, x: 0, y: 6 },
      animationIn: "pop",
      animationDuration: 0.24,
    },
  },
  {
    id: "neon-green",
    label: "Neón Viral",
    sample: "DATO CLAVE AQUÍ",
    tag: "TikTok",
    previewBg: "linear-gradient(135deg,#052e16,#111827)",
    style: {
      fontFamily: "Montserrat",
      fontSize: 64,
      fontWeight: 900,
      uppercase: true,
      color: "#4ADE80",
      align: "center",
      lineHeight: 1.08,
      letterSpacing: 0.8,
      strokeColor: "#052e16",
      strokeWidth: 4,
      bgEnabled: false,
      shadow: { enabled: true, color: "rgba(74,222,128,0.65)", blur: 22, x: 0, y: 0 },
      animationIn: "pop",
      animationDuration: 0.25,
    },
  },
  {
    id: "news-ticker",
    label: "Zócalo Noticiero",
    sample: "ÚLTIMA HORA",
    tag: "Noticias",
    previewBg: "linear-gradient(135deg,#1e293b,#0f172a)",
    style: {
      fontFamily: "Oswald",
      fontSize: 58,
      fontWeight: 700,
      uppercase: true,
      color: "#FFFFFF",
      align: "center",
      lineHeight: 1.12,
      letterSpacing: 1.2,
      strokeWidth: 0,
      bgEnabled: true,
      bgColor: "#DC2626",
      bgPadding: 18,
      bgRadius: 8,
      shadow: { enabled: true, color: "rgba(0,0,0,0.5)", blur: 12, x: 0, y: 4 },
      animationIn: "slide-left",
      animationDuration: 0.28,
    },
  },
  {
    id: "minimal-pill",
    label: "Minimal Dark Pill",
    sample: "Subtítulo limpio y claro",
    tag: "Clean",
    previewBg: "linear-gradient(135deg,#334155,#1e293b)",
    style: {
      fontFamily: "Plus Jakarta Sans",
      fontSize: 50,
      fontWeight: 800,
      uppercase: false,
      color: "#FFFFFF",
      align: "center",
      lineHeight: 1.2,
      letterSpacing: -0.5,
      strokeWidth: 0,
      bgEnabled: true,
      bgColor: "rgba(15,17,23,0.92)",
      bgPadding: 18,
      bgRadius: 16,
      shadow: { enabled: true, color: "rgba(0,0,0,0.4)", blur: 14, x: 0, y: 5 },
      animationIn: "fade",
      animationDuration: 0.2,
    },
  },
  {
    id: "karaoke-white",
    label: "Karaoke Alto Contraste",
    sample: "MIRA ESTE TRUCO",
    tag: "Reels",
    previewBg: "linear-gradient(135deg,#18181b,#27272a)",
    style: {
      fontFamily: "Bricolage Grotesque",
      fontSize: 66,
      fontWeight: 800,
      uppercase: true,
      color: "#111827",
      align: "center",
      lineHeight: 1.12,
      letterSpacing: -0.3,
      strokeWidth: 0,
      bgEnabled: true,
      bgColor: "#FFFFFF",
      bgPadding: 16,
      bgRadius: 12,
      shadow: { enabled: true, color: "rgba(0,0,0,0.45)", blur: 14, x: 0, y: 6 },
      animationIn: "pop",
      animationDuration: 0.22,
    },
  },
  {
    id: "breaking-amber",
    label: "Alerta Breaking",
    sample: "ATENCIÓN A ESTO",
    tag: "Urgente",
    previewBg: "linear-gradient(135deg,#451a03,#0c0a09)",
    style: {
      fontFamily: "Anton",
      fontSize: 70,
      fontWeight: 400,
      uppercase: true,
      color: "#121318",
      align: "center",
      lineHeight: 1.05,
      letterSpacing: 1,
      strokeWidth: 0,
      bgEnabled: true,
      bgColor: "#F2B632",
      bgPadding: 16,
      bgRadius: 10,
      shadow: { enabled: true, color: "rgba(0,0,0,0.5)", blur: 14, x: 0, y: 6 },
      animationIn: "zoom-in",
      animationDuration: 0.24,
    },
  },
  {
    id: "editorial-serif",
    label: "Editorial Cine",
    sample: "Una historia real",
    tag: "Docu",
    previewBg: "linear-gradient(135deg,#292524,#0c0a09)",
    style: {
      fontFamily: "Playfair Display",
      fontSize: 62,
      fontWeight: 700,
      italic: true,
      uppercase: false,
      color: "#FEF3C7",
      align: "center",
      lineHeight: 1.15,
      letterSpacing: 0.4,
      strokeColor: "#000000",
      strokeWidth: 2,
      bgEnabled: false,
      shadow: { enabled: true, color: "rgba(0,0,0,0.78)", blur: 18, x: 0, y: 4 },
      animationIn: "fade",
      animationDuration: 0.35,
    },
  },
  {
    id: "impact-outline",
    label: "Impacto Contorno",
    sample: "3 ERRORES GRAVES",
    tag: "Shorts",
    previewBg: "linear-gradient(135deg,#7f1d1d,#111827)",
    style: {
      fontFamily: "Anton",
      fontSize: 74,
      fontWeight: 400,
      uppercase: true,
      color: "#FFFFFF",
      align: "center",
      lineHeight: 1.04,
      letterSpacing: 1.6,
      strokeColor: "#E8452C",
      strokeWidth: 6,
      bgEnabled: false,
      shadow: { enabled: true, color: "rgba(0,0,0,0.8)", blur: 18, x: 0, y: 6 },
      animationIn: "slide-up",
      animationDuration: 0.24,
    },
  },
];

export function getColorFilterCss(presetId?: string): string {
  if (!presetId || presetId === "normal") return "none";
  const found = VIDEO_LUT_PRESETS.find((p) => p.id === presetId);
  return found ? found.cssFilter : "none";
}

export type TransitionVisual = {
  opacity: number;
  transform: string;
  filter?: string;
  clipPath?: string;
  flashOpacity: number;
  dipOpacity: number;
};

/**
 * Shared live transition calculator for Stage.tsx and PresentationModal.tsx.
 * progress: 0..1
 */
export function computeTransitionVisual(
  transition: TransitionType,
  progress: number
): TransitionVisual {
  const p = Math.max(0, Math.min(1, progress));
  // Smooth cubic ease-out for punchy social transitions
  const ease = 1 - Math.pow(1 - p, 3);
  const base: TransitionVisual = {
    opacity: 1,
    transform: "none",
    flashOpacity: 0,
    dipOpacity: 0,
  };

  if (transition === "none" || p >= 1) return base;

  switch (transition) {
    case "fade":
      return { ...base, opacity: ease };
    case "dip-black":
      // First half dips out black, second half reveals new scene
      return {
        ...base,
        opacity: p < 0.35 ? 0 : Math.min(1, (p - 0.35) / 0.65),
        dipOpacity: Math.sin(p * Math.PI),
      };
    case "flash":
      return {
        ...base,
        opacity: Math.min(1, p * 2.2),
        transform: `scale(${1.05 - 0.05 * ease})`,
        filter: `brightness(${1 + (1 - ease) * 0.9})`,
        flashOpacity: Math.max(0, 1 - Math.abs(p - 0.18) * 3.1),
      };
    case "slide-left":
      return { ...base, transform: `translateX(${(1 - ease) * 100}%)` };
    case "slide-right":
      return { ...base, transform: `translateX(${-(1 - ease) * 100}%)` };
    case "wipe-left":
      return { ...base, clipPath: `inset(0 ${(1 - ease) * 100}% 0 0)` };
    case "wipe-up":
      return { ...base, clipPath: `inset(${(1 - ease) * 100}% 0 0 0)` };
    case "zoom":
      return {
        ...base,
        opacity: ease,
        transform: `scale(${1.14 - 0.14 * ease})`,
      };
    case "blur-zoom":
      return {
        ...base,
        opacity: Math.min(1, p * 1.4),
        transform: `scale(${1.22 - 0.22 * ease})`,
        filter: `blur(${(1 - ease) * 14}px)`,
      };
    case "spin":
      return {
        ...base,
        opacity: Math.min(1, p * 1.5),
        transform: `rotate(${(1 - ease) * -12}deg) scale(${0.86 + 0.14 * ease})`,
      };
    default:
      return base;
  }
}

/**
 * Generates a single viral caption TextElement positioned inside the safe zone.
 */
export function buildCaptionElement(
  preset: ViralCaptionPreset,
  text: string,
  canvasW: number,
  canvasH: number,
  timing?: { startTime: number; endTime: number }
): TextElement {
  const isVertical = canvasH > canvasW;
  const scaleFactor = Math.min(canvasW, canvasH) / 1080;
  const baseFont = preset.style.fontSize || 64;
  const fontSize = Math.max(24, Math.round(baseFont * scaleFactor));
  const w = Math.round(canvasW * (isVertical ? 0.78 : 0.72));
  const h = Math.round(fontSize * (preset.style.lineHeight || 1.12) * 2.1);
  const x = Math.round((canvasW - w) / 2);
  // Safe zone: keep well above TikTok/Reels bottom UI (~64% on 9:16, ~76% on 16:9)
  const y = Math.round(canvasH * (isVertical ? 0.61 : 0.74) - h / 2);

  return makeText({
    ...preset.style,
    text,
    name: `Sub: ${text.slice(0, 18)}`,
    fontSize,
    w,
    h,
    x,
    y,
    startTime: timing ? Math.round(timing.startTime * 100) / 100 : 0,
    endTime: timing ? Math.round(timing.endTime * 100) / 100 : null,
  });
}

/**
 * Pure local browser splitter: converts a raw script into sequential timed viral captions.
 * Zero API cost — works offline in real time.
 */
export function buildTimedCaptionsFromScript(
  rawScript: string,
  preset: ViralCaptionPreset,
  sceneDuration: number,
  canvasW: number,
  canvasH: number,
  wordsPerChunk = 3
): TextElement[] {
  const cleaned = rawScript
    .replace(/\r?\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return [];

  const words = cleaned.split(" ");
  const chunks: string[] = [];
  const step = Math.max(1, Math.min(8, wordsPerChunk));

  for (let i = 0; i < words.length; i += step) {
    chunks.push(words.slice(i, i + step).join(" "));
  }

  const totalDur = Math.max(1, sceneDuration);
  const sliceDur = totalDur / chunks.length;

  return chunks.map((chunk, idx) => {
    const startTime = idx * sliceDur;
    const endTime = idx === chunks.length - 1 ? totalDur : (idx + 1) * sliceDur - 0.02;
    return buildCaptionElement(preset, chunk, canvasW, canvasH, {
      startTime,
      endTime: Math.max(startTime + 0.15, endTime),
    });
  });
}
