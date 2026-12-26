import { useEffect, useState } from "react";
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
