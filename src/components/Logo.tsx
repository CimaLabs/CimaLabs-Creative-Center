export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="32" height="32" rx="8" className="fill-foreground" />
      <circle cx="13" cy="13.5" r="6.8" className="fill-brand" />
      <rect x="15.2" y="15.2" width="9.8" height="9.8" rx="2.4" className="fill-sun" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <LogoMark />
      {!compact && (
        <span className="font-display text-[17px] font-bold tracking-tight text-foreground">
          Spark Studio
        </span>
      )}
    </span>
  );
}
