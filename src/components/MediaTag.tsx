import { useEffect, useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import { detectMediaLinkInfo, sanitizeExternalUrl } from "@/src/lib/links";
import { resolveMediaUrl } from "@/src/lib/storage";

export function useResolvedMedia(src: string): string {
  const [url, setUrl] = useState<string>(() =>
    src && !src.startsWith("indexeddb://") ? src : ""
  );

  useEffect(() => {
    let cancelled = false;
    if (!src) {
      setUrl("");
      return;
    }
    if (!src.startsWith("indexeddb://")) {
      setUrl(src);
      return;
    }
    resolveMediaUrl(src).then((resolved) => {
      if (!cancelled) setUrl(resolved);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return url;
}

export function ResolvedImage({
  src,
  alt,
  className,
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const url = useResolvedMedia(src);
  if (!url) {
    return (
      <div
        className={`flex items-center justify-center bg-elevated text-xs text-muted-foreground ${className || ""}`}
        style={style}
      >
        Sin imagen
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      className={className}
      style={style}
    />
  );
}

const PLATFORM_ACCENTS: Record<string, string> = {
  youtube: "from-[#FF0000]/90 to-[#7A0000]/95",
  vimeo: "from-[#1AB7EA]/90 to-[#0B526E]/95",
  instagram: "from-[#C13584]/90 via-[#E1306C]/90 to-[#F77737]/90",
  tiktok: "from-[#111118]/95 via-[#0E3F4A]/95 to-[#6E1A32]/95",
  facebook: "from-[#1877F2]/90 to-[#0B397A]/95",
  twitter: "from-[#181B22]/95 to-[#090A0D]/95",
  web: "from-[#252A3A]/95 to-[#12131A]/95",
};

export function LinkedVideoSurface({
  src,
  name,
  interactive = false,
  className,
}: {
  src: string;
  name: string;
  interactive?: boolean;
  className?: string;
}) {
  const info = detectMediaLinkInfo(src);
  if (!info) return null;

  const safeHref = sanitizeExternalUrl(src);
  const gradient = PLATFORM_ACCENTS[info.kind] || PLATFORM_ACCENTS.web;

  // In interactive presentation mode, embed YouTube / Vimeo directly via privacy-enhanced iframe
  if (interactive && info.embedUrl) {
    return (
      <iframe
        src={info.embedUrl}
        title={name || info.label}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className={`h-full w-full border-0 bg-black ${className || ""}`}
      />
    );
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${gradient} p-6 text-center text-white ${className || ""}`}
    >
      {info.thumbnailUrl && (
        <img
          src={info.thumbnailUrl}
          alt={name || info.label}
          referrerPolicy="no-referrer"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-black/35" />

      <div className="relative z-10 flex max-w-[82%] flex-col items-center gap-3">
        <div className="flex size-16 items-center justify-center rounded-full border border-white/35 bg-black/45 shadow-lg backdrop-blur-sm">
          <Play className="ml-1 size-7 fill-white text-white" />
        </div>
        <div className="space-y-1">
          <div className="inline-block rounded-full border border-white/25 bg-black/45 px-3 py-0.5 text-sm font-semibold uppercase tracking-wider text-white/90">
            {info.platformName}
          </div>
          <p className="line-clamp-2 text-2xl font-bold leading-tight drop-shadow">
            {name || info.label}
          </p>
        </div>
        {interactive && safeHref ? (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-bold text-[#121318] shadow-lg transition-transform hover:scale-105"
          >
            <ExternalLink className="size-4" />
            Abrir en {info.platformName}
          </a>
        ) : (
          <span className="max-w-full truncate rounded-md bg-black/45 px-3 py-1 font-mono text-xs text-white/80">
            {info.url}
          </span>
        )}
      </div>
    </div>
  );
}
