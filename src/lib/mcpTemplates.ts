import {
  makeBlankScene,
  makeShape,
  makeText,
  newId,
  type EcosystemChannelKey,
  type ProjectCategory,
  type StudioProject,
  type TemplateTag,
} from "./types";

export type McpTemplateBlueprint = {
  id: string;
  name: string;
  description: string;
  category: ProjectCategory;
  tags: TemplateTag[];
  width: number;
  height: number;
  formatLabel: string;
  defaultHeadline: string;
  defaultSubtitle: string;
  defaultBadge: string;
  accentColor: string;
  bgColor: string;
  textColor: string;
};

export const MCP_TEMPLATES: McpTemplateBlueprint[] = [
  {
    id: "tpl-news-reel-916",
    name: "Noticia Última Hora (Reel 9:16)",
    description: "Video vertical con alerta breaking, titular impactante, subtítulo viral y barra inferior.",
    category: "video",
    tags: ["noticias", "video", "redes"],
    width: 1080,
    height: 1920,
    formatLabel: "9:16 · 1080×1920",
    defaultHeadline: "ÚLTIMA HORA: CLAVES DEL DÍA",
    defaultSubtitle: "Todo lo que necesitas saber en 30 segundos.",
    defaultBadge: "EN VIVO",
    accentColor: "#E8452C",
    bgColor: "#0F1117",
    textColor: "#FFFFFF",
  },
  {
    id: "tpl-news-tv-169",
    name: "Boletín TV Horizontal (16:9)",
    description: "Formato noticiero YouTube / Web con zócalo inferior, barra superior y titular limpio.",
    category: "video",
    tags: ["noticias", "video", "blog"],
    width: 1920,
    height: 1080,
    formatLabel: "16:9 · 1920×1080",
    defaultHeadline: "Análisis completo de la jornada",
    defaultSubtitle: "Resumen editorial con datos verificados y contexto.",
    defaultBadge: "NOTICIAS",
    accentColor: "#DC2626",
    bgColor: "#111827",
    textColor: "#FFFFFF",
  },
  {
    id: "tpl-curiosity-reel-916",
    name: "Curiosidad Viral (Reel 9:16)",
    description: "Reel vertical de alto gancho para datos curiosos, ciencia o historia.",
    category: "video",
    tags: ["curiosidades", "video", "redes"],
    width: 1080,
    height: 1920,
    formatLabel: "9:16 · 1080×1920",
    defaultHeadline: "¿SABÍAS ESTE DATO?",
    defaultSubtitle: "La mayoría de personas nunca nota este detalle.",
    defaultBadge: "CURIOSIDAD",
    accentColor: "#F2B632",
    bgColor: "#14161E",
    textColor: "#FFFFFF",
  },
  {
    id: "tpl-news-ig-square",
    name: "Post Noticia Instagram (1:1)",
    description: "Cuadrado editorial listo para feed de Instagram o Facebook con alto contraste.",
    category: "redes",
    tags: ["noticias", "redes"],
    width: 1080,
    height: 1080,
    formatLabel: "1:1 · 1080×1080",
    defaultHeadline: "El titular principal de hoy",
    defaultSubtitle: "Desliza para leer el contexto completo en nuestro sitio.",
    defaultBadge: "ACTUALIDAD",
    accentColor: "#E8452C",
    bgColor: "#121318",
    textColor: "#FFFFFF",
  },
  {
    id: "tpl-carousel-45",
    name: "Carrusel Editorial (4:5 · 3 págs)",
    description: "Carrusel multi-página con portada, punto clave y llamado a la acción.",
    category: "redes",
    tags: ["curiosidades", "redes"],
    width: 1080,
    height: 1350,
    formatLabel: "4:5 · 1080×1350",
    defaultHeadline: "3 claves que debes conocer",
    defaultSubtitle: "Guarda esta publicación para consultarla después.",
    defaultBadge: "CARRUSEL",
    accentColor: "#2B4BD6",
    bgColor: "#F6F1E7",
    textColor: "#1B1A22",
  },
  {
    id: "tpl-trivia-11",
    name: "Trivia Interactiva (1:1)",
    description: "Plantilla lista para encuestas, preguntas y participación en redes.",
    category: "redes",
    tags: ["trivias", "redes"],
    width: 1080,
    height: 1080,
    formatLabel: "1:1 · 1080×1080",
    defaultHeadline: "¿Cuál es la respuesta correcta?",
    defaultSubtitle: "A) Opción uno  ·  B) Opción dos  ·  C) Opción tres",
    defaultBadge: "TRIVIA",
    accentColor: "#16A34A",
    bgColor: "#0F3B46",
    textColor: "#FFFFFF",
  },
  {
    id: "tpl-blog-og-1200x630",
    name: "Portada Blog / OG Web (1200×630)",
    description: "Imagen destacada optimizada para SEO, artículos de blog y vista previa al compartir.",
    category: "blog",
    tags: ["blog", "noticias"],
    width: 1200,
    height: 630,
    formatLabel: "OG · 1200×630",
    defaultHeadline: "Guía editorial completa para tu audiencia",
    defaultSubtitle: "Publicado hoy · Lectura de 4 min",
    defaultBadge: "ARTÍCULO",
    accentColor: "#E8452C",
    bgColor: "#121318",
    textColor: "#FFFFFF",
  },
  {
    id: "tpl-yt-thumb-1280x720",
    name: "Miniatura YouTube Impacto (16:9)",
    description: "Composición de lectura rápida para alto CTR en YouTube.",
    category: "blog",
    tags: ["blog", "video", "noticias"],
    width: 1280,
    height: 720,
    formatLabel: "YT · 1280×720",
    defaultHeadline: "LO QUE NADIE TE CONTÓ",
    defaultSubtitle: "EXPLICADO FÁCIL",
    defaultBadge: "NUEVO",
    accentColor: "#F2B632",
    bgColor: "#18181B",
    textColor: "#FFFFFF",
  },
  {
    id: "tpl-x-card-1200x675",
    name: "Tarjeta X / Twitter (16:9)",
    description: "Gráfico informativo compacto para hilos y noticias rápidas en X.",
    category: "redes",
    tags: ["noticias", "redes"],
    width: 1200,
    height: 675,
    formatLabel: "X · 1200×675",
    defaultHeadline: "Resumen en un solo vistazo",
    defaultSubtitle: "Datos verificados y actualizados al minuto.",
    defaultBadge: "DATO",
    accentColor: "#3B82F6",
    bgColor: "#0B1120",
    textColor: "#FFFFFF",
  },
];

export function buildProjectFromMcpTemplate(
  templateId: string,
  overrides: {
    title?: string;
    headline?: string;
    subtitle?: string;
    badge?: string;
    accentColor?: string;
    bgColor?: string;
    ecosystemId?: string;
    channel?: EcosystemChannelKey;
  } = {}
): StudioProject | null {
  const tpl = MCP_TEMPLATES.find((t) => t.id === templateId);
  if (!tpl) return null;

  const accent = overrides.accentColor || tpl.accentColor;
  const bg = overrides.bgColor || tpl.bgColor;
  const fg = tpl.textColor;
  const headline = overrides.headline || tpl.defaultHeadline;
  const subtitle = overrides.subtitle || tpl.defaultSubtitle;
  const badge = overrides.badge || tpl.defaultBadge;
  const isVertical = tpl.height > tpl.width;
  const pad = Math.round(tpl.width * 0.08);
  const now = Date.now();

  const makeSlide = (
    name: string,
    slideBadge: string,
    slideHeadline: string,
    slideSub: string,
    duration = 5
  ) => {
    const scene = makeBlankScene({ kind: "solid", color: bg }, duration);
    scene.name = name;
    scene.transition = tpl.category === "video" ? "flash" : "fade";
    scene.transitionDuration = 0.4;
    if (tpl.category === "video") {
      scene.overlay = "progress-bar";
      scene.effect = "vignette";
      scene.colorFilter = "news-cool";
    }

    const barH = Math.max(10, Math.round(tpl.height * 0.012));
    scene.elements.push(
      makeShape("rect", {
        name: "Barra acento",
        x: 0,
        y: 0,
        w: tpl.width,
        h: barH,
        fill: { kind: "solid", color: accent },
      }),
      makeShape("badge", {
        name: "Etiqueta fondo",
        x: pad,
        y: Math.round(tpl.height * (isVertical ? 0.24 : 0.16)),
        w: Math.round(tpl.width * (isVertical ? 0.34 : 0.2)),
        h: Math.round(Math.min(tpl.width, tpl.height) * 0.068),
        fill: { kind: "solid", color: accent },
        radius: 999,
      }),
      makeText({
        text: slideBadge,
        name: "Etiqueta texto",
        fontFamily: "Oswald",
        fontSize: Math.round(Math.min(tpl.width, tpl.height) * 0.03),
        fontWeight: 700,
        uppercase: true,
        color: "#FFFFFF",
        align: "center",
        x: pad,
        y: Math.round(tpl.height * (isVertical ? 0.252 : 0.172)),
        w: Math.round(tpl.width * (isVertical ? 0.34 : 0.2)),
        h: Math.round(Math.min(tpl.width, tpl.height) * 0.05),
      }),
      makeText({
        text: slideHeadline,
        name: "Titular",
        fontFamily: tpl.category === "video" ? "Anton" : "Bricolage Grotesque",
        fontSize: Math.round(Math.min(tpl.width, tpl.height) * (isVertical ? 0.088 : 0.095)),
        fontWeight: 800,
        lineHeight: 1.05,
        color: fg,
        align: "left",
        x: pad,
        y: Math.round(tpl.height * (isVertical ? 0.34 : 0.3)),
        w: tpl.width - pad * 2,
        h: Math.round(tpl.height * 0.28),
        animationIn: tpl.category === "video" ? "slide-up" : "none",
      }),
      makeText({
        text: slideSub,
        name: "Subtítulo",
        fontFamily: "DM Sans",
        fontSize: Math.round(Math.min(tpl.width, tpl.height) * (isVertical ? 0.042 : 0.04)),
        fontWeight: 500,
        lineHeight: 1.32,
        color: fg,
        opacity: 0.84,
        align: "left",
        x: pad,
        y: Math.round(tpl.height * (isVertical ? 0.62 : 0.66)),
        w: tpl.width - pad * 2,
        h: Math.round(tpl.height * 0.18),
        animationIn: tpl.category === "video" ? "fade" : "none",
      })
    );

    return scene;
  };

  const scenes =
    tpl.id === "tpl-carousel-45"
      ? [
          makeSlide("Portada", badge, headline, "Desliza para ver los puntos →", 4),
          makeSlide("Punto 1", "01 / 02", "Contexto principal", "Explica aquí la idea clave en pocas líneas.", 4),
          makeSlide("Cierre", "FINAL", "Guarda y comparte", subtitle, 4),
        ]
      : tpl.category === "video"
        ? [
            makeSlide("Gancho", badge, headline, subtitle, 4),
            makeSlide("Desarrollo", "CLAVE", "Contexto y datos", "Edita este texto o genera subtítulos virales desde FX Video.", 5),
          ]
        : [makeSlide("Portada", badge, headline, subtitle, 4)];

  return {
    id: newId(),
    title: overrides.title || tpl.name,
    category: tpl.category,
    ecosystemId: overrides.ecosystemId,
    channel: overrides.channel,
    width: tpl.width,
    height: tpl.height,
    createdAt: now,
    updatedAt: now,
    scenes,
    audioTracks: [],
  };
}
