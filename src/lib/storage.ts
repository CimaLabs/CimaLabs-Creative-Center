import {
  newId,
  type BrandKit,
  type EcosystemProject,
  type LicensedAsset,
  type MediaAsset,
  type StudioProject,
} from "./types";

const PROJECTS_KEY = "spark_studio_projects_v1";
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
