import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink, Globe, Search } from "lucide-react";
import {
  FRONTEND_RESOURCES,
  FRONTEND_RESOURCE_CATEGORIES,
  type FrontendResourceCategory,
  type LicenseTier,
} from "@/src/lib/frontendResources";

export function FrontendResourcesDirectory({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const [category, setCategory] = useState<"all" | FrontendResourceCategory>("all");
  const [licenseTier, setLicenseTier] = useState<"all" | LicenseTier>("all");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FRONTEND_RESOURCES.filter((res) => {
      if (category !== "all" && res.category !== category) return false;
      if (licenseTier !== "all" && res.licenseTier !== licenseTier) return false;
      if (q) {
        const hay = `${res.name} ${res.description} ${res.bestFor} ${res.region} ${res.license} ${res.stackTags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, licenseTier, query]);

  const handleCopyUrl = async (id: string, name: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      onNotify(`Enlace de ${name} copiado.`);
      setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1600);
    } catch {
      onNotify("No se pudo copiar el enlace.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Search & License Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] max-w-md flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar Tailwind, iconos SVG, fuentes, gradientes, MIT, Europa…"
            className="h-9 w-full rounded-lg border border-border bg-card pr-3 pl-9 text-xs text-foreground placeholder:text-muted-foreground/75 outline-none focus:border-brand"
          />
        </div>

        <div className="flex flex-wrap items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
          {(
            [
              { id: "all", label: "Todas las licencias" },
              { id: "opensource", label: "MIT / Open Source" },
              { id: "free-commercial", label: "Comercial gratis" },
              { id: "freemium", label: "Freemium" },
            ] as const
          ).map((lt) => (
            <button
              key={lt.id}
              type="button"
              onClick={() => setLicenseTier(lt.id)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                licenseTier === lt.id
                  ? "bg-elevated text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {lt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            category === "all"
              ? "border-brand bg-brand text-brand-foreground"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          <span>Todas las categorías</span>
          <span className="font-mono text-[10px] tabular-nums opacity-80">
            {FRONTEND_RESOURCES.length}
          </span>
        </button>

        {FRONTEND_RESOURCE_CATEGORIES.map((cat) => {
          const count = FRONTEND_RESOURCES.filter((r) => r.category === cat.id).length;
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? "border-brand bg-brand text-brand-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>{cat.label}</span>
              <span className="font-mono text-[10px] tabular-nums opacity-80">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <Globe className="size-3.5 text-brand" />
          Mostrando {filtered.length} de {FRONTEND_RESOURCES.length} fuentes gratuitas verificadas de todo el mundo
        </span>
        {(query || category !== "all" || licenseTier !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setLicenseTier("all");
            }}
            className="font-semibold text-brand hover:underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-strong bg-stage/50 px-6 py-12 text-center">
          <p className="text-sm font-semibold text-foreground">
            No encontramos recursos con esos filtros
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Prueba cambiando la licencia o el término de búsqueda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((res) => {
            const catLabel =
              FRONTEND_RESOURCE_CATEGORIES.find((c) => c.id === res.category)?.label ||
              res.category;
            const isCopied = copiedId === res.id;
            return (
              <article
                key={res.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-brand/60"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-foreground">{res.name}</h3>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {res.region}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className="font-medium text-brand">{catLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{res.license}</span>
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {res.description}
                  </p>
                </div>

                <div className="space-y-3 border-t border-border pt-3">
                  <div className="text-[11px]">
                    <span className="font-semibold text-foreground">Ideal para: </span>
                    <span className="text-muted-foreground">{res.bestFor}</span>
                  </div>

                  <div className="text-[11px] text-muted-foreground">
                    {res.stackTags.join(" · ")}
                  </div>

                  <div className="flex items-center gap-2 pt-0.5">
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-brand-foreground transition-colors hover:bg-brand-hover whitespace-nowrap"
                    >
                      <ExternalLink className="size-3.5" />
                      Abrir sitio
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(res.id, res.name, res.url)}
                      className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated/60 px-3 text-xs font-medium text-foreground transition-colors hover:border-brand whitespace-nowrap shrink-0"
                    >
                      {isCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                      {isCopied ? "Copiado" : "URL"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
