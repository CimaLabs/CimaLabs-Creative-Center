import { useCallback, useEffect, useRef, useState } from "react";
import { ExportModal } from "./ExportModal";
import { Inspector } from "./Inspector";
import { PresentationModal } from "./PresentationModal";
import { RemoveBgModal } from "./RemoveBgModal";
import { SaveAsTemplateModal } from "./SaveAsTemplateModal";
import { SidePanel, type SideTab } from "./SidePanel";
import { Stage } from "./Stage";
import { Timeline, type TimelineLayoutState } from "./Timeline";
import { TopBar } from "./TopBar";
import { VideoPlayerMonitor } from "./VideoPlayerMonitor";
import type { CompanionAction } from "./CoreChatBubble";
import { computeAutoEnhance, loadHtmlImage } from "@/src/lib/imageTools";
import {
  detectMediaLinkInfo,
  probeRemoteImage,
  probeRemoteVideo,
  sanitizeExternalUrl,
} from "@/src/lib/links";
import { createThumbnailDataUrl } from "@/src/lib/renderer";
import { resolveMediaUrl, type StudioTheme } from "@/src/lib/storage";
import { useHistory } from "@/src/lib/useHistory";
import {
  cloneScene,
  getSceneAtTime,
  getTotalDuration,
  makeBlankScene,
  makeImage,
  makeShape,
  makeText,
  makeVideo,
  newId,
  resizeProjectSmart,
  type AudioTrack,
  type BrandKit,
  type CanvasElement,
  type FillStyle,
  type Scene,
  type ShapeKind,
  type StudioProject,
  type TextElement,
  type UserTemplate,
} from "@/src/lib/types";

export function EditorView({
  initialProject,
  brandKit,
  theme,
  onBrandKitChange,
  onToggleTheme,
  onSaveProject,
  onSaveAsTemplate,
  pendingCommand,
  onCommandConsumed,
  onBack,
  onOpenAssetsLibrary,
  onNotify,
}: {
  initialProject: StudioProject;
  brandKit: BrandKit;
  theme: StudioTheme;
  onBrandKitChange: (kit: BrandKit) => void;
  onToggleTheme: () => void;
  onSaveProject: (project: StudioProject) => void;
  onSaveAsTemplate: (tpl: UserTemplate) => void;
  pendingCommand?: { id: string; action: CompanionAction } | null;
  onCommandConsumed?: () => void;
  onBack: () => void;
  onOpenAssetsLibrary?: () => void;
  onNotify: (msg: string) => void;
}) {
  const { value: project, commit, undo, redo, canUndo, canRedo } =
    useHistory<StudioProject>(initialProject);

  const studioMode: "design" | "video" = project.category === "video" ? "video" : "design";
  const isVideoStudio = studioMode === "video";

  const [sideTab, setSideTab] = useState<SideTab>(isVideoStudio ? "media" : "templates");
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [zoom, setZoom] = useState(0.5);
  const [showGrid, setShowGrid] = useState(false);
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [timelineCollapsed, setTimelineCollapsed] = useState(false);
  const [timelineLayout, setTimelineLayout] = useState<TimelineLayoutState>(() => {
    const defaults: TimelineLayoutState = {
      dock: "bottom",
      height: 268,
      sideWidth: 380,
      floatX: 110,
      floatY: 360,
      floatW: 780,
    };
    try {
      const raw = localStorage.getItem("spark_studio_timeline_layout_v1");
      if (!raw) return defaults;
      return { ...defaults, ...JSON.parse(raw) };
    } catch {
      return defaults;
    }
  });
  const [workspaceFullscreen, setWorkspaceFullscreen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("spark_studio_timeline_layout_v1", JSON.stringify(timelineLayout));
    } catch {
      // Ignore quota errors
    }
  }, [timelineLayout]);

  // Video playback clock
  const [isPlaying, setIsPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const audioElsRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  // Modals & clipboard
  const [exportOpen, setExportOpen] = useState(false);
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);
  const [removeBgId, setRemoveBgId] = useState<string | null>(null);
  const [standaloneRemoveBg, setStandaloneRemoveBg] = useState<{ src: string; name: string } | null>(null);
  const [presentationMode, setPresentationMode] = useState<"present" | "autoplay" | null>(null);
  const [scrollToSceneId, setScrollToSceneId] = useState<string | null>(null);
  const clipboardRef = useRef<CanvasElement[]>([]);
  const stageBoxRef = useRef<HTMLDivElement>(null);

  const safeSceneIdx = Math.min(activeSceneIndex, Math.max(0, project.scenes.length - 1));
  const sceneInfo = getSceneAtTime(project, playhead);
  const activeScene: Scene = isPlaying ? sceneInfo.scene : project.scenes[safeSceneIdx];
  const totalDur = getTotalDuration(project);

  // Fit canvas zoom nicely inside available stage viewport
  const fitZoom = useCallback(() => {
    const box = stageBoxRef.current;
    if (!box) return;
    const padX = 88;
    const padY = 88;
    const z = Math.min(
      (box.clientWidth - padX) / project.width,
      (box.clientHeight - padY) / project.height,
      1
    );
    setZoom(Math.max(0.18, Math.round(z * 100) / 100));
  }, [project.width, project.height]);

  useEffect(() => {
    const t = setTimeout(fitZoom, 60);
    return () => clearTimeout(t);
  }, [
    fitZoom,
    timelineCollapsed,
    timelineLayout.dock,
    timelineLayout.height,
    timelineLayout.sideWidth,
    workspaceFullscreen,
  ]);

  // Debounced autosave to localStorage + thumbnail update
  const saveTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      onSaveProject({ ...project, updatedAt: Date.now() });
    }, 450);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [project, onSaveProject]);

  // Generate thumbnail gently when leaving editor
  const persistWithThumb = async () => {
    setIsPlaying(false);
    try {
      const thumb = await createThumbnailDataUrl(
        project.scenes[0],
        project.width,
        project.height
      );
      onSaveProject({ ...project, thumbnail: thumb, updatedAt: Date.now() });
    } catch {
      onSaveProject({ ...project, updatedAt: Date.now() });
    }
  };

  const handleBack = async () => {
    await persistWithThumb();
    onBack();
  };

  const handleOpenAssetsLibrary = async () => {
    await persistWithThumb();
    onOpenAssetsLibrary?.();
  };

  // Master playback loop (requestAnimationFrame)
  useEffect(() => {
    if (!isPlaying) {
      audioElsRef.current.forEach((a) => a.pause());
      return;
    }
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPlayhead((prev) => {
        const next = prev + dt;
        if (next >= totalDur) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, totalDur]);

  // Sync audio tracks during playback
  useEffect(() => {
    if (!isPlaying) return;
    let cancelled = false;
    (async () => {
      for (const track of project.audioTracks) {
        let el = audioElsRef.current.get(track.id);
        if (!el) {
          const url = await resolveMediaUrl(track.src);
          if (cancelled || !url) continue;
          el = new Audio(url);
          audioElsRef.current.set(track.id, el);
        }
        const active =
          !track.muted &&
          playhead >= track.startTime &&
          playhead <= track.startTime + track.duration;
        el.volume = Math.max(0, Math.min(1, track.volume));
        if (active) {
          const target = playhead - track.startTime;
          if (Math.abs(el.currentTime - target) > 0.35) el.currentTime = target;
          if (el.paused) el.play().catch(() => {});
        } else if (!el.paused) {
          el.pause();
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isPlaying, playhead, project.audioTracks]);

  const mutateActiveScene = useCallback(
    (updater: (scene: Scene) => Scene, groupKey?: string) => {
      commit(
        (prev) => ({
          ...prev,
          updatedAt: Date.now(),
          scenes: prev.scenes.map((s, i) => (i === safeSceneIdx ? updater(s) : s)),
        }),
        groupKey
      );
    },
    [commit, safeSceneIdx]
  );

  const handleUpdateElements = useCallback(
    (updater: (els: CanvasElement[]) => CanvasElement[], groupKey?: string) => {
      mutateActiveScene((s) => ({ ...s, elements: updater(s.elements) }), groupKey);
    },
    [mutateActiveScene]
  );

  const handleUpdateElement = useCallback(
    (id: string, patch: Partial<CanvasElement>, groupKey?: string) => {
      mutateActiveScene(
        (s) => ({
          ...s,
          elements: s.elements.map((el) =>
            el.id === id ? ({ ...el, ...patch } as CanvasElement) : el
          ),
        }),
        groupKey
      );
    },
    [mutateActiveScene]
  );

  const handleDuplicate = useCallback(() => {
    if (selectedIds.length === 0) return;
    const toDup = activeScene.elements.filter((el) => selectedIds.includes(el.id));
    if (toDup.length === 0) return;
    const clones = toDup.map((el) => ({
      ...el,
      id: newId(),
      x: el.x + 28,
      y: el.y + 28,
    }));
    mutateActiveScene((s) => ({ ...s, elements: [...s.elements, ...clones] }));
    setSelectedIds(clones.map((c) => c.id));
  }, [selectedIds, activeScene.elements, mutateActiveScene]);

  const handleDelete = useCallback(() => {
    if (selectedIds.length === 0) return;
    const set = new Set(selectedIds);
    mutateActiveScene((s) => ({
      ...s,
      elements: s.elements.filter((el) => !set.has(el.id)),
    }));
    setSelectedIds([]);
  }, [selectedIds, mutateActiveScene]);

  const handleSplitScene = useCallback(() => {
    const info = getSceneAtTime(project, playhead);
    const splitAt = info.localTime;
    const dur = info.scene.duration;
    if (splitAt < 0.4 || dur - splitAt < 0.4) {
      onNotify("Mueve el cabezal al interior de la escena para dividirla.");
      return;
    }
    const left: Scene = { ...info.scene, duration: Math.round(splitAt * 10) / 10 };
    const right: Scene = {
      ...cloneScene(info.scene),
      name: `${info.scene.name} (B)`,
      duration: Math.round((dur - splitAt) * 10) / 10,
    };
    commit((prev) => {
      const nextScenes = [...prev.scenes];
      nextScenes.splice(info.index, 1, left, right);
      return { ...prev, scenes: nextScenes, updatedAt: Date.now() };
    });
    setActiveSceneIndex(info.index + 1);
    onNotify("Escena dividida en el cabezal.");
  }, [project, playhead, commit, onNotify]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
        return;
      }
      if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        handleDuplicate();
        return;
      }
      if (mod && e.key.toLowerCase() === "c") {
        const picked = activeScene.elements.filter((el) => selectedIds.includes(el.id));
        if (picked.length > 0) {
          clipboardRef.current = picked;
          onNotify("Capa copiada.");
        }
        return;
      }
      if (mod && e.key.toLowerCase() === "v") {
        if (clipboardRef.current.length > 0) {
          const clones = clipboardRef.current.map((el) => ({
            ...el,
            id: newId(),
            x: el.x + 24,
            y: el.y + 24,
          }));
          mutateActiveScene((s) => ({ ...s, elements: [...s.elements, ...clones] }));
          setSelectedIds(clones.map((c) => c.id));
        }
        return;
      }
      if (isVideoStudio && e.key === " ") {
        e.preventDefault();
        setIsPlaying((p) => !p);
        return;
      }
      if (isVideoStudio && e.key === "s" && !mod) {
        handleSplitScene();
        return;
      }
      if (e.key === "Escape" && workspaceFullscreen && !presentationMode && !exportOpen) {
        setWorkspaceFullscreen(false);
        return;
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedIds.length > 0) {
          e.preventDefault();
          handleDelete();
        }
        return;
      }
      if (
        selectedIds.length > 0 &&
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        handleUpdateElements(
          (els) =>
            els.map((el) =>
              selectedIds.includes(el.id) && !el.locked
                ? { ...el, x: el.x + dx, y: el.y + dy }
                : el
            ),
          "nudge"
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    isVideoStudio,
    undo,
    redo,
    handleDuplicate,
    handleDelete,
    handleSplitScene,
    activeScene.elements,
    selectedIds,
    mutateActiveScene,
    handleUpdateElements,
    onNotify,
    workspaceFullscreen,
    presentationMode,
    exportOpen,
  ]);

  // Add elements
  const addText = (preset: Partial<TextElement> & { text: string }) => {
    const w = preset.w || Math.round(project.width * 0.72);
    const h = preset.h || Math.round((preset.fontSize || 48) * 1.45);
    const isDarkBg =
      activeScene.background.kind === "solid" &&
      ["#121318", "#1B1A22", "#000000", "#0F3B46"].includes(
        activeScene.background.color.toUpperCase()
      );
    const el = makeText({
      color: preset.color || (isDarkBg ? "#FFFFFF" : "#1B1A22"),
      ...preset,
      w,
      h,
      x: Math.round((project.width - w) / 2),
      y: Math.round((project.height - h) / 2),
    });
    mutateActiveScene((s) => ({ ...s, elements: [...s.elements, el] }));
    setSelectedIds([el.id]);
  };

  const addShape = (kind: ShapeKind) => {
    const size = Math.round(Math.min(project.width, project.height) * 0.28);
    const isLine = kind === "line" || kind === "dashed-line";
    const w = isLine
      ? Math.round(project.width * 0.5)
      : kind === "ribbon"
        ? Math.round(size * 1.45)
        : kind === "parallelogram" || kind === "trapezoid"
          ? Math.round(size * 1.2)
          : size;
    const h = isLine
      ? 12
      : kind === "badge" || kind === "ribbon"
        ? Math.round(size * 0.34)
        : kind === "arch"
          ? Math.round(size * 1.25)
          : kind === "parallelogram" || kind === "trapezoid"
            ? Math.round(size * 0.78)
            : size;
    const el = makeShape(kind, {
      w,
      h,
      x: Math.round((project.width - w) / 2),
      y: Math.round((project.height - h) / 2),
      fill: { kind: "solid", color: brandKit.colors[0] || "#E8452C" },
    });
    mutateActiveScene((s) => ({ ...s, elements: [...s.elements, el] }));
    setSelectedIds([el.id]);
  };

  const addElementGroup = (els: CanvasElement[]) => {
    if (els.length === 0) return;
    mutateActiveScene((s) => ({ ...s, elements: [...s.elements, ...els] }));
    setSelectedIds(els.map((e) => e.id));
    onNotify("Elemento añadido al lienzo.");
  };

  const addImage = (src: string, name: string, ratio: number) => {
    const targetW = Math.round(Math.min(project.width * 0.68, project.height * 0.68 * ratio));
    const targetH = Math.round(targetW / Math.max(0.1, ratio));
    const el = makeImage({
      src,
      name: name.slice(0, 26),
      w: targetW,
      h: targetH,
      x: Math.round((project.width - targetW) / 2),
      y: Math.round((project.height - targetH) / 2),
    });
    mutateActiveScene((s) => ({ ...s, elements: [...s.elements, el] }));
    setSelectedIds([el.id]);
  };

  const addVideo = (
    src: string,
    name: string,
    vidW: number,
    vidH: number,
    duration: number
  ) => {
    const el = makeVideo({
      src,
      name: name.slice(0, 26),
      mediaDuration: duration,
      x: 0,
      y: 0,
      w: project.width,
      h: project.height,
      fit: vidW / Math.max(1, vidH) > project.width / project.height ? "cover" : "cover",
    });
    mutateActiveScene((s) => ({
      ...s,
      duration: Math.max(s.duration, Math.min(20, Math.round(duration * 10) / 10)),
      elements: [...s.elements, el],
    }));
    setTimelineCollapsed(false);
    setSelectedIds([el.id]);
  };

  const addAudio = (src: string, name: string, duration: number) => {
    const track: AudioTrack = {
      id: newId(),
      name,
      src,
      startTime: 0,
      duration,
      mediaDuration: duration,
      volume: 0.8,
      fadeIn: 0.5,
      fadeOut: 0.8,
      muted: false,
    };
    commit((prev) => ({
      ...prev,
      audioTracks: [...prev.audioTracks, track],
      updatedAt: Date.now(),
    }));
    setTimelineCollapsed(false);
    onNotify(`Pista de audio añadida: ${name}`);
  };

  // Execute natural-language commands sent by Lumi while the editor is open
  const lastCmdIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!pendingCommand || pendingCommand.id === lastCmdIdRef.current) return;
    lastCmdIdRef.current = pendingCommand.id;
    const { action } = pendingCommand;

    if (action.type === "add_text" && action.text) {
      addText({
        text: action.text,
        fontSize: typeof action.fontSize === "number" ? Math.max(18, Math.min(180, action.fontSize)) : 64,
        color: action.color || "#FFFFFF",
        bgEnabled: Boolean(action.bgEnabled),
        bgColor: action.bgColor || "#121318",
        fontFamily: brandKit.headingFont,
        fontWeight: 800,
        align: "center",
      });
      onNotify("Lumi añadió texto al lienzo.");
    } else if (action.type === "add_shape" && action.shapeKind) {
      const allowed: ShapeKind[] = [
        "rect", "ellipse", "star", "starburst", "sparkle", "heart",
        "badge", "arrow", "ribbon", "speech", "line",
      ];
      const kind = allowed.includes(action.shapeKind as ShapeKind)
        ? (action.shapeKind as ShapeKind)
        : "badge";
      const size = Math.round(Math.min(project.width, project.height) * 0.24);
      const el = makeShape(kind, {
        w: kind === "line" ? Math.round(project.width * 0.5) : size,
        h: kind === "line" ? 12 : kind === "badge" || kind === "ribbon" ? Math.round(size * 0.36) : size,
        x: Math.round((project.width - (kind === "line" ? project.width * 0.5 : size)) / 2),
        y: Math.round((project.height - (kind === "line" ? 12 : size)) / 2),
        fill: { kind: "solid", color: action.color || brandKit.colors[0] || "#E8452C" },
      });
      mutateActiveScene((s) => ({ ...s, elements: [...s.elements, el] }));
      setSelectedIds([el.id]);
      onNotify("Lumi añadió una forma al lienzo.");
    } else if (action.type === "add_link_media" && action.url) {
      const safe = sanitizeExternalUrl(action.url);
      if (safe) {
        const info = detectMediaLinkInfo(safe);
        const label = action.label || info?.label || "Recurso enlazado";
        const asVideo =
          action.asKind === "video" ||
          (info && ["video", "youtube", "vimeo", "instagram", "tiktok", "facebook", "twitter"].includes(info.kind));
        if (asVideo) {
          if (info?.kind === "video") {
            void probeRemoteVideo(safe).then((dims) => addVideo(safe, label, dims.width, dims.height, dims.duration));
          } else {
            addVideo(safe, label, project.width, project.height, 8);
          }
          onNotify("Lumi añadió el video / reel enlazado.");
        } else {
          void probeRemoteImage(safe).then((dims) => addImage(safe, label, dims.ratio));
          onNotify("Lumi añadió la imagen desde el enlace.");
        }
      }
    } else if (action.type === "apply_video_fx") {
      const patch: Partial<Scene> = {};
      if (action.transition) patch.transition = action.transition as Scene["transition"];
      if (action.effect) patch.effect = action.effect as Scene["effect"];
      if (action.overlay) patch.overlay = action.overlay as Scene["overlay"];
      if (action.colorFilter) patch.colorFilter = action.colorFilter;
      if (Object.keys(patch).length > 0) {
        mutateActiveScene((s) => ({ ...s, ...patch }));
        onNotify("Lumi aplicó efectos a la escena.");
      }
    }

    onCommandConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingCommand]);

  const handleAlign = (mode: "left" | "centerX" | "right" | "top" | "centerY" | "bottom") => {
    handleUpdateElements((els) =>
      els.map((el) => {
        if (!selectedIds.includes(el.id)) return el;
        switch (mode) {
          case "left":
            return { ...el, x: 0 };
          case "centerX":
            return { ...el, x: Math.round((project.width - el.w) / 2) };
          case "right":
            return { ...el, x: project.width - el.w };
          case "top":
            return { ...el, y: 0 };
          case "centerY":
            return { ...el, y: Math.round((project.height - el.h) / 2) };
          case "bottom":
            return { ...el, y: project.height - el.h };
        }
      })
    );
  };

  const handleMoveLayer = (id: string, dir: "up" | "down") => {
    mutateActiveScene((s) => {
      const idx = s.elements.findIndex((e) => e.id === id);
      if (idx < 0) return s;
      const target = dir === "up" ? idx + 1 : idx - 1;
      if (target < 0 || target >= s.elements.length) return s;
      const next = [...s.elements];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...s, elements: next };
    });
  };

  const handleAutoEnhance = async (id: string) => {
    const el = activeScene.elements.find((x) => x.id === id);
    if (!el || el.type !== "image") return;
    try {
      const url = await resolveMediaUrl(el.src);
      const img = await loadHtmlImage(url);
      const filters = computeAutoEnhance(img);
      handleUpdateElement(id, { filters });
      onNotify("Auto-mejora de luz y contraste aplicada.");
    } catch {
      onNotify("No se pudo analizar la imagen.");
    }
  };

  const removeBgEl = removeBgId
    ? activeScene.elements.find((el) => el.id === removeBgId && el.type === "image")
    : null;

  const getSceneStart = useCallback(
    (idx: number) => {
      let sum = 0;
      for (let i = 0; i < idx; i++) {
        sum += Math.max(0.5, project.scenes[i]?.duration || 0);
      }
      return sum;
    },
    [project.scenes]
  );

  const selectPage = useCallback(
    (idx: number, shouldScroll = false) => {
      setIsPlaying(false);
      setActiveSceneIndex(idx);
      setSelectedIds([]);
      setPlayhead(getSceneStart(idx));
      if (shouldScroll && project.scenes[idx]) {
        setScrollToSceneId(project.scenes[idx].id);
      }
    },
    [getSceneStart, project.scenes]
  );

  const addPage = useCallback(
    (insertAfterIdx?: number) => {
      const targetIdx =
        typeof insertAfterIdx === "number" ? insertAfterIdx + 1 : project.scenes.length;
      const baseBg =
        typeof insertAfterIdx === "number" && project.scenes[insertAfterIdx]
          ? project.scenes[insertAfterIdx].background
          : activeScene.background;
      const nextScene = {
        ...makeBlankScene(baseBg, 4),
        name: `Página ${project.scenes.length + 1}`,
      };
      setIsPlaying(false);
      commit((prev) => {
        const next = [...prev.scenes];
        next.splice(targetIdx, 0, nextScene);
        return { ...prev, scenes: next, updatedAt: Date.now() };
      });
      setActiveSceneIndex(targetIdx);
      setSelectedIds([]);
      setPlayhead(getSceneStart(targetIdx));
      setScrollToSceneId(nextScene.id);
      onNotify("Nueva hoja añadida.");
    },
    [activeScene.background, project.scenes, commit, getSceneStart, onNotify]
  );

  const duplicatePage = useCallback(
    (idx: number) => {
      const target = project.scenes[idx];
      if (!target) return;
      const copy = {
        ...cloneScene(target),
        name: `${target.name} (copia)`,
      };
      const newStart = getSceneStart(idx) + Math.max(0.5, target.duration);
      setIsPlaying(false);
      commit((prev) => {
        const next = [...prev.scenes];
        next.splice(idx + 1, 0, copy);
        return { ...prev, scenes: next, updatedAt: Date.now() };
      });
      setActiveSceneIndex(idx + 1);
      setSelectedIds([]);
      setPlayhead(newStart);
      setScrollToSceneId(copy.id);
      onNotify(`Hoja ${idx + 1} duplicada.`);
    },
    [project.scenes, getSceneStart, commit, onNotify]
  );

  const deletePage = useCallback(
    (idx: number) => {
      if (project.scenes.length <= 1) return;
      const nextIdx = Math.max(0, idx - 1);
      setIsPlaying(false);
      commit((prev) => ({
        ...prev,
        scenes: prev.scenes.filter((_, i) => i !== idx),
        updatedAt: Date.now(),
      }));
      setActiveSceneIndex(nextIdx);
      setSelectedIds([]);
      setPlayhead(getSceneStart(nextIdx));
      onNotify("Hoja eliminada.");
    },
    [project.scenes.length, commit, getSceneStart, onNotify]
  );

  const reorderPage = useCallback(
    (fromIdx: number, toIdx: number) => {
      if (
        fromIdx === toIdx ||
        toIdx < 0 ||
        toIdx >= project.scenes.length
      ) {
        return;
      }
      const movedId = project.scenes[fromIdx]?.id || null;
      setIsPlaying(false);
      commit((prev) => {
        const next = [...prev.scenes];
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        return { ...prev, scenes: next, updatedAt: Date.now() };
      });
      setActiveSceneIndex(toIdx);
      if (movedId) setScrollToSceneId(movedId);
    },
    [project.scenes, commit]
  );

  const handleUpdateSceneElements = useCallback(
    (sceneIdx: number, updater: (els: CanvasElement[]) => CanvasElement[], groupKey?: string) => {
      commit(
        (prev) => ({
          ...prev,
          updatedAt: Date.now(),
          scenes: prev.scenes.map((s, i) =>
            i === sceneIdx ? { ...s, elements: updater(s.elements) } : s
          ),
        }),
        groupKey
      );
    },
    [commit]
  );

  const handleCommitSceneText = useCallback(
    (sceneIdx: number, id: string, text: string) => {
      handleUpdateSceneElements(
        sceneIdx,
        (els) => els.map((el) => (el.id === id ? ({ ...el, text } as CanvasElement) : el)),
        "inline-text"
      );
    },
    [handleUpdateSceneElements]
  );

  const handleRenameScene = useCallback(
    (sceneIdx: number, name: string) => {
      commit(
        (prev) => ({
          ...prev,
          updatedAt: Date.now(),
          scenes: prev.scenes.map((s, i) => (i === sceneIdx ? { ...s, name } : s)),
        }),
        "rename-page"
      );
    },
    [commit]
  );

  // Local time relative to active scene when paused/scrubbing
  const sceneStart = getSceneStart(safeSceneIdx);
  const currentLocalTime = isPlaying
    ? sceneInfo.localTime
    : Math.max(0, Math.min(activeScene.duration, playhead - sceneStart));

  const renderTimeline = () => (
    <Timeline
      project={project}
      activeSceneIndex={isPlaying ? sceneInfo.index : safeSceneIdx}
      playhead={playhead}
      isPlaying={isPlaying}
      selectedIds={selectedIds}
      collapsed={timelineCollapsed}
      layout={timelineLayout}
      canUndo={canUndo}
      canRedo={canRedo}
      onUndo={undo}
      onRedo={redo}
      onDeleteSelected={selectedIds.length > 0 ? handleDelete : undefined}
      onLayoutChange={setTimelineLayout}
      onToggleCollapse={() => setTimelineCollapsed((c) => !c)}
      onPlayToggle={() => {
        if (!isPlaying && playhead >= totalDur - 0.1) setPlayhead(0);
        setIsPlaying((p) => !p);
      }}
      onSeek={(t) => {
        setPlayhead(t);
        const info = getSceneAtTime(project, t);
        setActiveSceneIndex(info.index);
      }}
      onSelectScene={(idx) => selectPage(idx, true)}
      onAddScene={() => addPage()}
      onDuplicateScene={duplicatePage}
      onDeleteScene={deletePage}
      onSplitScene={handleSplitScene}
      onUpdateSceneDuration={(idx, duration, groupKey) =>
        commit(
          (prev) => ({
            ...prev,
            scenes: prev.scenes.map((s, i) => (i === idx ? { ...s, duration } : s)),
          }),
          groupKey
        )
      }
      onSelectElement={(id) => setSelectedIds([id])}
      onUpdateElementTiming={(sceneIdx, elId, startTime, endTime, groupKey) =>
        commit(
          (prev) => ({
            ...prev,
            scenes: prev.scenes.map((s, i) =>
              i === sceneIdx
                ? {
                    ...s,
                    elements: s.elements.map((el) =>
                      el.id === elId ? { ...el, startTime, endTime } : el
                    ),
                  }
                : s
            ),
          }),
          groupKey
        )
      }
      onAddAudioTrack={addAudio}
      onUpdateAudioTrack={(id, patch) =>
        commit((prev) => ({
          ...prev,
          audioTracks: prev.audioTracks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        }))
      }
      onDeleteAudioTrack={(id) =>
        commit((prev) => ({
          ...prev,
          audioTracks: prev.audioTracks.filter((t) => t.id !== id),
        }))
      }
      onOpenAssets={() => {
        if (workspaceFullscreen) setWorkspaceFullscreen(false);
        setSideTab("media");
      }}
      onPlayFullscreen={() => {
        setIsPlaying(false);
        setPresentationMode("autoplay");
      }}
    />
  );

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background text-foreground">
      <TopBar
        studioMode={studioMode}
        title={project.title}
        width={project.width}
        height={project.height}
        zoom={zoom}
        canUndo={canUndo}
        canRedo={canRedo}
        showGrid={showGrid}
        theme={theme}
        workspaceFullscreen={workspaceFullscreen}
        onBack={handleBack}
        onRename={(title) => commit((p) => ({ ...p, title }), "rename")}
        onResize={(w, h) => {
          commit((p) => resizeProjectSmart(p, w, h));
          onNotify(`Lienzo redimensionado a ${w} × ${h} px.`);
        }}
        onUndo={undo}
        onRedo={redo}
        onZoomChange={setZoom}
        onFitZoom={fitZoom}
        onToggleGrid={() => setShowGrid((g) => !g)}
        onToggleTheme={onToggleTheme}
        onToggleWorkspaceFullscreen={() => {
          setWorkspaceFullscreen((prev) => {
            const next = !prev;
            if (next) {
              document.documentElement.requestFullscreen?.().catch(() => {});
            } else if (document.fullscreenElement) {
              document.exitFullscreen?.().catch(() => {});
            }
            return next;
          });
        }}
        onPresent={() => {
          setIsPlaying(false);
          setPresentationMode("present");
        }}
        onPlayFullscreen={() => {
          setIsPlaying(false);
          setPresentationMode("autoplay");
        }}
        onOpenAssets={() => {
          if (workspaceFullscreen) setWorkspaceFullscreen(false);
          setSideTab("media");
        }}
        onOpenSaveTemplate={() => {
          setIsPlaying(false);
          setSaveTemplateOpen(true);
        }}
        onOpenExport={() => {
          setIsPlaying(false);
          setExportOpen(true);
        }}
      />

      {/* Full-width top dock option (CapCut full-width top timeline) */}
      {isVideoStudio && !workspaceFullscreen && timelineLayout.dock === "top" && renderTimeline()}

      {/* Upper 3-Column Studio Area: Left Bin + Center Player/Stage + Right Detalles */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {!workspaceFullscreen && (
        <SidePanel
          studioMode={studioMode}
          canvasWidth={project.width}
          canvasHeight={project.height}
          activeTab={sideTab}
          onTabChange={setSideTab}
          elements={activeScene.elements}
          selectedIds={selectedIds}
          background={activeScene.background}
          brandKit={brandKit}
          onBrandKitChange={onBrandKitChange}
          onApplyTemplate={(tplProj) => {
            commit((prev) => ({
              ...tplProj,
              id: prev.id,
              title: prev.title,
              createdAt: prev.createdAt,
            }));
            setActiveSceneIndex(0);
            setSelectedIds([]);
            setPlayhead(0);
            onNotify("Plantilla aplicada.");
          }}
          onAddText={addText}
          onAddShape={addShape}
          onAddElementGroup={addElementGroup}
          onAddImage={addImage}
          onAddVideo={addVideo}
          onAddAudio={addAudio}
          onSetBackground={(background: FillStyle) => mutateActiveScene((s) => ({ ...s, background }), "bg")}
          onSelectElement={(id) => setSelectedIds([id])}
          onToggleVisible={(id) => {
            const target = activeScene.elements.find((e) => e.id === id);
            if (target) handleUpdateElement(id, { visible: !target.visible });
          }}
          onToggleLock={(id) => {
            const target = activeScene.elements.find((e) => e.id === id);
            if (target) handleUpdateElement(id, { locked: !target.locked });
          }}
          onMoveLayer={handleMoveLayer}
          onDeleteElement={(id) => {
            mutateActiveScene((s) => ({
              ...s,
              elements: s.elements.filter((e) => e.id !== id),
            }));
            setSelectedIds((prev) => prev.filter((x) => x !== id));
          }}
          onOpenRemoveBgForSelected={() => {
            if (selectedIds.length === 1) {
              const target = activeScene.elements.find(
                (e) => e.id === selectedIds[0] && e.type === "image"
              );
              if (target) setRemoveBgId(target.id);
            }
          }}
          onOpenRemoveBgFile={(src, name) => setStandaloneRemoveBg({ src, name })}
          onAutoEnhanceSelected={() => {
            if (selectedIds.length === 1) handleAutoEnhance(selectedIds[0]);
          }}
          onResizeCanvas={(w, h) => {
            commit((p) => resizeProjectSmart(p, w, h));
            onNotify(`Lienzo adaptado a ${w} × ${h} px.`);
          }}
          activeScene={activeScene}
          scenesCount={project.scenes.length}
          showSafeZone={showSafeZone}
          onToggleSafeZone={() => setShowSafeZone((v) => !v)}
          onUpdateScene={(patch) => mutateActiveScene((s) => ({ ...s, ...patch }))}
          onApplyFxToAllScenes={(patch, label) => {
            commit((prev) => ({
              ...prev,
              updatedAt: Date.now(),
              scenes: prev.scenes.map((s) => ({ ...s, ...patch })),
            }));
            onNotify(label);
          }}
          onAddTextElement={(el) => {
            mutateActiveScene((s) => ({ ...s, elements: [...s.elements, el] }));
            setSelectedIds([el.id]);
          }}
          onAddTimedElements={(els) => {
            mutateActiveScene((s) => ({ ...s, elements: [...s.elements, ...els] }));
            if (els.length > 0) setSelectedIds([els[0].id]);
            setTimelineCollapsed(false);
          }}
          onUpdateElement={handleUpdateElement}
          onPreviewTransition={() => {
            const start = getSceneStart(safeSceneIdx);
            setPlayhead(start);
            setIsPlaying(true);
          }}
          onOpenAssetsLibrary={onOpenAssetsLibrary ? handleOpenAssetsLibrary : undefined}
          onNotify={onNotify}
        />
        )}

        {isVideoStudio && !workspaceFullscreen && timelineLayout.dock === "left" && renderTimeline()}

        {/* Center Stage / CapCut Player Monitor */}
        {isVideoStudio && !workspaceFullscreen ? (
          <VideoPlayerMonitor
            stageBoxRef={stageBoxRef}
            sceneIndex={isPlaying ? sceneInfo.index : safeSceneIdx}
            scenesCount={project.scenes.length}
            sceneName={activeScene.name}
            width={project.width}
            height={project.height}
            zoom={zoom}
            playhead={playhead}
            totalDuration={totalDur}
            isPlaying={isPlaying}
            showGrid={showGrid}
            showSafeZone={showSafeZone}
            onPlayToggle={() => {
              if (!isPlaying && playhead >= totalDur - 0.1) setPlayhead(0);
              setIsPlaying((p) => !p);
            }}
            onSeek={(t) => {
              setPlayhead(t);
              const info = getSceneAtTime(project, t);
              setActiveSceneIndex(info.index);
            }}
            onPrevScene={() => selectPage(Math.max(0, safeSceneIdx - 1), true)}
            onNextScene={() => selectPage(Math.min(project.scenes.length - 1, safeSceneIdx + 1), true)}
            onResize={(w, h) => {
              commit((p) => resizeProjectSmart(p, w, h));
              onNotify(`Formato actualizado a ${w} × ${h} px.`);
            }}
            onZoomChange={setZoom}
            onFitZoom={fitZoom}
            onToggleGrid={() => setShowGrid((g) => !g)}
            onToggleSafeZone={() => setShowSafeZone((v) => !v)}
            onPlayFullscreen={() => {
              setIsPlaying(false);
              setPresentationMode("autoplay");
            }}
          >
            <Stage
              scenes={project.scenes}
              activeSceneIndex={isPlaying ? sceneInfo.index : safeSceneIdx}
              prevScene={isPlaying ? sceneInfo.prevScene : null}
              width={project.width}
              height={project.height}
              zoom={zoom}
              selectedIds={selectedIds}
              localTime={currentLocalTime}
              isPlaying={isPlaying}
              showGrid={showGrid}
              showSafeZone={showSafeZone}
              singlePageMode
              scrollToSceneId={scrollToSceneId}
              onScrolledToScene={() => setScrollToSceneId(null)}
              onSelectScene={(idx) => {
                if (idx !== activeSceneIndex) {
                  setActiveSceneIndex(idx);
                  setSelectedIds([]);
                  setPlayhead(getSceneStart(idx));
                }
              }}
              onSelect={setSelectedIds}
              onUpdateElements={handleUpdateSceneElements}
              onCommitText={handleCommitSceneText}
              onRenamePage={handleRenameScene}
              onDuplicatePage={duplicatePage}
              onAddPage={addPage}
              onDeletePage={deletePage}
              onMovePage={(idx, dir) =>
                reorderPage(idx, dir === "prev" ? idx - 1 : idx + 1)
              }
            />
          </VideoPlayerMonitor>
        ) : (
          <div ref={stageBoxRef} className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <Stage
              scenes={project.scenes}
              activeSceneIndex={isPlaying ? sceneInfo.index : safeSceneIdx}
              prevScene={isPlaying ? sceneInfo.prevScene : null}
              width={project.width}
              height={project.height}
              zoom={zoom}
              selectedIds={selectedIds}
              localTime={currentLocalTime}
              isPlaying={isPlaying}
              showGrid={showGrid}
              showSafeZone={isVideoStudio && showSafeZone}
              singlePageMode={isVideoStudio}
              scrollToSceneId={scrollToSceneId}
              onScrolledToScene={() => setScrollToSceneId(null)}
              onSelectScene={(idx) => {
                if (idx !== activeSceneIndex) {
                  setActiveSceneIndex(idx);
                  setSelectedIds([]);
                  setPlayhead(getSceneStart(idx));
                }
              }}
              onSelect={setSelectedIds}
              onUpdateElements={handleUpdateSceneElements}
              onCommitText={handleCommitSceneText}
              onRenamePage={handleRenameScene}
              onDuplicatePage={duplicatePage}
              onAddPage={addPage}
              onDeletePage={deletePage}
              onMovePage={(idx, dir) =>
                reorderPage(idx, dir === "prev" ? idx - 1 : idx + 1)
              }
            />
            {workspaceFullscreen && (
              <button
                type="button"
                onClick={() => {
                  setWorkspaceFullscreen(false);
                  if (document.fullscreenElement) {
                    document.exitFullscreen?.().catch(() => {});
                  }
                }}
                className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full border border-border-strong bg-card/95 px-4 py-2 text-xs font-semibold text-foreground shadow-xl backdrop-blur-sm transition-colors hover:border-brand hover:text-brand"
              >
                Salir de pantalla completa (Esc)
              </button>
            )}
          </div>
        )}

        {isVideoStudio && !workspaceFullscreen && timelineLayout.dock === "right" && renderTimeline()}

        {!workspaceFullscreen && (
        <Inspector
          studioMode={studioMode}
          scene={activeScene}
          canvasWidth={project.width}
          canvasHeight={project.height}
          selectedIds={selectedIds}
          brandKit={brandKit}
          projectExternalUrl={project.externalUrl}
          projectExternalLabel={project.externalLabel}
          onUpdateProjectLink={(externalUrl, externalLabel) =>
            commit(
              (prev) => ({
                ...prev,
                externalUrl,
                externalLabel,
                updatedAt: Date.now(),
              }),
              "proj-link"
            )
          }
          onUpdateElement={handleUpdateElement}
          onUpdateScene={(patch) => mutateActiveScene((s) => ({ ...s, ...patch }))}
          onAlign={handleAlign}
          onReorder={(dir) => {
            if (selectedIds.length === 1) handleMoveLayer(selectedIds[0], dir);
          }}
          onDuplicate={handleDuplicate}
          onDelete={handleDelete}
          onFillCanvas={() => {
            if (selectedIds.length !== 1) return;
            handleUpdateElement(selectedIds[0], {
              x: 0,
              y: 0,
              w: project.width,
              h: project.height,
            });
          }}
          onAutoEnhance={handleAutoEnhance}
          onOpenRemoveBg={(id) => setRemoveBgId(id)}
        />
        )}
      </div>

      {/* CapCut Full-Width Bottom Timeline (default dock) */}
      {isVideoStudio && !workspaceFullscreen && timelineLayout.dock === "bottom" && renderTimeline()}

      {isVideoStudio && !workspaceFullscreen && timelineLayout.dock === "floating" && renderTimeline()}

      {removeBgEl && removeBgEl.type === "image" && (
        <RemoveBgModal
          imageSrc={removeBgEl.src}
          imageName={removeBgEl.name}
          onClose={() => setRemoveBgId(null)}
          onApply={(newSrc, asNewLayer) => {
            if (asNewLayer) {
              const dup = {
                ...removeBgEl,
                id: newId(),
                src: newSrc,
                name: `${removeBgEl.name} (sin fondo)`,
                x: removeBgEl.x + 28,
                y: removeBgEl.y + 28,
              };
              mutateActiveScene((s) => ({ ...s, elements: [...s.elements, dup] }));
              setSelectedIds([dup.id]);
            } else {
              handleUpdateElement(removeBgEl.id, { src: newSrc });
            }
            onNotify("Fondo eliminado con éxito.");
          }}
        />
      )}

      {standaloneRemoveBg && (
        <RemoveBgModal
          standalone
          imageSrc={standaloneRemoveBg.src}
          imageName={standaloneRemoveBg.name}
          onClose={() => setStandaloneRemoveBg(null)}
          onApply={(newSrc) => {
            addImage(newSrc, `${standaloneRemoveBg.name.replace(/\.[^.]+$/, "")} (sin fondo)`, 1);
            onNotify("Imagen sin fondo insertada en el lienzo.");
          }}
        />
      )}

      {exportOpen && (
        <ExportModal
          studioMode={studioMode}
          project={project}
          activeSceneIndex={safeSceneIdx}
          onClose={() => setExportOpen(false)}
          onNotify={onNotify}
        />
      )}

      {saveTemplateOpen && (
        <SaveAsTemplateModal
          project={project}
          onSave={(tpl) => {
            onSaveAsTemplate(tpl);
            onNotify(`Plantilla "${tpl.name}" guardada en tu galería.`);
          }}
          onClose={() => setSaveTemplateOpen(false)}
        />
      )}

      {presentationMode && (
        <PresentationModal
          project={project}
          initialIndex={safeSceneIdx}
          mode={presentationMode}
          onClose={() => setPresentationMode(null)}
        />
      )}
    </div>
  );
}
