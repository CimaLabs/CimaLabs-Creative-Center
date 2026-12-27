import {
  DEFAULT_FILTERS,
  DEFAULT_SHADOW,
  makeImage,
  makeShape,
  makeText,
  newId,
  type ContentLabAspect,
  type ContentLabImageJob,
  type ContentLabImageVariant,
  type ContentLabVideoJob,
  type EcosystemChannelKey,
  type ProjectCategory,
  type Scene,
  type StudioProject,
} from "./types";

export const ASPECT_DIMENSIONS: Record<
  ContentLabAspect,
  { width: number; height: number; label: string; short: string; useCase: string }
> = {
  "9:16": {
    width: 1080,
    height: 1920,
    label: "Vertical 9:16",
    short: "9:16",
    useCase: "Reels · TikTok · Shorts",
  },
  "1:1": {
    width: 1080,
    height: 1080,
    label: "Cuadrado 1:1",
    short: "1:1",
    useCase: "Feed IG · Facebook",
  },
  "16:9": {
    width: 1920,
    height: 1080,
    label: "Horizontal 16:9",
    short: "16:9",
    useCase: "YouTube · Web Hero",
  },
  "4:5": {
    width: 1080,
    height: 1350,
    label: "Retrato 4:5",
    short: "4:5",
    useCase: "Carrusel · Anuncio",
  },
  "1200x630": {
    width: 1200,
    height: 630,
    label: "Portada OG",
    short: "OG Web",
    useCase: "Blog · X · Enlaces",
  },
};

export type VideoModelEngine = {
  id: string;
  label: string;
  provider: string;
  tier: "active-director" | "open-source" | "external-api";
  tierLabel: string;
  maxDuration: number;
  strengths: string;
  visualSignature: string;
  bestFor: string;
  visualKey: string;
  syntaxHint: string;
};

export const VIDEO_MODEL_ENGINES: VideoModelEngine[] = [
  {
    id: "wan-2-2",
    label: "Wan 2.2 Director",
    provider: "Open Source · Replicate / ComfyUI",
    tier: "open-source",
    tierLabel: "Open Source",
    maxDuration: 15,
    strengths: "Cámara fluida, texturas realistas e I2V para producto.",
    visualSignature: "Física natural · Panorámicas suaves · I2V fiel",
    bestFor: "Producto hero y Reels",
    visualKey: "product-studio",
    syntaxHint: "explicit camera trajectory, natural physics, temporal consistency",
  },
  {
    id: "ltx-video",
    label: "LTX-Video Fast",
    provider: "Lightricks · Open Source",
    tier: "open-source",
    tierLabel: "Rápido gratis",
    maxDuration: 12,
    strengths: "Iteración veloz de ganchos, noticias y pruebas de concepto.",
    visualSignature: "Cortes dinámicos · Alta velocidad · Ganchos 3s",
    bestFor: "TikTok Ads y Hooks",
    visualKey: "viral-hook",
    syntaxHint: "clean action verbs, concise motion cue, crisp shutter",
  },
  {
    id: "hunyuan-video",
    label: "HunyuanVideo",
    provider: "Tencent · Open Source",
    tier: "open-source",
    tierLabel: "Cine abierto",
    maxDuration: 15,
    strengths: "Estética editorial y cinematográfica en planos largos.",
    visualSignature: "Anamórfico 35mm · Grano fílmico · Profundidad",
    bestFor: "Cine 35mm y Marca",
    visualKey: "cinema-action",
    syntaxHint: "cinematic lighting progression, film grain, dramatic depth",
  },
  {
    id: "kling-2-1",
    label: "Kling 2.1 Pro",
    provider: "API externa / Cola",
    tier: "external-api",
    tierLabel: "Externa",
    maxDuration: 15,
    strengths: "Movimiento humano realista y comerciales de alta gama.",
    visualSignature: "Piel realista · Movimiento fluido · Estudio comercial",
    bestFor: "UGC humano y Moda",
    visualKey: "ugc-lifestyle",
    syntaxHint: "hyper-realistic motion arcs, stable subject identity, studio finish",
  },
  {
    id: "gemini-omni",
    label: "Gemini Omni 1.2 (Veo)",
    provider: "Google · Requiere plan pago",
    tier: "external-api",
    tierLabel: "Externa",
    maxDuration: 10,
    strengths: "Video con audio nativo y sincronización de escenas.",
    visualSignature: "Audio sincronizado · Diálogo · Narrativa editorial",
    bestFor: "Noticiero TV y Promos",
    visualKey: "news-cover",
    syntaxHint: "multimodal scene description, ambient sound cue, smooth cut pacing",
  },
];

export type ImageModelEngine = {
  id: "flux-dev" | "sdxl-lightning" | "qwen-product" | "editorial-pro" | "nano-banana-3";
  label: string;
  provider: string;
  tierLabel: string;
  strengths: string;
  visualSignature: string;
  bestFor: string;
  visualKey: string;
  syntaxHint: string;
};

export const IMAGE_MODEL_ENGINES: ImageModelEngine[] = [
  {
    id: "flux-dev",
    label: "FLUX.1 Dev / Schnell",
    provider: "Black Forest Labs · Open Source",
    tierLabel: "Open Source",
    strengths: "Tipografía, realismo de producto y composición limpia.",
    visualSignature: "Nitidez fotográfica · Materiales fieles · Encuadre limpio",
    bestFor: "Campañas y Catálogo",
    visualKey: "ceramics-look",
    syntaxHint: "natural language studio photography, accurate material textures, exact framing",
  },
  {
    id: "sdxl-lightning",
    label: "SDXL Lightning",
    provider: "Stability · Hugging Face Gratis",
    tierLabel: "Rápido gratis",
    strengths: "Generación ultra rápida de variaciones para ads y posts.",
    visualSignature: "Alto contraste · Colores vibrantes · Variaciones veloz",
    bestFor: "Dropshipping y Miniaturas",
    visualKey: "dropship-ad",
    syntaxHint: "high contrast commercial composition, crisp edges, balanced negative space",
  },
  {
    id: "qwen-product",
    label: "E-Commerce Product Studio",
    provider: "Pipeline Dropshipping · Open",
    tierLabel: "E-commerce",
    strengths: "Fotografía comercial en travertino, fondos neutros y macro.",
    visualSignature: "Luz cálida travertino · Reflejos cáusticos · Mesa limpia",
    bestFor: "Productos y Skincare",
    visualKey: "product-studio",
    syntaxHint: "commercial tabletop packshot, softbox fill, clean copy space",
  },
  {
    id: "editorial-pro",
    label: "Editorial 35mm Look",
    provider: "Pipeline Revista / Blog",
    tierLabel: "Editorial",
    strengths: "Portadas de noticias, blogs, estilo Leica y alto contraste.",
    visualSignature: "Película Kodak 35mm · Sombras arquitectónicas · Leica",
    bestFor: "Moda, Noticias y Blogs",
    visualKey: "editorial-moda",
    syntaxHint: "documentary 35mm editorial photo, Leica rendering, authentic shadows",
  },
  {
    id: "nano-banana-3",
    label: "Nano Banana 3",
    provider: "Google · Requiere plan pago",
    tierLabel: "Externa",
    strengths: "Alta resolución 2K–4K, consistencia de identidad y edición.",
    visualSignature: "Detalle macro 4K · Metal y cristal · Consistencia facial",
    bestFor: "Lujo, Macro e Identidad",
    visualKey: "macro-lujo",
    syntaxHint: "precise subject lock, studio lighting balance, 4K photographic detail",
  },
];

export type CameraMotionPreset = {
  id: string;
  label: string;
  hint: string;
  promptCue: string;
  glyph: "zoom-in" | "dolly-out" | "orbit" | "fpv" | "bullet" | "whip" | "handheld" | "push" | "low" | "rack" | "static" | "crane";
};

export const CAMERA_MOTION_PRESETS: CameraMotionPreset[] = [
  {
    id: "crash-zoom",
    label: "Crash Zoom",
    hint: "Impacto viral",
    promptCue: "rapid punchy crash zoom-in straight onto the main subject for scroll-stopping hook",
    glyph: "zoom-in",
  },
  {
    id: "dolly-out",
    label: "Dolly Out",
    hint: "Revela escena",
    promptCue: "smooth motorized dolly pull-back revealing the full environment and product scale",
    glyph: "dolly-out",
  },
  {
    id: "orbit-360",
    label: "Orbit 360°",
    hint: "Producto hero",
    promptCue: "clean 360-degree orbital turntable arc around the hero subject with steady parallax",
    glyph: "orbit",
  },
  {
    id: "fpv-drone",
    label: "FPV Drone",
    hint: "Velocidad",
    promptCue: "dynamic low-altitude FPV drone dive curving past foreground elements toward subject",
    glyph: "fpv",
  },
  {
    id: "bullet-time",
    label: "Bullet Time",
    hint: "Freeze dramático",
    promptCue: "frozen mid-action moment with sweeping arc camera motion and suspended particles",
    glyph: "bullet",
  },
  {
    id: "whip-pan",
    label: "Whip Pan",
    hint: "Transición rápida",
    promptCue: "energetic horizontal whip-pan with motion blur snapping crisply onto focal subject",
    glyph: "whip",
  },
  {
    id: "handheld-ugc",
    label: "Handheld UGC",
    hint: "Natural / TikTok",
    promptCue: "authentic handheld creator camera micro-shake, intimate close framing, natural eye contact",
    glyph: "handheld",
  },
  {
    id: "slow-push",
    label: "Slow Push-In",
    hint: "Cine elegante",
    promptCue: "subtle steady 4% slow push-in building tension and focus on facial expression or detail",
    glyph: "push",
  },
  {
    id: "low-angle",
    label: "Contrapicado",
    hint: "Épico / Marca",
    promptCue: "low-angle heroic tracking shot looking slightly upward to add stature and presence",
    glyph: "low",
  },
  {
    id: "rack-focus",
    label: "Rack Focus",
    hint: "Cambio de plano",
    promptCue: "shallow depth-of-field rack focus pulling sharpness from blurred foreground onto subject",
    glyph: "rack",
  },
  {
    id: "static-tripod",
    label: "Trípode fijo",
    hint: "Noticiero / Talk",
    promptCue: "locked-off broadcast tripod framing with all motion inside subject gestures and light",
    glyph: "static",
  },
  {
    id: "crane-rise",
    label: "Grúa vertical",
    hint: "Apertura pro",
    promptCue: "majestic vertical crane rise lifting from tabletop detail up to wide panoramic reveal",
    glyph: "crane",
  },
];

export const VIDEO_STYLE_PRESETS = [
  {
    id: "ugc-ecom",
    label: "UGC E-commerce",
    hint: "Venta directa / Dropshipping",
    visualDesc: "Unboxing cercano, manos en cuadro, ritmo rápido de conversión.",
    visualKey: "ugc-ecom",
    recommendedEngine: "kling-2-1",
    samplePrompt: "Unboxing y prueba en vivo de gadget minimalista sobre escritorio de madera con luz de ventana, primer plano de textura y cierre con oferta flash.",
  },
  {
    id: "news-tv",
    label: "Noticiero TV",
    hint: "Última hora / Editorial",
    visualDesc: "Mesa editorial cálida, tono pizarra nocturno y cámara fija limpia.",
    visualKey: "news-cover",
    recommendedEngine: "gemini-omni",
    samplePrompt: "Presentación informativa de última hora desde estudio moderno con listones de madera y ventanal nocturno, subtítulos breves de alto impacto.",
  },
  {
    id: "cinema-35",
    label: "Cine 35mm",
    hint: "Dramático y orgánico",
    visualDesc: "Encuadre anamórfico 2.39:1, neblina atmosférica y faros cálidos.",
    visualKey: "cinema-action",
    recommendedEngine: "hunyuan-video",
    samplePrompt: "Secuencia anamórfica en carretera húmeda de montaña entre niebla al amanecer, haces de luz cálida cortando el azul frío del cielo.",
  },
  {
    id: "product-studio",
    label: "Estudio Producto",
    hint: "Lujo minimalista",
    visualDesc: "Pedestal de travertino, refracciones solares y órbita 360°.",
    visualKey: "product-studio",
    recommendedEngine: "wan-2-2",
    samplePrompt: "Frasco ámbar de sérum facial rotando suavemente sobre piedra travertino con sombras cáusticas de sol matutino.",
  },
  {
    id: "viral-hook",
    label: "Hook Viral",
    hint: "Cortes rápidos y retención",
    visualDesc: "Crash zoom frontal, ángulo dinámico y contraste de anuncio.",
    visualKey: "viral-hook",
    recommendedEngine: "ltx-video",
    samplePrompt: "Toma de impacto de zapatilla deportiva suspendida sobre concreto oscuro con destello lateral en cámara lenta y transición whip-pan.",
  },
  {
    id: "docu-raw",
    label: "Documental",
    hint: "Crudo, humano y real",
    visualDesc: "Óptica 35mm cámara en mano, luz disponible y relato auténtico.",
    visualKey: "docu-raw",
    recommendedEngine: "hunyuan-video",
    samplePrompt: "Retrato documental en evento tecnológico con seguimiento cámara en mano, profundidad de campo corta y ambiente real de sala.",
  },
] as const;

export const IMAGE_STYLE_PRESETS = [
  {
    id: "product-studio",
    label: "Producto Estudio",
    hint: "Travertino y luz suave",
    visualDesc: "Podio mineral, reflejos dorados de ventana y foco limpio al envase.",
    visualKey: "product-studio",
    recommendedEngine: "qwen-product",
    defaultLensId: "85mm",
    defaultLightingId: "window-natural",
    samplePrompt: "Frasco de sérum facial en vidrio ámbar sobre pedestal de travertino cálido con sombras suaves de sol de mañana.",
  },
  {
    id: "dropship-ad",
    label: "Anuncio Dropshipping",
    hint: "Alto CTR y zona de texto",
    visualDesc: "Fondo oscuro limpio, volumen dramático y espacio negativo para oferta.",
    visualKey: "dropship-ad",
    recommendedEngine: "sdxl-lightning",
    defaultLensId: "50mm",
    defaultLightingId: "dramatic-rim",
    samplePrompt: "Audífonos inalámbricos negros flotando sobre base minimalista con luz de contorno cálida y espacio superior para titular de oferta.",
  },
  {
    id: "ugc-lifestyle",
    label: "UGC Lifestyle",
    hint: "Uso real y natural",
    visualDesc: "Interior luminoso, manos usando el producto y tono orgánico Leica.",
    visualKey: "ugc-lifestyle",
    recommendedEngine: "flux-dev",
    defaultLensId: "35mm",
    defaultLightingId: "window-natural",
    samplePrompt: "Retrato espontáneo en cocina escandinava soleada sosteniendo taza de cerámica mate, luz natural de ventana y desenfoque suave.",
  },
  {
    id: "editorial-moda",
    label: "Editorial Moda",
    hint: "Revista 35mm",
    visualDesc: "Sombras duras de hora dorada, textura textil y grano Kodak Portra.",
    visualKey: "editorial-moda",
    recommendedEngine: "editorial-pro",
    defaultLensId: "50mm",
    defaultLightingId: "golden-hour",
    samplePrompt: "Editorial de moda en película 35mm junto a columnas de piedra travertino al atardecer con abrigo camel estructurado.",
  },
  {
    id: "news-cover",
    label: "Portada Noticia",
    hint: "Dramático informativo",
    visualDesc: "Encuadre periodístico en sala de redacción con contraste azul y ámbar.",
    visualKey: "news-cover",
    recommendedEngine: "editorial-pro",
    defaultLensId: "35mm",
    defaultLightingId: "dramatic-rim",
    samplePrompt: "Estudio informativo moderno con ventanal nocturno a la ciudad, iluminación cálida direccional y zona clara para titular de noticia.",
  },
  {
    id: "blog-hero",
    label: "Portada Blog",
    hint: "Limpio y panorámico",
    visualDesc: "Mesa arquitectónica despejada, tonos neutros y aire horizontal.",
    visualKey: "blog-hero",
    recommendedEngine: "flux-dev",
    defaultLensId: "24mm",
    defaultLightingId: "softbox",
    samplePrompt: "Escritorio creativo minimalista visto en plano abierto 16:9 con portátil, cuaderno y luz difusa perfecta para cabecera web.",
  },
  {
    id: "macro-lujo",
    label: "Macro Lujo",
    hint: "Textura y detalle extremo",
    visualDesc: "Óptica 100mm macro, metal cepillado, cristal y fondo obsidiana.",
    visualKey: "macro-lujo",
    recommendedEngine: "nano-banana-3",
    defaultLensId: "100mm-macro",
    defaultLightingId: "dramatic-rim",
    samplePrompt: "Primerísimo plano macro de bisel en titanio cepillado y cristal de zafiro con luz cobre rasante sobre piedra volcánica negra.",
  },
  {
    id: "miniatura-viral",
    label: "Miniatura Viral",
    hint: "Alto contraste YouTube",
    visualDesc: "Sujeto gigante en primer plano, brillo de contorno y lectura instantánea.",
    visualKey: "miniatura-viral",
    recommendedEngine: "sdxl-lightning",
    defaultLensId: "24mm",
    defaultLightingId: "direct-flash",
    samplePrompt: "Reloj inteligente deportivo en primer plano diagonal con alto contraste de estudio y destello metálico pensado para miniatura viral.",
  },
] as const;

export const IMAGE_LENS_OPTIONS = [
  { id: "24mm", label: "24mm Wide", desc: "Escena amplia" },
  { id: "35mm", label: "35mm Editorial", desc: "Documental / calle" },
  { id: "50mm", label: "50mm Natural", desc: "Perspectiva real" },
  { id: "85mm", label: "85mm Retrato", desc: "Bokeh suave" },
  { id: "100mm-macro", label: "100mm Macro", desc: "Micro-textura" },
] as const;

export const IMAGE_LIGHTING_OPTIONS = [
  { id: "softbox", label: "Luz suave estudio", desc: "Difusión uniforme", accent: "#E6DDD0" },
  { id: "golden-hour", label: "Hora dorada", desc: "Cálido rasante", accent: "#E89B48" },
  { id: "dramatic-rim", label: "Rim dramático", desc: "Silueta y contorno", accent: "#4A8FE7" },
  { id: "direct-flash", label: "Flash directo", desc: "Editorial crudo", accent: "#F2F4F8" },
  { id: "window-natural", label: "Ventana natural", desc: "Sombra orgánica", accent: "#D9C3A3" },
] as const;

export const AUDIO_MOOD_OPTIONS = [
  "Voz en off + beat sutil",
  "Energético viral (TikTok)",
  "Cine épico creciente",
  "Noticiero profesional",
  "Lo-fi minimalista",
] as const;

function sanitizeColorHex(color: string | undefined, fallback: string): string {
  if (color && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(color.trim())) {
    return color.trim();
  }
  return fallback;
}

/**
 * Converts a Video Content Lab blueprint into a real editable StudioProject
 * with scenes, viral captions, transitions, effects, filters, overlays, and reference media.
 */
export function buildVideoProjectFromLabJob(
  job: ContentLabVideoJob,
  aspectOverride?: "9:16" | "1:1" | "16:9",
  ecosystemId?: string,
  channel?: EcosystemChannelKey
): StudioProject {
  const aspect = aspectOverride || job.aspect;
  const dims = ASPECT_DIMENSIONS[aspect];
  const w = dims.width;
  const h = dims.height;
  const isVertical = h > w;
  const isSquare = w === h;
  const now = Date.now();

  const accent = sanitizeColorHex(job.palette[0], "#E8452C");
  const secondary = sanitizeColorHex(job.palette[1], "#F2B632");
  const darkBase = sanitizeColorHex(job.palette[2], "#121318");
  const lightText = "#FFFFFF";

  const shots = job.shots.length > 0 ? job.shots : [
    {
      index: 1,
      title: "Gancho principal",
      duration: Math.max(3, Math.round(job.duration)),
      caption: job.hook || job.title,
      visualPrompt: job.masterPrompt,
      cameraAction: "Push-in",
      transition: "fade" as const,
      effect: "film-grain" as const,
      colorFilter: "cinema",
      overlay: "progress-bar" as const,
      soundCue: job.audioMood,
    },
  ];

  const scenes: Scene[] = shots.map((shot, idx) => {
    const elements: Scene["elements"] = [];

    // Reference image layer spanning full canvas with ken-burns / zoom animation
    if (job.referenceSrc) {
      elements.push(
        makeImage({
          name: `Visual escena ${idx + 1}`,
          src: job.referenceSrc,
          x: 0,
          y: 0,
          w,
          h,
          fit: "cover",
          animationIn: idx % 2 === 0 ? "ken-burns" : "zoom-in",
          animationDuration: Math.max(0.8, shot.duration),
        })
      );
      // Contrast scrim for legible caption
      elements.push(
        makeShape("rect", {
          name: "Scrim contraste",
          x: 0,
          y: Math.round(h * 0.42),
          w,
          h: Math.round(h * 0.58),
          fill: {
            kind: "gradient",
            from: "rgba(0,0,0,0.02)",
            to: "rgba(10,11,16,0.88)",
            angle: 180,
          },
          opacity: 0.92,
        })
      );
    } else {
      // Stylish editorial dark graphic composition when no reference image is attached
      elements.push(
        makeShape("ellipse", {
          name: "Acento atmosférico",
          x: Math.round(w * (idx % 2 === 0 ? 0.55 : -0.18)),
          y: Math.round(h * -0.08),
          w: Math.round(w * 0.72),
          h: Math.round(w * 0.72),
          fill: {
            kind: "gradient",
            from: idx % 2 === 0 ? accent : secondary,
            to: darkBase,
            angle: 135,
            radial: true,
          },
          opacity: 0.34,
          animationIn: "fade",
          animationDuration: 0.6,
        })
      );
    }

    // Small editorial shot counter bar at top safe zone
    const padX = Math.round(w * 0.075);
    const barY = Math.round(h * (isVertical ? 0.08 : 0.09));
    elements.push(
      makeShape("rect", {
        name: "Barra de acento",
        x: padX,
        y: barY,
        w: Math.round(Math.min(w, h) * 0.09),
        h: Math.max(6, Math.round(Math.min(w, h) * 0.008)),
        radius: 99,
        fill: { kind: "solid", color: idx === 0 ? accent : secondary },
      })
    );

    const metaFont = Math.round(Math.min(w, h) * (isVertical ? 0.028 : 0.026));
    elements.push(
      makeText({
        name: "Indicador escena",
        text: `${idx + 1}/${shots.length} · ${shot.title.toUpperCase()}`,
        x: padX,
        y: barY + Math.round(metaFont * 0.8),
        w: Math.round(w * 0.82),
        h: Math.round(metaFont * 1.6),
        fontFamily: "JetBrains Mono",
        fontSize: Math.max(16, metaFont),
        fontWeight: 700,
        color: "rgba(255,255,255,0.82)",
        letterSpacing: 1.5,
      })
    );

    // Main caption / hook in safe zone
    const captionSize = Math.round(
      Math.min(w, h) * (isVertical ? (idx === 0 ? 0.078 : 0.062) : isSquare ? 0.068 : 0.056)
    );
    const capW = Math.round(w * (isVertical ? 0.84 : 0.78));
    const capH = Math.round(captionSize * 3.4);
    const capY = Math.round(
      h * (isVertical ? (job.referenceSrc ? 0.56 : 0.36) : isSquare ? 0.44 : 0.48)
    );
    elements.push(
      makeText({
        name: `Texto ${idx + 1}`,
        text: shot.caption || shot.title,
        x: Math.round((w - capW) / 2),
        y: capY,
        w: capW,
        h: capH,
        fontFamily: idx === 0 ? "Bricolage Grotesque" : "DM Sans",
        fontSize: Math.max(28, captionSize),
        fontWeight: 800,
        lineHeight: 1.08,
        align: isVertical ? "center" : "left",
        color: lightText,
        shadow: { ...DEFAULT_SHADOW, enabled: true, color: "rgba(0,0,0,0.65)", blur: 18, y: 6 },
        animationIn: idx === 0 ? "pop" : "slide-up",
        animationDuration: 0.35,
      })
    );

    // Subtle footer audio / camera direction tag
    const cueSize = Math.max(14, Math.round(Math.min(w, h) * 0.022));
    elements.push(
      makeText({
        name: "Nota dirección",
        text: `${shot.cameraAction} · ${job.engineLabel}`,
        x: padX,
        y: Math.round(h * (isVertical ? 0.84 : 0.85)),
        w: Math.round(w * 0.84),
        h: Math.round(cueSize * 1.8),
        fontFamily: "DM Sans",
        fontSize: cueSize,
        fontWeight: 500,
        color: "rgba(255,255,255,0.62)",
        align: isVertical ? "center" : "left",
      })
    );

    return {
      id: newId(),
      name: `Escena ${idx + 1}: ${shot.title}`,
      duration: Math.max(2, Math.min(15, Number(shot.duration) || 4)),
      background: {
        kind: "gradient",
        from: darkBase,
        to: "#0a0b10",
        angle: idx % 2 === 0 ? 150 : 210,
      },
      transition: shot.transition || (idx === 0 ? "fade" : "slide-left"),
      transitionDuration: 0.45,
      effect: shot.effect || "none",
      overlay: shot.overlay || "progress-bar",
      colorFilter: shot.colorFilter || "normal",
      elements,
    };
  });

  const resolvedChannel: EcosystemChannelKey =
    channel ||
    job.channel ||
    (aspect === "9:16" ? "tiktok" : aspect === "16:9" ? "youtube" : "instagram");

  return {
    id: newId(),
    title: `${job.title} (${aspect})`,
    category: "video",
    ecosystemId: ecosystemId !== undefined ? ecosystemId : job.ecosystemId,
    channel: resolvedChannel,
    width: w,
    height: h,
    createdAt: now,
    updatedAt: now,
    scenes,
    audioTracks: [],
  };
}

/**
 * Converts an Image Lab art-direction variant into a real layered StudioProject
 * ready for editing, saving as template, or syncing to an ecosystem project.
 */
export function buildImageProjectFromLabVariant(
  job: ContentLabImageJob,
  variant: ContentLabImageVariant,
  ecosystemId?: string,
  channel?: EcosystemChannelKey
): StudioProject {
  const dims = ASPECT_DIMENSIONS[job.aspect];
  const w = dims.width;
  const h = dims.height;
  const isVertical = h > w * 1.15;
  const isWide = w > h * 1.3;
  const now = Date.now();

  const accent = sanitizeColorHex(variant.palette[0], "#E8452C");
  const secondary = sanitizeColorHex(variant.palette[1], "#F2B632");
  const bg = sanitizeColorHex(variant.palette[2], "#121318");

  const category: ProjectCategory =
    job.aspect === "1200x630" || job.aspect === "16:9" ? "blog" : "redes";

  const elements: Scene["elements"] = [];

  if (job.referenceSrc) {
    elements.push(
      makeImage({
        name: job.referenceName || "Imagen principal",
        src: job.referenceSrc,
        x: 0,
        y: 0,
        w,
        h,
        fit: "cover",
        filters: { ...DEFAULT_FILTERS, contrast: 106, saturate: 105 },
      })
    );
    elements.push(
      makeShape("rect", {
        name: "Velo de legibilidad",
        x: 0,
        y: 0,
        w,
        h,
        fill: {
          kind: "gradient",
          from: isWide ? "rgba(10,11,16,0.82)" : "rgba(10,11,16,0.12)",
          to: isWide ? "rgba(10,11,16,0.12)" : "rgba(10,11,16,0.88)",
          angle: isWide ? 90 : 180,
        },
        opacity: 0.94,
      })
    );
  } else {
    // Editorial color-field graphic canvas
    elements.push(
      makeShape("ellipse", {
        name: "Forma cromática",
        x: Math.round(w * (isWide ? 0.52 : 0.25)),
        y: Math.round(h * (isWide ? -0.15 : -0.1)),
        w: Math.round(Math.max(w, h) * 0.72),
        h: Math.round(Math.max(w, h) * 0.72),
        fill: {
          kind: "gradient",
          from: accent,
          to: secondary,
          angle: 135,
          radial: true,
        },
        opacity: 0.48,
      })
    );
    // Palette bar strip for instant art-direction editing
    const swatchCount = Math.min(4, variant.palette.length);
    const swW = Math.round(w * 0.08);
    const swH = Math.max(8, Math.round(h * 0.012));
    for (let i = 0; i < swatchCount; i++) {
      elements.push(
        makeShape("rect", {
          name: `Paleta ${i + 1}`,
          x: Math.round(w * 0.07) + i * (swW + 10),
          y: Math.round(h * 0.08),
          w: swW,
          h: swH,
          radius: 99,
          fill: { kind: "solid", color: sanitizeColorHex(variant.palette[i], accent) },
        })
      );
    }
  }

  const padX = Math.round(w * 0.07);
  const titleSize = Math.round(
    Math.min(w, h) * (isVertical ? 0.084 : isWide ? 0.095 : 0.078)
  );
  const textBoxW = Math.round(w * (isWide ? 0.62 : 0.86));
  const titleY = Math.round(
    h * (isVertical ? 0.54 : isWide ? 0.22 : 0.47)
  );

  elements.push(
    makeText({
      name: "Titular",
      text: variant.headline || variant.label,
      x: padX,
      y: titleY,
      w: textBoxW,
      h: Math.round(titleSize * 2.8),
      fontFamily: "Bricolage Grotesque",
      fontSize: Math.max(28, titleSize),
      fontWeight: 800,
      lineHeight: 1.04,
      color: "#FFFFFF",
      shadow: { ...DEFAULT_SHADOW, enabled: true, color: "rgba(0,0,0,0.55)", blur: 16, y: 5 },
    })
  );

  if (variant.subtitle) {
    const subSize = Math.max(18, Math.round(titleSize * 0.42));
    elements.push(
      makeText({
        name: "Subtítulo",
        text: variant.subtitle,
        x: padX,
        y: titleY + Math.round(titleSize * 2.25),
        w: textBoxW,
        h: Math.round(subSize * 3.0),
        fontFamily: "DM Sans",
        fontSize: subSize,
        fontWeight: 500,
        lineHeight: 1.32,
        color: "rgba(255,255,255,0.86)",
      })
    );
  }

  if (variant.cta) {
    const ctaSize = Math.max(16, Math.round(Math.min(w, h) * 0.028));
    elements.push(
      makeText({
        name: "Llamado a la acción",
        text: variant.cta,
        x: padX,
        y: Math.round(h * (isWide ? 0.78 : 0.84)),
        w: Math.round(Math.min(w * 0.56, variant.cta.length * ctaSize * 0.92 + 56)),
        h: Math.round(ctaSize * 2.4),
        fontFamily: "DM Sans",
        fontSize: ctaSize,
        fontWeight: 700,
        color: "#121318",
        align: "center",
        bgEnabled: true,
        bgColor: secondary,
        bgPadding: Math.round(ctaSize * 0.55),
        bgRadius: 999,
      })
    );
  }

  const resolvedChannel: EcosystemChannelKey =
    channel ||
    job.channel ||
    (job.aspect === "1200x630" ? "website" : job.aspect === "9:16" ? "instagram" : "facebook");

  return {
    id: newId(),
    title: `${variant.label} · ${job.aspect}`,
    category,
    ecosystemId: ecosystemId !== undefined ? ecosystemId : job.ecosystemId,
    channel: resolvedChannel,
    width: w,
    height: h,
    createdAt: now,
    updatedAt: now,
    scenes: [
      {
        id: newId(),
        name: variant.label,
        duration: 4,
        background: { kind: "gradient", from: bg, to: "#0d0e12", angle: 145 },
        transition: "none",
        elements,
      },
    ],
    audioTracks: [],
  };
}
