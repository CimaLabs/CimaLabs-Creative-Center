export type ProjectCategory = "redes" | "blog" | "video";

export type EcosystemChannelKey =
  | "website"
  | "facebook"
  | "instagram"
  | "tiktok"
  | "youtube"
  | "twitter";

export type EcosystemChannel = {
  enabled: boolean;
  handle: string;
  url: string;
};

export type EcosystemProject = {
  id: string;
  name: string;
  description: string;
  accentColor: string;
  bridgeUrl: string;
  bridgeStatus: "local" | "configurado";
  channels: Record<EcosystemChannelKey, EcosystemChannel>;
  createdAt: number;
  updatedAt: number;
};

export type ContentLabAspect = "9:16" | "1:1" | "16:9" | "4:5" | "1200x630";

export type ContentLabVideoShot = {
  index: number;
  title: string;
  duration: number;
  caption: string;
  visualPrompt: string;
  cameraAction: string;
  transition: TransitionType;
  effect: SceneEffectType;
  colorFilter: string;
  overlay: SceneOverlayType;
  soundCue: string;
};

export type ContentLabVideoJob = {
  id: string;
  prompt: string;
  aspect: "9:16" | "1:1" | "16:9";
  engineId: string;
  engineLabel: string;
  cameraPresetId: string;
  stylePresetId: string;
  duration: number;
  motionIntensity: number;
  audioMood: string;
  seed: string;
  referenceSrc?: string;
  referenceName?: string;
  ecosystemId?: string;
  syncAllProjects?: boolean;
  channel?: EcosystemChannelKey;
  title: string;
  hook: string;
  masterPrompt: string;
  negativePrompt: string;
  lightingRecipe: string;
  aspectNotes: {
    vertical: string;
    square: string;
    horizontal: string;
  };
  shots: ContentLabVideoShot[];
  palette: string[];
  createdAt: number;
};

export type ContentLabImageVariant = {
  id: string;
  label: string;
  headline: string;
  subtitle: string;
  cta: string;
  caption: string;
  altText: string;
  slug: string;
  imagePrompt: string;
  negativePrompt: string;
  cameraSpec: string;
  lightingSpec: string;
  composition: string;
  palette: string[];
};

export type ContentLabImageJob = {
  id: string;
  prompt: string;
  aspect: ContentLabAspect;
  engineId: string;
  engineLabel: string;
  stylePresetId: string;
  lensId: string;
  lightingId: string;
  seed: string;
  referenceSrc?: string;
  referenceName?: string;
  ecosystemId?: string;
  channel?: EcosystemChannelKey;
  variants: ContentLabImageVariant[];
  createdAt: number;
};

export type TemplateTag =
  | "noticias"
  | "curiosidades"
  | "trivias"
  | "blog"
  | "redes"
  | "video"
  | "tiktok"
  | "instagram"
  | "web"
  | "dropshipping"
  | "ecommerce"
  | "producto-pagina"
  | "producto-post"
  | "producto-historia"
  | "producto-web"
  | "producto-review";

export type LicensedAsset = {
  id: string;
  src: string;
  name: string;
  provider: string;
  licenseCode: string;
  licenseType: "comercial" | "editorial" | "exclusiva";
  expiresAt: string;
  notes: string;
  createdAt: number;
};

export type UserTemplate = {
  id: string;
  name: string;
  description: string;
  category: ProjectCategory;
  tag: TemplateTag;
  formatLabel: string;
  project: StudioProject;
  createdAt: number;
};

export type ModelAngleKey =
  | "front"
  | "three-quarter-left"
  | "three-quarter-right"
  | "profile-left"
  | "profile-right"
  | "closeup"
  | "full-body"
  | "expression-smile"
  | "expression-serious";

export type ModelAngleSlot = {
  key: ModelAngleKey;
  label: string;
  hint: string;
  prompt: string;
  imageSrc?: string;
  notes?: string;
};

export type ModelSceneCard = {
  id: string;
  title: string;
  wardrobe: string;
  location: string;
  lighting: string;
  camera: string;
  imagePrompt: string;
  videoMotionPrompt: string;
  imageSrc?: string;
};

export type VirtualModel = {
  id: string;
  name: string;
  role: string;
  gender: string;
  ageRange: string;
  origin: string;
  faceDetails: string;
  hairStyle: string;
  eyes: string;
  bodyType: string;
  styleVibe: string;
  anchorSignature: string;
  seedHint: string;
  consistencyNotes: string;
  masterPrompt: string;
  negativePrompt: string;
  masterImageSrc?: string;
  angles: ModelAngleSlot[];
  scenes: ModelSceneCard[];
  createdAt: number;
  updatedAt: number;
};

export type ShapeKind =
  | "rect"
  | "ellipse"
  | "triangle"
  | "diamond"
  | "pentagon"
  | "hexagon"
  | "octagon"
  | "parallelogram"
  | "trapezoid"
  | "star"
  | "starburst"
  | "sparkle"
  | "heart"
  | "blob"
  | "arch"
  | "ring"
  | "plus"
  | "arrow"
  | "arrow-left"
  | "speech"
  | "ribbon"
  | "line"
  | "dashed-line"
  | "badge";

export type ImageMask =
  | "none"
  | "circle"
  | "squircle"
  | "arch"
  | "diamond"
  | "hexagon"
  | "star"
  | "heart"
  | "blob";

export type AnimationType =
  | "none"
  | "fade"
  | "slide-up"
  | "slide-down"
  | "slide-left"
  | "slide-right"
  | "zoom-in"
  | "zoom-out"
  | "pop"
  | "ken-burns";

export type TransitionType =
  | "none"
  | "fade"
  | "dip-black"
  | "flash"
  | "slide-left"
  | "slide-right"
  | "wipe-left"
  | "wipe-up"
  | "zoom"
  | "blur-zoom"
  | "spin";

export type SceneEffectType =
  | "none"
  | "film-grain"
  | "vhs"
  | "light-leak"
  | "scanlines"
  | "vignette"
  | "glitch"
  | "pulse";

export type SceneOverlayType =
  | "none"
  | "letterbox"
  | "rec-live"
  | "progress-bar"
  | "news-frame"
  | "warm-bokeh"
  | "dust-soft";

export type ImageFilters = {
  brightness: number; // 0..200 (100 default)
  contrast: number; // 0..200 (100 default)
  saturate: number; // 0..200 (100 default)
  blur: number; // 0..20 (0 default)
  sepia: number; // 0..100 (0 default)
  grayscale: number; // 0..100 (0 default)
  hueRotate: number; // -180..180 (0 default)
  vignette: number; // 0..100 (0 default)
};

export const DEFAULT_FILTERS: ImageFilters = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  blur: 0,
  sepia: 0,
  grayscale: 0,
  hueRotate: 0,
  vignette: 0,
};

export type FillStyle =
  | { kind: "solid"; color: string }
  | { kind: "gradient"; from: string; to: string; angle: number; radial?: boolean };

export type ShadowStyle = {
  enabled: boolean;
  color: string;
  blur: number;
  x: number;
  y: number;
};

export const DEFAULT_SHADOW: ShadowStyle = {
  enabled: false,
  color: "rgba(0,0,0,0.45)",
  blur: 18,
  x: 0,
  y: 8,
};

export type BaseElement = {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number; // degrees
  opacity: number; // 0..1
  visible: boolean;
  locked: boolean;
  startTime: number; // relative to scene start (seconds)
  endTime: number | null; // null = entire scene duration
  animationIn: AnimationType;
  animationOut: AnimationType;
  animationDuration: number; // seconds
  shadow: ShadowStyle;
  linkUrl?: string; // optional clickable destination link (http/https)
  linkLabel?: string; // optional short label for the link
};

export type TextElement = BaseElement & {
  type: "text";
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  italic: boolean;
  uppercase: boolean;
  color: string;
  align: "left" | "center" | "right";
  lineHeight: number;
  letterSpacing: number;
  strokeColor: string;
  strokeWidth: number;
  bgEnabled: boolean;
  bgColor: string;
  bgPadding: number;
  bgRadius: number;
};

export type ShapeElement = BaseElement & {
  type: "shape";
  shapeKind: ShapeKind;
  fill: FillStyle;
  radius: number;
  borderColor: string;
  borderWidth: number;
};

export type ImageElement = BaseElement & {
  type: "image";
  src: string; // URL string or indexeddb://id
  radius: number;
  mask?: ImageMask;
  fit: "cover" | "contain";
  flipX: boolean;
  flipY: boolean;
  filters: ImageFilters;
  borderColor: string;
  borderWidth: number;
};

export type VideoElement = BaseElement & {
  type: "video";
  src: string; // indexeddb://id or object/url
  radius: number;
  fit: "cover" | "contain";
  flipX: boolean;
  flipY: boolean;
  filters: ImageFilters;
  mediaStart: number; // seconds into source video
  mediaDuration: number; // full source video duration (seconds)
  speed: number; // 0.5..2
  volume: number; // 0..1
  muted: boolean;
  borderColor: string;
  borderWidth: number;
};

export type CanvasElement = TextElement | ShapeElement | ImageElement | VideoElement;

export type Scene = {
  id: string;
  name: string;
  duration: number; // seconds
  background: FillStyle;
  transition: TransitionType;
  transitionDuration?: number; // seconds (0.2..1.5, default 0.45)
  effect?: SceneEffectType;
  overlay?: SceneOverlayType;
  colorFilter?: string; // LUT preset id from videoFx.ts
  elements: CanvasElement[];
};

export type AudioTrack = {
  id: string;
  name: string;
  src: string; // indexeddb://id
  startTime: number; // global timeline start
  duration: number; // clip length on timeline
  mediaDuration: number; // original file duration
  volume: number; // 0..1
  fadeIn: number; // seconds
  fadeOut: number; // seconds
  muted: boolean;
};

export type StudioProject = {
  id: string;
  title: string;
  category: ProjectCategory;
  ecosystemId?: string;
  channel?: EcosystemChannelKey;
  width: number;
  height: number;
  updatedAt: number;
  createdAt: number;
  scenes: Scene[];
  audioTracks: AudioTrack[];
  thumbnail?: string; // small data URL snapshot
  externalUrl?: string; // optional external link to published reel/video/post/image
  externalLabel?: string; // optional short label
};

export type BrandKit = {
  colors: string[];
  headingFont: string;
  bodyFont: string;
  logos: { id: string; name: string; src: string }[];
};

export type MediaAsset = {
  id: string;
  name: string;
  kind: "image" | "video" | "audio";
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  duration?: number;
  createdAt: number;
};

export type FormatPreset = {
  id: string;
  label: string;
  shortLabel: string;
  category: ProjectCategory;
  width: number;
  height: number;
  hint: string;
};

export const FORMAT_PRESETS: FormatPreset[] = [
  {
    id: "ig-post",
    label: "Instagram Post",
    shortLabel: "Post 1:1",
    category: "redes",
    width: 1080,
    height: 1080,
    hint: "1080 × 1080",
  },
  {
    id: "ig-carousel",
    label: "Carrusel / Retrato",
    shortLabel: "4:5",
    category: "redes",
    width: 1080,
    height: 1350,
    hint: "1080 × 1350",
  },
  {
    id: "reel-story",
    label: "Reel / TikTok / Story",
    shortLabel: "9:16",
    category: "video",
    width: 1080,
    height: 1920,
    hint: "1080 × 1920",
  },
  {
    id: "yt-video",
    label: "Video Horizontal HD",
    shortLabel: "16:9",
    category: "video",
    width: 1920,
    height: 1080,
    hint: "1920 × 1080",
  },
  {
    id: "blog-og",
    label: "Portada Blog / OG Web",
    shortLabel: "OG 1200×630",
    category: "blog",
    width: 1200,
    height: 630,
    hint: "1200 × 630",
  },
  {
    id: "blog-hero",
    label: "Banner Artículo Blog",
    shortLabel: "Blog 16:9",
    category: "blog",
    width: 1600,
    height: 900,
    hint: "1600 × 900",
  },
  {
    id: "blog-thumb",
    label: "Miniatura Web Cuadrada",
    shortLabel: "Web 800×800",
    category: "blog",
    width: 800,
    height: 800,
    hint: "800 × 800",
  },
  {
    id: "pinterest",
    label: "Pinterest Pin",
    shortLabel: "Pin 2:3",
    category: "redes",
    width: 1000,
    height: 1500,
    hint: "1000 × 1500",
  },
  {
    id: "flyer-a4",
    label: "Flyer / Infografía A4",
    shortLabel: "A4",
    category: "blog",
    width: 1240,
    height: 1754,
    hint: "1240 × 1754",
  },
  {
    id: "x-twitter-card",
    label: "X / Twitter Noticia 16:9",
    shortLabel: "X 16:9",
    category: "redes",
    width: 1200,
    height: 675,
    hint: "1200 × 675",
  },
  {
    id: "yt-thumbnail",
    label: "Miniatura YouTube",
    shortLabel: "YT Thumb",
    category: "blog",
    width: 1280,
    height: 720,
    hint: "1280 × 720",
  },
  {
    id: "ig-story-static",
    label: "Story Estática 9:16",
    shortLabel: "Story 9:16",
    category: "redes",
    width: 1080,
    height: 1920,
    hint: "1080 × 1920",
  },
  {
    id: "fb-landscape",
    label: "Facebook Horizontal",
    shortLabel: "FB 1.91:1",
    category: "redes",
    width: 1080,
    height: 566,
    hint: "1080 × 566",
  },
];

export const CANVAS_FONTS = [
  "Bricolage Grotesque",
  "DM Sans",
  "Plus Jakarta Sans",
  "Playfair Display",
  "DM Serif Display",
  "Lora",
  "Anton",
  "Oswald",
  "Montserrat",
  "Caveat",
] as const;

export const SWATCHES = [
  "#FFFFFF",
  "#F6F1E7",
  "#121318",
  "#1B1A22",
  "#E8452C",
  "#F2B632",
  "#2F6F4F",
  "#2B4BD6",
  "#0F3B46",
  "#8C4A32",
  "#D9C6F5",
  "#F4C6C0",
];

export const GRADIENT_PRESETS: { label: string; from: string; to: string; angle: number }[] = [
  { label: "Atardecer", from: "#E8452C", to: "#F2B632", angle: 135 },
  { label: "Editorial Oscuro", from: "#121318", to: "#2B3040", angle: 160 },
  { label: "Océano", from: "#0F3B46", to: "#2B6E7F", angle: 135 },
  { label: "Bosque", from: "#1B3A2F", to: "#4E8A63", angle: 145 },
  { label: "Papel Cálido", from: "#F6F1E7", to: "#E5D8C3", angle: 180 },
  { label: "Cobalto", from: "#1D328A", to: "#4B6CF0", angle: 135 },
  { label: "Terracota", from: "#6B2F23", to: "#C86D51", angle: 120 },
  { label: "Obsidiana", from: "#0B0C10", to: "#1F222C", angle: 180 },
];

export const FILTER_PRESETS: { id: string; label: string; filters: ImageFilters }[] = [
  { id: "normal", label: "Original", filters: { ...DEFAULT_FILTERS } },
  {
    id: "editorial",
    label: "Editorial",
    filters: { ...DEFAULT_FILTERS, contrast: 112, saturate: 88, brightness: 103, vignette: 18 },
  },
  {
    id: "warm",
    label: "Cálido",
    filters: { ...DEFAULT_FILTERS, brightness: 104, saturate: 118, sepia: 18, hueRotate: -6 },
  },
  {
    id: "cinema",
    label: "Cine",
    filters: { ...DEFAULT_FILTERS, contrast: 122, saturate: 84, brightness: 95, vignette: 35 },
  },
  {
    id: "vivid",
    label: "Vibrante",
    filters: { ...DEFAULT_FILTERS, brightness: 106, contrast: 114, saturate: 135 },
  },
  {
    id: "bw",
    label: "B y N",
    filters: { ...DEFAULT_FILTERS, grayscale: 100, contrast: 118, brightness: 102 },
  },
  {
    id: "retro",
    label: "Retro",
    filters: { ...DEFAULT_FILTERS, sepia: 42, contrast: 96, brightness: 104, vignette: 24 },
  },
  {
    id: "cool",
    label: "Frío",
    filters: { ...DEFAULT_FILTERS, hueRotate: 12, saturate: 92, contrast: 108, brightness: 102 },
  },
];

export const ANIMATION_OPTIONS: { id: AnimationType; label: string }[] = [
  { id: "none", label: "Sin animación" },
  { id: "fade", label: "Fundido" },
  { id: "slide-up", label: "Deslizar arriba" },
  { id: "slide-down", label: "Deslizar abajo" },
  { id: "slide-left", label: "Deslizar izq." },
  { id: "slide-right", label: "Deslizar der." },
  { id: "zoom-in", label: "Acercar" },
  { id: "zoom-out", label: "Alejar" },
  { id: "pop", label: "Rebote / Pop" },
  { id: "ken-burns", label: "Ken Burns (lento)" },
];

export const TRANSITION_OPTIONS: { id: TransitionType; label: string }[] = [
  { id: "none", label: "Corte seco" },
  { id: "fade", label: "Fundido cruzado" },
  { id: "dip-black", label: "Fundido a negro" },
  { id: "flash", label: "Destello flash" },
  { id: "slide-left", label: "Deslizar izquierda" },
  { id: "slide-right", label: "Deslizar derecha" },
  { id: "wipe-left", label: "Cortinilla lateral" },
  { id: "wipe-up", label: "Barrido arriba" },
  { id: "zoom", label: "Zoom suave" },
  { id: "blur-zoom", label: "Zoom con blur" },
  { id: "spin", label: "Giro dinámico" },
];

export function newId(): string {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function makeText(partial: Partial<TextElement> & { text: string }): TextElement {
  return {
    id: newId(),
    type: "text",
    name: partial.text.split("\n")[0].slice(0, 24) || "Texto",
    x: 100,
    y: 100,
    w: 620,
    h: 120,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    startTime: 0,
    endTime: null,
    animationIn: "none",
    animationOut: "none",
    animationDuration: 0.6,
    shadow: { ...DEFAULT_SHADOW },
    fontFamily: "DM Sans",
    fontSize: 48,
    fontWeight: 600,
    italic: false,
    uppercase: false,
    color: "#1B1A22",
    align: "left",
    lineHeight: 1.15,
    letterSpacing: 0,
    strokeColor: "#000000",
    strokeWidth: 0,
    bgEnabled: false,
    bgColor: "#121318",
    bgPadding: 14,
    bgRadius: 12,
    ...partial,
  };
}

export function makeShape(
  shapeKind: ShapeKind,
  partial: Partial<ShapeElement> = {}
): ShapeElement {
  const names: Record<ShapeKind, string> = {
    rect: "Rectángulo",
    ellipse: "Círculo",
    triangle: "Triángulo",
    diamond: "Rombo",
    pentagon: "Pentágono",
    hexagon: "Hexágono",
    octagon: "Octágono",
    parallelogram: "Paralelogramo",
    trapezoid: "Trapecio",
    star: "Estrella",
    starburst: "Sello oferta",
    sparkle: "Destello",
    heart: "Corazón",
    blob: "Forma orgánica",
    arch: "Arco editorial",
    ring: "Anillo",
    plus: "Cruz / Más",
    arrow: "Flecha derecha",
    "arrow-left": "Flecha izquierda",
    speech: "Globo diálogo",
    ribbon: "Cinta banner",
    line: "Línea",
    "dashed-line": "Línea punteada",
    badge: "Etiqueta",
  };
  const isLine = shapeKind === "line" || shapeKind === "dashed-line";
  const defaultW = isLine
    ? 420
    : shapeKind === "ribbon"
      ? 420
      : shapeKind === "badge"
        ? 300
        : shapeKind === "parallelogram" || shapeKind === "trapezoid"
          ? 340
          : shapeKind === "arch"
            ? 260
            : 280;
  const defaultH = isLine
    ? 12
    : shapeKind === "badge"
      ? 88
      : shapeKind === "ribbon"
        ? 96
        : shapeKind === "arch"
          ? 340
          : shapeKind === "parallelogram" || shapeKind === "trapezoid"
            ? 220
            : 280;
  return {
    id: newId(),
    type: "shape",
    shapeKind,
    name: partial.name || names[shapeKind],
    x: 160,
    y: 160,
    w: defaultW,
    h: defaultH,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    startTime: 0,
    endTime: null,
    animationIn: "none",
    animationOut: "none",
    animationDuration: 0.5,
    shadow: { ...DEFAULT_SHADOW },
    fill: { kind: "solid", color: "#E8452C" },
    radius: shapeKind === "badge" ? 999 : 0,
    borderColor: "#1B1A22",
    borderWidth: 0,
    ...partial,
  };
}

export function makeImage(partial: Partial<ImageElement> & { src: string }): ImageElement {
  return {
    id: newId(),
    type: "image",
    name: partial.name || "Imagen",
    x: 0,
    y: 0,
    w: 500,
    h: 500,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    startTime: 0,
    endTime: null,
    animationIn: "none",
    animationOut: "none",
    animationDuration: 0.6,
    shadow: { ...DEFAULT_SHADOW },
    radius: 0,
    fit: "cover",
    flipX: false,
    flipY: false,
    filters: { ...DEFAULT_FILTERS },
    borderColor: "#FFFFFF",
    borderWidth: 0,
    ...partial,
  };
}

export function makeVideo(
  partial: Partial<VideoElement> & { src: string; mediaDuration: number }
): VideoElement {
  return {
    id: newId(),
    type: "video",
    name: partial.name || "Clip de video",
    x: 0,
    y: 0,
    w: 1080,
    h: 1920,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    startTime: 0,
    endTime: null,
    animationIn: "none",
    animationOut: "none",
    animationDuration: 0.5,
    shadow: { ...DEFAULT_SHADOW },
    radius: 0,
    fit: "cover",
    flipX: false,
    flipY: false,
    filters: { ...DEFAULT_FILTERS },
    mediaStart: 0,
    speed: 1,
    volume: 1,
    muted: false,
    borderColor: "#FFFFFF",
    borderWidth: 0,
    ...partial,
  };
}

export function makeBlankScene(background: FillStyle = { kind: "solid", color: "#FFFFFF" }, duration = 4): Scene {
  return {
    id: newId(),
    name: "Escena",
    duration,
    background,
    transition: "fade",
    elements: [],
  };
}

export function fillToCss(fill: FillStyle): string {
  if (fill.kind === "solid") return fill.color;
  if (fill.radial) return `radial-gradient(circle, ${fill.from} 0%, ${fill.to} 100%)`;
  return `linear-gradient(${fill.angle}deg, ${fill.from} 0%, ${fill.to} 100%)`;
}

export function filtersToCss(f: ImageFilters): string {
  const parts: string[] = [];
  if (f.brightness !== 100) parts.push(`brightness(${f.brightness}%)`);
  if (f.contrast !== 100) parts.push(`contrast(${f.contrast}%)`);
  if (f.saturate !== 100) parts.push(`saturate(${f.saturate}%)`);
  if (f.blur > 0) parts.push(`blur(${f.blur}px)`);
  if (f.sepia > 0) parts.push(`sepia(${f.sepia}%)`);
  if (f.grayscale > 0) parts.push(`grayscale(${f.grayscale}%)`);
  if (f.hueRotate !== 0) parts.push(`hue-rotate(${f.hueRotate}deg)`);
  return parts.length ? parts.join(" ") : "none";
}

export function getTotalDuration(project: StudioProject): number {
  const sum = project.scenes.reduce((acc, s) => acc + Math.max(0.5, s.duration), 0);
  return Math.max(1, sum);
}

export function getSceneAtTime(
  project: StudioProject,
  t: number
): { scene: Scene; index: number; localTime: number; sceneStart: number; prevScene: Scene | null } {
  let cursor = 0;
  for (let i = 0; i < project.scenes.length; i++) {
    const scene = project.scenes[i];
    const dur = Math.max(0.5, scene.duration);
    if (t < cursor + dur || i === project.scenes.length - 1) {
      return {
        scene,
        index: i,
        localTime: Math.max(0, Math.min(dur, t - cursor)),
        sceneStart: cursor,
        prevScene: i > 0 ? project.scenes[i - 1] : null,
      };
    }
    cursor += dur;
  }
  const fallback = project.scenes[0];
  return { scene: fallback, index: 0, localTime: 0, sceneStart: 0, prevScene: null };
}

export function resizeProjectSmart(
  project: StudioProject,
  width: number,
  height: number
): StudioProject {
  const k = Math.min(width / project.width, height / project.height);
  const ox = (width - project.width * k) / 2;
  const oy = (height - project.height * k) / 2;
  return {
    ...project,
    width,
    height,
    updatedAt: Date.now(),
    scenes: project.scenes.map((scene) => ({
      ...scene,
      elements: scene.elements.map((el) => {
        const base = {
          ...el,
          x: Math.round(el.x * k + ox),
          y: Math.round(el.y * k + oy),
          w: Math.max(20, Math.round(el.w * k)),
          h: Math.max(10, Math.round(el.h * k)),
        };
        if (base.type === "text") {
          return { ...base, fontSize: Math.max(10, Math.round(base.fontSize * k)) };
        }
        return base;
      }),
    })),
  };
}

export function cloneScene(scene: Scene): Scene {
  return {
    ...scene,
    id: newId(),
    elements: scene.elements.map((el) => ({ ...el, id: newId() })),
  };
}

export function formatTimecode(seconds: number): string {
  const s = Math.max(0, seconds);
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  const tenths = Math.floor((s - Math.floor(s)) * 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}

export type GeminiVoiceId = "Kore" | "Puck" | "Charon" | "Fenrir" | "Zephyr";

export type VoiceProfile = {
  id: string;
  name: string;
  description: string;
  category: "narracion" | "comercial" | "ugc" | "podcast" | "personaje";
  baseVoice: GeminiVoiceId;
  language: string;
  stylePrompt: string;
  speed: number; // 0.75..1.35
  pitchSemitones: number; // -6..6
  warmth: boolean;
  isCustom?: boolean;
  createdAt: number;
};

export type AudioAgent = {
  id: string;
  name: string;
  role: string;
  voiceId: string; // VoiceProfile.id
  language: string;
  firstMessage: string;
  systemPrompt: string;
  knowledgeBase: string;
  temperatureNote: string;
  isCustom?: boolean;
  createdAt: number;
  updatedAt: number;
};

