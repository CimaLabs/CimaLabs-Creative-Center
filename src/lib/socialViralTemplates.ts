import {
  DEFAULT_SHADOW,
  makeImage,
  makeShape,
  makeText,
  newId,
  type ProjectCategory,
  type Scene,
  type SceneEffectType,
  type SceneOverlayType,
  type StudioProject,
  type TemplateTag,
  type TransitionType,
} from "./types";

export const CREATOR_STOCK_PHOTOS = [
  {
    src: "/src/assets/images/tpl_fitness_drop_1798390957494.jpg",
    label: "Fitness Bottle & Bandas",
    ratio: 4 / 3,
    group: "ecommerce",
  },
  {
    src: "/src/assets/images/tpl_food_viral_1798390959043.jpg",
    label: "Burger Gourmet Viral",
    ratio: 4 / 3,
    group: "editorial",
  },
  {
    src: "/src/assets/images/tpl_viral_sports_1798390958162.jpg",
    label: "Estadio Fútbol Nocturno",
    ratio: 16 / 9,
    group: "noticias",
  },
  {
    src: "/src/assets/images/tpl_saas_webapp_1798390958748.jpg",
    label: "Agencia Web & Laptop",
    ratio: 16 / 9,
    group: "editorial",
  },
  {
    src: "/src/assets/images/tpl_tiktok_creator_1798390958995.jpg",
    label: "Creador Podcast TikTok",
    ratio: 3 / 4,
    group: "editorial",
  },
  {
    src: "/src/assets/images/tpl_cosmetic_drop_1798390958863.jpg",
    label: "Crema Facial Minimal",
    ratio: 1,
    group: "ecommerce",
  },
] as const;

export type ExpandedTemplate = {
  id: string;
  name: string;
  category: ProjectCategory;
  tag: TemplateTag;
  formatLabel: string;
  width: number;
  height: number;
  build: () => StudioProject;
};

// Local bundled visual library (all verified files in /src/assets/images/)
const P = {
  creator: "/src/assets/images/tpl_tiktok_creator_1798390958995.jpg",
  fitness: "/src/assets/images/tpl_fitness_drop_1798390957494.jpg",
  food: "/src/assets/images/tpl_food_viral_1798390959043.jpg",
  sports: "/src/assets/images/tpl_viral_sports_1798390958162.jpg",
  webapp: "/src/assets/images/tpl_saas_webapp_1798390958748.jpg",
  cosmetic: "/src/assets/images/tpl_cosmetic_drop_1798390958863.jpg",
  studioSerum: "/src/assets/images/lab_product_studio_1798356732482.jpg",
  ugcWoman: "/src/assets/images/lab_ugc_lifestyle_1798356731951.jpg",
  fashion: "/src/assets/images/lab_editorial_fashion_1798356732803.jpg",
  macroWatch: "/src/assets/images/lab_macro_luxury_1798356732580.jpg",
  cinemaCar: "/src/assets/images/lab_cinema_action_1798356733170.jpg",
  newsStudio: "/src/assets/images/lab_news_broadcast_1798356733687.jpg",
  newsVert: "/src/assets/images/news_vertical_studio_1798311702646.jpg",
  newsDesk: "/src/assets/images/news_horizontal_desk_1798311702992.jpg",
  newsPress: "/src/assets/images/news_press_conference_1798311703970.jpg",
  newsCity: "/src/assets/images/news_city_skyline_1798311704037.jpg",
  newsTech: "/src/assets/images/news_tech_innovation_1798311703569.jpg",
  newsEcon: "/src/assets/images/news_economy_portrait_1798311719772.jpg",
  newsNight: "/src/assets/images/news_breaking_night_1798311721225.jpg",
  headphones: "/src/assets/images/ecom_headphones_hero_1798318850388.jpg",
  serum: "/src/assets/images/ecom_skincare_serum_1798318850288.jpg",
  sneaker: "/src/assets/images/ecom_sneaker_promo_1798318851180.jpg",
  watch: "/src/assets/images/ecom_smartwatch_banner_1798318851492.jpg",
  coffee: "/src/assets/images/ecom_home_gadget_1798318851644.jpg",
  unboxing: "/src/assets/images/ecom_unboxing_flatlay_1798318852196.jpg",
  lamp: "/src/assets/images/ecom_lamp_desk_1798318864880.jpg",
  beautyKit: "/src/assets/images/ecom_beauty_flatlay_1798318864966.jpg",
  brunch: "/src/assets/images/stock_editorial_brunch_1798306119701.jpg",
  workspace: "/src/assets/images/stock_blog_workspace_1798306119831.jpg",
  sunset: "/src/assets/images/stock_reel_sunset_coast_1798306120460.jpg",
  ceramics: "/src/assets/images/stock_botanical_ceramics_1798306120053.jpg",
  minimal: "/src/assets/images/stock_minimal_product_1798306120119.jpg",
};

function baseProject(
  title: string,
  category: ProjectCategory,
  width: number,
  height: number,
  scenes: Scene[]
): StudioProject {
  const now = Date.now();
  return {
    id: newId(),
    title,
    category,
    width,
    height,
    createdAt: now,
    updatedAt: now,
    scenes,
    audioTracks: [],
  };
}

interface PosterSpec {
  id: string;
  name: string;
  category: ProjectCategory;
  tag: TemplateTag;
  w: number;
  h: number;
  formatLabel: string;
  photo: string;
  bg: string;
  accent: string;
  kicker: string;
  headline: string;
  sub: string;
  cta?: string;
  align?: "left" | "center";
  layout?: "scrim-bottom" | "split-top" | "editorial-card" | "breaking-bar" | "center-hero" | "clean-left";
  extraFont?: string;
  scrimOpacity?: number;
  overlay?: SceneOverlayType;
  effect?: SceneEffectType;
  colorFilter?: string;
}

function buildPosterScene(spec: PosterSpec): Scene {
  const { w, h, photo, bg, accent, kicker, headline, sub, cta, align = "left" } = spec;
  const isVert = h > w * 1.15;
  const isWide = w > h * 1.28;
  const padX = Math.round(w * (isWide ? 0.06 : 0.075));
  const layout = spec.layout || "scrim-bottom";
  const fontDisplay = spec.extraFont || "Bricolage Grotesque";
  const elements: Scene["elements"] = [];

  const titleSize = Math.round(
    Math.min(w, h) * (isVert ? 0.076 : isWide ? 0.088 : 0.074)
  );
  const subSize = Math.max(20, Math.round(titleSize * 0.36));
  const kickSize = Math.max(16, Math.round(Math.min(w, h) * (isVert ? 0.026 : 0.024)));

  if (layout === "split-top") {
    const imgH = Math.round(h * 0.56);
    elements.push(
      makeImage({
        name: "Foto principal",
        src: photo,
        x: 0,
        y: 0,
        w,
        h: imgH,
        fit: "cover",
        animationIn: spec.category === "video" ? "ken-burns" : "none",
        animationDuration: 4,
      }),
      makeShape("rect", {
        name: "Separador acento",
        x: 0,
        y: imgH - 8,
        w,
        h: 12,
        fill: { kind: "solid", color: accent },
      }),
      makeText({
        name: "Etiqueta",
        text: kicker.toUpperCase(),
        x: padX,
        y: imgH + Math.round(h * 0.045),
        w: w - padX * 2,
        h: Math.round(kickSize * 1.8),
        fontFamily: "JetBrains Mono",
        fontSize: kickSize,
        fontWeight: 700,
        color: accent,
        letterSpacing: 2,
        align,
      }),
      makeText({
        name: "Titular",
        text: headline,
        x: padX,
        y: imgH + Math.round(h * 0.095),
        w: w - padX * 2,
        h: Math.round(titleSize * 2.8),
        fontFamily: fontDisplay,
        fontSize: titleSize,
        fontWeight: 800,
        color: "#FFFFFF",
        lineHeight: 1.06,
        align,
        animationIn: spec.category === "video" ? "slide-up" : "none",
      }),
      makeText({
        name: "Subtítulo",
        text: sub,
        x: padX,
        y: imgH + Math.round(h * 0.255),
        w: w - padX * 2,
        h: Math.round(subSize * 3.2),
        fontFamily: "DM Sans",
        fontSize: subSize,
        fontWeight: 500,
        color: "rgba(255,255,255,0.8)",
        lineHeight: 1.32,
        align,
      })
    );
  } else if (layout === "breaking-bar") {
    elements.push(
      makeImage({
        name: "Fondo noticia",
        src: photo,
        x: 0,
        y: 0,
        w,
        h,
        fit: "cover",
        animationIn: spec.category === "video" ? "zoom-in" : "none",
        animationDuration: 4,
      }),
      makeShape("rect", {
        name: "Velo oscuro",
        x: 0,
        y: 0,
        w,
        h,
        fill: {
          kind: "gradient",
          from: "rgba(10,12,18,0.38)",
          to: "rgba(8,10,16,0.92)",
          angle: 180,
        },
        opacity: 0.96,
      }),
      makeShape("rect", {
        name: "Banda alerta",
        x: 0,
        y: isVert ? Math.round(h * 0.56) : Math.round(h * 0.54),
        w,
        h: Math.round(kickSize * 2.7),
        fill: { kind: "solid", color: accent },
      }),
      makeText({
        name: "Kicker alerta",
        text: kicker.toUpperCase(),
        x: padX,
        y: (isVert ? Math.round(h * 0.56) : Math.round(h * 0.54)) + Math.round(kickSize * 0.55),
        w: w - padX * 2,
        h: Math.round(kickSize * 1.6),
        fontFamily: "JetBrains Mono",
        fontSize: kickSize,
        fontWeight: 800,
        color: "#FFFFFF",
        letterSpacing: 2.2,
      }),
      makeText({
        name: "Titular noticia",
        text: headline,
        x: padX,
        y: (isVert ? Math.round(h * 0.56) : Math.round(h * 0.54)) + Math.round(kickSize * 3.4),
        w: w - padX * 2,
        h: Math.round(titleSize * 2.9),
        fontFamily: fontDisplay,
        fontSize: Math.round(titleSize * 0.92),
        fontWeight: 800,
        color: "#FFFFFF",
        lineHeight: 1.06,
        shadow: { ...DEFAULT_SHADOW, enabled: true, color: "rgba(0,0,0,0.65)", blur: 16, y: 4 },
      }),
      makeText({
        name: "Resumen",
        text: sub,
        x: padX,
        y: isVert ? Math.round(h * 0.80) : Math.round(h * 0.83),
        w: w - padX * 2,
        h: Math.round(subSize * 2.8),
        fontFamily: "DM Sans",
        fontSize: subSize,
        fontWeight: 500,
        color: "rgba(255,255,255,0.85)",
        lineHeight: 1.3,
      })
    );
  } else if (layout === "editorial-card") {
    elements.push(
      makeImage({
        name: "Imagen editorial",
        src: photo,
        x: 0,
        y: 0,
        w,
        h,
        fit: "cover",
      }),
      makeShape("rect", {
        name: "Panel editorial",
        x: padX,
        y: Math.round(h * (isVert ? 0.52 : 0.44)),
        w: w - padX * 2,
        h: Math.round(h * (isVert ? 0.40 : 0.48)),
        radius: 24,
        fill: { kind: "solid", color: bg },
        opacity: 0.95,
      }),
      makeShape("rect", {
        name: "Acento línea",
        x: padX + 38,
        y: Math.round(h * (isVert ? 0.52 : 0.44)) + 36,
        w: 72,
        h: 7,
        radius: 99,
        fill: { kind: "solid", color: accent },
      }),
      makeText({
        name: "Categoría",
        text: kicker.toUpperCase(),
        x: padX + 38,
        y: Math.round(h * (isVert ? 0.52 : 0.44)) + 58,
        w: w - padX * 2 - 76,
        h: Math.round(kickSize * 1.7),
        fontFamily: "JetBrains Mono",
        fontSize: kickSize,
        fontWeight: 700,
        color: accent,
        letterSpacing: 1.8,
      }),
      makeText({
        name: "Titular",
        text: headline,
        x: padX + 38,
        y: Math.round(h * (isVert ? 0.52 : 0.44)) + 104,
        w: w - padX * 2 - 76,
        h: Math.round(titleSize * 2.6),
        fontFamily: fontDisplay,
        fontSize: Math.round(titleSize * 0.85),
        fontWeight: 800,
        color: bg === "#FAF7F2" || bg === "#F6F1E7" ? "#14151A" : "#FFFFFF",
        lineHeight: 1.08,
      }),
      makeText({
        name: "Descripción",
        text: sub,
        x: padX + 38,
        y: Math.round(h * (isVert ? 0.78 : 0.75)),
        w: w - padX * 2 - 76,
        h: Math.round(subSize * 2.8),
        fontFamily: "DM Sans",
        fontSize: subSize,
        fontWeight: 500,
        color: bg === "#FAF7F2" || bg === "#F6F1E7" ? "#4A4E59" : "rgba(255,255,255,0.8)",
        lineHeight: 1.32,
      })
    );
  } else if (layout === "clean-left") {
    const imgW = Math.round(w * 0.46);
    elements.push(
      makeImage({
        name: "Foto derecha",
        src: photo,
        x: w - imgW,
        y: 0,
        w: imgW,
        h,
        fit: "cover",
      }),
      makeShape("rect", {
        name: "Degradado unión",
        x: w - imgW - 40,
        y: 0,
        w: 180,
        h,
        fill: { kind: "gradient", from: bg, to: "rgba(0,0,0,0)", angle: 90 },
      }),
      makeShape("rect", {
        name: "Barra acento",
        x: padX,
        y: Math.round(h * 0.16),
        w: 76,
        h: 8,
        radius: 99,
        fill: { kind: "solid", color: accent },
      }),
      makeText({
        name: "Kicker",
        text: kicker.toUpperCase(),
        x: padX,
        y: Math.round(h * 0.21),
        w: Math.round(w * 0.46),
        h: Math.round(kickSize * 1.8),
        fontFamily: "JetBrains Mono",
        fontSize: kickSize,
        fontWeight: 700,
        color: accent,
        letterSpacing: 1.8,
      }),
      makeText({
        name: "Titular web",
        text: headline,
        x: padX,
        y: Math.round(h * 0.27),
        w: Math.round(w * 0.50),
        h: Math.round(titleSize * 2.8),
        fontFamily: fontDisplay,
        fontSize: Math.round(titleSize * 0.9),
        fontWeight: 800,
        color: bg === "#FAF7F2" || bg === "#F6F1E7" ? "#121318" : "#FFFFFF",
        lineHeight: 1.05,
      }),
      makeText({
        name: "Subtítulo web",
        text: sub,
        x: padX,
        y: Math.round(h * 0.58),
        w: Math.round(w * 0.46),
        h: Math.round(subSize * 3.0),
        fontFamily: "DM Sans",
        fontSize: subSize,
        fontWeight: 500,
        color: bg === "#FAF7F2" || bg === "#F6F1E7" ? "#4B505C" : "rgba(255,255,255,0.8)",
        lineHeight: 1.38,
      })
    );
    if (cta) {
      elements.push(
        makeText({
          name: "Botón CTA",
          text: cta,
          x: padX,
          y: Math.round(h * 0.77),
          w: Math.min(440, Math.round(cta.length * subSize * 0.78 + 64)),
          h: Math.round(subSize * 2.4),
          fontFamily: "DM Sans",
          fontSize: Math.max(18, Math.round(subSize * 0.9)),
          fontWeight: 700,
          color: "#121318",
          align: "center",
          bgEnabled: true,
          bgColor: accent,
          bgPadding: 14,
          bgRadius: 999,
        })
      );
    }
  } else if (layout === "center-hero") {
    elements.push(
      makeImage({
        name: "Fondo hero",
        src: photo,
        x: 0,
        y: 0,
        w,
        h,
        fit: "cover",
        animationIn: spec.category === "video" ? "ken-burns" : "none",
        animationDuration: 4,
      }),
      makeShape("rect", {
        name: "Velo centrado",
        x: 0,
        y: 0,
        w,
        h,
        fill: { kind: "solid", color: "#0B0C10" },
        opacity: spec.scrimOpacity ?? 0.62,
      }),
      makeText({
        name: "Kicker",
        text: kicker.toUpperCase(),
        x: padX,
        y: Math.round(h * 0.29),
        w: w - padX * 2,
        h: Math.round(kickSize * 1.8),
        fontFamily: "JetBrains Mono",
        fontSize: kickSize,
        fontWeight: 700,
        color: accent,
        letterSpacing: 2.5,
        align: "center",
      }),
      makeText({
        name: "Titular centrado",
        text: headline,
        x: padX,
        y: Math.round(h * 0.36),
        w: w - padX * 2,
        h: Math.round(titleSize * 2.9),
        fontFamily: fontDisplay,
        fontSize: titleSize,
        fontWeight: 800,
        color: "#FFFFFF",
        lineHeight: 1.05,
        align: "center",
        shadow: { ...DEFAULT_SHADOW, enabled: true, color: "rgba(0,0,0,0.6)", blur: 18, y: 6 },
      }),
      makeText({
        name: "Subtítulo centrado",
        text: sub,
        x: Math.round(w * 0.14),
        y: Math.round(h * 0.62),
        w: Math.round(w * 0.72),
        h: Math.round(subSize * 2.8),
        fontFamily: "DM Sans",
        fontSize: subSize,
        fontWeight: 500,
        color: "rgba(255,255,255,0.85)",
        lineHeight: 1.35,
        align: "center",
      })
    );
    if (cta) {
      const cw = Math.min(460, Math.round(cta.length * subSize * 0.8 + 68));
      elements.push(
        makeText({
          name: "Botón",
          text: cta,
          x: Math.round((w - cw) / 2),
          y: Math.round(h * 0.76),
          w: cw,
          h: Math.round(subSize * 2.4),
          fontFamily: "DM Sans",
          fontSize: Math.max(18, Math.round(subSize * 0.9)),
          fontWeight: 700,
          color: "#121318",
          align: "center",
          bgEnabled: true,
          bgColor: accent,
          bgPadding: 14,
          bgRadius: 999,
        })
      );
    }
  } else {
    // scrim-bottom (default viral social style)
    elements.push(
      makeImage({
        name: "Fondo visual",
        src: photo,
        x: 0,
        y: 0,
        w,
        h,
        fit: "cover",
        animationIn: spec.category === "video" ? "ken-burns" : "none",
        animationDuration: 4.5,
      }),
      makeShape("rect", {
        name: "Degradado contraste",
        x: 0,
        y: 0,
        w,
        h,
        fill: {
          kind: "gradient",
          from: isWide ? "rgba(8,10,15,0.86)" : "rgba(8,10,15,0.18)",
          to: isWide ? "rgba(8,10,15,0.18)" : "rgba(8,10,15,0.92)",
          angle: isWide ? 90 : 180,
        },
        opacity: 0.96,
      }),
      makeShape("rect", {
        name: "Indicador superior",
        x: padX,
        y: Math.round(h * (isVert ? 0.50 : isWide ? 0.20 : 0.44)),
        w: 76,
        h: 7,
        radius: 99,
        fill: { kind: "solid", color: accent },
      }),
      makeText({
        name: "Etiqueta",
        text: kicker.toUpperCase(),
        x: padX,
        y: Math.round(h * (isVert ? 0.53 : isWide ? 0.25 : 0.48)),
        w: Math.round(w * (isWide ? 0.62 : 0.85)),
        h: Math.round(kickSize * 1.7),
        fontFamily: "JetBrains Mono",
        fontSize: kickSize,
        fontWeight: 700,
        color: accent,
        letterSpacing: 2,
        align,
      }),
      makeText({
        name: "Titular",
        text: headline,
        x: padX,
        y: Math.round(h * (isVert ? 0.57 : isWide ? 0.32 : 0.53)),
        w: Math.round(w * (isWide ? 0.64 : 0.85)),
        h: Math.round(titleSize * 2.9),
        fontFamily: fontDisplay,
        fontSize: titleSize,
        fontWeight: 800,
        color: "#FFFFFF",
        lineHeight: 1.05,
        align,
        shadow: { ...DEFAULT_SHADOW, enabled: true, color: "rgba(0,0,0,0.65)", blur: 18, y: 6 },
        animationIn: spec.category === "video" ? "pop" : "none",
      }),
      makeText({
        name: "Subtítulo",
        text: sub,
        x: padX,
        y: Math.round(h * (isVert ? 0.77 : isWide ? 0.66 : 0.74)),
        w: Math.round(w * (isWide ? 0.56 : 0.84)),
        h: Math.round(subSize * 3.0),
        fontFamily: "DM Sans",
        fontSize: subSize,
        fontWeight: 500,
        color: "rgba(255,255,255,0.86)",
        lineHeight: 1.32,
        align,
      })
    );
    if (cta) {
      const cw = Math.min(Math.round(w * 0.62), Math.round(cta.length * subSize * 0.76 + 64));
      elements.push(
        makeText({
          name: "CTA",
          text: cta,
          x: align === "center" ? Math.round((w - cw) / 2) : padX,
          y: Math.round(h * (isVert ? 0.86 : isWide ? 0.80 : 0.84)),
          w: cw,
          h: Math.round(subSize * 2.3),
          fontFamily: "DM Sans",
          fontSize: Math.max(18, Math.round(subSize * 0.88)),
          fontWeight: 700,
          color: "#121318",
          align: "center",
          bgEnabled: true,
          bgColor: accent,
          bgPadding: 12,
          bgRadius: 999,
        })
      );
    }
  }

  return {
    id: newId(),
    name: spec.name,
    duration: spec.category === "video" ? 4.5 : 4,
    background: { kind: "solid", color: bg },
    transition: spec.category === "video" ? "fade" : "none",
    transitionDuration: 0.4,
    effect: spec.effect || "none",
    overlay: spec.overlay || (spec.category === "video" ? "progress-bar" : "none"),
    colorFilter: spec.colorFilter || "normal",
    elements,
  };
}

function makePoster(spec: PosterSpec): ExpandedTemplate {
  return {
    id: spec.id,
    name: spec.name,
    category: spec.category,
    tag: spec.tag,
    formatLabel: spec.formatLabel,
    width: spec.w,
    height: spec.h,
    build: () =>
      baseProject(spec.name, spec.category, spec.w, spec.h, [buildPosterScene(spec)]),
  };
}

function makeMultiPage(
  id: string,
  name: string,
  category: ProjectCategory,
  tag: TemplateTag,
  formatLabel: string,
  w: number,
  h: number,
  pages: Array<{
    slideName: string;
    photo: string;
    bg: string;
    accent: string;
    kicker: string;
    headline: string;
    sub: string;
    cta?: string;
    layout?: PosterSpec["layout"];
    duration?: number;
    transition?: TransitionType;
    overlay?: SceneOverlayType;
  }>
): ExpandedTemplate {
  return {
    id,
    name,
    category,
    tag,
    formatLabel,
    width: w,
    height: h,
    build: () =>
      baseProject(
        name,
        category,
        w,
        h,
        pages.map((pg, idx) => ({
          ...buildPosterScene({
            id: `${id}-${idx}`,
            name: pg.slideName,
            category,
            tag,
            w,
            h,
            formatLabel,
            photo: pg.photo,
            bg: pg.bg,
            accent: pg.accent,
            kicker: pg.kicker,
            headline: pg.headline,
            sub: pg.sub,
            cta: pg.cta,
            layout: pg.layout || "scrim-bottom",
            overlay: pg.overlay,
          }),
          duration: pg.duration ?? (category === "video" ? 3.5 : 4),
          transition: pg.transition ?? (category === "video" ? "slide-left" : "none"),
        }))
      ),
  };
}

/* ============================================================================
 * 1. TIKTOK PACK (20 Plantillas)
 * ========================================================================== */
const TIKTOK_SPECS: ExpandedTemplate[] = [
  makeMultiPage(
    "tt-hook-3esc",
    "TikTok · Hook Viral + Prueba + CTA (3 esc.)",
    "video",
    "tiktok",
    "9:16 · 3 esc.",
    1080,
    1920,
    [
      { slideName: "1. Hook 3s", photo: P.creator, bg: "#0D0E12", accent: "#E8452C", kicker: "Para de scrollear", headline: "3 errores que frenan tus ventas", sub: "El #2 lo comete casi todo el mundo.", duration: 3, transition: "zoom" },
      { slideName: "2. Valor", photo: P.webapp, bg: "#111318", accent: "#F2B632", kicker: "Dato clave", headline: "Tu oferta necesita un gancho visual", sub: "Cambia la portada en los primeros 1.5 segundos.", duration: 4, transition: "slide-left" },
      { slideName: "3. Cierre CTA", photo: P.creator, bg: "#0D0E12", accent: "#16A34A", kicker: "Guárdalo", headline: "Comenta GUÍA y te la envío", sub: "Sígueme para más formatos listos.", cta: "Seguir cuenta", duration: 3.5, transition: "fade" },
    ]
  ),
  makePoster({ id: "tt-pov-creator", name: "TikTok · POV Creador Podcast", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.creator, bg: "#0E1015", accent: "#F2B632", kicker: "POV: Empezaste hoy", headline: "Lo que nadie te cuenta de crecer en redes", sub: "Guarda este clip antes de publicar tu próximo video.", layout: "scrim-bottom", overlay: "progress-bar" }),
  makePoster({ id: "tt-ranking-top5", name: "TikTok · Top 5 Viral Ranking", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.newsTech, bg: "#0F1117", accent: "#E8452C", kicker: "Top 5 · 2026", headline: "Las 5 apps que sí ahorran horas", sub: "La número 1 reemplaza tres suscripciones.", layout: "split-top", overlay: "progress-bar" }),
  makePoster({ id: "tt-green-news", name: "TikTok · Pantalla Verde Noticia", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.newsNight, bg: "#0A0C12", accent: "#DC2626", kicker: "Reacción en vivo", headline: "Acaba de cambiar el algoritmo otra vez", sub: "Esto significa para tus próximas publicaciones.", layout: "breaking-bar", overlay: "rec-live" }),
  makePoster({ id: "tt-storytime", name: "TikTok · Storytime Portada", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.ugcWoman, bg: "#141210", accent: "#F2B632", kicker: "Storytime · Parte 1", headline: "Cómo pasé de 0 a 10K en 30 días", sub: "Sin pagar anuncios el primer mes.", layout: "scrim-bottom" }),
  makePoster({ id: "tt-myth-fact", name: "TikTok · Mito vs Realidad", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.fitness, bg: "#101216", accent: "#22C55E", kicker: "Mito vs Realidad", headline: "No necesitas equipo caro para grabar bien", sub: "La luz natural de ventana cambia todo.", layout: "editorial-card" }),
  makePoster({ id: "tt-food-review", name: "TikTok · Review Comida Viral", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.food, bg: "#120F0D", accent: "#F59E0B", kicker: "Probando el lugar #1", headline: "¿Vale la pena esta burger de $12?", sub: "Calificación real: textura, sabor y precio.", cta: "Ver ubicación", layout: "scrim-bottom" }),
  makePoster({ id: "tt-qa-reply", name: "TikTok · Respuesta a Comentario", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.creator, bg: "#11131A", accent: "#3B82F6", kicker: "Respondiendo a @seguidor", headline: "¿Qué herramienta usas para editar rápido?", sub: "Te enseño el flujo exacto en 15 segundos.", layout: "editorial-card" }),
  makePoster({ id: "tt-unboxing-fast", name: "TikTok · Unboxing Express", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.unboxing, bg: "#141210", accent: "#E8452C", kicker: "ASMR Unboxing", headline: "Me llegó el pedido viral del mes", sub: "Calidad real vs foto del anuncio.", cta: "Link en bio", layout: "scrim-bottom" }),
  makePoster({ id: "tt-opinion-hot", name: "TikTok · Opinión Polémica", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.fashion, bg: "#0E0E12", accent: "#E8452C", kicker: "Opinión impopular", headline: "Publicar todos los días ya no basta", sub: "La retención en el segundo 2 manda.", layout: "center-hero" }),
  makePoster({ id: "tt-tutorial-3step", name: "TikTok · Tutorial en 3 Pasos", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.workspace, bg: "#111318", accent: "#F2B632", kicker: "Mini tutorial", headline: "Diseña 10 posts en 5 minutos", sub: "Paso 1: plantilla · Paso 2: titular · Paso 3: exportar.", layout: "split-top" }),
  makePoster({ id: "tt-day-life", name: "TikTok · Un Día Conmigo", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.sunset, bg: "#141216", accent: "#F59E0B", kicker: "Vlog diario", headline: "6:00 AM · Rutina de creador digital", sub: "Café, guiones, grabación y entrega de pedidos.", layout: "scrim-bottom" }),
  makePoster({ id: "tt-fitness-tip", name: "TikTok · Tip Fitness Viral", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.fitness, bg: "#0E1114", accent: "#22C55E", kicker: "Reto 7 días", headline: "El accesorio que mejoró mi entreno", sub: "Fácil de llevar y listo en casa.", cta: "Ver rutina", layout: "scrim-bottom" }),
  makePoster({ id: "tt-tech-hack", name: "TikTok · Truco Tech / IA", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.newsTech, bg: "#0D1017", accent: "#38BDF8", kicker: "Hack secreto", headline: "Convierte cualquier idea en guión listo", sub: "Ahorra 2 horas cada día en tu canal.", layout: "scrim-bottom" }),
  makePoster({ id: "tt-compare-split", name: "TikTok · Antes vs Después", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.studioSerum, bg: "#14110E", accent: "#F2B632", kicker: "Resultado real", headline: "Día 1 vs Día 14 de uso diario", sub: "La constancia sí se nota en cámara.", layout: "split-top" }),
  makePoster({ id: "tt-luxury-reveal", name: "TikTok · Reveal Producto Lujo", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.macroWatch, bg: "#090A0D", accent: "#D4A373", kicker: "Detalle macro", headline: "Hecho para durar toda la vida", sub: "Titanio cepillado y cristal zafiro.", layout: "center-hero" }),
  makePoster({ id: "tt-checklist-viral", name: "TikTok · Checklist Viral", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.coffee, bg: "#111316", accent: "#E8452C", kicker: "Antes de lanzar", headline: "Revisa estos 4 puntos clave", sub: "Gancho visual, ritmo, subtítulos y CTA.", layout: "editorial-card" }),
  makePoster({ id: "tt-cinema-quote", name: "TikTok · Clip Cine Motivacional", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.cinemaCar, bg: "#0B0E14", accent: "#F2B632", kicker: "Enfoque diario", headline: "Construye en silencio, muestra resultados", sub: "Disciplina sobre motivación.", layout: "center-hero", effect: "film-grain" }),
  makePoster({ id: "tt-sports-clip", name: "TikTok · Clip Deportivo Viral", category: "video", tag: "tiktok", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.sports, bg: "#090E0C", accent: "#22C55E", kicker: "Momento épico", headline: "La jugada que paralizó el estadio", sub: "Minuto 90+3 · Análisis rápido.", layout: "scrim-bottom" }),
  makeMultiPage(
    "tt-mini-vlog",
    "TikTok · Mini Serie 3 Partes",
    "video",
    "tiktok",
    "9:16 · 3 esc.",
    1080,
    1920,
    [
      { slideName: "Inicio", photo: P.brunch, bg: "#131110", accent: "#F2B632", kicker: "Capítulo 1", headline: "Cómo organizo mis marcas", sub: "Gestionando 5 cuentas a la vez.", duration: 3.5 },
      { slideName: "Proceso", photo: P.webapp, bg: "#101218", accent: "#38BDF8", kicker: "Capítulo 2", headline: "Un banco único de plantillas", sub: "Solo cambio titular, color y foto.", duration: 4 },
      { slideName: "Resultado", photo: P.creator, bg: "#0D0E12", accent: "#E8452C", kicker: "Capítulo 3", headline: "Consistencia sin quemarte", sub: "Guarda este flujo para tu equipo.", cta: "Ver más tips", duration: 3.5 },
    ]
  ),
];

/* ============================================================================
 * 2. INSTAGRAM PACK (20 Plantillas)
 * ========================================================================== */
const INSTAGRAM_SPECS: ExpandedTemplate[] = [
  makeMultiPage(
    "ig-carousel-edu",
    "IG · Carrusel Educativo Viral (4 págs.)",
    "redes",
    "instagram",
    "Carrusel 4:5 · 4 págs.",
    1080,
    1350,
    [
      { slideName: "Portada", photo: P.webapp, bg: "#101218", accent: "#F2B632", kicker: "Desliza →", headline: "5 claves para multiplicar tu alcance", sub: "Guía práctica para creadores y tiendas." },
      { slideName: "Paso 1", photo: P.creator, bg: "#121318", accent: "#E8452C", kicker: "01 / Visual", headline: "Domina los primeros 3 segundos", sub: "Usa contraste alto y un titular corto.", layout: "editorial-card" },
      { slideName: "Paso 2", photo: P.workspace, bg: "#121318", accent: "#38BDF8", kicker: "02 / Retención", headline: "Promete un resultado concreto", sub: "Evita intros largas y ve directo al valor.", layout: "editorial-card" },
      { slideName: "Cierre", photo: P.cosmetic, bg: "#141210", accent: "#22C55E", kicker: "Guarda este post", headline: "¿Cuál aplicarás hoy?", sub: "Comparte con tu socio o equipo creativo.", cta: "Seguir ahora" },
    ]
  ),
  makePoster({ id: "ig-feed-editorial", name: "IG · Post Editorial Moda 4:5", category: "redes", tag: "instagram", w: 1080, h: 1350, formatLabel: "Feed 4:5", photo: P.fashion, bg: "#14110E", accent: "#D4A373", kicker: "Nueva colección", headline: "Minimalismo que nunca pasa de moda", sub: "Línea otoño disponible en tienda online.", cta: "Explorar lookbook", layout: "scrim-bottom" }),
  makePoster({ id: "ig-feed-quote", name: "IG · Frase / Cita Minimalista", category: "redes", tag: "instagram", w: 1080, h: 1080, formatLabel: "Post 1:1", photo: P.ceramics, bg: "#FAF7F2", accent: "#E8452C", kicker: "Nota del día", headline: "La claridad vende más que el ruido", sub: "Menos adornos, mejor mensaje.", layout: "editorial-card" }),
  makePoster({ id: "ig-feed-stat", name: "IG · Dato / Estadística Clave", category: "redes", tag: "instagram", w: 1080, h: 1350, formatLabel: "Feed 4:5", photo: P.newsCity, bg: "#0E1218", accent: "#38BDF8", kicker: "Reporte semanal", headline: "+72% de clics con portadas claras", sub: "Comparativa de campañas en formato vertical.", layout: "split-top" }),
  makePoster({ id: "ig-story-poll", name: "IG · Historia Encuesta Rápida", category: "redes", tag: "instagram", w: 1080, h: 1920, formatLabel: "Story 9:16", photo: P.brunch, bg: "#151210", accent: "#F2B632", kicker: "Tu opinión cuenta", headline: "¿Qué prefieres ver esta semana?", sub: "A) Tutorial paso a paso   ·   B) Plantillas gratis", layout: "center-hero" }),
  makePoster({ id: "ig-story-promo", name: "IG · Historia Flash Sale", category: "redes", tag: "instagram", w: 1080, h: 1920, formatLabel: "Story 9:16", photo: P.cosmetic, bg: "#141210", accent: "#E8452C", kicker: "Solo 24 horas", headline: "20% OFF en toda la tienda", sub: "Usa el código SPARK20 al finalizar.", cta: "Comprar con descuento", layout: "scrim-bottom" }),
  makePoster({ id: "ig-story-countdown", name: "IG · Historia Cuenta Regresiva", category: "redes", tag: "instagram", w: 1080, h: 1920, formatLabel: "Story 9:16", photo: P.macroWatch, bg: "#0A0B0E", accent: "#F2B632", kicker: "Lanzamiento oficial", headline: "Faltan pocas horas para el drop", sub: "Activa el recordatorio para acceso anticipado.", layout: "center-hero" }),
  makePoster({ id: "ig-story-qa", name: "IG · Historia Caja de Preguntas", category: "redes", tag: "instagram", w: 1080, h: 1920, formatLabel: "Story 9:16", photo: P.ugcWoman, bg: "#15120F", accent: "#D4A373", kicker: "Pregúntame lo que sea", headline: "Resuelvo tus dudas hoy", sub: "Diseño, redes, tiendas online o contenido.", layout: "editorial-card" }),
  makePoster({ id: "ig-story-newpost", name: "IG · Historia Nuevo Post", category: "redes", tag: "instagram", w: 1080, h: 1920, formatLabel: "Story 9:16", photo: P.studioSerum, bg: "#12100E", accent: "#E8452C", kicker: "Recién publicado", headline: "Nuevo post en el feed", sub: "Toca aquí para leer el análisis completo.", cta: "Ir a la publicación", layout: "split-top" }),
  makePoster({ id: "ig-reel-cover", name: "IG · Portada Reel Estética", category: "redes", tag: "instagram", w: 1080, h: 1920, formatLabel: "Reel 9:16", photo: P.minimal, bg: "#121215", accent: "#F2B632", kicker: "Reels · Guía", headline: "Rutina visual de 10 minutos", sub: "Todo lo que necesitas para un feed limpio.", layout: "center-hero" }),
  makePoster({ id: "ig-food-post", name: "IG · Post Restaurante Gourmet", category: "redes", tag: "instagram", w: 1080, h: 1350, formatLabel: "Feed 4:5", photo: P.food, bg: "#120F0C", accent: "#F59E0B", kicker: "Menú de fin de semana", headline: "Doble smash artesanal recién salida", sub: "Reserva tu mesa o pide a domicilio hoy.", cta: "Ordenar ahora", layout: "scrim-bottom" }),
  makePoster({ id: "ig-fitness-post", name: "IG · Post Fitness & Hábitos", category: "redes", tag: "instagram", w: 1080, h: 1350, formatLabel: "Feed 4:5", photo: P.fitness, bg: "#0E1114", accent: "#22C55E", kicker: "Entrenamiento", headline: "Constancia > Intensidad", sub: "Guarda este recordatorio para el lunes.", layout: "scrim-bottom" }),
  makePoster({ id: "ig-review-post", name: "IG · Post Reseña Cliente 5★", category: "redes", tag: "instagram", w: 1080, h: 1080, formatLabel: "Post 1:1", photo: P.beautyKit, bg: "#FAF7F2", accent: "#E8452C", kicker: "★★★★★ Verificado", headline: "“El pedido llegó perfecto en 48h”", sub: "Camila R. · Cliente verificada de nuestra tienda.", layout: "editorial-card" }),
  makePoster({ id: "ig-compare-ab", name: "IG · Comparativa Error vs Acierto", category: "redes", tag: "instagram", w: 1080, h: 1350, formatLabel: "Feed 4:5", photo: P.headphones, bg: "#111318", accent: "#F2B632", kicker: "Optimiza tus ads", headline: "Antes sin gancho vs Con estructura", sub: "Pequeños cambios en jerarquía duplican el CTR.", layout: "split-top" }),
  makePoster({ id: "ig-newsletter-promo", name: "IG · Post Invitación Newsletter", category: "redes", tag: "instagram", w: 1080, h: 1080, formatLabel: "Post 1:1", photo: P.workspace, bg: "#121318", accent: "#38BDF8", kicker: "Edición gratuita", headline: "Recibe plantillas cada semana", sub: "Directo en tu correo todos los lunes.", cta: "Suscribirme", layout: "scrim-bottom" }),
  makePoster({ id: "ig-launch-drop", name: "IG · Post Anuncio Lanzamiento", category: "redes", tag: "instagram", w: 1080, h: 1350, formatLabel: "Feed 4:5", photo: P.sneaker, bg: "#101014", accent: "#E8452C", kicker: "Edición limitada", headline: "Ya disponible en web", sub: "Stock reducido para las primeras órdenes.", cta: "Ver colección", layout: "scrim-bottom" }),
  makePoster({ id: "ig-tip-card", name: "IG · Tip Rápido del Día", category: "redes", tag: "instagram", w: 1080, h: 1080, formatLabel: "Post 1:1", photo: P.lamp, bg: "#151311", accent: "#F2B632", kicker: "Tip #14", headline: "Ilumina tu producto desde el lateral", sub: "Resalta texturas y sombras sin equipo costoso.", layout: "editorial-card" }),
  makePoster({ id: "ig-weekend-recap", name: "IG · Resumen Semanal Marca", category: "redes", tag: "instagram", w: 1080, h: 1350, formatLabel: "Feed 4:5", photo: P.sunset, bg: "#141216", accent: "#F59E0B", kicker: "Recap semanal", headline: "Lo más destacado de la semana", sub: "3 lanzamientos, 2 tutoriales y 1 sorpresa.", layout: "scrim-bottom" }),
  makeMultiPage(
    "ig-carousel-checklist",
    "IG · Carrusel Checklist Lanzamiento (3 págs.)",
    "redes",
    "instagram",
    "Carrusel 4:5 · 3 págs.",
    1080,
    1350,
    [
      { slideName: "Portada", photo: P.cosmetic, bg: "#141210", accent: "#F2B632", kicker: "Checklist", headline: "Prepara tu campaña en 3 pasos", sub: "Desliza y marca cada punto." },
      { slideName: "Visuales", photo: P.studioSerum, bg: "#12100E", accent: "#E8452C", kicker: "Paso 1 y 2", headline: "Fotos limpias + Oferta clara", sub: "Asegura contraste legible en pantallas pequeñas.", layout: "editorial-card" },
      { slideName: "Conversión", photo: P.unboxing, bg: "#101214", accent: "#22C55E", kicker: "Paso 3", headline: "Enlace directo y prueba social", sub: "Incluye reseñas reales antes del botón final.", cta: "Guardar checklist" },
    ]
  ),
  makePoster({ id: "ig-highlight-cover", name: "IG · Portada Historia Destacada", category: "redes", tag: "instagram", w: 1080, h: 1920, formatLabel: "Story 9:16", photo: P.ceramics, bg: "#141310", accent: "#D4A373", kicker: "Destacados", headline: "Catálogo", sub: "Colección permanente", layout: "center-hero" }),
];

/* ============================================================================
 * 3. CANALES DE NOTICIAS VIRALES (22 Plantillas)
 * ========================================================================== */
const VIRAL_NEWS_SPECS: ExpandedTemplate[] = [
  makePoster({ id: "vn-breaking-916", name: "Noticias · Última Hora Vertical", category: "redes", tag: "noticias", w: 1080, h: 1920, formatLabel: "Story 9:16", photo: P.newsNight, bg: "#090B10", accent: "#DC2626", kicker: "Última hora", headline: "Alerta mundial por nuevo cambio económico", sub: "Autoridades confirman medidas que entran en vigor hoy.", layout: "breaking-bar" }),
  makePoster({ id: "vn-breaking-169", name: "Noticias · Portada Breaking 16:9", category: "blog", tag: "noticias", w: 1920, h: 1080, formatLabel: "Banner 16:9", photo: P.newsStudio, bg: "#0B0E14", accent: "#DC2626", kicker: "En directo · Redacción", headline: "Todo lo que se sabe del anuncio oficial", sub: "Análisis minuto a minuto desde nuestro estudio central.", layout: "breaking-bar" }),
  makePoster({ id: "vn-sports-night", name: "Noticias · Fútbol Último Minuto", category: "redes", tag: "noticias", w: 1080, h: 1350, formatLabel: "Post 4:5", photo: P.sports, bg: "#08100C", accent: "#22C55E", kicker: "Deportes · Final", headline: "Victoria histórica en el tiempo añadido", sub: "Goles, reacciones y cómo queda la tabla ahora.", layout: "breaking-bar" }),
  makePoster({ id: "vn-sports-yt", name: "Noticias · Miniatura YouTube Deportes", category: "blog", tag: "noticias", w: 1280, h: 720, formatLabel: "YouTube 16:9", photo: P.sports, bg: "#0A0E0C", accent: "#FACC15", kicker: "Urgente fútbol", headline: "BOMBAZO EN EL MERCADO", sub: "Confirmación oficial y cifras del traspaso.", layout: "scrim-bottom" }),
  makePoster({ id: "vn-econ-alert", name: "Noticias · Alerta Economía y Bolsa", category: "redes", tag: "noticias", w: 1080, h: 1350, formatLabel: "Post 4:5", photo: P.newsEcon, bg: "#0C1016", accent: "#F59E0B", kicker: "Economía · Mercados", headline: "Dólar e inflación: qué esperar este mes", sub: "Resumen en 3 claves para cuidar tu bolsillo.", layout: "breaking-bar" }),
  makePoster({ id: "vn-tech-ai", name: "Noticias · Tecnología e IA Primicia", category: "redes", tag: "noticias", w: 1080, h: 1080, formatLabel: "Post 1:1", photo: P.newsTech, bg: "#0A0E17", accent: "#38BDF8", kicker: "Tech & Ciencia", headline: "Nuevo modelo cambia la edición creativa", sub: "Velocidad 4× superior y costos más bajos.", layout: "scrim-bottom" }),
  makePoster({ id: "vn-press-quote", name: "Noticias · Declaración Exclusiva", category: "redes", tag: "noticias", w: 1080, h: 1350, formatLabel: "Post 4:5", photo: P.newsPress, bg: "#101216", accent: "#E8452C", kicker: "Rueda de prensa", headline: "“Esta decisión marcará la próxima década”", sub: "El comunicado completo generó reacciones inmediatas.", layout: "editorial-card" }),
  makePoster({ id: "vn-city-report", name: "Noticias · Panorama Ciudad / Local", category: "redes", tag: "noticias", w: 1080, h: 1080, formatLabel: "Post 1:1", photo: P.newsCity, bg: "#0C1118", accent: "#F2B632", kicker: "Actualidad local", headline: "Nuevas obras transformarán el centro", sub: "Fechas clave, desvíos y presupuesto aprobado.", layout: "split-top" }),
  makePoster({ id: "vn-viral-trend", name: "Noticias · Tendencia Viral del Día", category: "redes", tag: "noticias", w: 1080, h: 1920, formatLabel: "Story 9:16", photo: P.cinemaCar, bg: "#0B0D12", accent: "#E8452C", kicker: "Se volvió viral", headline: "El video que ya supera 20M de vistas", sub: "Por qué todos están hablando de esto hoy.", layout: "scrim-bottom" }),
  makePoster({ id: "vn-live-desk", name: "Noticias · Cobertura Especial En Vivo", category: "blog", tag: "noticias", w: 1200, h: 630, formatLabel: "OG Web", photo: P.newsDesk, bg: "#0B0D14", accent: "#DC2626", kicker: "Cobertura en vivo", headline: "Sigue los acontecimientos minuto a minuto", sub: "Actualizaciones verificadas de última hora.", layout: "clean-left", cta: "Ver en directo" }),
  makePoster({ id: "vn-world-brief", name: "Noticias · Resumen Internacional", category: "blog", tag: "noticias", w: 1200, h: 630, formatLabel: "OG Web", photo: P.newsCity, bg: "#0E1218", accent: "#38BDF8", kicker: "Mundo hoy", headline: "Las 5 noticias globales de la mañana", sub: "Lo imprescindible en menos de 3 minutos.", layout: "clean-left" }),
  makePoster({ id: "vn-auto-news", name: "Noticias · Motor y Tecnología", category: "blog", tag: "noticias", w: 1280, h: 720, formatLabel: "YouTube 16:9", photo: P.cinemaCar, bg: "#090B0E", accent: "#F59E0B", kicker: "Especial motor", headline: "El deportivo que rompe récords", sub: "Prueba real, diseño y fecha de llegada.", layout: "scrim-bottom" }),
  makePoster({ id: "vn-food-alert", name: "Noticias · Consumo y Gastronomía", category: "redes", tag: "noticias", w: 1080, h: 1080, formatLabel: "Post 1:1", photo: P.food, bg: "#14100D", accent: "#E8452C", kicker: "Consumo", headline: "Los platos que lideran búsquedas", sub: "Así cambian los hábitos en grandes ciudades.", layout: "scrim-bottom" }),
  makePoster({ id: "vn-security-alert", name: "Noticias · Alerta Ciberseguridad", category: "redes", tag: "noticias", w: 1080, h: 1350, formatLabel: "Post 4:5", photo: P.newsNight, bg: "#0D0E14", accent: "#DC2626", kicker: "Aviso urgente", headline: "Cuidado con esta nueva estafa digital", sub: "Cómo identificar el mensaje falso en 10 segundos.", layout: "breaking-bar" }),
  makePoster({ id: "vn-health-news", name: "Noticias · Salud y Bienestar", category: "redes", tag: "noticias", w: 1080, h: 1350, formatLabel: "Post 4:5", photo: P.ugcWoman, bg: "#121412", accent: "#22C55E", kicker: "Estudio reciente", headline: "El hábito matutino que sí respalda la ciencia", sub: "Investigadores revelan resultados tras 5 años.", layout: "editorial-card" }),
  makePoster({ id: "vn-yt-explainer", name: "Noticias · Miniatura Explicador TV", category: "blog", tag: "noticias", w: 1280, h: 720, formatLabel: "YouTube 16:9", photo: P.newsStudio, bg: "#0B0D14", accent: "#F2B632", kicker: "Análisis completo", headline: "¿QUÉ PASARÁ AHORA?", sub: "Explicación simple con datos reales.", layout: "scrim-bottom" }),
  makePoster({ id: "vn-vertical-flash", name: "Noticias · Noticiero Flash 3 esc.", category: "video", tag: "noticias", w: 1080, h: 1920, formatLabel: "9:16 · 3 esc.", photo: P.newsVert, bg: "#0A0C12", accent: "#DC2626", kicker: "Flash informativo", headline: "Titular principal en 60 segundos", sub: "Desliza o reproduce para ver el resumen.", layout: "breaking-bar", overlay: "rec-live" }),
  makeMultiPage(
    "vn-daily-digest",
    "Noticias · Carrusel Resumen del Día (4 págs.)",
    "redes",
    "noticias",
    "Carrusel 4:5 · 4 págs.",
    1080,
    1350,
    [
      { slideName: "Portada", photo: P.newsStudio, bg: "#0B0E14", accent: "#DC2626", kicker: "Edición diaria", headline: "3 noticias para entender el día", sub: "Sin ruido, directo al dato." },
      { slideName: "Noticia 1", photo: P.newsEcon, bg: "#0D1016", accent: "#F59E0B", kicker: "01 · Economía", headline: "Mercados cierran con fuerte giro", sub: "Analistas anticipan semana clave.", layout: "breaking-bar" },
      { slideName: "Noticia 2", photo: P.newsTech, bg: "#0A0E17", accent: "#38BDF8", kicker: "02 · Tecnología", headline: "Lanzamiento clave en inteligencia artificial", sub: "Nuevas funciones ya disponibles para creadores.", layout: "breaking-bar" },
      { slideName: "Noticia 3", photo: P.sports, bg: "#09100C", accent: "#22C55E", kicker: "03 · Deportes", headline: "Resultados de la jornada nocturna", sub: "Así queda la clasificación.", layout: "breaking-bar" },
    ]
  ),
  makePoster({ id: "vn-number-fact", name: "Noticias · La Cifra del Día", category: "redes", tag: "noticias", w: 1080, h: 1080, formatLabel: "Post 1:1", photo: P.newsCity, bg: "#0E1117", accent: "#F2B632", kicker: "Dato oficial", headline: "14.8 millones en 24 horas", sub: "Nuevo máximo registrado en plataformas digitales.", layout: "center-hero" }),
  makePoster({ id: "vn-podcast-news", name: "Noticias · Clip Comentario Viral", category: "video", tag: "noticias", w: 1080, h: 1920, formatLabel: "Reel 9:16", photo: P.creator, bg: "#0D0E12", accent: "#DC2626", kicker: "Opinión editorial", headline: "Lo que el comunicado omitió", sub: "Escucha los 30 segundos clave.", layout: "scrim-bottom", overlay: "progress-bar" }),
  makePoster({ id: "vn-fashion-biz", name: "Noticias · Tendencias Industria Moda", category: "blog", tag: "noticias", w: 1200, h: 630, formatLabel: "OG Web", photo: P.fashion, bg: "#14110E", accent: "#D4A373", kicker: "Cultura y Negocios", headline: "Por qué las marcas apuestan por lujo silencioso", sub: "Claves comerciales detrás de la tendencia global.", layout: "clean-left" }),
  makePoster({ id: "vn-reel-breaking", name: "Noticias · Reel Alerta Nocturna", category: "video", tag: "noticias", w: 1080, h: 1920, formatLabel: "9:16 Video", photo: P.newsNight, bg: "#080A0F", accent: "#DC2626", kicker: "Alerta en desarrollo", headline: "Lo último que acaba de confirmarse", sub: "Mantente informado con nuestro canal.", layout: "breaking-bar", overlay: "rec-live" }),
];

/* ============================================================================
 * 4. PÁGINAS WEB, LANDINGS & NEGOCIOS (16 Plantillas)
 * ========================================================================== */
const WEB_LANDING_SPECS: ExpandedTemplate[] = [
  makePoster({ id: "web-agency-hero", name: "Web · Hero Agencia Creativa", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.webapp, bg: "#0F1116", accent: "#F2B632", kicker: "Estudio digital", headline: "Diseñamos marcas que convierten", sub: "Estrategia visual, sitios web y campañas para cuentas en crecimiento.", cta: "Agendar llamada", layout: "clean-left" }),
  makePoster({ id: "web-saas-dark", name: "Web · Landing SaaS Moderna", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.newsTech, bg: "#0A0C12", accent: "#38BDF8", kicker: "Plataforma todo en uno", headline: "Automatiza tu producción visual", sub: "Gestiona decenas de proyectos, plantillas y redes desde un solo lugar.", cta: "Probar gratis", layout: "center-hero" }),
  makePoster({ id: "web-restaurant", name: "Web · Hero Restaurante Gourmet", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.food, bg: "#120F0D", accent: "#F59E0B", kicker: "Cocina de autor", headline: "Sabores intensos, fuego real", sub: "Ingredientes locales y recetas pensadas para compartir.", cta: "Reservar mesa", layout: "scrim-bottom" }),
  makePoster({ id: "web-fitness-coach", name: "Web · Landing Coach Fitness", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.fitness, bg: "#0D1013", accent: "#22C55E", kicker: "Plan personalizado", headline: "Transforma tu físico en 12 semanas", sub: "Entrenamiento en casa o gimnasio con seguimiento semanal.", cta: "Empezar ahora", layout: "clean-left" }),
  makePoster({ id: "web-skincare-brand", name: "Web · Hero Marca Skincare", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.cosmetic, bg: "#FAF7F2", accent: "#B08968", kicker: "Cuidado botánico", headline: "Hidratación limpia cada mañana", sub: "Fórmulas ligeras probadas dermatológicamente.", cta: "Ver catálogo", layout: "clean-left" }),
  makePoster({ id: "web-course-hero", name: "Web · Hero Curso Online", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.creator, bg: "#0F1117", accent: "#E8452C", kicker: "Edición 2026", headline: "Domina contenido viral paso a paso", sub: "Más de 40 lecciones prácticas y plantillas descargables.", cta: "Inscribirme hoy", layout: "clean-left" }),
  makePoster({ id: "web-portfolio", name: "Web · Portfolio Editorial", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.fashion, bg: "#141210", accent: "#D4A373", kicker: "Dirección de arte", headline: "Proyectos seleccionados 2026", sub: "Fotografía, identidad visual y campañas digitales.", cta: "Ver trabajos", layout: "scrim-bottom" }),
  makePoster({ id: "web-podcast-hub", name: "Web · Hero Podcast / Canal", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.creator, bg: "#0C0E13", accent: "#F2B632", kicker: "Nuevo episodio semanal", headline: "Conversaciones sin filtro sobre negocio", sub: "Disponible en YouTube, Spotify y Apple Podcasts.", cta: "Escuchar último", layout: "scrim-bottom" }),
  makePoster({ id: "web-lead-ebook", name: "Web · Captura Lead / E-book", category: "blog", tag: "web", w: 1200, h: 630, formatLabel: "Banner Web", photo: P.workspace, bg: "#FAF7F2", accent: "#E8452C", kicker: "Recurso gratuito", headline: "Guía PDF: 50 ganchos que venden", sub: "Descárgala hoy y aplícala a tu próxima campaña.", cta: "Descargar guía", layout: "clean-left" }),
  makePoster({ id: "web-newsletter-box", name: "Web · Banner Newsletter", category: "blog", tag: "web", w: 1200, h: 630, formatLabel: "Banner Web", photo: P.brunch, bg: "#121318", accent: "#F2B632", kicker: "Carta semanal", headline: "Ideas accionables cada lunes", sub: "Únete a más de 8,000 creadores y fundadores.", cta: "Unirme gratis", layout: "clean-left" }),
  makePoster({ id: "web-event-webinar", name: "Web · Landing Webinar en Vivo", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.newsStudio, bg: "#0B0D14", accent: "#38BDF8", kicker: "Clase en vivo · Cupos limitados", headline: "Escala tu tienda con contenido orgánico", sub: "Jueves 7:00 PM · Incluye sesión de preguntas.", cta: "Reservar plaza", layout: "center-hero" }),
  makePoster({ id: "web-real-estate", name: "Web · Portada Inmobiliaria / Arquitectura", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.lamp, bg: "#12110E", accent: "#D4A373", kicker: "Espacios con carácter", headline: "Interiorismo y arquitectura contemporánea", sub: "Diseños listos para habitar con luz natural.", cta: "Agendar visita", layout: "scrim-bottom" }),
  makePoster({ id: "web-auto-showcase", name: "Web · Showcase Automotriz", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.cinemaCar, bg: "#090B0F", accent: "#F59E0B", kicker: "Serie especial", headline: "Ingeniería diseñada para la carretera", sub: "Descubre especificaciones, galería y prueba de manejo.", cta: "Explorar modelo", layout: "scrim-bottom" }),
  makePoster({ id: "web-travel-hero", name: "Web · Landing Viajes / Destinos", category: "blog", tag: "web", w: 1440, h: 900, formatLabel: "Web 1440×900", photo: P.sunset, bg: "#121015", accent: "#F2B632", kicker: "Escapadas 2026", headline: "Descubre tu próximo destino costero", sub: "Itinerarios curados, hoteles boutique y guías locales.", cta: "Ver paquetes", layout: "center-hero" }),
  makePoster({ id: "web-blog-feature", name: "Web · Cabecera Artículo Destacado", category: "blog", tag: "web", w: 1200, h: 630, formatLabel: "OG 1200×630", photo: P.ceramics, bg: "#FAF7F2", accent: "#16805A", kicker: "Lectura de 4 min", headline: "Cómo construir una marca memorable desde cero", sub: "Manual visual para emprendedores y pequeños estudios.", cta: "Leer artículo", layout: "clean-left" }),
  makePoster({ id: "web-cta-banner", name: "Web · Banner Cierre / Contacto", category: "blog", tag: "web", w: 1440, h: 600, formatLabel: "Sección 1440×600", photo: P.studioSerum, bg: "#111216", accent: "#E8452C", kicker: "¿Listo para empezar?", headline: "Lanza tu próximo proyecto hoy mismo", sub: "Cuéntanos tu meta y diseñamos el plan completo.", cta: "Contactar equipo", layout: "center-hero" }),
];

export const SOCIAL_VIRAL_TEMPLATES: ExpandedTemplate[] = [
  ...TIKTOK_SPECS,
  ...INSTAGRAM_SPECS,
  ...VIRAL_NEWS_SPECS,
  ...WEB_LANDING_SPECS,
];
