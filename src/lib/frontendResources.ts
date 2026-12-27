export type FrontendResourceCategory =
  | "blocks"
  | "icons"
  | "fonts"
  | "colors"
  | "illustrations"
  | "motion"
  | "js"
  | "emails"
  | "tools";

export type LicenseTier = "opensource" | "free-commercial" | "freemium";

export interface FrontendResource {
  id: string;
  name: string;
  url: string;
  category: FrontendResourceCategory;
  region: string;
  license: string;
  licenseTier: LicenseTier;
  description: string;
  bestFor: string;
  stackTags: string[];
}

export const FRONTEND_RESOURCE_CATEGORIES: {
  id: FrontendResourceCategory;
  label: string;
}[] = [
  { id: "blocks", label: "Bloques HTML / CSS / Tailwind" },
  { id: "icons", label: "Iconos SVG" },
  { id: "fonts", label: "Fuentes y Tipografía" },
  { id: "colors", label: "Colores y Gradientes" },
  { id: "illustrations", label: "Ilustraciones Vectoriales" },
  { id: "motion", label: "Animaciones CSS" },
  { id: "js", label: "Librerías JS Ligeras" },
  { id: "emails", label: "Emails y Documentos PDF" },
  { id: "tools", label: "Generadores y Práctica" },
];

/**
 * Verified free & open-source frontend development resources worldwide.
 * All URLs point to official primary domains.
 */
export const FRONTEND_RESOURCES: FrontendResource[] = [
  // ---- Bloques HTML / CSS / Tailwind ----
  {
    id: "flowbite",
    name: "Flowbite",
    url: "https://flowbite.com",
    category: "blocks",
    region: "Europa / Global",
    license: "MIT (núcleo abierto)",
    licenseTier: "opensource",
    description:
      "Biblioteca enorme de bloques de marketing, navbars, footers, formularios, modales y tablas en HTML + Tailwind CSS con JS vanilla.",
    bestFor: "Landings, SaaS, WordPress y Django/Laravel",
    stackTags: ["HTML", "Tailwind", "Vanilla JS"],
  },
  {
    id: "preline",
    name: "Preline UI",
    url: "https://preline.co",
    category: "blocks",
    region: "Global",
    license: "MIT (nivel gratuito)",
    licenseTier: "opensource",
    description:
      "Secciones de nivel empresarial, layouts de aplicaciones, shells de dashboard y plugins accesibles mapeados a Tailwind CSS.",
    bestFor: "Dashboards, portales B2B y formularios complejos",
    stackTags: ["HTML", "Tailwind", "React", "Vue"],
  },
  {
    id: "daisyui",
    name: "daisyUI",
    url: "https://daisyui.com",
    category: "blocks",
    region: "Global (Open Source)",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "La librería de componentes más popular para Tailwind CSS: agrega clases semánticas limpias (btn, card, modal) y más de 30 temas listos.",
    bestFor: "Prototipado rápido con HTML limpio en cualquier framework",
    stackTags: ["CSS puro", "Tailwind v4", "Multi-tema"],
  },
  {
    id: "hyperui",
    name: "HyperUI",
    url: "https://www.hyperui.dev",
    category: "blocks",
    region: "Reino Unido",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Bloques listos para copiar y pegar organizados en Marketing, E-commerce y Application UI sin dependencias extra.",
    bestFor: "Secciones rápidas de tiendas y landings",
    stackTags: ["HTML", "Tailwind"],
  },
  {
    id: "merakiui",
    name: "Meraki UI",
    url: "https://merakiui.com",
    category: "blocks",
    region: "Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Componentes responsivos en Tailwind CSS con soporte nativo para modo oscuro y diseño RTL (derecha a izquierda).",
    bestFor: "Sitios multilingües, auth y tarjetas limpias",
    stackTags: ["HTML", "Tailwind", "Dark Mode", "RTL"],
  },
  {
    id: "tailblocks",
    name: "Tailblocks",
    url: "https://tailblocks.cc",
    category: "blocks",
    region: "Global (Open Source)",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Colección clásica de más de 60 bloques copy-paste (heroes, precios, contacto, pasos, testimonios) con selector de color y tema oscuro.",
    bestFor: "Armar una landing completa en minutos",
    stackTags: ["HTML", "Tailwind"],
  },
  {
    id: "mambaui",
    name: "Mamba UI",
    url: "https://mambaui.com",
    category: "blocks",
    region: "Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Más de 150 bloques de construcción y plantillas en HTML, Vue y React con paletas claro/oscuro listas.",
    bestFor: "Páginas corporativas, blogs y login screens",
    stackTags: ["HTML", "Tailwind", "Vue", "React"],
  },
  {
    id: "floatui",
    name: "Float UI",
    url: "https://floatui.com",
    category: "blocks",
    region: "Global",
    license: "MIT (uso comercial gratis)",
    licenseTier: "opensource",
    description:
      "Componentes modernos y plantillas de sitios web minimalistas optimizados para startups y productos digitales.",
    bestFor: "Landings SaaS, navbars y tablas limpias",
    stackTags: ["HTML", "React", "Vue", "Tailwind"],
  },
  {
    id: "sailboatui",
    name: "Sailboat UI",
    url: "https://sailboatui.com",
    category: "blocks",
    region: "Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Más de 150 componentes UI modernos combinando Tailwind CSS con ejemplos interactivos en Alpine.js.",
    bestFor: "Apps web con poca complejidad JS",
    stackTags: ["HTML", "Tailwind", "Alpine.js"],
  },
  {
    id: "flyonui",
    name: "FlyonUI",
    url: "https://flyonui.com",
    category: "blocks",
    region: "Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Componentes semánticos para Tailwind CSS con plugins JavaScript integrados (tabs, tooltips, acordiones, modales).",
    bestFor: "Interfaces interactivas sin React",
    stackTags: ["HTML", "Tailwind", "JS Plugins"],
  },
  {
    id: "kutty",
    name: "Kutty",
    url: "https://kutty.netlify.app",
    category: "blocks",
    region: "Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Plugin ligero para aplicaciones web accesibles con HTML semántico y reactividad mediante Alpine.js.",
    bestFor: "Aplicaciones web y páginas de acceso",
    stackTags: ["HTML", "Tailwind", "Alpine.js"],
  },
  {
    id: "tabler",
    name: "Tabler Dashboard",
    url: "https://tabler.io",
    category: "blocks",
    region: "Polonia / Europa",
    license: "MIT (núcleo abierto)",
    licenseTier: "opensource",
    description:
      "Plantilla premium open-source para paneles de administración y SaaS construida sobre HTML5 y Bootstrap 5.",
    bestFor: "Admin panels, CRM y analítica",
    stackTags: ["HTML", "Bootstrap 5", "Dashboard"],
  },
  {
    id: "picocss",
    name: "Pico CSS",
    url: "https://picocss.com",
    category: "blocks",
    region: "Francia / Europa",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Framework CSS minimalista que estiliza automáticamente etiquetas HTML nativas con modo claro y oscuro sin llenar el código de clases.",
    bestFor: "MVPs, documentación y formularios semánticos",
    stackTags: ["HTML5", "CSS puro"],
  },
  {
    id: "openprops",
    name: "Open Props",
    url: "https://open-props.style",
    category: "blocks",
    region: "EE. UU.",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Tokens CSS sub-atómicos basados en variables nativas (colores, sombras, tipografía, gradientes, animaciones y radios).",
    bestFor: "Sistemas de diseño en CSS puro",
    stackTags: ["CSS Variables", "Design Tokens"],
  },
  {
    id: "uiverse",
    name: "Uiverse",
    url: "https://uiverse.io",
    category: "blocks",
    region: "Comunidad Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "El mayor catálogo comunitario de micro-elementos UI (botones, loaders, cards, switches, checkboxes) en CSS puro o Tailwind.",
    bestFor: "Micro-interacciones, botones y efectos creativos",
    stackTags: ["CSS puro", "Tailwind", "HTML"],
  },
  {
    id: "shadcn",
    name: "shadcn/ui",
    url: "https://ui.shadcn.com",
    category: "blocks",
    region: "EE. UU. / Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Componentes accesibles de código copiable que viven dentro de tu propio repositorio; control total sobre estilos y lógica.",
    bestFor: "Proyectos React / Next.js / Vite",
    stackTags: ["React", "Tailwind", "Radix"],
  },
  {
    id: "21stdev",
    name: "21st.dev",
    url: "https://21st.dev",
    category: "blocks",
    region: "Comunidad Global",
    license: "MIT (componentes comunitarios)",
    licenseTier: "opensource",
    description:
      "Registro abierto de bloques modernos y secciones animadas creadas por la comunidad para flujos React y Tailwind.",
    bestFor: "Secciones modernas de producto e inspiración UI",
    stackTags: ["React", "Tailwind", "Registry"],
  },

  // ---- Iconos SVG ----
  {
    id: "lucide",
    name: "Lucide Icons",
    url: "https://lucide.dev",
    category: "icons",
    region: "Comunidad Global",
    license: "ISC / MIT",
    licenseTier: "opensource",
    description:
      "Más de 1,500 iconos SVG consistentes y nítidos (fork activo de Feather Icons), ideales para UI web, dashboards y apps.",
    bestFor: "Cualquier proyecto HTML, React, Vue o Svelte",
    stackTags: ["SVG", "CDN", "NPM"],
  },
  {
    id: "tabler-icons",
    name: "Tabler Icons",
    url: "https://tabler.io/icons",
    category: "icons",
    region: "Polonia / Europa",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Más de 5,000 iconos SVG gratuitos en cuadrícula de 24×24 con grosor de trazo ajustable.",
    bestFor: "Interfaces densas y apps SaaS",
    stackTags: ["SVG", "Webfont", "React"],
  },
  {
    id: "heroicons",
    name: "Heroicons",
    url: "https://heroicons.com",
    category: "icons",
    region: "Canadá / Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Iconos SVG diseñados a mano por los creadores de Tailwind CSS en variantes outline, solid y mini.",
    bestFor: "Interfaces minimalistas con Tailwind",
    stackTags: ["SVG", "Tailwind", "React/Vue"],
  },
  {
    id: "phosphor",
    name: "Phosphor Icons",
    url: "https://phosphoricons.com",
    category: "icons",
    region: "EE. UU. / Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Familia de iconos ultra flexible con 6 pesos visuales: Thin, Light, Regular, Bold, Fill y Duotone.",
    bestFor: "Apps con identidad visual expresiva",
    stackTags: ["SVG", "6 Pesos", "HTML/JS"],
  },
  {
    id: "simpleicons",
    name: "Simple Icons",
    url: "https://simpleicons.org",
    category: "icons",
    region: "Global (Open Source)",
    license: "CC0 (Dominio Público)",
    licenseTier: "opensource",
    description:
      "Logos vectoriales SVG de marcas tecnológicas, redes sociales, métodos de pago y herramientas dev.",
    bestFor: "Botones de login social, footers e integraciones",
    stackTags: ["SVG", "Logos", "CC0"],
  },
  {
    id: "svgrepo",
    name: "SVG Repo",
    url: "https://www.svgrepo.com",
    category: "icons",
    region: "Global",
    license: "Variada por icono (CC0 / MIT / CC)",
    licenseTier: "free-commercial",
    description:
      "Buscador masivo de miles de vectores e iconos SVG editables; permite revisar la licencia exacta de cada recurso.",
    bestFor: "Iconos temáticos, nichos específicos y e-commerce",
    stackTags: ["SVG", "Editor", "Descarga directa"],
  },

  // ---- Fuentes y Tipografía ----
  {
    id: "google-fonts",
    name: "Google Fonts",
    url: "https://fonts.google.com",
    category: "fonts",
    region: "Global",
    license: "OFL / Apache-2.0",
    licenseTier: "opensource",
    description:
      "Estándar mundial de tipografías web abiertas con soporte para múltiples alfabetos y embebido en una sola línea.",
    bestFor: "Todos los proyectos web y landings",
    stackTags: ["WOFF2", "CDN", "Variable Fonts"],
  },
  {
    id: "fontshare",
    name: "Fontshare",
    url: "https://www.fontshare.com",
    category: "fonts",
    region: "India / Global",
    license: "Gratis uso comercial (ITF)",
    licenseTier: "free-commercial",
    description:
      "Servicio gratuito de tipografías de calidad de estudio (Satoshi, Clash Display, General Sans, Cabinet Grotesk) creadas por Indian Type Foundry.",
    bestFor: "Titulares modernos y sitios diferenciados",
    stackTags: ["Display", "Sans", "Comercial gratis"],
  },
  {
    id: "fontsource",
    name: "Fontsource",
    url: "https://fontsource.org",
    category: "fonts",
    region: "Global (Open Source)",
    license: "MIT / OFL",
    licenseTier: "opensource",
    description:
      "Auto-hospeda Google Fonts y otras fuentes abiertas como paquetes locales para máxima velocidad y privacidad sin CDN externo.",
    bestFor: "Apps en producción, GDPR y performance",
    stackTags: ["Self-host", "NPM", "WOFF2"],
  },
  {
    id: "font-squirrel",
    name: "Font Squirrel",
    url: "https://www.fontsquirrel.com",
    category: "fonts",
    region: "EE. UU. / Global",
    license: "Uso comercial gratis (por fuente)",
    licenseTier: "free-commercial",
    description:
      "Fuentes seleccionadas para uso comercial con generador integrado de Webfonts (TTF/OTF a WOFF2).",
    bestFor: "Conversión de fuentes y proyectos de marca",
    stackTags: ["Webfont Generator", "OTF/WOFF2"],
  },

  // ---- Colores y Gradientes ----
  {
    id: "coolors",
    name: "Coolors",
    url: "https://coolors.co",
    category: "colors",
    region: "Italia / Europa",
    license: "Freemium",
    licenseTier: "freemium",
    description:
      "Generador ultrarrápido de paletas de color con bloqueo de tonos, verificador de contraste y exportación a CSS/Tailwind.",
    bestFor: "Definir la paleta de una marca o landing",
    stackTags: ["Paletas", "Contraste", "Export CSS"],
  },
  {
    id: "colorhunt",
    name: "Color Hunt",
    url: "https://colorhunt.co",
    category: "colors",
    region: "Global",
    license: "Gratis / Abierto",
    licenseTier: "free-commercial",
    description:
      "Miles de combinaciones de 4 colores curadas diariamente por diseñadores de todo el mundo.",
    bestFor: "Inspiración rápida por estado de ánimo",
    stackTags: ["Paletas", "HEX", "Tendencias"],
  },
  {
    id: "cssgradient",
    name: "CSS Gradient",
    url: "https://cssgradient.io",
    category: "colors",
    region: "Global",
    license: "Gratis",
    licenseTier: "free-commercial",
    description:
      "Generador visual gratuito de gradientes lineales y radiales con código CSS limpio listo para copiar.",
    bestFor: "Fondos hero, botones y overlays",
    stackTags: ["CSS", "Gradientes"],
  },
  {
    id: "uigradients",
    name: "uiGradients",
    url: "https://uigradients.com",
    category: "colors",
    region: "Global (Open Source)",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Colección estática de gradientes curados por la comunidad con copia de CSS en un clic.",
    bestFor: "Fondos elegantes de tarjetas y secciones",
    stackTags: ["CSS", "Open Source"],
  },
  {
    id: "realtimecolors",
    name: "Realtime Colors",
    url: "https://www.realtimecolors.com",
    category: "colors",
    region: "Global",
    license: "Gratis",
    licenseTier: "free-commercial",
    description:
      "Previsualiza cualquier paleta de colores y pareja tipográfica directamente sobre un diseño de web real en vivo.",
    bestFor: "Validar contraste y armonía antes de programar",
    stackTags: ["Preview vivo", "Tipografía", "Export"],
  },
  {
    id: "haikei",
    name: "Haikei",
    url: "https://haikei.app",
    category: "colors",
    region: "Global",
    license: "Freemium",
    licenseTier: "freemium",
    description:
      "Generador web de fondos SVG únicos: ondas, blobs, gradientes mesh, capas geométricas y picos.",
    bestFor: "Separadores de sección y fondos ligeros SVG",
    stackTags: ["SVG", "Ondas", "Patterns"],
  },
  {
    id: "svgbackgrounds",
    name: "SVG Backgrounds",
    url: "https://www.svgbackgrounds.com",
    category: "colors",
    region: "EE. UU. / Global",
    license: "Freemium (básicos gratis CC BY)",
    licenseTier: "freemium",
    description:
      "Patrones geométricos SVG escalables y personalizables que se pegan directo como background-image en CSS.",
    bestFor: "Texturas sutiles de hero y login",
    stackTags: ["SVG", "CSS Background"],
  },

  // ---- Ilustraciones Vectoriales ----
  {
    id: "undraw",
    name: "unDraw",
    url: "https://undraw.co",
    category: "illustrations",
    region: "Grecia / Europa",
    license: "Gratis comercial (sin atribución)",
    licenseTier: "free-commercial",
    description:
      "Biblioteca de ilustraciones SVG/PNG donde puedes cambiar el color principal en vivo para adaptarlo a tu marca.",
    bestFor: "Empty states, onboarding y secciones explicativas",
    stackTags: ["SVG", "PNG", "Color custom"],
  },
  {
    id: "storyset",
    name: "Storyset",
    url: "https://storyset.com",
    category: "illustrations",
    region: "España / Europa",
    license: "Gratis con atribución (Freemium)",
    licenseTier: "freemium",
    description:
      "Ilustraciones vectoriales personalizables y animables que permiten ocultar capas y exportar SVG o código animado.",
    bestFor: "Presentaciones, landing pages y apps educativas",
    stackTags: ["SVG", "Animación", "Capas"],
  },

  // ---- Animaciones CSS ----
  {
    id: "animista",
    name: "Animista",
    url: "https://animista.net",
    category: "motion",
    region: "Europa / Global",
    license: "Gratis",
    licenseTier: "free-commercial",
    description:
      "Playground interactivo para probar y copiar solo los @keyframes CSS que necesitas (entradas, salidas, texto, fondos).",
    bestFor: "Micro-animaciones sin librerías pesadas",
    stackTags: ["CSS Keyframes", "Sin JS"],
  },
  {
    id: "animatecss",
    name: "Animate.css",
    url: "https://animate.style",
    category: "motion",
    region: "Brasil / Global",
    license: "Hippocratic License (Open Source)",
    licenseTier: "opensource",
    description:
      "Librería clásica de animaciones CSS listas para usar mediante clases utilitarias en HTML.",
    bestFor: "Transiciones rápidas en landings y banners",
    stackTags: ["CSS", "CDN", "NPM"],
  },

  // ---- Librerías JS Ligeras ----
  {
    id: "alpinejs",
    name: "Alpine.js",
    url: "https://alpinejs.dev",
    category: "js",
    region: "EE. UU. / Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Reactividad declarativa mínima directamente en tu HTML (modales, dropdowns, tabs, carritos) en ~15 kB.",
    bestFor: "Dar vida a bloques HTML sin compiladores",
    stackTags: ["HTML", "JavaScript", "Ligera"],
  },
  {
    id: "htmx",
    name: "HTMX",
    url: "https://htmx.org",
    category: "js",
    region: "EE. UU. / Global",
    license: "BSD 2-Clause",
    licenseTier: "opensource",
    description:
      "Habilita AJAX, transiciones CSS, WebSockets y Server-Sent Events usando solo atributos HTML.",
    bestFor: "Apps rápidas renderizadas en servidor",
    stackTags: ["HTML", "Hypermedia", "BSD"],
  },

  // ---- Emails y Documentos PDF ----
  {
    id: "mjml",
    name: "MJML",
    url: "https://mjml.io",
    category: "emails",
    region: "Francia / Europa",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Lenguaje semántico que compila a HTML responsivo compatible con Gmail, Outlook y Apple Mail sin pelear con tablas anidadas.",
    bestFor: "Emails transaccionales y newsletters complejos",
    stackTags: ["Email HTML", "Responsive", "MIT"],
  },
  {
    id: "react-email",
    name: "React Email",
    url: "https://react.email",
    category: "emails",
    region: "EE. UU. / Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Componentes modernos de email creados por Resend con TypeScript, vista previa local y exportación a HTML listo para envío.",
    bestFor: "Recibos, facturas y correos en apps SaaS",
    stackTags: ["React", "TypeScript", "Email"],
  },
  {
    id: "maizzle",
    name: "Maizzle",
    url: "https://maizzle.com",
    category: "emails",
    region: "Rumanía / Europa",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Framework de desarrollo de emails HTML usando Tailwind CSS con inlining automático y optimización para producción.",
    bestFor: "Equipos que ya trabajan con Tailwind CSS",
    stackTags: ["Tailwind", "Email HTML", "Node.js"],
  },
  {
    id: "cerberus-email",
    name: "Cerberus",
    url: "https://www.tedgoas.com/projects/cerberus/",
    category: "emails",
    region: "EE. UU.",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Plantillas HTML de correo ultra-resistentes y probadas en los clientes más difíciles (incluyendo Outlook antiguo).",
    bestFor: "Plantillas base rápidas sin build tools",
    stackTags: ["HTML", "Tablas Email", "MIT"],
  },
  {
    id: "foundation-emails",
    name: "Foundation for Emails",
    url: "https://get.foundation/emails.html",
    category: "emails",
    region: "EE. UU. / Global",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Framework clásico open-source con sistema de grillas responsivas y plantillas para recibos, alertas y boletines.",
    bestFor: "E-commerce y correos corporativos",
    stackTags: ["Inky", "Sass", "Email HTML"],
  },
  {
    id: "caniemail",
    name: "Can I email",
    url: "https://www.caniemail.com",
    category: "emails",
    region: "Francia / Europa",
    license: "Gratis (referencia abierta)",
    licenseTier: "opensource",
    description:
      "Tabla de compatibilidad CSS y HTML en decenas de clientes de correo (equivalente a Can I use para email).",
    bestFor: "Verificar soporte antes de enviar campañas",
    stackTags: ["Compatibilidad", "Referencia"],
  },
  {
    id: "pagedjs",
    name: "Paged.js",
    url: "https://pagedjs.org",
    category: "emails",
    region: "Global (Open Source)",
    license: "MIT",
    licenseTier: "opensource",
    description:
      "Librería CSS de paginación para convertir HTML directamente en presupuestos, facturas, catálogos y libros listos para imprimir o PDF.",
    bestFor: "Cotizaciones, invoices y reportes PDF",
    stackTags: ["Print CSS", "PDF", "HTML5"],
  },

  // ---- Generadores y Práctica ----
  {
    id: "layoutit-grid",
    name: "Layoutit! CSS Grid",
    url: "https://grid.layoutit.com",
    category: "tools",
    region: "Argentina / LatAm",
    license: "MIT (Open Source)",
    licenseTier: "opensource",
    description:
      "Constructor visual interactivo de CSS Grid que genera el código HTML y CSS limpio al instante.",
    bestFor: "Diseñar Bento grids y layouts complejos",
    stackTags: ["CSS Grid", "Visual", "Export"],
  },
  {
    id: "css-box-shadow",
    name: "CSS Box Shadow Examples",
    url: "https://getcssscan.com/css-box-shadow-examples",
    category: "tools",
    region: "Global",
    license: "Gratis",
    licenseTier: "free-commercial",
    description:
      "Colección de más de 90 sombras CSS modernas listas para copiar y elevar tarjetas, modales y botones.",
    bestFor: "Profundidad limpia sin bordes duros",
    stackTags: ["CSS", "Elevación", "UI"],
  },
  {
    id: "glassmorphism-gen",
    name: "Glassmorphism Generator",
    url: "https://css.glass",
    category: "tools",
    region: "Global",
    license: "Gratis",
    licenseTier: "free-commercial",
    description:
      "Generador rápido de estilos frosted glass (backdrop-filter blur, opacidad y borde sutil) para CSS.",
    bestFor: "Navbars flotantes, login cards y overlays",
    stackTags: ["CSS", "Backdrop Blur"],
  },
  {
    id: "frontendmentor",
    name: "Frontend Mentor",
    url: "https://www.frontendmentor.io",
    category: "tools",
    region: "Reino Unido / Global",
    license: "Freemium (muchos retos gratis)",
    licenseTier: "freemium",
    description:
      "Plataforma mundial de retos frontend reales con diseños profesionales para practicar HTML, CSS y JS.",
    bestFor: "Portafolio, práctica real y revisión comunitaria",
    stackTags: ["Retos", "UI/UX", "Comunidad"],
  },
  {
    id: "dribbble",
    name: "Dribbble",
    url: "https://dribbble.com",
    category: "tools",
    region: "Global",
    license: "Inspiración gratuita",
    licenseTier: "freemium",
    description:
      "Galería global de referencia para explorar dirección de arte, micro-interacciones y layouts web.",
    bestFor: "Moodboards y referencias visuales",
    stackTags: ["Inspiración", "Diseño UI"],
  },
  {
    id: "behance",
    name: "Behance",
    url: "https://www.behance.net",
    category: "tools",
    region: "Global",
    license: "Inspiración gratuita",
    licenseTier: "freemium",
    description:
      "Casos de estudio completos de diseño web, branding y tiendas online creados por agencias de todo el mundo.",
    bestFor: "Ver sistemas de diseño completos",
    stackTags: ["Portafolios", "Branding"],
  },
];
