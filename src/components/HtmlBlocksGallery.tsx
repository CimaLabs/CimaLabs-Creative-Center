import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  Code2,
  Columns2,
  Copy,
  Download,
  Eye,
  Monitor,
  Moon,
  Printer,
  Search,
  Smartphone,
  Sun,
  Tablet,
  X,
} from "lucide-react";
import {
  HTML_BLOCK_CATEGORIES,
  HTML_BLOCKS,
  buildSnippetHtml,
  buildStandaloneHtml,
  getCategoryLabel,
  type HtmlBlock,
  type HtmlBlockCategory,
} from "@/src/lib/htmlBlocksCatalog";
import type { StudioTheme } from "@/src/lib/storage";

const FAV_STORAGE_KEY = "spark_html_block_favs_v1";

function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function saveFavorites(ids: string[]) {
  try {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

function ScaledBlockThumbnail({
  block,
  theme,
}: {
  block: HtmlBlock;
  theme: "light" | "dark";
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.32);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / 960);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const srcDoc = useMemo(() => buildStandaloneHtml(block, theme), [block, theme]);

  return (
    <div
      ref={wrapRef}
      className="relative h-48 w-full overflow-hidden bg-stage"
      aria-label={`Vista previa de ${block.title}`}
    >
      <iframe
        title={block.title}
        srcDoc={srcDoc}
        sandbox="allow-scripts"
        loading="lazy"
        tabIndex={-1}
        className="pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-white"
        style={{
          width: 960,
          height: Math.max(480, Math.round(192 / Math.max(scale, 0.15))),
          transform: `scale(${scale})`,
        }}
      />
    </div>
  );
}

type InspectorMode = "preview" | "split" | "code";
type ViewportSize = "desktop" | "tablet" | "mobile";
type CodeFormat = "standalone" | "snippet";

export function HtmlBlocksGallery({
  studioTheme,
  onNotify,
}: {
  studioTheme: StudioTheme;
  onNotify: (msg: string) => void;
}) {
  const [category, setCategory] = useState<"all" | "favs" | HtmlBlockCategory>("all");
  const [query, setQuery] = useState("");
  const [interactiveOnly, setInteractiveOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);
  const [previewTheme, setPreviewTheme] = useState<"light" | "dark">(
    studioTheme === "dark" ? "dark" : "light"
  );
  const [favs, setFavs] = useState<string[]>(() => loadFavorites());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Fullscreen inspector modal state
  const [activeBlock, setActiveBlock] = useState<HtmlBlock | null>(null);
  const [inspectorMode, setInspectorMode] = useState<InspectorMode>("preview");
  const [viewport, setViewport] = useState<ViewportSize>("desktop");
  const [codeFormat, setCodeFormat] = useState<CodeFormat>("standalone");
  const [modalCopied, setModalCopied] = useState(false);
  const modalIframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setPreviewTheme(studioTheme === "dark" ? "dark" : "light");
  }, [studioTheme]);

  useEffect(() => {
    if (!activeBlock) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveBlock(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeBlock]);

  const toggleFav = (id: string) => {
    setFavs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveFavorites(next);
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HTML_BLOCKS.filter((block) => {
      if (category === "favs" && !favs.includes(block.id)) return false;
      if (category !== "all" && category !== "favs" && block.category !== category) {
        return false;
      }
      if (interactiveOnly && !block.interactive) return false;
      if (q) {
        const hay = `${block.title} ${block.description} ${getCategoryLabel(block.category)} ${block.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, query, interactiveOnly, favs]);

  const visibleBlocks = filtered.slice(0, visibleCount);

  const copyText = async (text: string, label: string, onDone?: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone?.();
      onNotify(label);
    } catch {
      onNotify("No se pudo acceder al portapapeles.");
    }
  };

  const downloadHtml = (block: HtmlBlock) => {
    const content = buildStandaloneHtml(block, previewTheme);
    const blob = new Blob([content], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${block.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Descargado ${block.id}.html`);
  };

  const modalCode = useMemo(() => {
    if (!activeBlock) return "";
    return codeFormat === "standalone"
      ? buildStandaloneHtml(activeBlock, previewTheme)
      : buildSnippetHtml(activeBlock);
  }, [activeBlock, codeFormat, previewTheme]);

  const modalSrcDoc = useMemo(() => {
    if (!activeBlock) return "";
    return buildStandaloneHtml(activeBlock, previewTheme, true);
  }, [activeBlock, previewTheme]);

  const handlePrintActive = () => {
    const win = modalIframeRef.current?.contentWindow;
    if (win) {
      win.postMessage("spark-print", "*");
    } else {
      onNotify("Abre la vista previa para imprimir o guardar en PDF.");
    }
  };

  const viewportWidthClass =
    viewport === "mobile"
      ? "max-w-[390px]"
      : viewport === "tablet"
        ? "max-w-[768px]"
        : "w-full";

  return (
    <div className="space-y-5">
      {/* Search, Theme Preview & Interactive Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] max-w-md flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(12);
            }}
            placeholder="Buscar cotización, factura, invoice, email, login, hero SaaS…"
            className="h-9 w-full rounded-lg border border-border bg-card pr-3 pl-9 text-xs text-foreground placeholder:text-muted-foreground/75 outline-none focus:border-brand"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setInteractiveOnly((v) => !v);
              setVisibleCount(12);
            }}
            className={`h-9 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              interactiveOnly
                ? "border-brand bg-brand/10 text-brand"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            Solo interactivos (JS)
          </button>

          <div className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
            <button
              type="button"
              onClick={() => setPreviewTheme("light")}
              title="Vista previa clara"
              className={`flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                previewTheme === "light"
                  ? "bg-elevated text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Sun className="size-3.5" />
              Claro
            </button>
            <button
              type="button"
              onClick={() => setPreviewTheme("dark")}
              title="Vista previa oscura"
              className={`flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                previewTheme === "dark"
                  ? "bg-elevated text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Moon className="size-3.5" />
              Oscuro
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            setCategory("all");
            setVisibleCount(12);
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            category === "all"
              ? "border-brand bg-brand text-brand-foreground"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          <span>Todos</span>
          <span className="font-mono text-[10px] tabular-nums opacity-80">
            {HTML_BLOCKS.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setCategory("favs");
            setVisibleCount(12);
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            category === "favs"
              ? "border-brand bg-brand text-brand-foreground"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          <Bookmark className="size-3.5" />
          <span>Guardados</span>
          <span className="font-mono text-[10px] tabular-nums opacity-80">
            {favs.length}
          </span>
        </button>

        {HTML_BLOCK_CATEGORIES.map((cat) => {
          const count = HTML_BLOCKS.filter((b) => b.category === cat.id).length;
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                setVisibleCount(12);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? "border-brand bg-brand text-brand-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>{cat.shortLabel}</span>
              <span className="font-mono text-[10px] tabular-nums opacity-80">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
        <span>
          Mostrando {visibleBlocks.length} de {filtered.length} bloques HTML + CSS sin dependencias externas
        </span>
        {(query || category !== "all" || interactiveOnly) && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setInteractiveOnly(false);
              setVisibleCount(12);
            }}
            className="font-semibold text-brand hover:underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-strong bg-stage/50 px-6 py-12 text-center">
          <p className="text-sm font-semibold text-foreground">
            {category === "favs"
              ? "Todavía no has guardado bloques favoritos"
              : "No hay bloques que coincidan con tu búsqueda"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {category === "favs"
              ? "Pulsa el icono de marcador en cualquier bloque para tenerlo a mano aquí."
              : "Prueba otro término como login, pricing, ecommerce o footer."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleBlocks.map((block) => {
              const isFav = favs.includes(block.id);
              const isCopied = copiedId === block.id;
              return (
                <article
                  key={block.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-brand/60"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveBlock(block);
                      setInspectorMode("preview");
                      setViewport("desktop");
                    }}
                    className="relative block w-full overflow-hidden border-b border-border text-left"
                  >
                    <ScaledBlockThumbnail block={block} theme={previewTheme} />
                    <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/15" />
                  </button>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                        <span className="truncate font-medium text-brand">
                          {getCategoryLabel(block.category)}
                        </span>
                        <span className="shrink-0">
                          {block.printable
                            ? "Imprimible PDF"
                            : block.category === "emails"
                              ? "Email 600px"
                              : block.interactive
                                ? "Interactivo · JS"
                                : "HTML + CSS"}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold leading-snug text-foreground">
                        {block.title}
                      </h3>
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {block.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 border-t border-border pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBlock(block);
                          setInspectorMode("preview");
                          setViewport("desktop");
                        }}
                        className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated/60 px-2.5 text-xs font-semibold text-foreground transition-colors hover:border-brand hover:text-brand whitespace-nowrap"
                      >
                        <Eye className="size-3.5" />
                        Ver y código
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            buildStandaloneHtml(block, previewTheme),
                            `HTML de "${block.title}" copiado.`,
                            () => {
                              setCopiedId(block.id);
                              setTimeout(() => setCopiedId((cur) => (cur === block.id ? null : cur)), 1600);
                            }
                          )
                        }
                        className="flex h-8 items-center justify-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-brand-foreground transition-colors hover:bg-brand-hover whitespace-nowrap shrink-0"
                      >
                        {isCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                        {isCopied ? "Copiado" : "Copiar"}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleFav(block.id)}
                        title={isFav ? "Quitar de guardados" : "Guardar en favoritos"}
                        aria-label={isFav ? "Quitar de guardados" : "Guardar en favoritos"}
                        className={`flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                          isFav
                            ? "border-brand/50 bg-brand/10 text-brand"
                            : "border-border bg-card text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Bookmark className={`size-3.5 ${isFav ? "fill-current" : ""}`} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {filtered.length > visibleBlocks.length && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 12)}
                className="h-10 rounded-lg border border-border-strong bg-card px-5 text-xs font-semibold text-foreground transition-colors hover:border-brand hover:text-brand"
              >
                Cargar 12 más (restan {filtered.length - visibleBlocks.length})
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filtered.length)}
                className="h-10 rounded-lg px-4 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Mostrar todos ({filtered.length})
              </button>
            </div>
          )}
        </>
      )}

      {/* Fullscreen Live Preview & Code Inspector Modal */}
      {activeBlock && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs sm:p-6"
          onClick={() => setActiveBlock(null)}
        >
          <div
            className="flex h-[90vh] w-full max-w-[1320px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-panel px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold text-foreground sm:text-base">
                  {activeBlock.title}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span>{getCategoryLabel(activeBlock.category)}</span>
                  <span aria-hidden="true">·</span>
                  <span>Responsive</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeBlock.interactive ? "HTML + CSS + JS" : "HTML + CSS puro"}</span>
                  <span aria-hidden="true">·</span>
                  <span>Cero dependencias</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* View mode switcher */}
                <div className="flex items-center gap-0.5 rounded-lg border border-border bg-elevated p-0.5">
                  <button
                    type="button"
                    onClick={() => setInspectorMode("preview")}
                    className={`flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                      inspectorMode === "preview"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Eye className="size-3.5" />
                    Vista
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorMode("split")}
                    className={`hidden h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold whitespace-nowrap lg:flex ${
                      inspectorMode === "split"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Columns2 className="size-3.5" />
                    Dividida
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorMode("code")}
                    className={`flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                      inspectorMode === "code"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Code2 className="size-3.5" />
                    Código
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewTheme((t) => (t === "dark" ? "light" : "dark"))}
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-elevated whitespace-nowrap"
                >
                  {previewTheme === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
                  {previewTheme === "dark" ? "Claro" : "Oscuro"}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveBlock(null)}
                  aria-label="Cerrar vista previa"
                  className="flex size-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Secondary Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-2 sm:px-5">
              {inspectorMode !== "code" ? (
                <div className="flex items-center gap-1 rounded-lg border border-border bg-elevated/70 p-0.5">
                  {(
                    [
                      { id: "desktop", label: "Escritorio", icon: Monitor },
                      { id: "tablet", label: "768px", icon: Tablet },
                      { id: "mobile", label: "390px", icon: Smartphone },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setViewport(id)}
                      className={`flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-medium whitespace-nowrap ${
                        viewport === id
                          ? "bg-card text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon className="size-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1 rounded-lg border border-border bg-elevated/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => setCodeFormat("standalone")}
                    className={`h-7 rounded-md px-2.5 text-[11px] font-medium whitespace-nowrap ${
                      codeFormat === "standalone"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Documento completo
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeFormat("snippet")}
                    className={`h-7 rounded-md px-2.5 text-[11px] font-medium whitespace-nowrap ${
                      codeFormat === "snippet"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Solo fragmento
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFav(activeBlock.id)}
                  className={`flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap ${
                    favs.includes(activeBlock.id)
                      ? "border-brand/50 bg-brand/10 text-brand"
                      : "border-border bg-card text-foreground hover:bg-elevated"
                  }`}
                >
                  <Bookmark
                    className={`size-3.5 ${favs.includes(activeBlock.id) ? "fill-current" : ""}`}
                  />
                  {favs.includes(activeBlock.id) ? "Guardado" : "Guardar"}
                </button>
                {activeBlock.printable && inspectorMode !== "code" && (
                  <button
                    type="button"
                    onClick={handlePrintActive}
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-elevated whitespace-nowrap"
                  >
                    <Printer className="size-3.5" />
                    Imprimir / PDF
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => downloadHtml(activeBlock)}
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-elevated whitespace-nowrap"
                >
                  <Download className="size-3.5" />
                  Descargar .html
                </button>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      modalCode,
                      codeFormat === "standalone"
                        ? "HTML completo copiado al portapapeles."
                        : "Fragmento HTML/CSS copiado al portapapeles.",
                      () => {
                        setModalCopied(true);
                        setTimeout(() => setModalCopied(false), 1600);
                      }
                    )
                  }
                  className="flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-brand-foreground hover:bg-brand-hover whitespace-nowrap"
                >
                  {modalCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {modalCopied ? "Copiado" : "Copiar HTML"}
                </button>
              </div>
            </div>

            {/* Body */}
            <div
              className={`min-h-0 flex-1 overflow-hidden ${
                inspectorMode === "split" ? "grid grid-cols-1 lg:grid-cols-2" : "flex flex-col"
              }`}
            >
              {inspectorMode !== "code" && (
                <div className="flex h-full min-h-0 flex-1 justify-center overflow-auto bg-stage p-4">
                  <div
                    className={`h-full min-h-[380px] overflow-hidden rounded-xl border border-border bg-white shadow-lg transition-all ${viewportWidthClass}`}
                  >
                    <iframe
                      ref={modalIframeRef}
                      title={`Preview ${activeBlock.title}`}
                      srcDoc={modalSrcDoc}
                      sandbox="allow-scripts allow-modals"
                      className="h-full w-full border-0"
                    />
                  </div>
                </div>
              )}

              {inspectorMode !== "preview" && (
                <div
                  className={`flex h-full min-h-0 flex-1 flex-col bg-[#0f1117] text-[#e5e7eb] ${
                    inspectorMode === "split" ? "border-l border-border" : ""
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px] text-white/60">
                    <span className="font-mono">
                      {activeBlock.id}.html · {modalCode.split("\n").length} líneas
                    </span>
                    {inspectorMode === "split" && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCodeFormat("standalone")}
                          className={
                            codeFormat === "standalone" ? "font-semibold text-white" : "hover:text-white"
                          }
                        >
                          Completo
                        </button>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => setCodeFormat("snippet")}
                          className={
                            codeFormat === "snippet" ? "font-semibold text-white" : "hover:text-white"
                          }
                        >
                          Fragmento
                        </button>
                      </div>
                    )}
                  </div>
                  <pre className="min-h-0 flex-1 overflow-auto p-4 font-mono text-[12px] leading-relaxed whitespace-pre">
                    <code>{modalCode}</code>
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
