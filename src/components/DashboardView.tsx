import { useMemo, useRef, useState } from "react";
import {
  Archive,
  ArrowRight,
  AudioLines,
  BookmarkPlus,
  Clapperboard,
  Code2,
  Copy,
  Cpu,
  Database,
  Eraser,
  ExternalLink,
  FileUp,
  Film,
  Focus,
  FolderKanban,
  Globe,
  Home,
  Image as ImageIcon,
  LayoutTemplate,
  Link2,
  Moon,
  Play,
  Plug,
  Plus,
  Scissors,
  Search,
  Sparkles,
  Sun,
  Trash2,
  UserRound,
  Wand2,
} from "lucide-react";
import { ArchivosTab } from "./ArchivosTab";
import { AudioToolsTab } from "./AudioToolsTab";
import { ImageBankTab } from "./ImageBankTab";
import { ImageLabTab } from "./ImageLabTab";
import { Logo } from "./Logo";
import { McpConnectTab } from "./McpConnectTab";
import { ResolvedImage } from "./MediaTag";
import { ModelStudioTab } from "./ModelStudioTab";
import { PresentationModal } from "./PresentationModal";
import { ProjectsHubTab } from "./ProjectsHubTab";
import { QuickMagicToolModal } from "./QuickMagicToolModal";
import { RemoveBgModal } from "./RemoveBgModal";
import { SaveAsTemplateModal } from "./SaveAsTemplateModal";
import { FrontendResourcesDirectory } from "./FrontendResourcesDirectory";
import { HtmlBlocksGallery } from "./HtmlBlocksGallery";
import { VideoContentLab } from "./VideoContentLab";
import { VideoToolsTab, type VideoToolsInitialRequest } from "./VideoToolsTab";
import { FRONTEND_RESOURCES } from "@/src/lib/frontendResources";
import { HTML_BLOCKS } from "@/src/lib/htmlBlocksCatalog";
import {
  FREE_MODEL_CATEGORIES,
  FREE_MODELS,
  type FreeModelCategory,
} from "@/src/lib/freeModels";
import {
  detectMediaLinkInfo,
  probeRemoteImage,
  probeRemoteVideo,
  sanitizeExternalUrl,
} from "@/src/lib/links";
import type { StudioTheme } from "@/src/lib/storage";
import {
  TEMPLATE_TAG_LABELS,
  TEMPLATES,
  isEcommerceTag,
  type StudioTemplate,
} from "@/src/lib/templates";
import {
  FORMAT_PRESETS,
  fillToCss,
  getTotalDuration,
  makeBlankScene,
  makeImage,
  makeVideo,
  newId,
  type EcosystemChannelKey,
  type EcosystemProject,
  type FormatPreset,
  type LicensedAsset,
  type MediaAsset,
  type ProjectCategory,
  type StudioProject,
  type TemplateTag,
  type UserTemplate,
  type VirtualModel,
} from "@/src/lib/types";

export type DashboardTab =
  | "inicio"
  | "proyectos"
  | "archivos"
  | "plantillas"
  | "banco"
  | "design"
  | "image-lab"
  | "video"
  | "model-studio"
  | "mcp";

function formatRelativeDate(ts: number): string {
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return "Hace un momento";
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Hace ${diffH} h`;
  const diffD = Math.floor(diffH / 24);
  return `Hace ${diffD} d`;
}

function SceneMiniPreview({ project }: { project: StudioProject }) {
  const scene = project.scenes[0];
  if (!scene) return null;
  if (project.thumbnail) {
    return (
      <img
        src={project.thumbnail}
        alt={project.title}
        className="h-full w-full object-contain"
      />
    );
  }
  const maxW = 240;
  const maxH = 148;
  const scale = Math.min(maxW / project.width, maxH / project.height);
  return (
    <div
      className="relative overflow-hidden shadow-md"
      style={{
        width: project.width * scale,
        height: project.height * scale,
        background: fillToCss(scene.background),
      }}
    >
      {scene.elements.slice(0, 8).map((el) => {
        if (!el.visible) return null;
        const baseStyle: React.CSSProperties = {
          position: "absolute",
          left: el.x * scale,
          top: el.y * scale,
          width: el.w * scale,
          height: el.h * scale,
          transform: `rotate(${el.rotation}deg)`,
          opacity: el.opacity,
        };
        if (el.type === "shape") {
          return (
            <div
              key={el.id}
              style={{
                ...baseStyle,
                background: fillToCss(el.fill),
                borderRadius:
                  el.shapeKind === "ellipse" || el.shapeKind === "badge"
                    ? 999
                    : el.radius * scale,
              }}
            />
          );
        }
        if (el.type === "image") {
          return (
            <div
              key={el.id}
              style={{ ...baseStyle, borderRadius: el.radius * scale, overflow: "hidden" }}
            >
              <ResolvedImage
                src={el.src}
                alt={el.name}
                className="h-full w-full object-cover"
              />
            </div>
          );
        }
        if (el.type === "text") {
          return (
            <div
              key={el.id}
              style={{
                ...baseStyle,
                color: el.color,
                fontFamily: `"${el.fontFamily}", sans-serif`,
                fontSize: Math.max(4, el.fontSize * scale),
                fontWeight: el.fontWeight,
                lineHeight: el.lineHeight,
                textAlign: el.align,
                whiteSpace: "pre-wrap",
                overflow: "hidden",
              }}
            >
              {el.bgEnabled ? (
                <span
                  style={{
                    backgroundColor: el.bgColor,
                    padding: `${el.bgPadding * scale * 0.4}px ${el.bgPadding * scale * 0.7}px`,
                    borderRadius: el.bgRadius * scale,
                  }}
                >
                  {el.text}
                </span>
              ) : (
                el.text
              )}
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}

const TEMPLATE_FILTERS: { id: "todas" | TemplateTag; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "tiktok", label: "TikTok" },
  { id: "instagram", label: "Instagram" },
  { id: "ecommerce", label: "E-commerce y Dropshipping" },
  { id: "noticias", label: "Noticias Virales" },
  { id: "web", label: "Páginas Web" },
  { id: "blog", label: "Blog" },
  { id: "curiosidades", label: "Curiosidades" },
  { id: "trivias", label: "Trivias" },
  { id: "redes", label: "Redes" },
  { id: "video", label: "Reels y Video" },
];

const ECOM_SUB_FILTERS: { id: TemplateTag; label: string }[] = [
  { id: "ecommerce", label: "Todo E-commerce" },
  { id: "dropshipping", label: "Dropshipping Ads" },
  { id: "producto-pagina", label: "Página de producto" },
  { id: "producto-post", label: "Post de producto" },
  { id: "producto-historia", label: "Historia / Reel" },
  { id: "producto-web", label: "Web de producto" },
  { id: "producto-review", label: "Review / Reseñas" },
];

type TemplateAspectFilter = "all" | "vertical" | "square" | "portrait" | "wide";

function matchAspectRatio(w: number, h: number, filter: TemplateAspectFilter): boolean {
  if (filter === "all") return true;
  const r = w / Math.max(1, h);
  if (filter === "vertical") return r <= 0.72;
  if (filter === "portrait") return r > 0.72 && r < 0.92;
  if (filter === "square") return r >= 0.92 && r <= 1.12;
  if (filter === "wide") return r > 1.12;
  return true;
}

const NAV_ITEMS: { id: DashboardTab; label: string; icon: typeof Home }[] = [
  { id: "inicio", label: "Inicio", icon: Home },
  { id: "proyectos", label: "Proyectos", icon: FolderKanban },
  { id: "archivos", label: "Archivos", icon: Archive },
  { id: "plantillas", label: "Plantillas", icon: LayoutTemplate },
  { id: "banco", label: "Assets", icon: Database },
  { id: "design", label: "Diseño", icon: ImageIcon },
  { id: "image-lab", label: "Image Lab", icon: Sparkles },
  { id: "video", label: "Video", icon: Film },
  { id: "model-studio", label: "Models", icon: UserRound },
  { id: "mcp", label: "MCP", icon: Plug },
];

export function DashboardView({
  projects,
  ecosystems,
  licensedAssets,
  userTemplates,
  models,
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  onOpenProject,
  onCreateProject,
  onUpdateProject,
  onSyncProjectsBatch,
  onCreateFromImage,
  onDuplicateProject,
  onDeleteProject,
  onImportProject,
  onSaveUserTemplate,
  onDeleteUserTemplate,
  onSaveModel,
  onDeleteModel,
  onSaveEcosystem,
  onDeleteEcosystem,
  onSaveLicensed,
  onDeleteLicensed,
  onPullFromMcp,
  onPushToMcp,
  onNotify,
}: {
  projects: StudioProject[];
  ecosystems: EcosystemProject[];
  licensedAssets: LicensedAsset[];
  userTemplates: UserTemplate[];
  models: VirtualModel[];
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  theme: StudioTheme;
  onToggleTheme: () => void;
  onOpenProject: (id: string) => void;
  onCreateProject: (project: StudioProject) => void;
  onUpdateProject: (project: StudioProject) => void;
  onSyncProjectsBatch: (projects: StudioProject[], message: string) => void;
  onCreateFromImage: (
    src: string,
    name: string,
    w?: number,
    h?: number,
    ecosystemId?: string,
    channel?: EcosystemChannelKey
  ) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onImportProject: (project: StudioProject) => void;
  onSaveUserTemplate: (tpl: UserTemplate) => void;
  onDeleteUserTemplate: (id: string) => void;
  onSaveModel: (model: VirtualModel) => void;
  onDeleteModel: (id: string) => void;
  onSaveEcosystem: (eco: EcosystemProject) => void;
  onDeleteEcosystem: (id: string) => void;
  onSaveLicensed: (asset: LicensedAsset) => void;
  onDeleteLicensed: (id: string) => void;
  onPullFromMcp: () => Promise<void>;
  onPushToMcp: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [designSubFilter, setDesignSubFilter] = useState<"todos" | "redes" | "blog">("todos");
  const [videoSubMode, setVideoSubMode] = useState<
    "projects" | "content-lab" | "video-tools" | "audio-tools"
  >("projects");
  const [videoToolsReq, setVideoToolsReq] = useState<VideoToolsInitialRequest | null>(null);
  const [templatesSubMode, setTemplatesSubMode] = useState<
    "visual" | "html-blocks" | "frontend-resources"
  >("visual");
  const [templateFilter, setTemplateFilter] = useState<"todas" | TemplateTag>("todas");
  const [templateQuery, setTemplateQuery] = useState("");
  const [templateAspectFilter, setTemplateAspectFilter] = useState<TemplateAspectFilter>("all");
  const [templateVisibleCount, setTemplateVisibleCount] = useState(24);
  const [assignEcoId, setAssignEcoId] = useState<string>("");
  const [modelCategory, setModelCategory] = useState<"todos" | FreeModelCategory>("todos");

  const [customOpen, setCustomOpen] = useState(false);
  const [customW, setCustomW] = useState(1200);
  const [customH, setCustomH] = useState(630);
  const [customTitle, setCustomTitle] = useState("Nuevo diseño");

  // Standalone dashboard tool modals & fullscreen preview
  const [removeBgTarget, setRemoveBgTarget] = useState<{ src: string; name: string } | null>(null);
  const [magicTarget, setMagicTarget] = useState<{
    mode: "erase" | "isolate";
    src?: string;
    name?: string;
  } | null>(null);
  const [previewProject, setPreviewProject] = useState<StudioProject | null>(null);
  const [templateSourceProject, setTemplateSourceProject] = useState<StudioProject | null>(null);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkTitle, setLinkTitle] = useState("");
  const [linkBusy, setLinkBusy] = useState(false);

  const importRef = useRef<HTMLInputElement>(null);
  const removeBgFileRef = useRef<HTMLInputElement>(null);
  const modelsSectionRef = useRef<HTMLElement>(null);

  const isVideoArea = activeTab === "video";
  const designProjects = projects.filter((p) => p.category !== "video");
  const videoProjects = projects.filter((p) => p.category === "video");

  const filteredAreaProjects = isVideoArea
    ? videoProjects
    : designSubFilter === "todos"
      ? designProjects
      : designProjects.filter((p) => p.category === designSubFilter);

  const filteredAreaTemplates = isVideoArea
    ? TEMPLATES.filter((t) => t.category === "video")
    : designSubFilter === "todos"
      ? TEMPLATES.filter((t) => t.category !== "video")
      : TEMPLATES.filter((t) => t.category === designSubFilter);

  const areaPresets = isVideoArea
    ? FORMAT_PRESETS.filter((p) => p.category === "video")
    : FORMAT_PRESETS.filter((p) => p.category !== "video");

  const matchTemplateFilter = (tag?: TemplateTag, category?: ProjectCategory) => {
    if (templateFilter === "todas") return true;
    if (templateFilter === "ecommerce") return isEcommerceTag(tag);
    if (templateFilter === "web") return tag === "web" || tag === "producto-web";
    return tag === templateFilter || category === templateFilter;
  };

  const normalizedTplQuery = templateQuery.trim().toLowerCase();

  const hubTemplates = useMemo(
    () =>
      TEMPLATES.filter((t) => {
        if (!matchTemplateFilter(t.tag, t.category)) return false;
        if (!matchAspectRatio(t.width, t.height, templateAspectFilter)) return false;
        if (normalizedTplQuery) {
          const hay = `${t.name} ${t.formatLabel} ${t.tag || ""} ${t.category}`.toLowerCase();
          if (!hay.includes(normalizedTplQuery)) return false;
        }
        return true;
      }),
    [templateFilter, templateAspectFilter, normalizedTplQuery] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const visibleHubTemplates = hubTemplates.slice(0, templateVisibleCount);

  const templatePreviewMap = useMemo(() => {
    const map = new Map<string, StudioProject>();
    for (const tpl of TEMPLATES) {
      map.set(tpl.id, tpl.build());
    }
    return map;
  }, []);

  const filteredUserTemplates = userTemplates.filter((u) => {
    if (!matchTemplateFilter(u.tag, u.category)) return false;
    if (!matchAspectRatio(u.project.width, u.project.height, templateAspectFilter)) return false;
    if (normalizedTplQuery) {
      const hay = `${u.name} ${u.description || ""} ${u.formatLabel} ${u.tag}`.toLowerCase();
      if (!hay.includes(normalizedTplQuery)) return false;
    }
    return true;
  });
  const showEcomSubFilters = isEcommerceTag(templateFilter === "todas" ? undefined : templateFilter);

  const visibleModels =
    modelCategory === "todos"
      ? FREE_MODELS
      : FREE_MODELS.filter((m) => m.category === modelCategory);

  const openCustomModal = () => {
    if (isVideoArea) {
      setCustomTitle("Nuevo video");
      setCustomW(1080);
      setCustomH(1920);
    } else {
      setCustomTitle("Nuevo diseño");
      setCustomW(1200);
      setCustomH(630);
    }
    setCustomOpen(true);
  };

  const handlePreset = (preset: FormatPreset) => {
    const now = Date.now();
    onCreateProject({
      id: newId(),
      title: preset.label,
      category: preset.category,
      width: preset.width,
      height: preset.height,
      createdAt: now,
      updatedAt: now,
      scenes: [
        makeBlankScene(
          {
            kind: "solid",
            color: preset.category === "video" ? "#121318" : "#FFFFFF",
          },
          preset.category === "video" ? 5 : 4
        ),
      ],
      audioTracks: [],
    });
  };

  const handleTemplate = (tpl: StudioTemplate, ecoId?: string) => {
    const built = tpl.build();
    if (ecoId) {
      built.ecosystemId = ecoId;
      built.channel =
        built.category === "blog"
          ? "website"
          : built.category === "video"
            ? "tiktok"
            : "instagram";
    }
    onCreateProject(built);
  };

  const handleCustomCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Math.max(200, Math.min(4096, Math.round(customW)));
    const h = Math.max(200, Math.min(4096, Math.round(customH)));
    const now = Date.now();
    const category: ProjectCategory = isVideoArea ? "video" : w > h ? "blog" : "redes";
    onCreateProject({
      id: newId(),
      title: customTitle.trim() || (isVideoArea ? "Video personalizado" : "Diseño personalizado"),
      category,
      width: w,
      height: h,
      createdAt: now,
      updatedAt: now,
      scenes: [
        makeBlankScene(
          { kind: "solid", color: isVideoArea ? "#121318" : "#FFFFFF" },
          isVideoArea ? 5 : 4
        ),
      ],
      audioTracks: [],
    });
    setCustomOpen(false);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as StudioProject;
        if (parsed && Array.isArray(parsed.scenes) && parsed.width && parsed.height) {
          onImportProject({
            ...parsed,
            id: newId(),
            updatedAt: Date.now(),
          });
        }
      } catch {
        onNotify("El archivo JSON no es un proyecto válido.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleRemoveBgFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRemoveBgTarget({ src: String(reader.result), name: file.name });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background text-foreground">
      <input
        ref={removeBgFileRef}
        type="file"
        accept="image/*"
        onChange={handleRemoveBgFilePick}
        className="hidden"
      />
      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        onChange={handleFileImport}
        className="hidden"
      />

      {/* Unified Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-panel px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onTabChange("inicio")}
          className="shrink-0 text-left"
          aria-label="Ir a inicio"
        >
          <Logo />
        </button>

        <nav className="flex items-center gap-0.5 overflow-x-auto rounded-xl border border-border bg-elevated/80 p-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:px-3 ${
                  active
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`size-3.5 ${active ? "text-brand" : ""}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === "dark" ? "Cambiar a modo claro cálido" : "Cambiar a modo estudio oscuro"}
            className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Cambiar tema"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <button
            type="button"
            onClick={openCustomModal}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-brand-foreground transition-colors hover:bg-brand-hover whitespace-nowrap shrink-0"
          >
            <Plus className="size-4" />
            <span className="hidden md:inline">
              {isVideoArea ? "Nuevo video" : "Nuevo diseño"}
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[1320px] space-y-10 px-6 py-8">
          {/* ================= INICIO ================= */}
          {activeTab === "inicio" && (
            <>
              <section className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="space-y-1">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                      Tu centro creativo local
                    </h1>
                    <p className="text-sm text-muted-foreground">
                      Gestiona tus proyectos multicanal, reutiliza plantillas editoriales, organiza tu banco de imágenes y usa utilidades gratuitas directo en tu navegador.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => importRef.current?.click()}
                    className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-elevated whitespace-nowrap"
                  >
                    <FileUp className="size-3.5" />
                    Importar proyecto (.json)
                  </button>
                </div>

                {/* Separated Studio Launchers */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => onTabChange("design")}
                    className="group flex items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5 text-left transition-all hover:border-brand/60 hover:bg-elevated/70"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-brand">
                        <ImageIcon className="size-5" />
                        <span className="text-xs font-semibold uppercase tracking-wider">
                          Estáticos y Carruseles
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-foreground">Diseño y Blog</h2>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Posts, carruseles apilables por páginas, portadas OG, noticias, trivias y exportación PNG/WebP/JPEG.
                      </p>
                      <div className="pt-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                        {designProjects.length} diseños guardados
                      </div>
                    </div>
                    <ArrowRight className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-brand" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onTabChange("video")}
                    className="group flex items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5 text-left transition-all hover:border-brand/60 hover:bg-elevated/70"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sun">
                        <Film className="size-5" />
                        <span className="text-xs font-semibold uppercase tracking-wider">
                          Línea de Tiempo
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-foreground">Reels y Video</h2>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Escenas 9:16 y 16:9, transiciones, pistas de audio, animaciones de entrada y exportación en WebM.
                      </p>
                      <div className="pt-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                        {videoProjects.length} proyectos de video
                      </div>
                    </div>
                    <ArrowRight className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-brand" />
                  </button>
                </div>
              </section>

              {/* Direct Shortcuts to Free Image Utilities */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">
                      Herramientas rápidas (gratis en tu navegador)
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Acceso directo a utilidades sin registro ni créditos de pago.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      modelsSectionRef.current?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:border-brand/60"
                  >
                    <Cpu className="size-3.5 text-brand" />
                    Ver modelos gratis recomendados
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => removeBgFileRef.current?.click()}
                    className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-brand/60 hover:bg-elevated"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex size-9 items-center justify-center rounded-lg bg-brand/15 text-brand">
                        <Scissors className="size-4" />
                      </div>
                      <span className="font-mono text-[10px] text-muted-foreground">Local</span>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground group-hover:text-brand">
                        Quitar fondo
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Recorta fondos con cuentagotas y descarga PNG transparente al instante.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMagicTarget({ mode: "erase" })}
                    className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-brand/60 hover:bg-elevated"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex size-9 items-center justify-center rounded-lg bg-brand/15 text-brand">
                        <Eraser className="size-4" />
                      </div>
                      <span className="font-mono text-[10px] text-muted-foreground">Pincel</span>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground group-hover:text-brand">
                        Borrar personas / objetos
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Pinta lo que sobra y rellena el fondo con los píxeles vecinos.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMagicTarget({ mode: "isolate" })}
                    className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-brand/60 hover:bg-elevated"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex size-9 items-center justify-center rounded-lg bg-brand/15 text-brand">
                        <Focus className="size-4" />
                      </div>
                      <span className="font-mono text-[10px] text-muted-foreground">Retrato</span>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground group-hover:text-brand">
                        Dejar una sola persona
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Aísla al protagonista en PNG transparente o con fondo bokeh.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const target = designProjects[0];
                      if (target) {
                        onOpenProject(target.id);
                      } else {
                        handlePreset(FORMAT_PRESETS[0]);
                      }
                    }}
                    className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-brand/60 hover:bg-elevated"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex size-9 items-center justify-center rounded-lg bg-sun/20 text-sun">
                        <Wand2 className="size-4" />
                      </div>
                      <span className="font-mono text-[10px] text-muted-foreground">Suite</span>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground group-hover:text-brand">
                        WebP, QR y SEO gratis
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Abre el editor en la pestaña Herram. para comprimir, extraer paleta y generar QR.
                      </p>
                    </div>
                  </button>
                </div>
              </section>

              {/* Quick Ecosystem & Recent strip */}
              <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <button
                  type="button"
                  onClick={() => onTabChange("proyectos")}
                  className="flex items-center justify-between rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-brand/60"
                >
                  <div>
                    <div className="text-xs font-medium text-muted-foreground">Proyectos ecosistema</div>
                    <div className="mt-0.5 text-xl font-bold text-foreground tabular-nums">
                      {ecosystems.length}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Web, FB, IG, TikTok, YT y X
                    </div>
                  </div>
                  <FolderKanban className="size-6 text-brand" />
                </button>
                <button
                  type="button"
                  onClick={() => onTabChange("plantillas")}
                  className="flex items-center justify-between rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-brand/60"
                >
                  <div>
                    <div className="text-xs font-medium text-muted-foreground">Centro de plantillas</div>
                    <div className="mt-0.5 text-xl font-bold text-foreground tabular-nums">
                      {TEMPLATES.length}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Noticias, curiosidades, trivias y más
                    </div>
                  </div>
                  <LayoutTemplate className="size-6 text-brand" />
                </button>
                <button
                  type="button"
                  onClick={() => onTabChange("banco")}
                  className="flex items-center justify-between rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-brand/60"
                >
                  <div>
                    <div className="text-xs font-medium text-muted-foreground">Biblioteca de Assets</div>
                    <div className="mt-0.5 text-xl font-bold text-foreground tabular-nums">
                      Assets · Banco · Lic.
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {licensedAssets.length} licencias registradas
                    </div>
                  </div>
                  <Database className="size-6 text-brand" />
                </button>
              </section>

              {/* Recent Creatives */}
              {projects.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-lg font-semibold text-foreground">Recientes</h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {projects.slice(0, 4).map((project) => (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => onOpenProject(project.id)}
                        className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-brand/60"
                      >
                        <div className="flex h-36 w-full items-center justify-center overflow-hidden bg-stage p-3">
                          <SceneMiniPreview project={project} />
                        </div>
                        <div className="border-t border-border px-3.5 py-2.5">
                          <div className="truncate text-xs font-semibold text-foreground group-hover:text-brand">
                            {project.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                            {project.category === "video" ? "Video" : "Diseño"} ·{" "}
                            {project.width}×{project.height}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Recommended Free & Open-Source Models */}
              <section ref={modelsSectionRef} className="space-y-4 pb-8">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-foreground">
                      Modelos gratis recomendados para tu estudio
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Alternativas open-source y capas gratuitas para quitar fondos, borrar personas (inpainting), aislar un solo sujeto, escalar fotos y subtitular videos sin pagar APIs caras.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {FREE_MODEL_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setModelCategory(cat.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        modelCategory === cat.id
                          ? "border-brand bg-brand text-brand-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {visibleModels.map((model) => (
                    <article
                      key={model.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-foreground">{model.name}</h3>
                          <span
                            className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                              model.runtime === "Navegador (Gratis)"
                                ? "bg-emerald-500/15 text-emerald-500"
                                : model.runtime === "API capa gratis"
                                  ? "bg-sun/20 text-sun"
                                  : "bg-elevated text-foreground"
                            }`}
                          >
                            {model.runtime}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="font-medium text-brand">{model.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{model.license}</span>
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {model.summary}
                        </p>
                      </div>
                      <div className="space-y-1 border-t border-border pt-2.5 text-[11px]">
                        <div>
                          <span className="font-semibold text-foreground">Ideal para: </span>
                          <span className="text-muted-foreground">{model.bestFor}</span>
                        </div>
                        <div className="truncate font-mono text-[10px] text-muted-foreground/90">
                          {model.stackHint}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* ================= PROYECTOS (ECOSISTEMAS) ================= */}
          {activeTab === "proyectos" && (
            <ProjectsHubTab
              ecosystems={ecosystems}
              projects={projects}
              onSaveEcosystem={onSaveEcosystem}
              onDeleteEcosystem={onDeleteEcosystem}
              onOpenProject={onOpenProject}
              onCreateProject={onCreateProject}
              onNotify={onNotify}
            />
          )}

          {/* ================= ARCHIVOS (TRABAJOS GUARDADOS) ================= */}
          {activeTab === "archivos" && (
            <ArchivosTab
              projects={projects}
              ecosystems={ecosystems}
              userTemplates={userTemplates}
              models={models}
              onOpenProject={onOpenProject}
              onCreateProject={onCreateProject}
              onCreateFromImage={onCreateFromImage}
              onUpdateProject={onUpdateProject}
              onDuplicateProject={onDuplicateProject}
              onDeleteProject={onDeleteProject}
              onPreviewProject={(proj) => setPreviewProject(proj)}
              onRequestSaveTemplate={(proj) => setTemplateSourceProject(proj)}
              onDeleteUserTemplate={onDeleteUserTemplate}
              onNavigateModels={() => onTabChange("model-studio")}
              onNotify={onNotify}
            />
          )}

          {/* ================= PLANTILLAS ================= */}
          {activeTab === "plantillas" && (
            <section className="space-y-6 pb-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                  <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                    Centro de plantillas
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {templatesSubMode === "visual"
                      ? `Biblioteca de ${TEMPLATES.length} plantillas visuales para TikTok, Instagram, E-commerce, noticias virales y web.`
                      : templatesSubMode === "html-blocks"
                        ? `${HTML_BLOCKS.length} bloques HTML + CSS listos para cotizaciones, facturas/invoices, emails transaccionales, landings, logins y más.`
                        : `${FRONTEND_RESOURCES.length} fuentes gratuitas y open-source de todo el mundo para acelerar tu desarrollo frontend.`}
                  </p>
                </div>

                {templatesSubMode === "visual" && ecosystems.length > 0 && (
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="whitespace-nowrap">Vincular al abrir:</span>
                    <select
                      value={assignEcoId}
                      onChange={(e) => setAssignEcoId(e.target.value)}
                      className="h-9 rounded-lg border border-border bg-card px-3 text-xs text-foreground outline-none focus:border-brand"
                    >
                      <option value="">Sin proyecto ecosistema</option>
                      {ecosystems.map((eco) => (
                        <option key={eco.id} value={eco.id}>
                          {eco.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {/* Section Mode Switcher */}
              <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-elevated/80 p-1 w-fit">
                <button
                  type="button"
                  onClick={() => setTemplatesSubMode("visual")}
                  className={`flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    templatesSubMode === "visual"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <LayoutTemplate
                    className={`size-3.5 ${templatesSubMode === "visual" ? "text-brand" : ""}`}
                  />
                  <span>Plantillas visuales</span>
                  <span className="font-mono text-[10px] tabular-nums opacity-70">
                    {TEMPLATES.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTemplatesSubMode("html-blocks")}
                  className={`flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    templatesSubMode === "html-blocks"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Code2
                    className={`size-3.5 ${templatesSubMode === "html-blocks" ? "text-brand" : ""}`}
                  />
                  <span>Bloques HTML</span>
                  <span className="font-mono text-[10px] tabular-nums opacity-70">
                    {HTML_BLOCKS.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTemplatesSubMode("frontend-resources")}
                  className={`flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    templatesSubMode === "frontend-resources"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Globe
                    className={`size-3.5 ${templatesSubMode === "frontend-resources" ? "text-brand" : ""}`}
                  />
                  <span>Fuentes gratis globales</span>
                  <span className="font-mono text-[10px] tabular-nums opacity-70">
                    {FRONTEND_RESOURCES.length}
                  </span>
                </button>
              </div>

              {templatesSubMode === "html-blocks" && (
                <HtmlBlocksGallery studioTheme={theme} onNotify={onNotify} />
              )}

              {templatesSubMode === "frontend-resources" && (
                <FrontendResourcesDirectory onNotify={onNotify} />
              )}

              {templatesSubMode === "visual" && (
              <>
              {/* Search & Format Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative min-w-[240px] flex-1 max-w-md">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    value={templateQuery}
                    onChange={(e) => {
                      setTemplateQuery(e.target.value);
                      setTemplateVisibleCount(24);
                    }}
                    placeholder="Buscar por TikTok, dropshipping, noticia, oferta, hero web…"
                    className="h-9 w-full rounded-lg border border-border bg-card pr-3 pl-9 text-xs text-foreground placeholder:text-muted-foreground/75 outline-none focus:border-brand"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-card p-0.5">
                  {(
                    [
                      { id: "all", label: "Todos" },
                      { id: "vertical", label: "9:16" },
                      { id: "portrait", label: "4:5" },
                      { id: "square", label: "1:1" },
                      { id: "wide", label: "16:9 / Web" },
                    ] as const
                  ).map((af) => (
                    <button
                      key={af.id}
                      type="button"
                      onClick={() => {
                        setTemplateAspectFilter(af.id);
                        setTemplateVisibleCount(24);
                      }}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                        templateAspectFilter === af.id
                          ? "bg-elevated text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {af.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {TEMPLATE_FILTERS.map((f) => {
                    const isActive =
                      f.id === "ecommerce"
                        ? showEcomSubFilters
                        : templateFilter === f.id;
                    const count =
                      f.id === "todas"
                        ? TEMPLATES.length
                        : f.id === "ecommerce"
                          ? TEMPLATES.filter((t) => isEcommerceTag(t.tag)).length
                          : f.id === "web"
                            ? TEMPLATES.filter((t) => t.tag === "web" || t.tag === "producto-web").length
                            : TEMPLATES.filter((t) => t.tag === f.id || t.category === f.id).length;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setTemplateFilter(f.id);
                          setTemplateVisibleCount(24);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          isActive
                            ? "border-brand bg-brand text-brand-foreground"
                            : "border-border bg-card text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <span>{f.label}</span>
                        <span
                          className={`font-mono text-[10px] tabular-nums ${
                            isActive ? "text-brand-foreground/80" : "text-muted-foreground/70"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {showEcomSubFilters && (
                  <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-brand/25 bg-brand/5 p-2">
                    {ECOM_SUB_FILTERS.map((sub) => {
                      const active = templateFilter === sub.id;
                      const count =
                        sub.id === "ecommerce"
                          ? TEMPLATES.filter((t) => isEcommerceTag(t.tag)).length
                          : TEMPLATES.filter((t) => t.tag === sub.id).length;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            setTemplateFilter(sub.id);
                            setTemplateVisibleCount(24);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? "bg-card text-brand shadow-xs"
                              : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
                          }`}
                        >
                          <span>{sub.label}</span>
                          <span className="font-mono text-[10px] tabular-nums opacity-75">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* User-saved templates converted from edits */}
              {filteredUserTemplates.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-foreground">
                      Tus plantillas guardadas ({filteredUserTemplates.length})
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredUserTemplates
                      .map((ut) => (
                        <div
                          key={ut.id}
                          className="group flex flex-col overflow-hidden rounded-xl border border-brand/40 bg-card text-left transition-colors hover:border-brand"
                        >
                          <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-stage p-4">
                            <button
                              type="button"
                              onClick={() => {
                                const now = Date.now();
                                const fresh: StudioProject = {
                                  ...JSON.parse(JSON.stringify(ut.project)),
                                  id: newId(),
                                  title: ut.name,
                                  ecosystemId: assignEcoId || undefined,
                                  createdAt: now,
                                  updatedAt: now,
                                };
                                onCreateProject(fresh);
                                onNotify(`Proyecto creado desde "${ut.name}".`);
                              }}
                              className="flex h-full w-full items-center justify-center"
                            >
                              <SceneMiniPreview project={ut.project} />
                            </button>
                            <span className="absolute top-2.5 left-2.5 rounded-md bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">
                              Propia
                            </span>
                            <span className="absolute top-2.5 right-2.5 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white">
                              {TEMPLATE_TAG_LABELS[ut.tag] || ut.tag}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewProject(ut.project);
                              }}
                              className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white opacity-0 hover:bg-brand group-hover:opacity-100"
                            >
                              <Play className="size-3" />
                              Vista previa
                            </button>
                          </div>
                          <div className="flex items-start justify-between gap-2 border-t border-border px-4 py-3">
                            <button
                              type="button"
                              onClick={() => {
                                const now = Date.now();
                                const fresh: StudioProject = {
                                  ...JSON.parse(JSON.stringify(ut.project)),
                                  id: newId(),
                                  title: ut.name,
                                  ecosystemId: assignEcoId || undefined,
                                  createdAt: now,
                                  updatedAt: now,
                                };
                                onCreateProject(fresh);
                                onNotify(`Proyecto creado desde "${ut.name}".`);
                              }}
                              className="min-w-0 flex-1 text-left"
                            >
                              <div className="truncate text-sm font-semibold text-foreground group-hover:text-brand">
                                {ut.name}
                              </div>
                              <div className="mt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                                {ut.formatLabel} · {ut.project.scenes.length}{" "}
                                {ut.category === "video" ? "esc." : "pág."}
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteUserTemplate(ut.id)}
                              title="Eliminar plantilla guardada"
                              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                <span>
                  Mostrando {visibleHubTemplates.length} de {hubTemplates.length} plantillas
                </span>
                {(templateQuery || templateAspectFilter !== "all" || templateFilter !== "todas") && (
                  <button
                    type="button"
                    onClick={() => {
                      setTemplateQuery("");
                      setTemplateAspectFilter("all");
                      setTemplateFilter("todas");
                      setTemplateVisibleCount(24);
                    }}
                    className="font-semibold text-brand hover:underline"
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>

              {hubTemplates.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border-strong bg-stage/50 px-6 py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    No encontramos plantillas con esos filtros
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Prueba otro término o cambia el formato / categoría.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {visibleHubTemplates.map((tpl) => {
                      const previewProj = templatePreviewMap.get(tpl.id) || tpl.build();
                      const badgeKey = tpl.tag || tpl.category;
                      const badgeText = TEMPLATE_TAG_LABELS[badgeKey] || badgeKey;
                      return (
                        <div
                          key={tpl.id}
                          className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-brand/60"
                        >
                          <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-stage p-4">
                            <button
                              type="button"
                              onClick={() => handleTemplate(tpl, assignEcoId || undefined)}
                              className="flex h-full w-full items-center justify-center"
                            >
                              <SceneMiniPreview project={previewProj} />
                            </button>
                            <span className="absolute top-2.5 right-2.5 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                              {badgeText}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewProject(tpl.build());
                              }}
                              title="Vista previa en pantalla completa"
                              className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white opacity-0 backdrop-blur-xs transition-opacity hover:bg-brand group-hover:opacity-100"
                            >
                              <Play className="size-3" />
                              Vista previa
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleTemplate(tpl, assignEcoId || undefined)}
                            className="border-t border-border px-4 py-3 text-left"
                          >
                            <div className="truncate text-sm font-semibold text-foreground group-hover:text-brand">
                              {tpl.name}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                              <span>{tpl.formatLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-sans">
                                {previewProj.scenes.length}{" "}
                                {tpl.category === "video" ? "esc." : "pág."}
                              </span>
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {hubTemplates.length > visibleHubTemplates.length && (
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setTemplateVisibleCount((c) => c + 24)}
                        className="h-10 rounded-lg border border-border-strong bg-card px-5 text-xs font-semibold text-foreground transition-colors hover:border-brand hover:text-brand"
                      >
                        Cargar 24 más (restan {hubTemplates.length - visibleHubTemplates.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setTemplateVisibleCount(hubTemplates.length)}
                        className="h-10 rounded-lg px-4 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                      >
                        Mostrar todas ({hubTemplates.length})
                      </button>
                    </div>
                  )}
                </>
              )}
              </>
              )}
            </section>
          )}

          {/* ================= BIBLIOTECA DE ASSETS ================= */}
          {activeTab === "banco" && (
            <ImageBankTab
              licensedAssets={licensedAssets}
              onSaveLicensed={onSaveLicensed}
              onDeleteLicensed={onDeleteLicensed}
              onUseInDesign={(src, name, w, h) => onCreateFromImage(src, name, w, h)}
              onUseMediaInVideo={(asset: MediaAsset) => {
                const now = Date.now();
                const isH = (asset.width || 1080) > (asset.height || 1920) * 1.1;
                const w = isH ? 1920 : 1080;
                const h = isH ? 1080 : 1920;
                const dur = Math.max(4, Math.round(asset.duration || 8));
                const scene = makeBlankScene({ kind: "solid", color: "#121318" }, dur);
                const audioTracks: StudioProject["audioTracks"] = [];
                if (asset.kind === "video") {
                  scene.elements.push(
                    makeVideo({
                      src: `indexeddb://${asset.id}`,
                      name: asset.name,
                      mediaDuration: asset.duration || dur,
                      x: 0,
                      y: 0,
                      w,
                      h,
                      fit: "contain",
                    })
                  );
                } else {
                  audioTracks.push({
                    id: newId(),
                    name: asset.name,
                    src: `indexeddb://${asset.id}`,
                    startTime: 0,
                    duration: dur,
                    mediaDuration: asset.duration || dur,
                    volume: 1,
                    fadeIn: 0,
                    fadeOut: 0.4,
                    muted: false,
                  });
                }
                onCreateProject({
                  id: newId(),
                  title: asset.name.replace(/\.[^.]+$/, "") || "Video desde Assets",
                  category: "video",
                  width: w,
                  height: h,
                  createdAt: now,
                  updatedAt: now,
                  scenes: [scene],
                  audioTracks,
                });
              }}
              onOpenInVideoTools={(assetId, tool) => {
                setVideoToolsReq({ tool, assetId, key: Date.now() });
                setVideoSubMode("video-tools");
                onTabChange("video");
              }}
              onOpenRemoveBg={(src, name) => setRemoveBgTarget({ src, name })}
              onOpenMagicTool={(mode, src, name) => setMagicTarget({ mode, src, name })}
              onNotify={onNotify}
            />
          )}

          {/* ================= IMAGE LAB ================= */}
          {activeTab === "image-lab" && (
            <ImageLabTab
              ecosystems={ecosystems}
              licensedAssets={licensedAssets}
              models={models}
              onCreateProject={onCreateProject}
              onSyncProjectsBatch={onSyncProjectsBatch}
              onRequestSaveTemplate={(proj) => setTemplateSourceProject(proj)}
              onNotify={onNotify}
            />
          )}

          {/* ================= DISEÑO Y BLOG / REELS Y VIDEO ================= */}
          {(activeTab === "design" || activeTab === "video") && (
            <>
              {isVideoArea && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-2">
                  <div className="flex flex-wrap items-center gap-1 rounded-lg bg-elevated/80 p-1">
                    <button
                      type="button"
                      onClick={() => setVideoSubMode("projects")}
                      className={`flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                        videoSubMode === "projects"
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Film className="size-3.5" />
                      Proyectos y plantillas
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoSubMode("content-lab")}
                      className={`flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                        videoSubMode === "content-lab"
                          ? "bg-brand text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Clapperboard className="size-3.5" />
                      Content Lab
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoSubMode("video-tools")}
                      className={`flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                        videoSubMode === "video-tools"
                          ? "bg-brand text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Wand2 className="size-3.5" />
                      Video Tools
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoSubMode("audio-tools")}
                      className={`flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                        videoSubMode === "audio-tools"
                          ? "bg-brand text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <AudioLines className="size-3.5" />
                      Audio Tools
                    </button>
                  </div>
                  <span className="px-2 text-[11px] text-muted-foreground">
                    {videoSubMode === "video-tools"
                      ? "YouTube · Audio · TikTok sin marca · Descargas · Transcripción"
                      : videoSubMode === "audio-tools"
                        ? "Voces IA · Voice Design · Aislar Voz · SFX · Agentes"
                        : "Vertical 9:16 · Cuadrado 1:1 · Horizontal 16:9"}
                  </span>
                </div>
              )}

              {isVideoArea && videoSubMode === "content-lab" ? (
                <VideoContentLab
                  ecosystems={ecosystems}
                  licensedAssets={licensedAssets}
                  models={models}
                  onCreateProject={onCreateProject}
                  onSyncProjectsBatch={onSyncProjectsBatch}
                  onRequestSaveTemplate={(proj) => setTemplateSourceProject(proj)}
                  onNotify={onNotify}
                />
              ) : isVideoArea && videoSubMode === "video-tools" ? (
                <VideoToolsTab
                  initialRequest={videoToolsReq}
                  onCreateProject={onCreateProject}
                  onCreateFromImage={(src, name, w, h) => onCreateFromImage(src, name, w, h)}
                  onOpenAssetsTab={() => onTabChange("banco")}
                  onNotify={onNotify}
                />
              ) : isVideoArea && videoSubMode === "audio-tools" ? (
                <AudioToolsTab
                  onCreateProject={onCreateProject}
                  onOpenAssetsTab={() => onTabChange("banco")}
                  onNotify={onNotify}
                />
              ) : (
            <>
              <section className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="space-y-1">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                      {isVideoArea
                        ? "Estudio de reels y video"
                        : "Estudio de foto, estáticos y blog"}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                      {isVideoArea
                        ? "Monta clips, transiciones, subtítulos y pistas de audio en línea de tiempo y exporta en WebM. Todo guardado localmente."
                        : "Edita posts, carruseles por páginas y portadas optimizadas para tu blog en WebP, PNG o JPEG. Todo guardado localmente."}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!isVideoArea ? (
                      <button
                        type="button"
                        onClick={() => onTabChange("image-lab")}
                        className="flex h-9 items-center gap-2 rounded-lg bg-brand px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-hover whitespace-nowrap"
                      >
                        <Sparkles className="size-3.5" />
                        Abrir Image Lab
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setVideoSubMode("content-lab")}
                          className="flex h-9 items-center gap-2 rounded-lg bg-brand px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-hover whitespace-nowrap"
                        >
                          <Clapperboard className="size-3.5" />
                          Abrir Content Lab
                        </button>
                        <button
                          type="button"
                          onClick={() => setVideoSubMode("video-tools")}
                          className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/60 hover:bg-elevated whitespace-nowrap"
                        >
                          <Wand2 className="size-3.5 text-brand" />
                          Video Tools
                        </button>
                        <button
                          type="button"
                          onClick={() => setVideoSubMode("audio-tools")}
                          className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/60 hover:bg-elevated whitespace-nowrap"
                        >
                          <AudioLines className="size-3.5 text-brand" />
                          Audio Tools
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setLinkUrl("");
                        setLinkTitle("");
                        setLinkModalOpen(true);
                      }}
                      className="flex h-9 items-center gap-2 rounded-lg border border-brand/40 bg-brand/10 px-3.5 text-xs font-semibold text-brand transition-colors hover:bg-brand/15 whitespace-nowrap"
                    >
                      <Link2 className="size-3.5" />
                      Desde enlace (URL)
                    </button>
                    <button
                      type="button"
                      onClick={() => importRef.current?.click()}
                      className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-elevated whitespace-nowrap"
                    >
                      <FileUp className="size-3.5" />
                      Importar (.json)
                    </button>
                  </div>
                </div>

                <div
                  className={`grid grid-cols-2 gap-3 sm:grid-cols-3 ${
                    isVideoArea ? "lg:grid-cols-3" : "lg:grid-cols-4 xl:grid-cols-5"
                  }`}
                >
                  {areaPresets.slice(0, isVideoArea ? 2 : 5).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePreset(preset)}
                      className="group flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-brand/60 hover:bg-elevated"
                    >
                      <div className="flex items-center justify-between text-muted-foreground group-hover:text-brand">
                        {preset.category === "video" ? (
                          <Film className="size-4" />
                        ) : preset.category === "blog" ? (
                          <Globe className="size-4" />
                        ) : (
                          <ImageIcon className="size-4" />
                        )}
                        <span className="font-mono text-[11px] tabular-nums">{preset.hint}</span>
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">{preset.label}</div>
                        <div className="text-xs text-muted-foreground">
                          {preset.category === "video"
                            ? "Video y línea de tiempo"
                            : preset.category === "blog"
                              ? "Blog y web"
                              : "Redes sociales"}
                        </div>
                      </div>
                    </button>
                  ))}

                  {isVideoArea && (
                    <button
                      type="button"
                      onClick={openCustomModal}
                      className="group flex flex-col justify-between gap-3 rounded-xl border border-dashed border-border-strong bg-card/60 p-4 text-left transition-all hover:border-brand/60 hover:bg-elevated"
                    >
                      <div className="flex items-center justify-between text-muted-foreground group-hover:text-brand">
                        <Plus className="size-4" />
                        <span className="font-mono text-[11px] tabular-nums">PX</span>
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">Formato personalizado</div>
                        <div className="text-xs text-muted-foreground">Define ancho y alto para tu video</div>
                      </div>
                    </button>
                  )}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-foreground">
                    {isVideoArea ? "Mis videos y reels" : "Mis diseños y creativos"}{" "}
                    <span className="ml-1 font-mono text-xs font-normal text-muted-foreground tabular-nums">
                      {filteredAreaProjects.length}
                    </span>
                  </h2>

                  {!isVideoArea && (
                    <div className="flex items-center gap-1 rounded-lg border border-border bg-elevated/70 p-0.5">
                      {(
                        [
                          ["todos", "Todo"],
                          ["redes", "Redes"],
                          ["blog", "Blog y Web"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setDesignSubFilter(key)}
                          className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                            designSubFilter === key
                              ? "bg-card text-foreground shadow-sm"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {filteredAreaProjects.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-card/50 px-6 py-12 text-center">
                    <p className="text-sm font-medium text-foreground">
                      {isVideoArea
                        ? "Aún no tienes proyectos de video en esta área."
                        : "No hay diseños en esta sección todavía."}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {isVideoArea
                        ? "Elige un formato de Reel/YouTube o una plantilla de video abajo para comenzar."
                        : "Elige una plantilla o un formato arriba para empezar a diseñar."}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredAreaProjects.map((project) => (
                      <div
                        key={project.id}
                        className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-border-strong"
                      >
                        <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-stage p-4">
                          <button
                            type="button"
                            onClick={() => onOpenProject(project.id)}
                            className="flex h-full w-full items-center justify-center"
                          >
                            <SceneMiniPreview project={project} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewProject(project);
                            }}
                            title="Ver en pantalla completa"
                            className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white opacity-0 backdrop-blur-xs transition-opacity hover:bg-brand group-hover:opacity-100"
                          >
                            <Play className="size-3" />
                            Pantalla completa
                          </button>
                        </div>
                        <div className="flex items-start justify-between gap-2 border-t border-border px-4 py-3">
                          <button
                            type="button"
                            onClick={() => onOpenProject(project.id)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="truncate text-sm font-semibold text-foreground group-hover:text-brand">
                              {project.title}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
                              <span>
                                {project.width}×{project.height}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {project.scenes.length}{" "}
                                {isVideoArea
                                  ? project.scenes.length === 1
                                    ? "escena"
                                    : "escenas"
                                  : project.scenes.length === 1
                                    ? "página"
                                    : "páginas"}
                              </span>
                              {isVideoArea && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{getTotalDuration(project).toFixed(0)}s</span>
                                </>
                              )}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground/80">
                              <span>{formatRelativeDate(project.updatedAt)}</span>
                              {project.externalUrl && sanitizeExternalUrl(project.externalUrl) && (
                                <a
                                  href={sanitizeExternalUrl(project.externalUrl)!}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 rounded bg-selection/12 px-1.5 py-0.5 text-[10px] font-semibold text-selection hover:underline"
                                >
                                  <ExternalLink className="size-2.5" />
                                  {project.externalLabel || "Enlace"}
                                </a>
                              )}
                            </div>
                          </button>
                          <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={() => setTemplateSourceProject(project)}
                              title="Convertir en plantilla"
                              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-brand"
                            >
                              <BookmarkPlus className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicateProject(project.id)}
                              title="Duplicar"
                              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground"
                            >
                              <Copy className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteProject(project.id)}
                              title="Eliminar"
                              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-4 pb-8">
                <h2 className="text-lg font-semibold text-foreground">
                  {isVideoArea ? "Plantillas de video y reels" : "Plantillas para redes y blog"}
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filteredAreaTemplates.map((tpl) => {
                    const previewProj = tpl.build();
                    return (
                      <div
                        key={tpl.id}
                        className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-brand/60"
                      >
                        <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-stage p-4">
                          <button
                            type="button"
                            onClick={() => handleTemplate(tpl)}
                            className="flex h-full w-full items-center justify-center"
                          >
                            <SceneMiniPreview project={previewProj} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewProject(previewProj);
                            }}
                            title="Vista previa en pantalla completa"
                            className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white opacity-0 backdrop-blur-xs transition-opacity hover:bg-brand group-hover:opacity-100"
                          >
                            <Play className="size-3" />
                            Vista previa
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTemplate(tpl)}
                          className="border-t border-border px-4 py-3 text-left"
                        >
                          <div className="truncate text-sm font-semibold text-foreground group-hover:text-brand">
                            {tpl.name}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                            <span>{tpl.formatLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans capitalize">{tpl.tag || tpl.category}</span>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
              )}
            </>
          )}

          {activeTab === "model-studio" && (
            <ModelStudioTab
              models={models}
              onSaveModel={onSaveModel}
              onDeleteModel={onDeleteModel}
              onUseInDesign={(src, name, w, h) => onCreateFromImage(src, name, w, h)}
              onOpenRemoveBg={(src, name) => setRemoveBgTarget({ src, name })}
              onNotify={onNotify}
            />
          )}

          {activeTab === "mcp" && (
            <McpConnectTab
              onPullFromServer={onPullFromMcp}
              onPushToServer={onPushToMcp}
              onNotify={onNotify}
            />
          )}
        </div>
      </main>

      {/* Custom size modal */}
      {customOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setCustomOpen(false)}
        >
          <form
            onSubmit={handleCustomCreate}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-card p-6 shadow-2xl"
          >
            <div>
              <h3 className="text-lg font-bold text-foreground">
                {isVideoArea ? "Crear proyecto de video" : "Crear diseño nuevo"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {isVideoArea
                  ? "Define la resolución en píxeles de tu reel o video horizontal."
                  : "Define tus dimensiones en píxeles o escoge un tamaño rápido para blog o redes."}
              </p>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">
                  {isVideoArea ? "Nombre del video" : "Nombre del diseño"}
                </span>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-sm text-foreground outline-none focus:border-brand"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted-foreground">Ancho (px)</span>
                  <input
                    type="number"
                    min={200}
                    max={4096}
                    value={customW}
                    onChange={(e) => setCustomW(Number(e.target.value))}
                    className="h-9 w-full rounded-lg border border-border bg-elevated px-3 font-mono text-sm text-foreground tabular-nums outline-none focus:border-brand"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted-foreground">Alto (px)</span>
                  <input
                    type="number"
                    min={200}
                    max={4096}
                    value={customH}
                    onChange={(e) => setCustomH(Number(e.target.value))}
                    className="h-9 w-full rounded-lg border border-border bg-elevated px-3 font-mono text-sm text-foreground tabular-nums outline-none focus:border-brand"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {areaPresets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setCustomW(p.width);
                      setCustomH(p.height);
                      setCustomTitle(p.label);
                    }}
                    className="rounded-md border border-border bg-elevated px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:border-brand/50 hover:text-foreground"
                  >
                    {p.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCustomOpen(false)}
                className="h-9 rounded-lg border border-border px-4 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-9 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
              >
                {isVideoArea ? "Abrir editor de video" : "Crear lienzo"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Standalone Background Remover */}
      {removeBgTarget && (
        <RemoveBgModal
          imageSrc={removeBgTarget.src}
          imageName={removeBgTarget.name}
          standalone
          onClose={() => setRemoveBgTarget(null)}
          onApply={(newSrc) => {
            onCreateFromImage(newSrc, `${removeBgTarget.name.replace(/\.[^.]+$/, "")} (sin fondo)`);
            setRemoveBgTarget(null);
          }}
        />
      )}

      {/* Standalone Local Magic Eraser / Single-Person Isolator */}
      {magicTarget && (
        <QuickMagicToolModal
          mode={magicTarget.mode}
          initialImageSrc={magicTarget.src}
          initialImageName={magicTarget.name}
          onClose={() => setMagicTarget(null)}
          onOpenInDesign={(src, name, w, h) => {
            onCreateFromImage(src, name, w, h);
            setMagicTarget(null);
          }}
          onNotify={onNotify}
        />
      )}

      {/* Convert project to reusable template */}
      {templateSourceProject && (
        <SaveAsTemplateModal
          project={templateSourceProject}
          onSave={(tpl) => {
            onSaveUserTemplate(tpl);
            onNotify(`Plantilla "${tpl.name}" guardada en Plantillas.`);
          }}
          onClose={() => setTemplateSourceProject(null)}
        />
      )}

      {/* Create project from external image / reel / video URL */}
      {linkModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setLinkModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              const safe = sanitizeExternalUrl(linkUrl);
              if (!safe) {
                onNotify("Introduce una URL válida (https://...).");
                return;
              }
              const info = detectMediaLinkInfo(safe);
              if (!info) return;
              setLinkBusy(true);
              try {
                const now = Date.now();
                const isVid =
                  isVideoArea ||
                  ["video", "youtube", "vimeo", "instagram", "tiktok", "facebook", "twitter"].includes(info.kind);
                const title = linkTitle.trim() || info.label || "Proyecto enlazado";
                if (!isVid && info.kind === "image") {
                  const dims = await probeRemoteImage(safe);
                  onCreateFromImage(safe, title, dims.width, dims.height);
                } else {
                  const w = isVid ? (info.kind === "youtube" || info.kind === "vimeo" ? 1920 : 1080) : 1080;
                  const h = isVid ? (info.kind === "youtube" || info.kind === "vimeo" ? 1080 : 1920) : 1080;
                  const dur = info.kind === "video" ? (await probeRemoteVideo(safe)).duration : 8;
                  const scene = makeBlankScene({ kind: "solid", color: "#121318" }, Math.max(4, Math.min(20, Math.round(dur))));
                  if (info.kind === "image") {
                    const dims = await probeRemoteImage(safe);
                    const targetW = Math.round(Math.min(w * 0.85, h * 0.85 * dims.ratio));
                    const targetH = Math.round(targetW / Math.max(0.1, dims.ratio));
                    scene.elements.push(
                      makeImage({
                        src: safe,
                        name: title,
                        x: Math.round((w - targetW) / 2),
                        y: Math.round((h - targetH) / 2),
                        w: targetW,
                        h: targetH,
                        linkUrl: safe,
                        linkLabel: info.platformName,
                      })
                    );
                  } else {
                    scene.elements.push(
                      makeVideo({
                        src: safe,
                        name: title,
                        mediaDuration: dur,
                        x: 0,
                        y: 0,
                        w,
                        h,
                        linkUrl: safe,
                        linkLabel: info.platformName,
                      })
                    );
                  }
                  onCreateProject({
                    id: newId(),
                    title,
                    category: isVid ? "video" : "redes",
                    width: w,
                    height: h,
                    createdAt: now,
                    updatedAt: now,
                    scenes: [scene],
                    audioTracks: [],
                    externalUrl: safe,
                    externalLabel: info.platformName,
                  });
                }
                setLinkModalOpen(false);
                onNotify(`Proyecto creado desde ${info.platformName}.`);
              } finally {
                setLinkBusy(false);
              }
            }}
            className="w-full max-w-md space-y-4 rounded-2xl border border-border-strong bg-card p-6 shadow-2xl"
          >
            <div className="space-y-1">
              <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
                <Link2 className="size-4 text-brand" />
                Añadir desde enlace
              </h3>
              <p className="text-xs text-muted-foreground">
                Pega una URL de imagen, video MP4/WebM, YouTube, Vimeo, Reel de Instagram, TikTok o Facebook.
              </p>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Enlace (URL)</span>
              <input
                type="url"
                required
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... o https://instagram.com/reel/..."
                className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
              />
            </label>
            {(() => {
              const info = linkUrl.trim() ? detectMediaLinkInfo(linkUrl) : null;
              if (!info) return null;
              return (
                <div className="rounded-lg border border-brand/25 bg-brand/8 px-3 py-2 text-[11px] text-foreground">
                  Plataforma detectada: <span className="font-semibold text-brand">{info.platformName}</span>
                </div>
              );
            })()}
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Título del proyecto (opcional)</span>
              <input
                type="text"
                value={linkTitle}
                onChange={(e) => setLinkTitle(e.target.value)}
                placeholder="Ej. Reel campaña lanzamiento"
                className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
              />
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="h-9 rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-elevated"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={linkBusy || !linkUrl.trim()}
                className="h-9 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
              >
                {linkBusy ? "Creando…" : "Crear en el editor"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Fullscreen Presentation / Video Preview from Dashboard */}
      {previewProject && (
        <PresentationModal
          project={previewProject}
          initialIndex={0}
          mode={previewProject.category === "video" ? "autoplay" : "present"}
          onClose={() => setPreviewProject(null)}
        />
      )}
    </div>
  );
}
