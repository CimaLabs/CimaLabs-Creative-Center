export type LinkMediaKind =
  | "image"
  | "video"
  | "youtube"
  | "vimeo"
  | "instagram"
  | "tiktok"
  | "twitter"
  | "facebook"
  | "web";

export type DetectedLinkInfo = {
  url: string;
  kind: LinkMediaKind;
  label: string;
  embedUrl?: string;
  thumbnailUrl?: string;
  platformName: string;
};

/**
 * Validates and normalizes an external URL.
 * Strictly allows only http:// and https:// schemes to prevent XSS (javascript:, data:, vbscript:).
 */
export function sanitizeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return null;

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname || !parsed.hostname.includes(".")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      return id && /^[A-Za-z0-9_-]{6,15}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const v = u.searchParams.get("v");
      if (v && /^[A-Za-z0-9_-]{6,15}$/.test(v)) return v;
      const parts = u.pathname.split("/").filter(Boolean);
      const markerIdx = parts.findIndex((p) => ["shorts", "embed", "live", "reel"].includes(p));
      if (markerIdx >= 0 && parts[markerIdx + 1] && /^[A-Za-z0-9_-]{6,15}$/.test(parts[markerIdx + 1])) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function extractVimeoId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const match = u.pathname.match(/\/(?:video\/)?(\d{6,14})/);
      return match ? match[1] : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function detectMediaLinkInfo(rawUrl: string): DetectedLinkInfo | null {
  const safe = sanitizeExternalUrl(rawUrl);
  if (!safe) return null;

  let pathname = "";
  let host = "";
  try {
    const u = new URL(safe);
    pathname = u.pathname.toLowerCase();
    host = u.hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }

  const ytId = extractYouTubeId(safe);
  if (ytId) {
    const isShort = pathname.includes("/shorts/");
    return {
      url: safe,
      kind: "youtube",
      platformName: isShort ? "YouTube Shorts" : "YouTube",
      label: isShort ? "YouTube Short" : "Video de YouTube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?rel=0`,
      thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
    };
  }

  const vimeoId = extractVimeoId(safe);
  if (vimeoId) {
    return {
      url: safe,
      kind: "vimeo",
      platformName: "Vimeo",
      label: "Video de Vimeo",
      embedUrl: `https://player.vimeo.com/video/${vimeoId}`,
    };
  }

  if (host.includes("instagram.com")) {
    const isReel = pathname.includes("/reel") || pathname.includes("/reels");
    return {
      url: safe,
      kind: "instagram",
      platformName: "Instagram",
      label: isReel ? "Reel de Instagram" : "Publicación de Instagram",
    };
  }

  if (host.includes("tiktok.com")) {
    return {
      url: safe,
      kind: "tiktok",
      platformName: "TikTok",
      label: "Video / Reel de TikTok",
    };
  }

  if (host === "x.com" || host.includes("twitter.com")) {
    return {
      url: safe,
      kind: "twitter",
      platformName: "X / Twitter",
      label: "Video / Post de X",
    };
  }

  if (host.includes("facebook.com") || host === "fb.watch") {
    const isReel = pathname.includes("/reel");
    return {
      url: safe,
      kind: "facebook",
      platformName: "Facebook",
      label: isReel ? "Reel de Facebook" : "Video de Facebook",
    };
  }

  if (/\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i.test(pathname)) {
    const file = pathname.split("/").pop() || "Video enlazado";
    return {
      url: safe,
      kind: "video",
      platformName: "Video directo",
      label: decodeURIComponent(file).slice(0, 28),
    };
  }

  if (/\.(png|jpe?g|webp|gif|avif|svg|bmp)(\?.*)?$/i.test(pathname)) {
    const file = pathname.split("/").pop() || "Imagen enlazada";
    return {
      url: safe,
      kind: "image",
      platformName: "Imagen directa",
      label: decodeURIComponent(file).slice(0, 28),
    };
  }

  return {
    url: safe,
    kind: "web",
    platformName: host,
    label: host,
  };
}

export function probeRemoteImage(url: string): Promise<{ width: number; height: number; ratio: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    const timer = window.setTimeout(() => resolve({ width: 1080, height: 1080, ratio: 1 }), 4500);
    img.onload = () => {
      window.clearTimeout(timer);
      const w = img.naturalWidth || 1080;
      const h = img.naturalHeight || 1080;
      resolve({ width: w, height: h, ratio: h > 0 ? w / h : 1 });
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve({ width: 1080, height: 1080, ratio: 1 });
    };
    img.src = url;
  });
}

export function probeRemoteVideo(
  url: string
): Promise<{ width: number; height: number; duration: number }> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    const timer = window.setTimeout(
      () => resolve({ width: 1080, height: 1920, duration: 8 }),
      4500
    );
    video.onloadedmetadata = () => {
      window.clearTimeout(timer);
      resolve({
        width: video.videoWidth || 1080,
        height: video.videoHeight || 1920,
        duration: Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 8,
      });
    };
    video.onerror = () => {
      window.clearTimeout(timer);
      resolve({ width: 1080, height: 1920, duration: 8 });
    };
    video.src = url;
  });
}

export function isDirectVideoSrc(src: string): boolean {
  if (!src) return false;
  if (src.startsWith("indexeddb://") || src.startsWith("blob:") || src.startsWith("data:")) {
    return true;
  }
  const info = detectMediaLinkInfo(src);
  return !info || info.kind === "video" || info.kind === "web";
}
