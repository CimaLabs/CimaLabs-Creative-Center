import {
  newId,
  type BrandKit,
  type EcosystemProject,
  type LicensedAsset,
  type MediaAsset,
  type ModelAngleSlot,
  type StudioProject,
  type UserTemplate,
  type VirtualModel,
} from "./types";

const PROJECTS_KEY = "spark_studio_projects_v1";
const USER_TEMPLATES_KEY = "spark_studio_user_templates_v1";
const MODELS_KEY = "spark_studio_models_v1";
const ECOSYSTEMS_KEY = "spark_studio_ecosystems_v1";
const LICENSED_KEY = "spark_studio_licensed_v1";
const BRAND_KEY = "spark_studio_brand_v1";
const THEME_KEY = "spark_studio_theme_v1";

const IDB_NAME = "spark_studio_media_db";
const IDB_VERSION = 1;
const STORE_BLOBS = "blobs";
const STORE_META = "meta";

const objectUrlCache = new Map<string, string>();
let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_BLOBS)) {
        db.createObjectStore(STORE_BLOBS);
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export async function saveMediaBlob(
  blob: Blob,
  meta: Omit<MediaAsset, "id" | "createdAt" | "size">
): Promise<{ asset: MediaAsset; src: string; url: string }> {
  const db = await openDb();
  const id = newId();
  const asset: MediaAsset = {
    ...meta,
    id,
    size: blob.size,
    createdAt: Date.now(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_BLOBS, STORE_META], "readwrite");
    tx.objectStore(STORE_BLOBS).put(blob, id);
    tx.objectStore(STORE_META).put(asset);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  const url = URL.createObjectURL(blob);
  const src = `indexeddb://${id}`;
  objectUrlCache.set(id, url);
  return { asset, src, url };
}

export async function getMediaBlob(id: string): Promise<Blob | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, "readonly");
    const req = tx.objectStore(STORE_BLOBS).get(id);
    req.onsuccess = () => resolve((req.result as Blob) || null);
    req.onerror = () => reject(req.error);
  });
}

export async function resolveMediaUrl(src: string): Promise<string> {
  if (!src) return "";
  if (!src.startsWith("indexeddb://")) return src;
  const id = src.slice("indexeddb://".length);
  const cached = objectUrlCache.get(id);
  if (cached) return cached;
  try {
    const blob = await getMediaBlob(id);
    if (!blob) return "";
    const url = URL.createObjectURL(blob);
    objectUrlCache.set(id, url);
    return url;
  } catch {
    return "";
  }
}

export async function listMediaAssets(): Promise<MediaAsset[]> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_META, "readonly");
      const req = tx.objectStore(STORE_META).getAll();
      req.onsuccess = () => {
        const items = (req.result as MediaAsset[]) || [];
        resolve(items.sort((a, b) => b.createdAt - a.createdAt));
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function deleteMediaAsset(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_BLOBS, STORE_META], "readwrite");
    tx.objectStore(STORE_BLOBS).delete(id);
    tx.objectStore(STORE_META).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  const cached = objectUrlCache.get(id);
  if (cached) {
    URL.revokeObjectURL(cached);
    objectUrlCache.delete(id);
  }
}

// LocalStorage for projects, brand kit, and theme
export function loadProjects(): StudioProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProjects(projects: StudioProject[]): void {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // Handle storage quota gracefully without crashing
  }
}

export function upsertProject(project: StudioProject): StudioProject[] {
  const list = loadProjects();
  const idx = list.findIndex((p) => p.id === project.id);
  const next =
    idx >= 0
      ? list.map((p, i) => (i === idx ? project : p))
      : [project, ...list];
  next.sort((a, b) => b.updatedAt - a.updatedAt);
  saveProjects(next);
  return next;
}

export function removeProject(id: string): StudioProject[] {
  const next = loadProjects().filter((p) => p.id !== id);
  saveProjects(next);
  return next;
}

export const DEFAULT_BRAND_KIT: BrandKit = {
  colors: ["#E8452C", "#F2B632", "#121318", "#F6F1E7", "#0F3B46"],
  headingFont: "Bricolage Grotesque",
  bodyFont: "DM Sans",
  logos: [],
};

export function loadBrandKit(): BrandKit {
  try {
    const raw = localStorage.getItem(BRAND_KEY);
    if (!raw) return DEFAULT_BRAND_KIT;
    return { ...DEFAULT_BRAND_KIT, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_BRAND_KIT;
  }
}

export function saveBrandKit(kit: BrandKit): void {
  try {
    localStorage.setItem(BRAND_KEY, JSON.stringify(kit));
  } catch {
    // Ignore quota issues
  }
}

export type StudioTheme = "dark" | "light";

export function loadTheme(): StudioTheme {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function saveTheme(theme: StudioTheme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export function probeImageFile(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth || 800, height: img.naturalHeight || 800 });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve({ width: 800, height: 800 });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

export function probeVideoFile(
  file: File
): Promise<{ width: number; height: number; duration: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => {
      resolve({
        width: v.videoWidth || 1080,
        height: v.videoHeight || 1920,
        duration: Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 5,
      });
      URL.revokeObjectURL(url);
    };
    v.onerror = () => {
      resolve({ width: 1080, height: 1920, duration: 5 });
      URL.revokeObjectURL(url);
    };
    v.src = url;
  });
}

export function probeAudioFile(file: File): Promise<{ duration: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const a = document.createElement("audio");
    a.preload = "metadata";
    a.onloadedmetadata = () => {
      resolve({ duration: Number.isFinite(a.duration) && a.duration > 0 ? a.duration : 10 });
      URL.revokeObjectURL(url);
    };
    a.onerror = () => {
      resolve({ duration: 10 });
      URL.revokeObjectURL(url);
    };
    a.src = url;
  });
}

export function exportProjectJson(project: StudioProject): void {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]+/gi, "-") || "proyecto"}.spark.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Ecosystem projects (Website + Facebook + Instagram + TikTok + YouTube + Twitter/X)
export function createStarterEcosystems(): EcosystemProject[] {
  const now = Date.now();
  return [
    {
      id: "eco-editorial",
      name: "Medio Editorial Principal",
      description: "Portal de noticias, artículos de blog y distribución diaria en redes sociales.",
      accentColor: "#E8452C",
      bridgeUrl: "",
      bridgeStatus: "local",
      createdAt: now,
      updatedAt: now,
      channels: {
        website: { enabled: true, handle: "miblog.com", url: "https://miblog.com" },
        facebook: { enabled: true, handle: "@medioeditorial", url: "" },
        instagram: { enabled: true, handle: "@medioeditorial", url: "" },
        tiktok: { enabled: true, handle: "@medioeditorial", url: "" },
        youtube: { enabled: true, handle: "Medio Editorial", url: "" },
        twitter: { enabled: true, handle: "@medioeditorial", url: "" },
      },
    },
    {
      id: "eco-curiosidades",
      name: "Canal Curiosidades & Trivias",
      description: "Notas virales de datos curiosos, trivias y reels educativos de formato corto.",
      accentColor: "#F2B632",
      bridgeUrl: "",
      bridgeStatus: "local",
      createdAt: now,
      updatedAt: now,
      channels: {
        website: { enabled: true, handle: "datoscuriosos.web", url: "" },
        facebook: { enabled: true, handle: "@datoscuriosos", url: "" },
        instagram: { enabled: true, handle: "@datoscuriosos", url: "" },
        tiktok: { enabled: true, handle: "@datoscuriosos", url: "" },
        youtube: { enabled: false, handle: "", url: "" },
        twitter: { enabled: true, handle: "@datoscuriosos", url: "" },
      },
    },
  ];
}

export function loadEcosystems(): EcosystemProject[] {
  try {
    const raw = localStorage.getItem(ECOSYSTEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEcosystems(list: EcosystemProject[]): void {
  try {
    localStorage.setItem(ECOSYSTEMS_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota issues
  }
}

export function upsertEcosystem(eco: EcosystemProject): EcosystemProject[] {
  const list = loadEcosystems();
  const idx = list.findIndex((e) => e.id === eco.id);
  const next = idx >= 0 ? list.map((e, i) => (i === idx ? eco : e)) : [eco, ...list];
  saveEcosystems(next);
  return next;
}

export function removeEcosystem(id: string): EcosystemProject[] {
  const next = loadEcosystems().filter((e) => e.id !== id);
  saveEcosystems(next);
  return next;
}

// Licensed image bank registry
export function loadLicensedAssets(): LicensedAsset[] {
  try {
    const raw = localStorage.getItem(LICENSED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLicensedAssets(list: LicensedAsset[]): void {
  try {
    localStorage.setItem(LICENSED_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota issues
  }
}

export function upsertLicensedAsset(item: LicensedAsset): LicensedAsset[] {
  const list = loadLicensedAssets();
  const idx = list.findIndex((a) => a.id === item.id);
  const next = idx >= 0 ? list.map((a, i) => (i === idx ? item : a)) : [item, ...list];
  saveLicensedAssets(next);
  return next;
}

export function removeLicensedAsset(id: string): LicensedAsset[] {
  const next = loadLicensedAssets().filter((a) => a.id !== id);
  saveLicensedAssets(next);
  return next;
}

// User-saved reusable templates (converted from edited images, carousels or videos)
export function loadUserTemplates(): UserTemplate[] {
  try {
    const raw = localStorage.getItem(USER_TEMPLATES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserTemplates(list: UserTemplate[]): void {
  try {
    localStorage.setItem(USER_TEMPLATES_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota issues
  }
}

export function upsertUserTemplate(tpl: UserTemplate): UserTemplate[] {
  const list = loadUserTemplates();
  const idx = list.findIndex((t) => t.id === tpl.id);
  const next = idx >= 0 ? list.map((t, i) => (i === idx ? tpl : t)) : [tpl, ...list];
  saveUserTemplates(next);
  return next;
}

export function removeUserTemplate(id: string): UserTemplate[] {
  const next = loadUserTemplates().filter((t) => t.id !== id);
  saveUserTemplates(next);
  return next;
}

// Virtual Models (Model Studio — Higgsfield / Apob-style identity pipeline)
export function buildDefaultAngles(identitySummary: string): ModelAngleSlot[] {
  const anchor = identitySummary.trim() || "same photorealistic model, identical facial structure";
  return [
    {
      key: "front",
      label: "Frontal neutra",
      hint: "Referencia principal",
      prompt: `Front-facing portrait of ${anchor}, neutral relaxed expression, eyes directly at camera, clean studio softbox lighting, light gray seamless backdrop, 85mm lens, sharp skin texture.`,
    },
    {
      key: "three-quarter-left",
      label: "3/4 izquierda",
      hint: "Volumen mejilla y nariz",
      prompt: `Three-quarter view turned left of ${anchor}, head angled 35 degrees, natural subtle expression, identical hairstyle and facial proportions, soft directional key light, neutral studio backdrop, 85mm portrait.`,
    },
    {
      key: "three-quarter-right",
      label: "3/4 derecha",
      hint: "Simetría facial",
      prompt: `Three-quarter view turned right of ${anchor}, head angled 35 degrees, identical skin tone and signature features, soft studio rim light, neutral gray backdrop, ultra-detailed raw photo.`,
    },
    {
      key: "profile-left",
      label: "Perfil izquierdo",
      hint: "Línea mandibular",
      prompt: `Strict side profile facing left of ${anchor}, clear jawline, nose bridge and ear detail, hair pulled cleanly showing neck contour, even studio light, neutral seamless background.`,
    },
    {
      key: "profile-right",
      label: "Perfil derecho",
      hint: "Contorno opuesto",
      prompt: `Strict side profile facing right of ${anchor}, matching facial silhouette and hairstyle volume, crisp editorial studio lighting, neutral studio background, photorealistic.`,
    },
    {
      key: "closeup",
      label: "Primer plano (macro)",
      hint: "Ojos, piel y textura",
      prompt: `Tight close-up headshot of ${anchor}, sharp focus on eyes and natural skin pores, micro-details preserved, soft catchlights, 105mm macro portrait lens, shallow depth of field.`,
    },
    {
      key: "full-body",
      label: "Cuerpo completo",
      hint: "Proporciones y postura",
      prompt: `Full-body standing shot of ${anchor}, relaxed confident posture, plain neutral fitted outfit for reference, head-to-toe framing, clean studio cyclorama backdrop, 50mm lens.`,
    },
    {
      key: "expression-smile",
      label: "Expresión sonrisa",
      hint: "Para Reels / Ads",
      prompt: `Medium close-up of ${anchor}, warm authentic open smile with natural eye crinkles, exact same face identity and hair, soft editorial daylight, sharp focus.`,
    },
    {
      key: "expression-serious",
      label: "Expresión editorial",
      hint: "Para Noticias / Portadas",
      prompt: `Medium close-up of ${anchor}, composed confident serious gaze, poised broadcast presenter presence, identical identity details, dramatic soft key light, 85mm lens.`,
    },
  ];
}

export function createStarterModels(): VirtualModel[] {
  const now = Date.now();
  const baseIdentity =
    "Sofía Vega, 28-year-old Latina editorial news presenter, warm olive skin with subtle freckles across nose, hazel almond eyes, shoulder-length dark chestnut layered waves, small silver hoop earrings";
  return [
    {
      id: "model-sofia-vega",
      name: "Sofía Vega",
      role: "Presentadora de noticias y editorial",
      gender: "Femenino",
      ageRange: "26–30 años",
      origin: "Latina / Mediterránea",
      faceDetails: "Óvalo facial definido, cejas naturales arqueadas, pecas sutiles en puente nasal",
      hairStyle: "Castaño oscuro ondulado por los hombros con raya lateral",
      eyes: "Avellana almendrados con mirada directa",
      bodyType: "Atlética proporcionada, 1.69 m",
      styleVibe: "Minimalismo ejecutivo, blazer estructurado, editorial limpio",
      anchorSignature: "Pecas sutiles en nariz + aretes pequeños de plata + ondas laterales",
      seedHint: "4829104",
      consistencyNotes:
        "Mantener siempre la raya lateral derecha, las pecas sutiles y los aretes pequeños de plata en todos los ángulos y escenas.",
      masterPrompt: `Photorealistic studio reference portrait of ${baseIdentity}, wearing a clean charcoal minimalist crew-neck top, facing directly at camera, calm neutral expression, soft diffused key light, light neutral gray seamless studio background, 85mm f/2.8 lens, natural skin texture with visible pores, high-resolution RAW photography.`,
      negativePrompt:
        "plastic skin, overly airbrushed, extra fingers, deformed eyes, asymmetrical pupils, heavy makeup, cartoon, 3d render, watermark, text, blurry face, changing hair color",
      angles: buildDefaultAngles(baseIdentity),
      scenes: [
        {
          id: newId(),
          title: "Estudio de noticias 9:16",
          wardrobe: "Blazer negro entallado sobre blusa marfil",
          location: "Set de noticiero moderno con pantallas azules desenfocadas",
          lighting: "Luz clave frontal suave + contraluz frío sutil",
          camera: "Plano medio corto, 50mm, f/2.0",
          imagePrompt: `Medium shot of ${baseIdentity} wearing a tailored black blazer over ivory top, standing in a modern broadcast newsroom studio with softly blurred deep blue LED screens, looking straight into camera, sharp editorial realism.`,
          videoMotionPrompt:
            "Subtle breathing, natural blinking, confident gentle hand gesture as she speaks to camera, slow 3% camera push-in over 5 seconds, steady broadcast lighting.",
        },
        {
          id: newId(),
          title: "Exteriores entrevista ciudad",
          wardrobe: "Gabardina beige clara y cuello alto gris",
          location: "Avenida urbana al atardecer con bokeh de ciudad",
          lighting: "Hora dorada natural suave lateral",
          camera: "Retrato vertical 85mm, profundidad de campo reducida",
          imagePrompt: `Vertical candid editorial portrait of ${baseIdentity} wearing a light beige trench coat over charcoal turtleneck, golden hour city avenue bokeh background, natural wind movement in hair, photorealistic RAW.`,
          videoMotionPrompt:
            "Soft breeze moving hair strands, warm smile turning toward lens, handheld gimbal micro-motion, natural golden sunlight.",
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function loadModels(): VirtualModel[] {
  try {
    const raw = localStorage.getItem(MODELS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveModels(list: VirtualModel[]): void {
  try {
    localStorage.setItem(MODELS_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota issues
  }
}

export function upsertModel(model: VirtualModel): VirtualModel[] {
  const list = loadModels();
  const idx = list.findIndex((m) => m.id === model.id);
  const next = idx >= 0 ? list.map((m, i) => (i === idx ? model : m)) : [model, ...list];
  saveModels(next);
  return next;
}

export function removeModel(id: string): VirtualModel[] {
  const next = loadModels().filter((m) => m.id !== id);
  saveModels(next);
  return next;
}

const VIDEO_LAB_KEY = "spark_studio_video_lab_v1";
const IMAGE_LAB_KEY = "spark_studio_image_lab_v1";

export function loadVideoLabJobs(): import("./types").ContentLabVideoJob[] {
  try {
    const raw = localStorage.getItem(VIDEO_LAB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveVideoLabJobs(list: import("./types").ContentLabVideoJob[]): void {
  try {
    localStorage.setItem(VIDEO_LAB_KEY, JSON.stringify(list.slice(0, 30)));
  } catch {
    // Ignore quota issues
  }
}

export function loadImageLabJobs(): import("./types").ContentLabImageJob[] {
  try {
    const raw = localStorage.getItem(IMAGE_LAB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveImageLabJobs(list: import("./types").ContentLabImageJob[]): void {
  try {
    localStorage.setItem(IMAGE_LAB_KEY, JSON.stringify(list.slice(0, 30)));
  } catch {
    // Ignore quota issues
  }
}

const VOICE_PROFILES_KEY = "spark_studio_voices_v1";
const AUDIO_AGENTS_KEY = "spark_studio_audio_agents_v1";

export const STARTER_VOICE_PROFILES: import("./types").VoiceProfile[] = [
  {
    id: "voice-kore-news",
    name: "Valentina · Noticias & Editorial",
    description: "Voz femenina clara, firme y equilibrada para informativos, blogs narrados y documentales.",
    category: "narracion",
    baseVoice: "Kore",
    language: "es-ES",
    stylePrompt: "Clear, authoritative news anchor, articulate Spanish diction, poised studio cadence",
    speed: 1,
    pitchSemitones: 0,
    warmth: true,
    createdAt: 1700000000000,
  },
  {
    id: "voice-puck-ugc",
    name: "Mateo · Reels & UGC Dinámico",
    description: "Joven, enérgico y cercano. Ideal para ganchos de TikTok, dropshipping y reviews.",
    category: "ugc",
    baseVoice: "Puck",
    language: "es-419",
    stylePrompt: "Enthusiastic young creator speaking straight to camera, energetic hook delivery, bright conversational tone",
    speed: 1.06,
    pitchSemitones: 0.5,
    warmth: false,
    createdAt: 1700000000001,
  },
  {
    id: "voice-charon-deep",
    name: "Bruno · Tráiler & Documental",
    description: "Timbre masculino profundo y cinematográfico con presencia grave de estudio.",
    category: "comercial",
    baseVoice: "Charon",
    language: "es-ES",
    stylePrompt: "Deep resonant cinematic narrator, calm dramatic pacing, rich studio microphone proximity",
    speed: 0.96,
    pitchSemitones: -1.5,
    warmth: true,
    createdAt: 1700000000002,
  },
  {
    id: "voice-zephyr-warm",
    name: "Camila · Podcast & Storytelling",
    description: "Cálida, empática y natural para entrevistas, storytelling y guías paso a paso.",
    category: "podcast",
    baseVoice: "Zephyr",
    language: "es-419",
    stylePrompt: "Warm, friendly, intimate podcast host, natural breathing and conversational phrasing",
    speed: 1,
    pitchSemitones: 0,
    warmth: true,
    createdAt: 1700000000003,
  },
  {
    id: "voice-fenrir-promo",
    name: "Sebastián · Spot Comercial E-commerce",
    description: "Directo, persuasivo y con pegada comercial para anuncios de producto y lanzamientos.",
    category: "comercial",
    baseVoice: "Fenrir",
    language: "es-419",
    stylePrompt: "Confident commercial announcer, crisp punchy emphasis on key benefits, modern brand voice",
    speed: 1.04,
    pitchSemitones: 0,
    warmth: true,
    createdAt: 1700000000004,
  },
];

export const STARTER_AUDIO_AGENTS: import("./types").AudioAgent[] = [
  {
    id: "agent-ecommerce",
    name: "Sofía · Asesora E-commerce",
    role: "Cierre de ventas y dudas de producto",
    voiceId: "voice-zephyr-warm",
    language: "es-419",
    firstMessage: "¡Hola! Soy Sofía. Cuéntame qué producto buscas o qué duda tienes sobre tu pedido y te ayudo al instante.",
    systemPrompt: "Eres Sofía, asesora amable de una tienda online moderna. Respondes en máximo 2-3 frases habladas claras, naturales, sin listas largas ni símbolos raros, ayudando al cliente a elegir y resolver dudas de envío o garantía.",
    knowledgeBase: "Envíos express 24-48h. Garantía de satisfacción de 30 días. Pagos con tarjeta, transferencia y contraentrega.",
    temperatureNote: "Cercana, resolutiva y orientada a conversión",
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
  },
  {
    id: "agent-script-director",
    name: "Lucas · Coach de Guiones y Hooks",
    role: "Director creativo de audio y Reels",
    voiceId: "voice-puck-ugc",
    language: "es-419",
    firstMessage: "¡Qué tal! Dime de qué trata tu video o producto y te tiro tres hooks hablados listos para grabar.",
    systemPrompt: "Eres Lucas, director creativo especializado en hooks virales de 3 segundos para TikTok, Reels y YouTube Shorts. Responde de forma oral directa, dando ejemplos hablados listos para leer en voz alta.",
    knowledgeBase: "Regla de los 3 segundos: pregunta disruptiva, contraste visual o promesa concreta sin rodeos.",
    temperatureNote: "Ágil, creativo y práctico",
    createdAt: 1700000000001,
    updatedAt: 1700000000001,
  },
  {
    id: "agent-editorial",
    name: "Elena · Locutora Corporativa",
    role: "Presentadora de noticias y resúmenes",
    voiceId: "voice-kore-news",
    language: "es-ES",
    firstMessage: "Buenas. Estoy lista para resumir noticias, leer boletines o responder consultas institucionales con tono profesional.",
    systemPrompt: "Eres Elena, presentadora profesional de radio y boletines informativos. Respondes con precisión, dicción impecable y estructura breve adecuada para ser escuchada.",
    knowledgeBase: "Estilo informativo neutral, datos verificables y cierres claros.",
    temperatureNote: "Serena, formal y clara",
    createdAt: 1700000000002,
    updatedAt: 1700000000002,
  },
];

export function loadVoiceProfiles(): import("./types").VoiceProfile[] {
  try {
    const raw = localStorage.getItem(VOICE_PROFILES_KEY);
    if (!raw) return STARTER_VOICE_PROFILES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return STARTER_VOICE_PROFILES;
    return parsed;
  } catch {
    return STARTER_VOICE_PROFILES;
  }
}

export function saveVoiceProfiles(list: import("./types").VoiceProfile[]): void {
  try {
    localStorage.setItem(VOICE_PROFILES_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota issues
  }
}

export function loadAudioAgents(): import("./types").AudioAgent[] {
  try {
    const raw = localStorage.getItem(AUDIO_AGENTS_KEY);
    if (!raw) return STARTER_AUDIO_AGENTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return STARTER_AUDIO_AGENTS;
    return parsed;
  } catch {
    return STARTER_AUDIO_AGENTS;
  }
}

export function saveAudioAgents(list: import("./types").AudioAgent[]): void {
  try {
    localStorage.setItem(AUDIO_AGENTS_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota issues
  }
}

