import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Copy,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  Layers,
  LayoutTemplate,
  Link2,
  Loader2,
  Lock,
  Music,
  Palette,
  PaintBucket,
  Plus,
  RefreshCw,
  Search,
  Shapes,
  Sparkles,
  Trash2,
  Type,
  Unlock,
  Wrench,
} from "lucide-react";
import { FillPicker } from "./ColorPicker";
import { ResolvedImage } from "./MediaTag";
import { ToolsPanel } from "./ToolsPanel";
import { VideoStudioPanel, type FxSubTab } from "./VideoStudioPanel";
import {
  ArrowLeftRight,
  SlidersHorizontal,
  Subtitles,
} from "lucide-react";
import {
  detectMediaLinkInfo,
  probeRemoteImage,
  probeRemoteVideo,
  sanitizeExternalUrl,
} from "@/src/lib/links";
import { SHAPE_GROUPS, getShapeSvgPathD } from "@/src/lib/shapes";
import {
  deleteMediaAsset,
  listMediaAssets,
  probeAudioFile,
  probeImageFile,
  probeVideoFile,
  saveMediaBlob,
} from "@/src/lib/storage";
import { STOCK_PHOTOS, TEMPLATES, isEcommerceTag, type StudioTemplate } from "@/src/lib/templates";
import {
  CANVAS_FONTS,
  fillToCss,
  makeShape,
  makeText,
  type BrandKit,
  type CanvasElement,
  type FillStyle,
  type ImageElement,
  type MediaAsset,
  type Scene,
  type ShapeKind,
  type StudioProject,
  type TextElement,
  type VideoElement,
} from "@/src/lib/types";

export type SideTab =
  | "video-fx"
  | "fx-transitions"
  | "fx-effects"
  | "fx-captions"
  | "fx-filters"
  | "fx-overlays"
  | "audio"
  | "templates"
  | "text"
  | "shapes"
  | "media"
  | "tools"
  | "ai"
  | "brand"
  | "background"
  | "layers";

type CopyIdeaResult = {
  headlines: string[];
  subtitles: string[];
  caption: string;
  blogIntro: string;
  hashtags: string[];
};

const TEXT_PRESETS: { label: string; style: string; preset: Partial<TextElement> & { text: string } }[] = [
  {
    label: "Añadir un título",
    style: "font-display text-xl font-extrabold",
    preset: {
      text: "Tu título aquí",
      fontFamily: "Bricolage Grotesque",
      fontSize: 96,
      fontWeight: 800,
      lineHeight: 1.04,
      w: 760,
      h: 120,
    },
  },
  {
    label: "Subtítulo editorial",
    style: "text-base font-semibold",
    preset: {
      text: "Un subtítulo claro y directo",
      fontFamily: "DM Sans",
      fontSize: 48,
      fontWeight: 600,
      w: 680,
      h: 72,
    },
  },
  {
    label: "Párrafo para blog o post",
    style: "text-xs leading-relaxed",
    preset: {
      text: "Escribe aquí el contenido principal de tu publicación o resumen del artículo.",
      fontFamily: "Lora",
      fontSize: 32,
      fontWeight: 400,
      lineHeight: 1.38,
      w: 700,
      h: 130,
    },
  },
  {
    label: "Subtítulo estilo Reel",
    style: "inline-block rounded-lg bg-brand px-2.5 py-1 text-xs font-bold text-white",
    preset: {
      text: "Subtítulo destacado",
      fontFamily: "Plus Jakarta Sans",
      fontSize: 44,
      fontWeight: 800,
      color: "#FFFFFF",
      align: "center",
      bgEnabled: true,
      bgColor: "#121318",
      bgPadding: 18,
      bgRadius: 16,
      w: 640,
      h: 84,
    },
  },
  {
    label: "Titular serif de revista",
    style: "font-serif text-xl italic",
    preset: {
      text: "Historia visual",
      fontFamily: "Playfair Display",
      fontSize: 84,
      fontWeight: 700,
      italic: true,
      w: 720,
      h: 112,
    },
  },
  {
    label: "Impacto / Oferta",
    style: "text-lg font-black uppercase tracking-wider",
    preset: {
      text: "NUEVO LANZAMIENTO",
      fontFamily: "Anton",
      fontSize: 86,
      fontWeight: 400,
      letterSpacing: 2,
      w: 780,
      h: 108,
    },
  },
  {
    label: "Firma manuscrita",
    style: "text-xl font-bold",
    preset: {
      text: "Hecho a mano",
      fontFamily: "Caveat",
      fontSize: 88,
      fontWeight: 700,
      w: 600,
      h: 110,
    },
  },
];

const RAIL_ITEMS: {
  id: SideTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  videoOnly?: boolean;
}[] = [
  { id: "video-fx", label: "FX Video", icon: Clapperboard, videoOnly: true },
  { id: "media", label: "Assets", icon: Database },
  { id: "templates", label: "Plantillas", icon: LayoutTemplate },
  { id: "text", label: "Texto", icon: Type },
  { id: "shapes", label: "Elementos", icon: Shapes },
  { id: "tools", label: "Herram.", icon: Wrench },
  { id: "ai", label: "Textos IA", icon: Sparkles },
  { id: "brand", label: "Marca", icon: Palette },
  { id: "background", label: "Fondo", icon: PaintBucket },
  { id: "layers", label: "Capas", icon: Layers },
];

const CAPCUT_BIN_TABS: {
  id: SideTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "media", label: "Medios", icon: Database },
  { id: "audio", label: "Audio", icon: Music },
  { id: "text", label: "Texto", icon: Type },
  { id: "shapes", label: "Stickers", icon: Shapes },
  { id: "fx-effects", label: "Efectos", icon: Sparkles },
  { id: "fx-transitions", label: "Transic.", icon: ArrowLeftRight },
  { id: "fx-filters", label: "Filtros", icon: SlidersHorizontal },
  { id: "fx-captions", label: "Subtít.", icon: Subtitles },
  { id: "fx-overlays", label: "Overlays", icon: Clapperboard },
  { id: "templates", label: "Plantillas", icon: LayoutTemplate },
  { id: "tools", label: "Herram.", icon: Wrench },
  { id: "layers", label: "Capas", icon: Layers },
];

export function SidePanel({
  studioMode,
  canvasWidth,
  canvasHeight,
  activeTab,
  onTabChange,
  elements,
  selectedIds,
  background,
  brandKit,
  onBrandKitChange,
  onApplyTemplate,
  onAddText,
  onAddShape,
  onAddElementGroup,
  onAddImage,
  onAddVideo,
  onAddAudio,
  onSetBackground,
  onSelectElement,
  onToggleVisible,
  onToggleLock,
  onMoveLayer,
  onDeleteElement,
  onOpenRemoveBgForSelected,
  onOpenRemoveBgFile,
  onAutoEnhanceSelected,
  onResizeCanvas,
  activeScene,
  scenesCount,
  showSafeZone,
  onToggleSafeZone,
  onUpdateScene,
  onApplyFxToAllScenes,
  onAddTextElement,
  onAddTimedElements,
  onUpdateElement,
  onPreviewTransition,
  onOpenAssetsLibrary,
  onNotify,
}: {
  studioMode: "design" | "video";
  canvasWidth: number;
  canvasHeight: number;
  activeTab: SideTab;
  onTabChange: (tab: SideTab) => void;
  elements: CanvasElement[];
  selectedIds: string[];
  background: FillStyle;
  brandKit: BrandKit;
  onBrandKitChange: (kit: BrandKit) => void;
  onApplyTemplate: (project: StudioProject) => void;
  onAddText: (preset: Partial<TextElement> & { text: string }) => void;
  onAddShape: (kind: ShapeKind) => void;
  onAddElementGroup: (els: CanvasElement[]) => void;
  onAddImage: (src: string, name: string, ratio: number) => void;
  onAddVideo: (src: string, name: string, width: number, height: number, duration: number) => void;
  onAddAudio: (src: string, name: string, duration: number) => void;
  onSetBackground: (fill: FillStyle) => void;
  onSelectElement: (id: string) => void;
  onToggleVisible: (id: string) => void;
  onToggleLock: (id: string) => void;
  onMoveLayer: (id: string, dir: "up" | "down") => void;
  onDeleteElement: (id: string) => void;
  onOpenRemoveBgForSelected: () => void;
  onOpenRemoveBgFile: (src: string, name: string) => void;
  onAutoEnhanceSelected: () => void;
  onResizeCanvas: (w: number, h: number) => void;
  activeScene: Scene;
  scenesCount: number;
  showSafeZone: boolean;
  onToggleSafeZone: () => void;
  onUpdateScene: (patch: Partial<Scene>) => void;
  onApplyFxToAllScenes: (patch: Partial<Scene>, label: string) => void;
  onAddTextElement: (el: TextElement) => void;
  onAddTimedElements: (els: TextElement[]) => void;
  onUpdateElement: (id: string, patch: Partial<CanvasElement>) => void;
  onPreviewTransition: () => void;
  onOpenAssetsLibrary?: () => void;
  onNotify: (msg: string) => void;
}) {
  const isVideo = studioMode === "video";
  const selectedImage =
    selectedIds.length === 1
      ? ((elements.find((e) => e.id === selectedIds[0] && e.type === "image") as
          | ImageElement
          | undefined) ?? null)
      : null;
  const selectedMedia =
    selectedIds.length === 1
      ? ((elements.find(
          (e) => e.id === selectedIds[0] && (e.type === "video" || e.type === "image")
        ) as VideoElement | ImageElement | undefined) ?? null)
      : null;
  const [tplFilter, setTplFilter] = useState<"todos" | "ecommerce" | "redes" | "blog">("todos");
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [assetKindFilter, setAssetKindFilter] = useState<"todos" | "video" | "audio" | "image">("todos");
  const [assetQuery, setAssetQuery] = useState("");
  const [videoTextMode, setVideoTextMode] = useState<"titles" | "captions">("titles");
  const [uploading, setUploading] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState("");
  const [linkLabelInput, setLinkLabelInput] = useState("");
  const [linkAdding, setLinkAdding] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const audioBinInputRef = useRef<HTMLInputElement>(null);
  const logoRef = useRef<HTMLInputElement>(null);

  // Brand kit state
  const [newBrandColor, setNewBrandColor] = useState("#2B4BD6");

  // AI copy assistant state (free-tier gemini-helium)
  const [aiTopic, setAiTopic] = useState("");
  const [aiFormat, setAiFormat] = useState(isVideo ? "Reel / TikTok" : "Portada de blog");
  const [aiTone, setAiTone] = useState("Editorial y cercano");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<CopyIdeaResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === "media" || activeTab === "audio") {
      listMediaAssets().then(setAssets);
    }
  }, [activeTab]);

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (file.type.startsWith("image/")) {
          const { width, height } = await probeImageFile(file);
          const { src } = await saveMediaBlob(file, {
            name: file.name,
            kind: "image",
            mimeType: file.type,
            width,
            height,
          });
          onAddImage(src, file.name, height > 0 ? width / height : 1);
        } else if (file.type.startsWith("video/")) {
          const { width, height, duration } = await probeVideoFile(file);
          const { src } = await saveMediaBlob(file, {
            name: file.name,
            kind: "video",
            mimeType: file.type,
            width,
            height,
            duration,
          });
          onAddVideo(src, file.name, width, height, duration);
        } else if (file.type.startsWith("audio/")) {
          const { duration } = await probeAudioFile(file);
          const { src } = await saveMediaBlob(file, {
            name: file.name,
            kind: "audio",
            mimeType: file.type,
            duration,
          });
          onAddAudio(src, file.name, duration);
        }
      }
      setAssets(await listMediaAssets());
      onNotify("Archivo añadido y guardado localmente.");
    } catch {
      onNotify("No se pudo guardar el archivo en el navegador.");
    } finally {
      setUploading(false);
    }
  };

  const handleAddMediaFromLink = async (forceKind?: "image" | "video") => {
    const safe = sanitizeExternalUrl(linkUrlInput);
    if (!safe) {
      onNotify("Introduce un enlace válido (https://...).");
      return;
    }
    const info = detectMediaLinkInfo(safe);
    if (!info) return;
    setLinkAdding(true);
    try {
      const targetKind: "image" | "video" =
        forceKind ||
        (info.kind === "image"
          ? "image"
          : ["video", "youtube", "vimeo", "instagram", "tiktok", "facebook", "twitter"].includes(info.kind)
            ? "video"
            : isVideo
              ? "video"
              : "image");

      const displayName = linkLabelInput.trim() || info.label || "Recurso enlazado";
      if (targetKind === "image") {
        const dims = await probeRemoteImage(safe);
        onAddImage(safe, displayName, dims.ratio);
        onNotify(`Imagen añadida desde enlace (${info.platformName}).`);
      } else if (info.kind === "video") {
        const dims = await probeRemoteVideo(safe);
        onAddVideo(safe, displayName, dims.width, dims.height, dims.duration);
        onNotify("Video enlazado añadido a la escena.");
      } else {
        // Social reel / YouTube / Vimeo link card
        onAddVideo(safe, displayName, canvasWidth, canvasHeight, 8);
        onNotify(`${info.platformName} enlazado a la escena.`);
      }
      setLinkUrlInput("");
      setLinkLabelInput("");
    } finally {
      setLinkAdding(false);
    }
  };

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const { width, height } = await probeImageFile(file);
    const { asset, src } = await saveMediaBlob(file, {
      name: file.name,
      kind: "image",
      mimeType: file.type,
      width,
      height,
    });
    onBrandKitChange({
      ...brandKit,
      logos: [...brandKit.logos, { id: asset.id, name: file.name, src }],
    });
    onNotify("Logotipo guardado en tu Kit de Marca.");
  };

  const handleGenerateCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/ai/copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: aiTopic.trim(),
          format: aiFormat,
          tone: aiTone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || "No se pudo conectar con el asistente.");
        return;
      }
      setAiResult(data as CopyIdeaResult);
    } catch {
      setAiError("Error de red al consultar el asistente de textos.");
    } finally {
      setAiLoading(false);
    }
  };

  const copyToClipboard = (txt: string) => {
    navigator.clipboard?.writeText(txt).then(() => onNotify("Copiado al portapapeles."));
  };

  const filteredTemplates: StudioTemplate[] = isVideo
    ? TEMPLATES.filter((t) => t.category === "video")
    : tplFilter === "todos"
      ? TEMPLATES.filter((t) => t.category !== "video")
      : tplFilter === "ecommerce"
        ? TEMPLATES.filter((t) => t.category !== "video" && isEcommerceTag(t.tag))
        : TEMPLATES.filter((t) => t.category === tplFilter);

  const baseAssets = isVideo ? assets : assets.filter((a) => a.kind === "image");
  const visibleAssets = baseAssets.filter((a) => {
    if (isVideo && assetKindFilter !== "todos" && a.kind !== assetKindFilter) return false;
    if (assetQuery.trim() && !a.name.toLowerCase().includes(assetQuery.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  const forcedVideoSubTab: FxSubTab | undefined =
    activeTab === "fx-transitions"
      ? "transitions"
      : activeTab === "fx-effects"
        ? "effects"
        : activeTab === "fx-captions"
          ? "captions"
          : activeTab === "fx-filters"
            ? "filters"
            : activeTab === "fx-overlays"
              ? "overlays"
              : undefined;

  const isVideoFxTab =
    activeTab === "video-fx" || Boolean(forcedVideoSubTab);

  const activeCategoryLabel =
    CAPCUT_BIN_TABS.find((t) => t.id === activeTab)?.label ||
    RAIL_ITEMS.find((r) => r.id === activeTab)?.label ||
    "Estudio";

  const audioAssets = assets.filter((a) => a.kind === "audio");

  return (
    <aside className="flex shrink-0 border-r border-border bg-panel">
      {/* Vertical icon rail in Design mode; CapCut uses horizontal top bin categories instead */}
      {!isVideo && (
        <nav className="flex w-[64px] shrink-0 flex-col items-center gap-1 border-r border-border py-2">
          {RAIL_ITEMS.filter((item) => !item.videoOnly).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex w-13 flex-col items-center gap-1 rounded-lg py-2 text-[10px] font-medium transition-colors ${
                  active
                    ? "bg-brand/12 text-brand"
                    : "text-muted-foreground hover:bg-elevated hover:text-foreground"
                }`}
              >
                <Icon className="size-4" />
                <span className="truncate max-w-full px-0.5">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Drawer body (wider CapCut Left Media/FX Bin in video mode) */}
      <div
        className={`flex shrink-0 flex-col overflow-hidden bg-panel ${
          isVideo ? "w-[330px] xl:w-[368px]" : "w-[264px]"
        }`}
      >
        {isVideo ? (
          <div className="shrink-0 border-b border-border bg-panel">
            {/* CapCut horizontal 2-row category bar at top of Left Bin */}
            <div className="grid grid-cols-6 gap-0.5 p-1.5">
              {CAPCUT_BIN_TABS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    title={item.label}
                    className={`flex flex-col items-center justify-center gap-1 rounded-md py-1.5 text-[10px] font-medium transition-colors ${
                      active
                        ? "bg-brand/14 text-brand font-semibold"
                        : "text-muted-foreground hover:bg-elevated hover:text-foreground"
                    }`}
                  >
                    <Icon className="size-3.5" />
                    <span className="max-w-full truncate px-0.5 leading-none">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex h-8 items-center justify-between border-t border-border/70 px-3">
              <span className="text-[11px] font-semibold text-foreground">
                {activeCategoryLabel}
              </span>
              {activeTab === "layers" && (
                <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                  {elements.length} capas
                </span>
              )}
              {(activeTab === "media" || activeTab === "audio") && onOpenAssetsLibrary && (
                <button
                  type="button"
                  onClick={onOpenAssetsLibrary}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-brand hover:underline"
                >
                  Biblioteca completa <ExternalLink className="size-2.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex h-11 shrink-0 items-center justify-between border-b border-border px-3.5">
            <span className="text-xs font-semibold text-foreground">
              {activeCategoryLabel}
            </span>
            {activeTab === "layers" && (
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {elements.length}
              </span>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-3.5">
          {/* VIDEO FX STUDIO (Direct Transitions / Effects / Captions / Filters / Overlays) */}
          {isVideoFxTab && isVideo && (
            <VideoStudioPanel
              scene={activeScene}
              scenesCount={scenesCount}
              canvasWidth={canvasWidth}
              canvasHeight={canvasHeight}
              selectedMedia={selectedMedia}
              showSafeZone={showSafeZone}
              forcedSubTab={forcedVideoSubTab}
              onToggleSafeZone={onToggleSafeZone}
              onUpdateScene={onUpdateScene}
              onApplyToAllScenes={onApplyFxToAllScenes}
              onAddTextElement={onAddTextElement}
              onAddTimedElements={onAddTimedElements}
              onUpdateSelectedMedia={onUpdateElement}
              onPreviewTransition={onPreviewTransition}
              onNotify={onNotify}
            />
          )}

          {/* CAPCUT AUDIO BIN */}
          {activeTab === "audio" && isVideo && (
            <div className="space-y-3">
              <input
                ref={audioBinInputRef}
                type="file"
                accept="audio/*"
                multiple
                onChange={(e) => handleUploadFiles(e.target.files)}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => audioBinInputRef.current?.click()}
                className="flex h-16 w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border-strong bg-elevated/60 px-3 text-center transition-colors hover:border-brand"
              >
                {uploading ? (
                  <Loader2 className="size-4 animate-spin text-brand" />
                ) : (
                  <Music className="size-4 text-sun" />
                )}
                <span className="text-xs font-semibold text-foreground">
                  {uploading ? "Importando..." : "Importar música o narración (MP3 / WAV)"}
                </span>
              </button>

              {audioAssets.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                    <span>Pistas en Biblioteca</span>
                    <span className="font-mono text-[10px] tabular-nums">{audioAssets.length}</span>
                  </div>
                  {audioAssets.map((asset) => {
                    const src = `indexeddb://${asset.id}`;
                    return (
                      <div
                        key={asset.id}
                        className="group flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-2 hover:border-brand/60"
                      >
                        <button
                          type="button"
                          onClick={() => onAddAudio(src, asset.name, asset.duration || 10)}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-sun/15 text-sun">
                            <Music className="size-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[11px] font-semibold text-foreground">
                              {asset.name}
                            </div>
                            <div className="font-mono text-[10px] text-muted-foreground tabular-nums">
                              {(asset.duration || 10).toFixed(1)}s · Clic para añadir
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteMediaAsset(asset.id);
                            setAssets((prev) => prev.filter((a) => a.id !== asset.id));
                          }}
                          title="Eliminar"
                          className="rounded p-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-danger"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-elevated/40 p-4 text-center text-[11px] text-muted-foreground">
                  No tienes audios locales aún. Sube un archivo MP3/WAV arriba o extrae audio desde un video en Video Tools.
                </div>
              )}
            </div>
          )}

          {/* TEMPLATES */}
          {activeTab === "templates" && (
            <div className="space-y-3">
              {!isVideo && (
                <div className="grid grid-cols-4 gap-1 rounded-lg bg-elevated p-1">
                  {(
                    [
                      ["todos", "Todo"],
                      ["ecommerce", "Tienda"],
                      ["redes", "Redes"],
                      ["blog", "Blog"],
                    ] as const
                  ).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setTplFilter(k)}
                      className={`rounded-md py-1 text-[10px] font-medium transition-colors ${
                        tplFilter === k
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              <div className="space-y-2.5">
                {filteredTemplates.map((tpl) => {
                  const preview = tpl.build();
                  const scene = preview.scenes[0];
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => onApplyTemplate(tpl.build())}
                      className="group w-full overflow-hidden rounded-lg border border-border bg-card text-left transition-colors hover:border-brand/60"
                    >
                      <div
                        className="relative flex h-24 w-full items-center justify-center overflow-hidden"
                        style={{ background: fillToCss(scene.background) }}
                      >
                        {scene.elements
                          .filter((el) => el.type === "image")
                          .slice(0, 1)
                          .map((el) => (
                            <ResolvedImage
                              key={el.id}
                              src={el.type === "image" ? el.src : ""}
                              alt={tpl.name}
                              className="h-full w-full object-cover opacity-90 transition-transform duration-200 group-hover:scale-105"
                            />
                          ))}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                        <div className="absolute right-2.5 bottom-2 left-2.5">
                          <div className="truncate text-xs font-semibold text-white">
                            {tpl.name}
                          </div>
                          <div className="font-mono text-[10px] text-white/75 tabular-nums">
                            {tpl.formatLabel}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TEXT (with quick Titles vs Viral Captions switch in CapCut video mode) */}
          {activeTab === "text" && (
            <div className="space-y-3">
              {isVideo && (
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-elevated p-1">
                  <button
                    type="button"
                    onClick={() => setVideoTextMode("titles")}
                    className={`rounded-md py-1 text-[10px] font-semibold transition-colors ${
                      videoTextMode === "titles"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Títulos y texto
                  </button>
                  <button
                    type="button"
                    onClick={() => setVideoTextMode("captions")}
                    className={`rounded-md py-1 text-[10px] font-semibold transition-colors ${
                      videoTextMode === "captions"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Subtítulos virales
                  </button>
                </div>
              )}

              {isVideo && videoTextMode === "captions" ? (
                <VideoStudioPanel
                  scene={activeScene}
                  scenesCount={scenesCount}
                  canvasWidth={canvasWidth}
                  canvasHeight={canvasHeight}
                  selectedMedia={selectedMedia}
                  showSafeZone={showSafeZone}
                  forcedSubTab="captions"
                  onToggleSafeZone={onToggleSafeZone}
                  onUpdateScene={onUpdateScene}
                  onApplyToAllScenes={onApplyFxToAllScenes}
                  onAddTextElement={onAddTextElement}
                  onAddTimedElements={onAddTimedElements}
                  onUpdateSelectedMedia={onUpdateElement}
                  onPreviewTransition={onPreviewTransition}
                  onNotify={onNotify}
                />
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAddText({
                        text: "Nuevo texto",
                        fontFamily: brandKit.headingFont,
                        fontSize: 64,
                        fontWeight: 700,
                      })
                    }
                    className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
                  >
                    <Plus className="size-3.5" />
                    Agregar cuadro de texto
                  </button>

                  <div className="space-y-2 pt-2">
                    {TEXT_PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => onAddText(p.preset)}
                        className="w-full rounded-lg border border-border bg-card px-3 py-3 text-left text-foreground transition-colors hover:border-brand/50 hover:bg-elevated"
                      >
                        <span className={`block truncate ${p.style}`}>{p.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ELEMENTOS & FORMAS (Canva-style) */}
          {activeTab === "shapes" && (() => {
            const accent = brandKit.colors[0] || "#E8452C";
            const cx = Math.round(canvasWidth / 2);
            const cy = Math.round(canvasHeight / 2);
            const addBlock = (id: string) => {
              if (id === "cta") {
                onAddElementGroup([
                  makeShape("badge", {
                    name: "Botón CTA",
                    x: cx - 170,
                    y: cy - 42,
                    w: 340,
                    h: 84,
                    fill: { kind: "solid", color: accent },
                    shadow: { enabled: true, color: "rgba(0,0,0,0.28)", blur: 18, x: 0, y: 8 },
                  }),
                  makeText({
                    text: "LEER AHORA →",
                    name: "Texto CTA",
                    fontFamily: brandKit.headingFont,
                    fontSize: 30,
                    fontWeight: 800,
                    color: "#FFFFFF",
                    align: "center",
                    x: cx - 150,
                    y: cy - 18,
                    w: 300,
                    h: 44,
                  }),
                ]);
              } else if (id === "sale-sticker") {
                onAddElementGroup([
                  makeShape("starburst", {
                    name: "Sello oferta",
                    x: cx - 110,
                    y: cy - 110,
                    w: 220,
                    h: 220,
                    fill: { kind: "solid", color: "#F2B632" },
                    rotation: -10,
                  }),
                  makeText({
                    text: "NUEVO\n2026",
                    name: "Texto sello",
                    fontFamily: "Anton",
                    fontSize: 40,
                    fontWeight: 400,
                    lineHeight: 0.95,
                    color: "#121318",
                    align: "center",
                    rotation: -10,
                    x: cx - 80,
                    y: cy - 38,
                    w: 160,
                    h: 82,
                  }),
                ]);
              } else if (id === "step-badge") {
                onAddElementGroup([
                  makeShape("ellipse", {
                    name: "Círculo paso",
                    x: cx - 54,
                    y: cy - 54,
                    w: 108,
                    h: 108,
                    fill: { kind: "solid", color: accent },
                  }),
                  makeText({
                    text: "01",
                    name: "Número paso",
                    fontFamily: brandKit.headingFont,
                    fontSize: 46,
                    fontWeight: 800,
                    color: "#FFFFFF",
                    align: "center",
                    x: cx - 44,
                    y: cy - 26,
                    w: 88,
                    h: 56,
                  }),
                ]);
              } else if (id === "card") {
                onAddElementGroup([
                  makeShape("rect", {
                    name: "Tarjeta editorial",
                    x: cx - 260,
                    y: cy - 150,
                    w: 520,
                    h: 300,
                    radius: 28,
                    fill: { kind: "solid", color: "#FFFFFF" },
                    borderColor: "#E5E0D6",
                    borderWidth: 2,
                    shadow: { enabled: true, color: "rgba(0,0,0,0.16)", blur: 28, x: 0, y: 12 },
                  }),
                  makeShape("badge", {
                    name: "Etiqueta tarjeta",
                    x: cx - 220,
                    y: cy - 110,
                    w: 140,
                    h: 38,
                    fill: { kind: "solid", color: accent },
                  }),
                  makeText({
                    text: "GUÍA",
                    fontFamily: brandKit.bodyFont,
                    fontSize: 18,
                    fontWeight: 700,
                    letterSpacing: 1.5,
                    color: "#FFFFFF",
                    align: "center",
                    x: cx - 220,
                    y: cy - 102,
                    w: 140,
                    h: 26,
                  }),
                  makeText({
                    text: "Título destacado para carrusel o blog",
                    fontFamily: brandKit.headingFont,
                    fontSize: 42,
                    fontWeight: 800,
                    lineHeight: 1.1,
                    color: "#121318",
                    x: cx - 220,
                    y: cy - 48,
                    w: 440,
                    h: 120,
                  }),
                ]);
              } else if (id === "quote") {
                onAddElementGroup([
                  makeShape("line", {
                    name: "Acento cita",
                    x: cx - 240,
                    y: cy - 70,
                    w: 72,
                    h: 8,
                    fill: { kind: "solid", color: accent },
                  }),
                  makeText({
                    text: "“Las ideas simples bien ejecutadas se comparten solas.”",
                    name: "Texto cita",
                    fontFamily: "Playfair Display",
                    fontSize: 40,
                    fontWeight: 700,
                    italic: true,
                    lineHeight: 1.2,
                    color: "#1B1A22",
                    x: cx - 240,
                    y: cy - 40,
                    w: 480,
                    h: 130,
                  }),
                ]);
              } else if (id === "divider") {
                onAddElementGroup([
                  makeShape("line", {
                    name: "Línea izq.",
                    x: cx - 220,
                    y: cy - 2,
                    w: 180,
                    h: 4,
                    fill: { kind: "solid", color: accent },
                  }),
                  makeShape("sparkle", {
                    name: "Destello centro",
                    x: cx - 18,
                    y: cy - 18,
                    w: 36,
                    h: 36,
                    fill: { kind: "solid", color: accent },
                  }),
                  makeShape("line", {
                    name: "Línea der.",
                    x: cx + 40,
                    y: cy - 2,
                    w: 180,
                    h: 4,
                    fill: { kind: "solid", color: accent },
                  }),
                ]);
              }
            };

            return (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-muted-foreground">
                    Bloques listos (1 clic)
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ["cta", "Botón CTA"],
                        ["sale-sticker", "Sello oferta"],
                        ["step-badge", "Paso 01"],
                        ["card", "Tarjeta"],
                        ["quote", "Cita editorial"],
                        ["divider", "Separador"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => addBlock(id)}
                        className="flex h-10 items-center justify-center rounded-lg border border-border bg-card px-2 text-[11px] font-semibold text-foreground transition-colors hover:border-brand/60 hover:bg-elevated"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {SHAPE_GROUPS.map((group) => (
                  <div key={group.title} className="space-y-2">
                    <div className="text-[11px] font-semibold text-muted-foreground">
                      {group.title}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {group.items.map(({ kind, label }) => (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => onAddShape(kind)}
                          title={label}
                          className="group flex flex-col items-center justify-center gap-1.5 rounded-lg border border-border bg-card py-2.5 px-1 text-[10px] font-medium text-muted-foreground transition-colors hover:border-brand/60 hover:bg-elevated hover:text-foreground"
                        >
                          <svg width="26" height="26" viewBox="0 0 28 28" className="block text-brand transition-transform group-hover:scale-105">
                            {kind === "dashed-line" ? (
                              <line
                                x1="2"
                                y1="14"
                                x2="26"
                                y2="14"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeDasharray="5 4"
                              />
                            ) : (
                              <path
                                d={getShapeSvgPathD(
                                  kind,
                                  kind === "line" ? 26 : 24,
                                  kind === "line" ? 5 : kind === "badge" || kind === "ribbon" ? 13 : 24,
                                  kind === "rect" ? 3 : 0
                                )}
                                fill="currentColor"
                                fillRule={kind === "ring" ? "evenodd" : undefined}
                                transform={
                                  kind === "line"
                                    ? "translate(1, 11.5)"
                                    : kind === "badge" || kind === "ribbon"
                                      ? "translate(2, 7.5)"
                                      : "translate(2, 2)"
                                }
                              />
                            )}
                          </svg>
                          <span className="truncate max-w-full">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}

          {/* FREE TOOLS PANEL */}
          {activeTab === "tools" && (
            <ToolsPanel
              studioMode={studioMode}
              selectedImage={selectedImage}
              brandKit={brandKit}
              onBrandKitChange={onBrandKitChange}
              onOpenRemoveBgForSelected={onOpenRemoveBgForSelected}
              onOpenRemoveBgFile={onOpenRemoveBgFile}
              onAutoEnhanceSelected={onAutoEnhanceSelected}
              onAddImage={onAddImage}
              onSetBackground={onSetBackground}
              onResizeCanvas={onResizeCanvas}
              onNotify={onNotify}
            />
          )}

          {/* MEDIA / ASSETS DIRECTOS */}
          {activeTab === "media" && (
            <div className="space-y-4">
              {onOpenAssetsLibrary && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-foreground">
                      Biblioteca de Assets
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {baseAssets.length} recursos listos
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => listMediaAssets().then(setAssets)}
                      title="Actualizar lista de assets"
                      className="flex size-7 items-center justify-center rounded-md border border-border bg-elevated text-muted-foreground hover:text-foreground"
                    >
                      <RefreshCw className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={onOpenAssetsLibrary}
                      className="flex h-7 items-center gap-1 rounded-md bg-brand px-2.5 text-[10px] font-semibold text-white hover:bg-brand-hover whitespace-nowrap"
                    >
                      <ExternalLink className="size-3" />
                      Abrir todo
                    </button>
                  </div>
                </div>
              )}

              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept={isVideo ? "image/*,video/*,audio/*" : "image/*"}
                  multiple
                  onChange={(e) => handleUploadFiles(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="flex h-16 w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border-strong bg-elevated/60 px-3 text-center transition-colors hover:border-brand"
                >
                  {uploading ? (
                    <Loader2 className="size-4 animate-spin text-brand" />
                  ) : (
                    <ImagePlus className="size-4 text-brand" />
                  )}
                  <span className="text-xs font-semibold text-foreground">
                    {uploading
                      ? "Guardando..."
                      : isVideo
                        ? "Subir video, audio o imagen"
                        : "Subir imagen o fotografía"}
                  </span>
                </button>
              </div>

              {/* Quick filter & search for Biblioteca de Assets */}
              <div className="space-y-2">
                {isVideo && (
                  <div className="grid grid-cols-4 gap-1 rounded-lg border border-border bg-elevated p-0.5">
                    {(
                      [
                        ["todos", "Todo"],
                        ["video", "Video"],
                        ["audio", "Audio"],
                        ["image", "Img"],
                      ] as const
                    ).map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setAssetKindFilter(k)}
                        className={`h-6 rounded text-[10px] font-semibold transition-colors ${
                          assetKindFilter === k
                            ? "bg-card text-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                )}

                <div className="relative">
                  <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    value={assetQuery}
                    onChange={(e) => setAssetQuery(e.target.value)}
                    placeholder="Buscar en tus assets…"
                    className="h-7 w-full rounded-md border border-border bg-elevated pr-2.5 pl-7 text-[11px] text-foreground placeholder:text-muted-foreground outline-none focus:border-brand"
                  />
                </div>
              </div>

              {visibleAssets.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                    <span>Clic para insertar en escena</span>
                    <span className="font-mono text-[10px] tabular-nums">{visibleAssets.length}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {visibleAssets.map((asset) => {
                      const src = `indexeddb://${asset.id}`;
                      return (
                        <div
                          key={asset.id}
                          className="group relative overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-brand/60"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              if (asset.kind === "image") {
                                const r =
                                  asset.width && asset.height ? asset.width / asset.height : 1;
                                onAddImage(src, asset.name, r);
                              } else if (asset.kind === "video") {
                                onAddVideo(
                                  src,
                                  asset.name,
                                  asset.width || 1080,
                                  asset.height || 1920,
                                  asset.duration || 5
                                );
                              } else {
                                onAddAudio(src, asset.name, asset.duration || 10);
                              }
                            }}
                            className="flex h-20 w-full flex-col items-center justify-center overflow-hidden"
                          >
                            {asset.kind === "image" && (
                              <ResolvedImage
                                src={src}
                                alt={asset.name}
                                className="h-full w-full object-cover"
                              />
                            )}
                            {asset.kind === "video" && (
                              <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-elevated px-2 text-center">
                                <Film className="size-4 text-brand" />
                                <span className="w-full truncate text-[10px] font-medium text-foreground">
                                  {asset.name}
                                </span>
                                {asset.duration && (
                                  <span className="font-mono text-[9px] text-muted-foreground tabular-nums">
                                    {asset.duration.toFixed(1)}s
                                  </span>
                                )}
                              </div>
                            )}
                            {asset.kind === "audio" && (
                              <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-elevated px-2 text-center">
                                <Music className="size-4 text-sun" />
                                <span className="w-full truncate text-[10px] font-medium text-foreground">
                                  {asset.name}
                                </span>
                                {asset.duration && (
                                  <span className="font-mono text-[9px] text-muted-foreground tabular-nums">
                                    {asset.duration.toFixed(1)}s
                                  </span>
                                )}
                              </div>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteMediaAsset(asset.id);
                              setAssets((prev) => prev.filter((a) => a.id !== asset.id));
                            }}
                            title="Eliminar de biblioteca"
                            className="absolute top-1 right-1 flex size-5 items-center justify-center rounded bg-black/70 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-danger"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-elevated/40 p-3 text-center text-[11px] text-muted-foreground">
                  No hay assets locales en este filtro. Sube uno o extrae audio/video en Video Tools.
                </div>
              )}

              {/* Add from external URL (Images, Reels, Videos) */}
              <div className="space-y-2 rounded-xl border border-border bg-card p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                  <Link2 className="size-3.5 text-brand" />
                  <span>Añadir desde enlace (URL)</span>
                </div>
                <input
                  type="url"
                  value={linkUrlInput}
                  onChange={(e) => setLinkUrlInput(e.target.value)}
                  placeholder="URL de imagen, MP4, YouTube, Reel o TikTok"
                  className="h-8 w-full rounded-md border border-border bg-elevated px-2.5 text-[11px] text-foreground placeholder:text-muted-foreground outline-none focus:border-brand"
                />
                <input
                  type="text"
                  value={linkLabelInput}
                  onChange={(e) => setLinkLabelInput(e.target.value)}
                  placeholder="Nombre o etiqueta opcional"
                  className="h-7 w-full rounded-md border border-border bg-elevated px-2.5 text-[11px] text-foreground placeholder:text-muted-foreground outline-none focus:border-brand"
                />
                {(() => {
                  const preview = linkUrlInput.trim() ? detectMediaLinkInfo(linkUrlInput) : null;
                  if (!preview) return null;
                  return (
                    <div className="text-[10px] text-muted-foreground">
                      Detectado: <span className="font-semibold text-brand">{preview.platformName}</span>
                    </div>
                  );
                })()}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={linkAdding || !linkUrlInput.trim()}
                    onClick={() => void handleAddMediaFromLink("image")}
                    className="h-8 rounded-md border border-border bg-elevated text-[11px] font-semibold text-foreground transition-colors hover:border-brand disabled:opacity-45"
                  >
                    Como imagen
                  </button>
                  <button
                    type="button"
                    disabled={linkAdding || !linkUrlInput.trim()}
                    onClick={() => void handleAddMediaFromLink("video")}
                    className="h-8 rounded-md bg-brand text-[11px] font-semibold text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-45"
                  >
                    Video / Reel
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-muted-foreground">
                  Fotografías editoriales incluidas
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {STOCK_PHOTOS.map((photo) => (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => onAddImage(photo.src, photo.label, photo.ratio)}
                      className="group relative h-24 overflow-hidden rounded-lg border border-border bg-card"
                    >
                      <ResolvedImage
                        src={photo.src}
                        alt={photo.label}
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                      <span className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/80 to-transparent px-1.5 py-1 text-[10px] font-medium text-white truncate">
                        {photo.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AI COPY ASSISTANT */}
          {activeTab === "ai" && (
            <div className="space-y-3">
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Genera titulares, subtítulos, caption para redes, intro de blog y hashtags listos para añadir a tu lienzo con un clic.
              </p>
              <form onSubmit={handleGenerateCopy} className="space-y-2.5">
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    ¿De qué trata tu publicación o artículo?
                  </span>
                  <textarea
                    rows={3}
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="Ej. Guía para fotografiar café artesanal con luz natural para mi blog..."
                    className="w-full resize-none rounded-lg border border-border bg-elevated p-2.5 text-xs text-foreground outline-none focus:border-brand"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={aiFormat}
                    onChange={(e) => setAiFormat(e.target.value)}
                    className="h-8 rounded-md border border-border bg-elevated px-2 text-[11px] text-foreground outline-none"
                  >
                    <option>Portada de blog</option>
                    <option>Post Instagram</option>
                    <option>Reel / TikTok</option>
                    <option>Carrusel</option>
                    <option>Miniatura YouTube</option>
                  </select>
                  <select
                    value={aiTone}
                    onChange={(e) => setAiTone(e.target.value)}
                    className="h-8 rounded-md border border-border bg-elevated px-2 text-[11px] text-foreground outline-none"
                  >
                    <option>Editorial</option>
                    <option>Cercano</option>
                    <option>Directo</option>
                    <option>Persuasivo</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={aiLoading || !aiTopic.trim()}
                  className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand text-xs font-semibold text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-50"
                >
                  {aiLoading ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
                  {aiLoading ? "Generando ideas..." : "Generar textos"}
                </button>
              </form>

              {aiError && (
                <div className="rounded-lg border border-danger/30 bg-danger/10 p-2.5 text-[11px] text-danger">
                  {aiError}
                </div>
              )}

              {aiResult && (
                <div className="space-y-3 border-t border-border pt-3">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-muted-foreground">
                      Titulares (clic para añadir)
                    </div>
                    {aiResult.headlines.map((h, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          onAddText({
                            text: h,
                            fontFamily: brandKit.headingFont,
                            fontSize: 72,
                            fontWeight: 800,
                            color: "#FFFFFF",
                            shadow: { enabled: true, color: "rgba(0,0,0,0.45)", blur: 18, x: 0, y: 6 },
                          })
                        }
                        className="w-full rounded-md border border-border bg-card px-2.5 py-2 text-left text-xs font-semibold text-foreground transition-colors hover:border-brand/60"
                      >
                        {h}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-muted-foreground">
                      Subtítulos
                    </div>
                    {aiResult.subtitles.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          onAddText({
                            text: s,
                            fontFamily: brandKit.bodyFont,
                            fontSize: 38,
                            fontWeight: 500,
                          })
                        }
                        className="w-full rounded-md border border-border bg-card px-2.5 py-2 text-left text-[11px] text-foreground transition-colors hover:border-brand/60"
                      >
                        {s}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                      <span>Caption redes</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(`${aiResult.caption}\n\n${aiResult.hashtags.join(" ")}`)}
                        className="inline-flex items-center gap-1 text-brand hover:underline"
                      >
                        <Copy className="size-3" /> Copiar
                      </button>
                    </div>
                    <p className="rounded-md border border-border bg-elevated p-2 text-[11px] leading-relaxed text-foreground">
                      {aiResult.caption}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {aiResult.hashtags.join(" ")}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                      <span>Intro para blog</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(aiResult.blogIntro)}
                        className="inline-flex items-center gap-1 text-brand hover:underline"
                      >
                        <Copy className="size-3" /> Copiar
                      </button>
                    </div>
                    <p className="rounded-md border border-border bg-elevated p-2 text-[11px] leading-relaxed text-foreground">
                      {aiResult.blogIntro}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* BRAND KIT */}
          {activeTab === "brand" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-muted-foreground">
                  Paleta de tu marca
                </span>
                <div className="flex flex-wrap gap-2">
                  {brandKit.colors.map((c, idx) => (
                    <div key={`${c}-${idx}`} className="group relative">
                      <button
                        type="button"
                        onClick={() => onSetBackground({ kind: "solid", color: c })}
                        title={`Aplicar fondo ${c}`}
                        className="size-9 rounded-lg border border-border-strong"
                        style={{ backgroundColor: c }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onBrandKitChange({
                            ...brandKit,
                            colors: brandKit.colors.filter((_, i) => i !== idx),
                          })
                        }
                        className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-danger text-[9px] text-white opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="color"
                    value={newBrandColor}
                    onChange={(e) => setNewBrandColor(e.target.value)}
                    className="size-8 cursor-pointer rounded border border-border bg-transparent p-0"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onBrandKitChange({
                        ...brandKit,
                        colors: Array.from(new Set([...brandKit.colors, newBrandColor.toUpperCase()])),
                      })
                    }
                    className="h-8 flex-1 rounded-md border border-border bg-elevated text-xs font-medium text-foreground hover:border-brand/60"
                  >
                    Añadir color
                  </button>
                </div>
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Fuente de títulos
                  </span>
                  <select
                    value={brandKit.headingFont}
                    onChange={(e) =>
                      onBrandKitChange({ ...brandKit, headingFont: e.target.value })
                    }
                    className="h-8 w-full rounded-md border border-border bg-elevated px-2 text-xs text-foreground"
                  >
                    {CANVAS_FONTS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Fuente de cuerpo
                  </span>
                  <select
                    value={brandKit.bodyFont}
                    onChange={(e) =>
                      onBrandKitChange({ ...brandKit, bodyFont: e.target.value })
                    }
                    className="h-8 w-full rounded-md border border-border bg-elevated px-2 text-xs text-foreground"
                  >
                    {CANVAS_FONTS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    Logotipos
                  </span>
                  <input
                    ref={logoRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => logoRef.current?.click()}
                    className="text-[11px] font-medium text-brand hover:underline"
                  >
                    + Subir
                  </button>
                </div>
                {brandKit.logos.length === 0 ? (
                  <p className="text-[11px] text-muted-foreground">
                    Guarda tu logo en PNG transparente para insertarlo en tus portadas con un clic.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {brandKit.logos.map((logo) => (
                      <div
                        key={logo.id}
                        className="group relative flex h-16 items-center justify-center rounded-lg border border-border bg-elevated p-2"
                      >
                        <button
                          type="button"
                          onClick={() => onAddImage(logo.src, logo.name, 1)}
                          className="h-full w-full"
                        >
                          <ResolvedImage
                            src={logo.src}
                            alt={logo.name}
                            className="h-full w-full object-contain"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onBrandKitChange({
                              ...brandKit,
                              logos: brandKit.logos.filter((l) => l.id !== logo.id),
                            })
                          }
                          className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-danger text-[9px] text-white opacity-0 group-hover:opacity-100"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* BACKGROUND */}
          {activeTab === "background" && (
            <FillPicker
              value={background}
              onChange={onSetBackground}
              brandColors={brandKit.colors}
            />
          )}

          {/* LAYERS */}
          {activeTab === "layers" && (
            <div className="space-y-1.5">
              {elements.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  {isVideo
                    ? "Añade video, texto, formas o imágenes para gestionar sus capas aquí."
                    : "Añade texto, formas o imágenes para gestionar sus capas aquí."}
                </p>
              ) : (
                [...elements].reverse().map((el) => {
                  const selected = selectedIds.includes(el.id);
                  return (
                    <div
                      key={el.id}
                      onClick={() => onSelectElement(el.id)}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-2 text-xs transition-colors ${
                        selected
                          ? "border-brand bg-brand/10 text-foreground"
                          : "border-border bg-card text-foreground hover:bg-elevated"
                      }`}
                    >
                      <span className="truncate flex-1 font-medium">{el.name}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveLayer(el.id, "up");
                        }}
                        title="Subir capa"
                        className="rounded p-0.5 text-muted-foreground hover:bg-elevated hover:text-foreground"
                      >
                        <ChevronUp className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveLayer(el.id, "down");
                        }}
                        title="Bajar capa"
                        className="rounded p-0.5 text-muted-foreground hover:bg-elevated hover:text-foreground"
                      >
                        <ChevronDown className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleVisible(el.id);
                        }}
                        title={el.visible ? "Ocultar" : "Mostrar"}
                        className="rounded p-0.5 text-muted-foreground hover:bg-elevated hover:text-foreground"
                      >
                        {el.visible ? (
                          <Eye className="size-3.5" />
                        ) : (
                          <EyeOff className="size-3.5 text-brand" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLock(el.id);
                        }}
                        title={el.locked ? "Desbloquear" : "Bloquear"}
                        className="rounded p-0.5 text-muted-foreground hover:bg-elevated hover:text-foreground"
                      >
                        {el.locked ? (
                          <Lock className="size-3.5 text-sun" />
                        ) : (
                          <Unlock className="size-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteElement(el.id);
                        }}
                        title="Eliminar capa"
                        className="rounded p-0.5 text-muted-foreground hover:bg-elevated hover:text-danger"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
