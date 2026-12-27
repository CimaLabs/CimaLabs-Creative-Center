import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Archive,
  ArrowUpDown,
  BookmarkPlus,
  Camera,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileJson,
  Film,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  List,
  Music,
  Play,
  PlaySquare,
  Search,
  Share2,
  Sparkles,
  Trash2,
  UserRound,
  Video,
  X,
} from "lucide-react";
import { LinkedVideoSurface, ResolvedImage, useResolvedMedia } from "./MediaTag";
import { ECOSYSTEM_CHANNELS } from "./ProjectsHubTab";
import { detectMediaLinkInfo, sanitizeExternalUrl } from "@/src/lib/links";
import {
  deleteMediaAsset,
  exportProjectJson,
  listMediaAssets,
  loadImageLabJobs,
  loadVideoLabJobs,
  resolveMediaUrl,
  saveImageLabJobs,
  saveVideoLabJobs,
} from "@/src/lib/storage";
import {
  fillToCss,
  getTotalDuration,
  makeBlankScene,
  makeImage,
  makeText,
  makeVideo,
  newId,
  type ContentLabImageJob,
  type ContentLabVideoJob,
  type EcosystemChannelKey,
  type EcosystemProject,
  type MediaAsset,
  type StudioProject,
  type UserTemplate,
  type VirtualModel,
} from "@/src/lib/types";

export type ArchivoSourceKind =
  | "imagen"
  | "carrusel"
  | "video"
  | "plantilla"
  | "lab"
  | "modelo"
  | "asset";

export type ArchivoTypeFilter =
  | "todos"
  | "imagen"
  | "carrusel"
  | "video"
  | "plantilla"
  | "lab"
  | "asset";

type GroupMode = "project" | "channel" | "kind" | "none";
type SortMode = "recent" | "oldest" | "alpha";
type ViewMode = "grid" | "list";

interface ArchivoEntry {
  uid: string;
  sourceKind: ArchivoSourceKind;
  title: string;
  subtitle: string;
  timestamp: number;
  ecosystemId?: string;
  channel?: EcosystemChannelKey;
  dimensions?: string;
  project?: StudioProject;
  userTemplate?: UserTemplate;
  imageJob?: ContentLabImageJob;
  videoJob?: ContentLabVideoJob;
  model?: VirtualModel;
  asset?: MediaAsset;
}

function formatDateShort(ts: number): string {
  if (!ts) return "Sin fecha";
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return "Hace un momento";
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Hace ${diffH} h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return `Hace ${diffD} d`;
  return new Date(ts).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const CHANNEL_LABEL: Record<EcosystemChannelKey, string> = {
  website: "Website / Blog",
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
  youtube: "YouTube",
  twitter: "X / Twitter",
};

const KIND_LABEL: Record<ArchivoSourceKind, string> = {
  imagen: "Imagen / Diseño",
  carrusel: "Carrusel",
  video: "Video / Reel",
  plantilla: "Plantilla guardada",
  lab: "Content Lab IA",
  modelo: "Model Studio",
  asset: "Asset guardado",
};

function ChannelIcon({ channel, className = "size-3.5" }: { channel?: EcosystemChannelKey; className?: string }) {
  switch (channel) {
    case "website":
      return <Globe className={className} />;
    case "instagram":
      return <Camera className={className} />;
    case "tiktok":
      return <Film className={className} />;
    case "facebook":
      return <Share2 className={className} />;
    case "youtube":
      return <PlaySquare className={className} />;
    case "twitter":
      return <Archive className={className} />;
    default:
      return <FolderKanban className={className} />;
  }
}

function VideoElementThumb({ src, name }: { src: string; name: string }) {
  const linkInfo = detectMediaLinkInfo(src);
  const resolved = useResolvedMedia(linkInfo ? "" : src);
  if (linkInfo) {
    return <LinkedVideoSurface src={src} name={name} className="h-full w-full" />;
  }
  if (!resolved) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-black/40 text-white/70">
        <Video className="size-6" />
      </div>
    );
  }
  return (
    <video
      src={resolved}
      muted
      playsInline
      preload="metadata"
      className="h-full w-full object-cover"
    />
  );
}

export function ProjectThumbPreview({ project }: { project: StudioProject }) {
  const scene = project.scenes[0];
  if (!scene) {
    return (
      <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
        Vacío
      </div>
    );
  }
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
        if (el.type === "video") {
          return (
            <div
              key={el.id}
              style={{ ...baseStyle, borderRadius: el.radius * scale, overflow: "hidden" }}
            >
              <VideoElementThumb src={el.src} name={el.name} />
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
              {el.text}
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}

function AssetPreviewThumb({ asset }: { asset: MediaAsset }) {
  const url = useResolvedMedia(`indexeddb://${asset.id}`);
  if (asset.kind === "audio") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground">
        <Music className="size-8 text-brand" />
        <span className="font-mono text-[11px] tabular-nums">
          {asset.duration ? `${asset.duration.toFixed(1)}s` : "Audio"}
        </span>
      </div>
    );
  }
  if (asset.kind === "video") {
    return url ? (
      <video
        src={url}
        muted
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
      />
    ) : (
      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
        <Video className="size-8" />
      </div>
    );
  }
  return url ? (
    <img src={url} alt={asset.name} className="h-full w-full object-contain" />
  ) : (
    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
      <ImageIcon className="size-7" />
    </div>
  );
}

export function ArchivosTab({
  projects,
  ecosystems,
  userTemplates,
  models,
  onOpenProject,
  onCreateProject,
  onCreateFromImage,
  onUpdateProject,
  onDuplicateProject,
  onDeleteProject,
  onPreviewProject,
  onRequestSaveTemplate,
  onDeleteUserTemplate,
  onNavigateModels,
  onNotify,
}: {
  projects: StudioProject[];
  ecosystems: EcosystemProject[];
  userTemplates: UserTemplate[];
  models: VirtualModel[];
  onOpenProject: (id: string) => void;
  onCreateProject: (project: StudioProject) => void;
  onCreateFromImage: (
    src: string,
    name: string,
    w?: number,
    h?: number,
    ecosystemId?: string,
    channel?: EcosystemChannelKey
  ) => void;
  onUpdateProject: (project: StudioProject) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onPreviewProject: (project: StudioProject) => void;
  onRequestSaveTemplate: (project: StudioProject) => void;
  onDeleteUserTemplate: (id: string) => void;
  onNavigateModels: () => void;
  onNotify: (msg: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<ArchivoTypeFilter>("todos");
  const [ecoFilter, setEcoFilter] = useState<string>("all");
  const [channelFilter, setChannelFilter] = useState<string>("all");
  const [groupBy, setGroupBy] = useState<GroupMode>("project");
  const [sortBy, setSortBy] = useState<SortMode>("recent");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [imageJobs, setImageJobs] = useState<ContentLabImageJob[]>(() => loadImageLabJobs());
  const [videoJobs, setVideoJobs] = useState<ContentLabVideoJob[]>(() => loadVideoLabJobs());

  const reloadLocalStores = useCallback(() => {
    setImageJobs(loadImageLabJobs());
    setVideoJobs(loadVideoLabJobs());
    listMediaAssets()
      .then(setMediaAssets)
      .catch(() => setMediaAssets([]));
  }, []);

  useEffect(() => {
    reloadLocalStores();
  }, [reloadLocalStores]);

  const ecoMap = useMemo(() => {
    const m = new Map<string, EcosystemProject>();
    for (const e of ecosystems) m.set(e.id, e);
    return m;
  }, [ecosystems]);

  const entries = useMemo<ArchivoEntry[]>(() => {
    const list: ArchivoEntry[] = [];

    // 1. Studio Projects (Images, Carousels, Videos)
    for (const p of projects) {
      const isVid = p.category === "video";
      const isCarousel = !isVid && p.scenes.length > 1;
      const sourceKind: ArchivoSourceKind = isVid
        ? "video"
        : isCarousel
          ? "carrusel"
          : "imagen";
      const parts = [
        `${p.width}×${p.height}`,
        isVid
          ? `${p.scenes.length} ${p.scenes.length === 1 ? "escena" : "escenas"} · ${getTotalDuration(p).toFixed(0)}s`
          : `${p.scenes.length} ${p.scenes.length === 1 ? "página" : "páginas"}`,
      ];
      list.push({
        uid: `proj:${p.id}`,
        sourceKind,
        title: p.title,
        subtitle: parts.join(" · "),
        timestamp: p.updatedAt || p.createdAt,
        ecosystemId: p.ecosystemId,
        channel: p.channel,
        dimensions: `${p.width}×${p.height}`,
        project: p,
      });
    }

    // 2. Saved User Templates
    for (const ut of userTemplates) {
      list.push({
        uid: `tpl:${ut.id}`,
        sourceKind: "plantilla",
        title: ut.name,
        subtitle: `${ut.formatLabel} · ${ut.project.scenes.length} ${ut.category === "video" ? "esc." : "pág."}`,
        timestamp: ut.createdAt,
        ecosystemId: ut.project.ecosystemId,
        channel: ut.project.channel,
        dimensions: `${ut.project.width}×${ut.project.height}`,
        userTemplate: ut,
      });
    }

    // 3. Content Lab Images
    for (const ij of imageJobs) {
      const count = ij.variants.length;
      list.push({
        uid: `imglab:${ij.id}`,
        sourceKind: "lab",
        title: ij.variants[0]?.headline || ij.prompt || "Generación Image Lab",
        subtitle: `Image Lab · ${ij.aspect} · ${count} ${count === 1 ? "variante" : "variantes"}`,
        timestamp: ij.createdAt,
        ecosystemId: ij.ecosystemId,
        channel: ij.channel,
        dimensions: ij.aspect,
        imageJob: ij,
      });
    }

    // 4. Content Lab Videos
    for (const vj of videoJobs) {
      list.push({
        uid: `vidlab:${vj.id}`,
        sourceKind: "lab",
        title: vj.title || vj.prompt || "Guion Video Lab",
        subtitle: `Content Lab Video · ${vj.aspect} · ${vj.shots.length} tomas · ${vj.duration}s`,
        timestamp: vj.createdAt,
        ecosystemId: vj.ecosystemId,
        channel: vj.channel,
        dimensions: vj.aspect,
        videoJob: vj,
      });
    }

    // 5. Model Studio Models (with saved master or renders)
    for (const m of models) {
      const angleCount = m.angles.filter((a) => a.imageSrc).length;
      const sceneCount = m.scenes.filter((s) => s.imageSrc).length;
      list.push({
        uid: `model:${m.id}`,
        sourceKind: "modelo",
        title: m.name,
        subtitle: `Model Studio · ${m.masterImageSrc ? "Retrato maestro" : "ADN"} · ${angleCount} ángulos · ${sceneCount} escenas`,
        timestamp: m.updatedAt || m.createdAt,
        model: m,
      });
    }

    // 6. Saved Media Assets (IndexedDB)
    for (const a of mediaAssets) {
      const kindEs = a.kind === "video" ? "Video" : a.kind === "audio" ? "Audio" : "Imagen";
      const dim = a.width && a.height ? `${a.width}×${a.height}` : formatBytes(a.size);
      list.push({
        uid: `asset:${a.id}`,
        sourceKind: "asset",
        title: a.name,
        subtitle: `Asset ${kindEs} · ${dim}${a.duration ? ` · ${a.duration.toFixed(1)}s` : ""}`,
        timestamp: a.createdAt,
        dimensions: dim,
        asset: a,
      });
    }

    return list;
  }, [projects, userTemplates, imageJobs, videoJobs, models, mediaAssets]);

  const counts = useMemo(() => {
    let imagenes = 0;
    let carruseles = 0;
    let videos = 0;
    let extras = 0;
    for (const e of entries) {
      if (e.sourceKind === "imagen") imagenes++;
      else if (e.sourceKind === "carrusel") carruseles++;
      else if (e.sourceKind === "video") videos++;
      else extras++;
    }
    return { total: entries.length, imagenes, carruseles, videos, extras };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    const out = entries.filter((entry) => {
      if (typeFilter !== "todos") {
        if (typeFilter === "lab") {
          if (entry.sourceKind !== "lab" && entry.sourceKind !== "modelo") return false;
        } else if (entry.sourceKind !== typeFilter) {
          return false;
        }
      }
      if (ecoFilter === "unassigned") {
        if (entry.ecosystemId) return false;
      } else if (ecoFilter !== "all") {
        if (entry.ecosystemId !== ecoFilter) return false;
      }
      if (channelFilter === "unassigned") {
        if (entry.channel) return false;
      } else if (channelFilter !== "all") {
        if (entry.channel !== channelFilter) return false;
      }
      if (q) {
        const ecoName = entry.ecosystemId ? ecoMap.get(entry.ecosystemId)?.name || "" : "";
        const chName = entry.channel ? CHANNEL_LABEL[entry.channel] || "" : "";
        const haystack = `${entry.title} ${entry.subtitle} ${ecoName} ${chName} ${KIND_LABEL[entry.sourceKind]}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    out.sort((a, b) => {
      if (sortBy === "alpha") return a.title.localeCompare(b.title, "es");
      if (sortBy === "oldest") return a.timestamp - b.timestamp;
      return b.timestamp - a.timestamp;
    });
    return out;
  }, [entries, typeFilter, ecoFilter, channelFilter, search, sortBy, ecoMap]);

  const groupedSections = useMemo(() => {
    if (groupBy === "none") {
      return [
        {
          key: "all",
          title: "Todos los archivos",
          accentColor: undefined as string | undefined,
          channel: undefined as EcosystemChannelKey | undefined,
          items: filteredEntries,
        },
      ];
    }

    const groups = new Map<
      string,
      {
        key: string;
        title: string;
        accentColor?: string;
        channel?: EcosystemChannelKey;
        items: ArchivoEntry[];
      }
    >();

    for (const item of filteredEntries) {
      let gKey = "unassigned";
      let gTitle = "Sin asignar";
      let accentColor: string | undefined;
      let channel: EcosystemChannelKey | undefined;

      if (groupBy === "project") {
        const eco = item.ecosystemId ? ecoMap.get(item.ecosystemId) : undefined;
        if (eco) {
          gKey = `eco:${eco.id}`;
          gTitle = eco.name;
          accentColor = eco.accentColor;
        } else {
          gKey = "eco:none";
          gTitle = "Sin proyecto asignado";
        }
      } else if (groupBy === "channel") {
        if (item.channel) {
          gKey = `ch:${item.channel}`;
          gTitle = CHANNEL_LABEL[item.channel];
          channel = item.channel;
        } else {
          gKey = "ch:none";
          gTitle = "Sin red / uso general";
        }
      } else if (groupBy === "kind") {
        gKey = `kind:${item.sourceKind}`;
        gTitle = KIND_LABEL[item.sourceKind];
      }

      const existing = groups.get(gKey);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.set(gKey, { key: gKey, title: gTitle, accentColor, channel, items: [item] });
      }
    }

    // Keep assigned groups before "Sin asignar"
    return Array.from(groups.values()).sort((a, b) => {
      const aUn = a.key.endsWith(":none") ? 1 : 0;
      const bUn = b.key.endsWith(":none") ? 1 : 0;
      if (aUn !== bUn) return aUn - bUn;
      return b.items.length - a.items.length;
    });
  }, [filteredEntries, groupBy, ecoMap]);

  const handleOpenLabImageAsProject = (job: ContentLabImageJob) => {
    const firstVar = job.variants[0];
    const isH = job.aspect === "16:9" || job.aspect === "1200x630";
    const isV = job.aspect === "9:16";
    const w = job.aspect === "1200x630" ? 1200 : isH ? 1920 : 1080;
    const h = job.aspect === "1200x630" ? 630 : isH ? 1080 : isV ? 1920 : job.aspect === "4:5" ? 1350 : 1080;
    if (job.referenceSrc && !firstVar) {
      onCreateFromImage(
        job.referenceSrc,
        job.prompt.slice(0, 40) || "Image Lab",
        w,
        h,
        job.ecosystemId,
        job.channel
      );
      return;
    }
    const bgHex = firstVar?.palette?.[0] || "#161822";
    const accentHex = firstVar?.palette?.[1] || "#FFFFFF";
    const sc = makeBlankScene({ kind: "solid", color: bgHex }, 4);
    if (job.referenceSrc) {
      sc.elements.push(
        makeImage({
          src: job.referenceSrc,
          name: job.referenceName || "Referencia Lab",
          x: 0,
          y: 0,
          w,
          h,
          opacity: 0.9,
        })
      );
    }
    if (firstVar?.headline) {
      sc.elements.push(
        makeText({
          text: firstVar.headline,
          x: Math.round(w * 0.08),
          y: Math.round(h * 0.58),
          w: Math.round(w * 0.84),
          h: Math.round(h * 0.2),
          fontSize: Math.round(w * 0.055),
          color: accentHex,
          fontWeight: 700,
        })
      );
    }
    const now = Date.now();
    onCreateProject({
      id: newId(),
      title: firstVar?.headline || job.prompt.slice(0, 40) || "Diseño Image Lab",
      category: isH ? "blog" : "redes",
      ecosystemId: job.ecosystemId,
      channel: job.channel,
      width: w,
      height: h,
      createdAt: now,
      updatedAt: now,
      scenes: [sc],
      audioTracks: [],
    });
  };

  const handleOpenLabVideoAsProject = (job: ContentLabVideoJob) => {
    const isH = job.aspect === "16:9";
    const isSq = job.aspect === "1:1";
    const w = isH ? 1920 : 1080;
    const h = isH ? 1080 : isSq ? 1080 : 1920;
    const now = Date.now();
    const bgColor = job.palette?.[0] || "#121318";
    const textColor = job.palette?.[2] || "#FFFFFF";
    const scenes = job.shots.map((shot) => {
      const sc = makeBlankScene({ kind: "solid", color: bgColor }, Math.max(2, shot.duration));
      sc.name = shot.title;
      sc.transition = shot.transition;
      sc.effect = shot.effect;
      sc.colorFilter = shot.colorFilter;
      sc.overlay = shot.overlay;
      if (job.referenceSrc) {
        sc.elements.push(
          makeImage({
            src: job.referenceSrc,
            name: job.referenceName || shot.title,
            x: 0,
            y: 0,
            w,
            h,
            opacity: 0.85,
          })
        );
      }
      if (shot.caption) {
        sc.elements.push(
          makeText({
            text: shot.caption,
            x: Math.round(w * 0.08),
            y: Math.round(h * 0.68),
            w: Math.round(w * 0.84),
            h: Math.round(h * 0.18),
            fontSize: Math.round(w * 0.048),
            color: textColor,
            align: "center",
            fontWeight: 700,
          })
        );
      }
      return sc;
    });
    onCreateProject({
      id: newId(),
      title: job.title || job.prompt.slice(0, 40) || "Video Content Lab",
      category: "video",
      ecosystemId: job.ecosystemId,
      channel: job.channel,
      width: w,
      height: h,
      createdAt: now,
      updatedAt: now,
      scenes: scenes.length > 0 ? scenes : [makeBlankScene({ kind: "solid", color: bgColor }, 5)],
      audioTracks: [],
    });
  };

  const handleOpenAsset = (asset: MediaAsset) => {
    if (asset.kind === "image") {
      onCreateFromImage(
        `indexeddb://${asset.id}`,
        asset.name.replace(/\.[^.]+$/, ""),
        asset.width || 1080,
        asset.height || 1080
      );
      return;
    }
    const now = Date.now();
    const isH = (asset.width || 1080) > (asset.height || 1920) * 1.1;
    const w = isH ? 1920 : 1080;
    const h = isH ? 1080 : 1920;
    const dur = Math.max(4, Math.round(asset.duration || 8));
    const sc = makeBlankScene({ kind: "solid", color: "#121318" }, dur);
    const audioTracks: StudioProject["audioTracks"] = [];
    if (asset.kind === "video") {
      sc.elements.push(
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
      title: asset.name.replace(/\.[^.]+$/, "") || "Video desde Archivos",
      category: "video",
      width: w,
      height: h,
      createdAt: now,
      updatedAt: now,
      scenes: [sc],
      audioTracks,
    });
  };

  const handleDownloadAsset = async (asset: MediaAsset) => {
    const url = await resolveMediaUrl(`indexeddb://${asset.id}`);
    if (!url) {
      onNotify("No se pudo preparar la descarga del asset.");
      return;
    }
    const a = document.createElement("a");
    a.href = url;
    a.download = asset.name;
    a.click();
  };

  const handleDeleteEntry = async (entry: ArchivoEntry) => {
    if (entry.project) {
      onDeleteProject(entry.project.id);
      return;
    }
    if (entry.userTemplate) {
      onDeleteUserTemplate(entry.userTemplate.id);
      return;
    }
    if (entry.imageJob) {
      const next = imageJobs.filter((j) => j.id !== entry.imageJob!.id);
      saveImageLabJobs(next);
      setImageJobs(next);
      onNotify("Generación de Image Lab eliminada.");
      return;
    }
    if (entry.videoJob) {
      const next = videoJobs.filter((j) => j.id !== entry.videoJob!.id);
      saveVideoLabJobs(next);
      setVideoJobs(next);
      onNotify("Guion de Content Lab eliminado.");
      return;
    }
    if (entry.asset) {
      await deleteMediaAsset(entry.asset.id);
      setMediaAssets((prev) => prev.filter((a) => a.id !== entry.asset!.id));
      onNotify("Asset eliminado de Archivos.");
    }
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    typeFilter !== "todos" ||
    ecoFilter !== "all" ||
    channelFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("todos");
    setEcoFilter("all");
    setChannelFilter("all");
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header + Unboxed Tabular Stats */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-brand">
            <Archive className="size-4" />
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Archivo General del Estudio
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Archivos y trabajos guardados
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Todos tus diseños, carruseles, videos, plantillas, renders de Lab y assets organizados por proyecto ecosistema, red social y formato.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground tabular-nums">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground/75">
              Total
            </span>
            <span className="text-lg font-bold text-foreground">{counts.total}</span>
          </div>
          <div className="h-7 w-px bg-border" aria-hidden="true" />
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground/75">
              Imágenes
            </span>
            <span className="text-lg font-bold text-foreground">{counts.imagenes}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground/75">
              Carruseles
            </span>
            <span className="text-lg font-bold text-foreground">{counts.carruseles}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground/75">
              Videos y Reels
            </span>
            <span className="text-lg font-bold text-foreground">{counts.videos}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground/75">
              Plantillas / Lab / Assets
            </span>
            <span className="text-lg font-bold text-foreground">{counts.extras}</span>
          </div>
        </div>
      </div>

      {/* Toolbar: Search, Type Segments, Ecosystem & Channel Filters, Grouping, Sort, View */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por título, proyecto, red o formato..."
              className="h-9 w-full rounded-lg border border-border bg-elevated pr-8 pl-8 text-xs text-foreground outline-none focus:border-brand"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Limpiar búsqueda"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Ecosystem Filter */}
          <select
            value={ecoFilter}
            onChange={(e) => setEcoFilter(e.target.value)}
            aria-label="Filtrar por proyecto ecosistema"
            className="h-9 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-foreground outline-none focus:border-brand"
          >
            <option value="all">Proyecto: Todos ({ecosystems.length})</option>
            {ecosystems.map((eco) => (
              <option key={eco.id} value={eco.id}>
                Proyecto: {eco.name}
              </option>
            ))}
            <option value="unassigned">Sin proyecto asignado</option>
          </select>

          {/* Channel / Network Filter */}
          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            aria-label="Filtrar por red social o canal"
            className="h-9 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-foreground outline-none focus:border-brand"
          >
            <option value="all">Red: Todas</option>
            {ECOSYSTEM_CHANNELS.map((ch) => (
              <option key={ch.key} value={ch.key}>
                Red: {ch.label}
              </option>
            ))}
            <option value="unassigned">Sin red asignada</option>
          </select>

          {/* Sort */}
          <div className="flex h-9 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5">
            <ArrowUpDown className="size-3.5 text-muted-foreground" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              aria-label="Ordenar archivos"
              className="bg-transparent text-xs font-medium text-foreground outline-none"
            >
              <option value="recent">Más recientes</option>
              <option value="oldest">Más antiguos</option>
              <option value="alpha">Nombre A–Z</option>
            </select>
          </div>

          {/* Grid / List Toggle */}
          <div className="flex items-center rounded-lg border border-border bg-elevated p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Vista en cuadrícula"
              className={`flex size-8 items-center justify-center rounded-md transition-colors ${
                viewMode === "grid"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="Vista de lista compacta"
              className={`flex size-8 items-center justify-center rounded-md transition-colors ${
                viewMode === "list"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <List className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Second row: Type segments + GroupBy selector */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border/70 pt-2.5">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-elevated/80 p-1">
            {(
              [
                ["todos", "Todo"],
                ["imagen", "Imágenes"],
                ["carrusel", "Carruseles"],
                ["video", "Videos y Reels"],
                ["plantilla", "Plantillas"],
                ["lab", "Lab y Models"],
                ["asset", "Assets"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTypeFilter(key)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === key
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground whitespace-nowrap">
              Organizar por:
            </span>
            <div className="flex items-center gap-0.5 rounded-lg bg-elevated/80 p-0.5">
              {(
                [
                  ["project", "Proyecto"],
                  ["channel", "Red"],
                  ["kind", "Tipo"],
                  ["none", "Sin agrupar"],
                ] as const
              ).map(([gKey, gLabel]) => (
                <button
                  key={gKey}
                  type="button"
                  onClick={() => setGroupBy(gKey)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    groupBy === gKey
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {gLabel}
                </button>
              ))}
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-1 text-[11px] font-medium text-brand hover:underline whitespace-nowrap"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty state */}
      {filteredEntries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card/50 px-6 py-14 text-center">
          <Archive className="mb-3 size-8 text-muted-foreground/60" />
          <p className="text-sm font-semibold text-foreground">
            No se encontraron archivos con los filtros actuales.
          </p>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            Crea un diseño, video, plantilla o recurso en cualquiera de las pestañas de Creative Studio y aparecerá aquí organizado automáticamente.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 h-8 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:border-brand/60"
            >
              Mostrar todos los archivos
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {groupedSections.map((group) => (
            <section key={group.key} className="space-y-3">
              {/* Group Header */}
              <div className="flex items-center justify-between border-b border-border pb-2">
                <div className="flex items-center gap-2.5">
                  {group.accentColor ? (
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: group.accentColor }}
                    />
                  ) : group.channel ? (
                    <ChannelIcon channel={group.channel} className="size-4 text-brand" />
                  ) : (
                    <Layers className="size-4 text-muted-foreground" />
                  )}
                  <h2 className="text-base font-semibold text-foreground">{group.title}</h2>
                </div>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {group.items.length} {group.items.length === 1 ? "archivo" : "archivos"}
                </span>
              </div>

              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {group.items.map((entry) => {
                    const eco = entry.ecosystemId ? ecoMap.get(entry.ecosystemId) : undefined;
                    const channelLabel = entry.channel ? CHANNEL_LABEL[entry.channel] : null;
                    const safeExternal = entry.project?.externalUrl
                      ? sanitizeExternalUrl(entry.project.externalUrl)
                      : null;

                    return (
                      <div
                        key={entry.uid}
                        className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-border-strong"
                      >
                        {/* Thumbnail Surface */}
                        <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-stage p-3">
                          {entry.project ? (
                            <button
                              type="button"
                              onClick={() => onOpenProject(entry.project!.id)}
                              className="flex h-full w-full items-center justify-center"
                            >
                              <ProjectThumbPreview project={entry.project} />
                            </button>
                          ) : entry.userTemplate ? (
                            <button
                              type="button"
                              onClick={() =>
                                onCreateProject({
                                  ...entry.userTemplate!.project,
                                  id: newId(),
                                  title: entry.userTemplate!.name,
                                  createdAt: Date.now(),
                                  updatedAt: Date.now(),
                                })
                              }
                              className="flex h-full w-full items-center justify-center"
                            >
                              <ProjectThumbPreview project={entry.userTemplate.project} />
                            </button>
                          ) : entry.imageJob ? (
                            <button
                              type="button"
                              onClick={() => handleOpenLabImageAsProject(entry.imageJob!)}
                              className="flex h-full w-full items-center justify-center"
                            >
                              {entry.imageJob.referenceSrc ? (
                                <ResolvedImage
                                  src={entry.imageJob.referenceSrc}
                                  alt={entry.title}
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <div className="flex flex-col items-center gap-1.5 px-4 text-center text-muted-foreground">
                                  <Sparkles className="size-7 text-brand" />
                                  <span className="text-[11px] font-medium text-foreground line-clamp-1">
                                    {entry.imageJob.engineLabel}
                                  </span>
                                  <span className="font-mono text-[10px]">
                                    {entry.imageJob.aspect} · {entry.imageJob.variants.length} var.
                                  </span>
                                </div>
                              )}
                            </button>
                          ) : entry.videoJob ? (
                            <button
                              type="button"
                              onClick={() => handleOpenLabVideoAsProject(entry.videoJob!)}
                              className="flex h-full w-full items-center justify-center"
                            >
                              {entry.videoJob.referenceSrc ? (
                                <ResolvedImage
                                  src={entry.videoJob.referenceSrc}
                                  alt={entry.title}
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <div className="flex flex-col items-center gap-1.5 px-4 text-center text-muted-foreground">
                                  <Film className="size-7 text-brand" />
                                  <span className="text-[11px] font-medium text-foreground line-clamp-1">
                                    {entry.videoJob.engineLabel}
                                  </span>
                                  <span className="font-mono text-[10px] tabular-nums">
                                    {entry.videoJob.shots.length} tomas · {entry.videoJob.duration}s
                                  </span>
                                </div>
                              )}
                            </button>
                          ) : entry.model ? (
                            <button
                              type="button"
                              onClick={() =>
                                entry.model!.masterImageSrc
                                  ? onCreateFromImage(
                                      entry.model!.masterImageSrc,
                                      entry.model!.name,
                                      1080,
                                      1350
                                    )
                                  : onNavigateModels()
                              }
                              className="flex h-full w-full items-center justify-center"
                            >
                              {entry.model.masterImageSrc ? (
                                <ResolvedImage
                                  src={entry.model.masterImageSrc}
                                  alt={entry.model.name}
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                                  <UserRound className="size-7 text-brand" />
                                  <span className="text-[11px]">Model Studio</span>
                                </div>
                              )}
                            </button>
                          ) : entry.asset ? (
                            <button
                              type="button"
                              onClick={() => handleOpenAsset(entry.asset!)}
                              className="flex h-full w-full items-center justify-center"
                            >
                              <AssetPreviewThumb asset={entry.asset} />
                            </button>
                          ) : null}

                          {/* Fullscreen preview button when backed by StudioProject or UserTemplate */}
                          {(entry.project || entry.userTemplate) && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onPreviewProject(
                                  entry.project || entry.userTemplate!.project
                                );
                              }}
                              title="Vista previa en pantalla completa"
                              className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white opacity-0 backdrop-blur-xs transition-opacity hover:bg-brand group-hover:opacity-100"
                            >
                              <Play className="size-3" />
                              Vista previa
                            </button>
                          )}
                        </div>

                        {/* Card Details */}
                        <div className="flex flex-1 flex-col justify-between gap-2.5 border-t border-border p-3.5">
                          <div className="space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-sm font-semibold text-foreground">
                                  {entry.title}
                                </div>
                                <div className="mt-0.5 truncate text-[11px] text-muted-foreground tabular-nums">
                                  {KIND_LABEL[entry.sourceKind]} · {entry.subtitle}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground/85">
                              <span>{formatDateShort(entry.timestamp)}</span>
                              {eco && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-medium text-foreground/90">
                                    {eco.name}
                                  </span>
                                </>
                              )}
                              {channelLabel && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{channelLabel}</span>
                                </>
                              )}
                              {safeExternal && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <a
                                    href={safeExternal}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-0.5 text-selection hover:underline"
                                  >
                                    <ExternalLink className="size-2.5" />
                                    {entry.project?.externalLabel || "Enlace"}
                                  </a>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Inline Project & Network Organizer (for StudioProject) */}
                          {entry.project && (
                            <div className="grid grid-cols-2 gap-1.5 border-t border-border/60 pt-2">
                              <select
                                value={entry.project.ecosystemId || ""}
                                onChange={(e) =>
                                  onUpdateProject({
                                    ...entry.project!,
                                    ecosystemId: e.target.value || undefined,
                                    updatedAt: Date.now(),
                                  })
                                }
                                aria-label="Asignar a proyecto ecosistema"
                                className="h-7 rounded-md border border-border bg-elevated px-1.5 text-[11px] text-foreground outline-none focus:border-brand"
                              >
                                <option value="">Sin proyecto</option>
                                {ecosystems.map((ec) => (
                                  <option key={ec.id} value={ec.id}>
                                    {ec.name}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={entry.project.channel || ""}
                                onChange={(e) =>
                                  onUpdateProject({
                                    ...entry.project!,
                                    channel: (e.target.value || undefined) as
                                      | EcosystemChannelKey
                                      | undefined,
                                    updatedAt: Date.now(),
                                  })
                                }
                                aria-label="Asignar a red o canal"
                                className="h-7 rounded-md border border-border bg-elevated px-1.5 text-[11px] text-foreground outline-none focus:border-brand"
                              >
                                <option value="">Sin red</option>
                                {ECOSYSTEM_CHANNELS.map((ch) => (
                                  <option key={ch.key} value={ch.key}>
                                    {ch.shortLabel}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                          {/* Action Bar */}
                          <div className="flex items-center justify-between gap-1 border-t border-border/60 pt-2">
                            {entry.project ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onOpenProject(entry.project!.id)}
                                  className="h-7 rounded-md bg-elevated px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-brand hover:text-white whitespace-nowrap"
                                >
                                  Abrir
                                </button>
                                <div className="flex items-center gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => onRequestSaveTemplate(entry.project!)}
                                    title="Guardar como plantilla"
                                    className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-brand"
                                  >
                                    <BookmarkPlus className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onDuplicateProject(entry.project!.id)}
                                    title="Duplicar"
                                    className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground"
                                  >
                                    <Copy className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      exportProjectJson(entry.project!);
                                      onNotify("Archivo JSON exportado.");
                                    }}
                                    title="Exportar JSON"
                                    className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground"
                                  >
                                    <FileJson className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteEntry(entry)}
                                    title="Eliminar"
                                    className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                </div>
                              </>
                            ) : entry.userTemplate ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onCreateProject({
                                      ...entry.userTemplate!.project,
                                      id: newId(),
                                      title: entry.userTemplate!.name,
                                      createdAt: Date.now(),
                                      updatedAt: Date.now(),
                                    })
                                  }
                                  className="h-7 rounded-md bg-elevated px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-brand hover:text-white whitespace-nowrap"
                                >
                                  Usar plantilla
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEntry(entry)}
                                  title="Eliminar plantilla"
                                  className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </>
                            ) : entry.imageJob || entry.videoJob ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    entry.imageJob
                                      ? handleOpenLabImageAsProject(entry.imageJob)
                                      : handleOpenLabVideoAsProject(entry.videoJob!)
                                  }
                                  className="h-7 rounded-md bg-elevated px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-brand hover:text-white whitespace-nowrap"
                                >
                                  Abrir en editor
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEntry(entry)}
                                  title="Eliminar del historial"
                                  className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </>
                            ) : entry.model ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    entry.model!.masterImageSrc
                                      ? onCreateFromImage(
                                          entry.model!.masterImageSrc,
                                          entry.model!.name,
                                          1080,
                                          1350
                                        )
                                      : onNavigateModels()
                                  }
                                  className="h-7 rounded-md bg-elevated px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-brand hover:text-white whitespace-nowrap"
                                >
                                  {entry.model.masterImageSrc ? "Usar en diseño" : "Abrir Models"}
                                </button>
                                <button
                                  type="button"
                                  onClick={onNavigateModels}
                                  className="h-7 rounded-md border border-border px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground whitespace-nowrap"
                                >
                                  Ver ángulos
                                </button>
                              </>
                            ) : entry.asset ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleOpenAsset(entry.asset!)}
                                  className="h-7 rounded-md bg-elevated px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-brand hover:text-white whitespace-nowrap"
                                >
                                  Abrir en editor
                                </button>
                                <div className="flex items-center gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => handleDownloadAsset(entry.asset!)}
                                    title="Descargar"
                                    className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground"
                                  >
                                    <Download className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteEntry(entry)}
                                    title="Eliminar asset"
                                    className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                </div>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Compact Table/List Mode */
                <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                  {group.items.map((entry) => {
                    const eco = entry.ecosystemId ? ecoMap.get(entry.ecosystemId) : undefined;
                    const channelLabel = entry.channel ? CHANNEL_LABEL[entry.channel] : "Sin red";
                    return (
                      <div
                        key={entry.uid}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-elevated/45"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-elevated text-muted-foreground">
                            {entry.sourceKind === "video" ? (
                              <Film className="size-4 text-sun" />
                            ) : entry.sourceKind === "carrusel" ? (
                              <Layers className="size-4 text-brand" />
                            ) : entry.sourceKind === "plantilla" ? (
                              <LayoutTemplate className="size-4 text-brand" />
                            ) : entry.sourceKind === "lab" ? (
                              <Sparkles className="size-4 text-brand" />
                            ) : entry.sourceKind === "modelo" ? (
                              <UserRound className="size-4 text-brand" />
                            ) : entry.sourceKind === "asset" ? (
                              <Database className="size-4 text-muted-foreground" />
                            ) : (
                              <ImageIcon className="size-4 text-brand" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold text-foreground">
                              {entry.title}
                            </div>
                            <div className="truncate text-[11px] text-muted-foreground tabular-nums">
                              {KIND_LABEL[entry.sourceKind]} · {entry.subtitle} ·{" "}
                              {eco ? eco.name : "Sin proyecto"} · {channelLabel} ·{" "}
                              {formatDateShort(entry.timestamp)}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {entry.project && (
                            <>
                              <select
                                value={entry.project.ecosystemId || ""}
                                onChange={(e) =>
                                  onUpdateProject({
                                    ...entry.project!,
                                    ecosystemId: e.target.value || undefined,
                                    updatedAt: Date.now(),
                                  })
                                }
                                aria-label="Proyecto"
                                className="h-7 rounded-md border border-border bg-elevated px-2 text-[11px] text-foreground outline-none focus:border-brand"
                              >
                                <option value="">Sin proyecto</option>
                                {ecosystems.map((ec) => (
                                  <option key={ec.id} value={ec.id}>
                                    {ec.name}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={entry.project.channel || ""}
                                onChange={(e) =>
                                  onUpdateProject({
                                    ...entry.project!,
                                    channel: (e.target.value || undefined) as
                                      | EcosystemChannelKey
                                      | undefined,
                                    updatedAt: Date.now(),
                                  })
                                }
                                aria-label="Red"
                                className="h-7 rounded-md border border-border bg-elevated px-2 text-[11px] text-foreground outline-none focus:border-brand"
                              >
                                <option value="">Sin red</option>
                                {ECOSYSTEM_CHANNELS.map((ch) => (
                                  <option key={ch.key} value={ch.key}>
                                    {ch.shortLabel}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => onOpenProject(entry.project!.id)}
                                className="h-7 rounded-md bg-elevated px-2.5 text-[11px] font-semibold text-foreground hover:bg-brand hover:text-white"
                              >
                                Abrir
                              </button>
                              <button
                                type="button"
                                onClick={() => onPreviewProject(entry.project!)}
                                title="Vista previa"
                                className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground"
                              >
                                <Play className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteEntry(entry)}
                                title="Eliminar"
                                className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </>
                          )}
                          {entry.userTemplate && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  onCreateProject({
                                    ...entry.userTemplate!.project,
                                    id: newId(),
                                    title: entry.userTemplate!.name,
                                    createdAt: Date.now(),
                                    updatedAt: Date.now(),
                                  })
                                }
                                className="h-7 rounded-md bg-elevated px-2.5 text-[11px] font-semibold text-foreground hover:bg-brand hover:text-white"
                              >
                                Usar plantilla
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteEntry(entry)}
                                title="Eliminar"
                                className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </>
                          )}
                          {(entry.imageJob || entry.videoJob) && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  entry.imageJob
                                    ? handleOpenLabImageAsProject(entry.imageJob)
                                    : handleOpenLabVideoAsProject(entry.videoJob!)
                                }
                                className="h-7 rounded-md bg-elevated px-2.5 text-[11px] font-semibold text-foreground hover:bg-brand hover:text-white"
                              >
                                Abrir en editor
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteEntry(entry)}
                                title="Eliminar"
                                className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </>
                          )}
                          {entry.model && (
                            <button
                              type="button"
                              onClick={onNavigateModels}
                              className="h-7 rounded-md bg-elevated px-2.5 text-[11px] font-semibold text-foreground hover:bg-brand hover:text-white"
                            >
                              Ver en Models
                            </button>
                          )}
                          {entry.asset && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenAsset(entry.asset!)}
                                className="h-7 rounded-md bg-elevated px-2.5 text-[11px] font-semibold text-foreground hover:bg-brand hover:text-white"
                              >
                                Abrir en editor
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadAsset(entry.asset!)}
                                title="Descargar"
                                className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground"
                              >
                                <Download className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteEntry(entry)}
                                title="Eliminar"
                                className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
