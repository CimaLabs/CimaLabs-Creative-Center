import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Film, Link2, Plus, RotateCw, Trash2 } from "lucide-react";
import { LinkedVideoSurface, ResolvedImage, useResolvedMedia } from "./MediaTag";
import { SceneOverlayLayer } from "./SceneOverlayLayer";
import { isDirectVideoSrc, sanitizeExternalUrl } from "@/src/lib/links";
import { computeSnap, normalizeAngle, resizeElement, type Handle, type SnapGuide } from "@/src/lib/geometry";
import { getElementAnimState } from "@/src/lib/renderer";
import { getImageMaskCssClipPath, getImageMaskPathD, getShapeSvgPathD } from "@/src/lib/shapes";
import { computeTransitionVisual, getColorFilterCss } from "@/src/lib/videoFx";
import {
  fillToCss,
  filtersToCss,
  type CanvasElement,
  type Scene,
  type ShapeElement,
  type VideoElement,
} from "@/src/lib/types";

function ShapeSvg({ el, uidPrefix }: { el: ShapeElement; uidPrefix: string }) {
  const gradId = `${uidPrefix}-grad-${el.id}`;
  const fillVal = el.fill.kind === "solid" ? el.fill.color : `url(#${gradId})`;
  const sw = el.borderWidth;
  const stroke = sw > 0 ? el.borderColor : "none";
  const pathD = getShapeSvgPathD(el.shapeKind, el.w, el.h, el.radius, sw);

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${Math.max(1, el.w)} ${Math.max(1, el.h)}`}
      className="block overflow-visible"
    >
      {el.fill.kind === "gradient" && (
        <defs>
          {el.fill.radial ? (
            <radialGradient id={gradId} cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor={el.fill.from} />
              <stop offset="100%" stopColor={el.fill.to} />
            </radialGradient>
          ) : (
            <linearGradient
              id={gradId}
              gradientTransform={`rotate(${el.fill.angle - 90}, 0.5, 0.5)`}
            >
              <stop offset="0%" stopColor={el.fill.from} />
              <stop offset="100%" stopColor={el.fill.to} />
            </linearGradient>
          )}
        </defs>
      )}
      {el.shapeKind === "dashed-line" ? (
        <line
          x1={0}
          y1={el.h / 2}
          x2={el.w}
          y2={el.h / 2}
          stroke={fillVal}
          strokeWidth={Math.max(3, el.h)}
          strokeLinecap="round"
          strokeDasharray={`${Math.max(10, el.h * 2)} ${Math.max(8, el.h * 1.4)}`}
        />
      ) : (
        <path
          d={pathD}
          fill={fillVal}
          fillRule={el.shapeKind === "ring" ? "evenodd" : undefined}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function SyncedVideo({
  el,
  isPlaying,
  localTime,
}: {
  el: VideoElement;
  isPlaying: boolean;
  localTime: number;
}) {
  const url = useResolvedMedia(el.src);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || !url) return;
    v.playbackRate = el.speed || 1;
    v.volume = el.muted ? 0 : Math.max(0, Math.min(1, el.volume));
    v.muted = el.muted;

    const target = Math.max(
      0,
      (el.mediaStart || 0) + Math.max(0, localTime - (el.startTime || 0)) * (el.speed || 1)
    );
    if (isPlaying) {
      if (Math.abs(v.currentTime - target) > 0.35 && Number.isFinite(v.duration) && v.duration > 0) {
        v.currentTime = Math.min(target, Math.max(0, v.duration - 0.05));
      }
      v.play().catch(() => {});
    } else {
      v.pause();
      if (Number.isFinite(v.duration) && v.duration > 0) {
        v.currentTime = Math.min(target, Math.max(0, v.duration - 0.05));
      }
    }
  }, [url, isPlaying, localTime, el.mediaStart, el.startTime, el.speed, el.muted, el.volume]);

  if (!isDirectVideoSrc(el.src)) {
    return <LinkedVideoSurface src={el.src} name={el.name} interactive={false} />;
  }

  if (!url) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-elevated text-xs text-muted-foreground">
        Cargando video…
      </div>
    );
  }

  return (
    <video
      ref={ref}
      src={url}
      playsInline
      className="h-full w-full pointer-events-none"
      style={{
        objectFit: el.fit,
        transform: `scale(${el.flipX ? -1 : 1}, ${el.flipY ? -1 : 1})`,
        filter: filtersToCss(el.filters),
      }}
    />
  );
}

const HANDLES: { id: Handle; className: string; cursor: string }[] = [
  { id: "nw", className: "-top-1.5 -left-1.5 size-3 rounded-full", cursor: "nwse-resize" },
  { id: "n", className: "-top-1.5 left-1/2 -translate-x-1/2 h-2 w-4 rounded-sm", cursor: "ns-resize" },
  { id: "ne", className: "-top-1.5 -right-1.5 size-3 rounded-full", cursor: "nesw-resize" },
  { id: "e", className: "top-1/2 -right-1.5 -translate-y-1/2 h-5 w-2 rounded-sm", cursor: "ew-resize" },
  { id: "se", className: "-bottom-1.5 -right-1.5 size-3 rounded-full", cursor: "nwse-resize" },
  { id: "s", className: "-bottom-1.5 left-1/2 -translate-x-1/2 h-2 w-4 rounded-sm", cursor: "ns-resize" },
  { id: "sw", className: "-bottom-1.5 -left-1.5 size-3 rounded-full", cursor: "nesw-resize" },
  { id: "w", className: "top-1/2 -left-1.5 -translate-y-1/2 h-5 w-2 rounded-sm", cursor: "ew-resize" },
];

export function Stage({
  scenes,
  activeSceneIndex,
  prevScene,
  width,
  height,
  zoom,
  selectedIds,
  localTime,
  isPlaying,
  showGrid,
  showSafeZone = false,
  singlePageMode = false,
  scrollToSceneId,
  onScrolledToScene,
  onSelectScene,
  onSelect,
  onUpdateElements,
  onCommitText,
  onRenamePage,
  onDuplicatePage,
  onAddPage,
  onDeletePage,
  onMovePage,
}: {
  scenes: Scene[];
  activeSceneIndex: number;
  prevScene: Scene | null;
  width: number;
  height: number;
  zoom: number;
  selectedIds: string[];
  localTime: number;
  isPlaying: boolean;
  showGrid: boolean;
  showSafeZone?: boolean;
  singlePageMode?: boolean;
  scrollToSceneId: string | null;
  onScrolledToScene: () => void;
  onSelectScene: (idx: number) => void;
  onSelect: (ids: string[]) => void;
  onUpdateElements: (
    sceneIdx: number,
    updater: (els: CanvasElement[]) => CanvasElement[],
    groupKey?: string
  ) => void;
  onCommitText: (sceneIdx: number, id: string, text: string) => void;
  onRenamePage: (sceneIdx: number, name: string) => void;
  onDuplicatePage: (sceneIdx: number) => void;
  onAddPage: (insertAfterIdx?: number) => void;
  onDeletePage: (sceneIdx: number) => void;
  onMovePage: (sceneIdx: number, dir: "prev" | "next") => void;
}) {
  const activeArtboardRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [guides, setGuides] = useState<SnapGuide[]>([]);
  const [rotatingAngle, setRotatingAngle] = useState<number | null>(null);
  const [marquee, setMarquee] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  // Smoothly scroll newly created / duplicated page into view inside the vertical workspace
  useEffect(() => {
    if (!scrollToSceneId) return;
    const target = pageRefs.current.get(scrollToSceneId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    onScrolledToScene();
  }, [scrollToSceneId, scenes.length, onScrolledToScene]);

  const selectedSet = new Set(selectedIds);
  const activeScene = scenes[activeSceneIndex] || scenes[0];
  const singleSelected =
    selectedIds.length === 1 ? activeScene.elements.find((e) => e.id === selectedIds[0]) : null;

  const startDrag = (e: React.PointerEvent, sceneIdx: number, scene: Scene, el: CanvasElement) => {
    if (el.locked || editingKey === `${scene.id}:${el.id}`) return;
    e.stopPropagation();

    const switchingPage = sceneIdx !== activeSceneIndex;
    if (switchingPage) {
      setEditingKey(null);
      onSelectScene(sceneIdx);
    }

    const isMulti = !switchingPage && e.shiftKey;
    let nextSelected: string[];
    if (isMulti) {
      nextSelected = selectedSet.has(el.id)
        ? selectedIds.filter((id) => id !== el.id)
        : [...selectedIds, el.id];
    } else if (!switchingPage && selectedSet.has(el.id)) {
      nextSelected = selectedIds;
    } else {
      nextSelected = [el.id];
    }
    onSelect(nextSelected);

    const startX = e.clientX;
    const startY = e.clientY;
    const originals = scene.elements.filter((item) => nextSelected.includes(item.id) && !item.locked);
    const others = scene.elements.filter((item) => !nextSelected.includes(item.id));
    const dragKey = `drag-${Date.now()}`;

    const onMove = (ev: PointerEvent) => {
      let dx = (ev.clientX - startX) / zoom;
      let dy = (ev.clientY - startY) / zoom;

      if (originals.length === 1) {
        const o = originals[0];
        const snap = computeSnap(
          { x: o.x + dx, y: o.y + dy, w: o.w, h: o.h },
          others,
          width,
          height
        );
        dx += snap.dx;
        dy += snap.dy;
        setGuides(snap.guides);
      } else {
        setGuides([]);
      }

      onUpdateElements(
        sceneIdx,
        (els) =>
          els.map((item) => {
            const orig = originals.find((o) => o.id === item.id);
            if (!orig) return item;
            return {
              ...item,
              x: Math.round(orig.x + dx),
              y: Math.round(orig.y + dy),
            };
          }),
        dragKey
      );
    };

    const onUp = () => {
      setGuides([]);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const startResize = (e: React.PointerEvent, sceneIdx: number, el: CanvasElement, handle: Handle) => {
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...el };
    const key = `resize-${el.id}-${Date.now()}`;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / zoom;
      const dy = (ev.clientY - startY) / zoom;
      const next = resizeElement(orig, handle, dx, dy, ev.shiftKey);
      onUpdateElements(
        sceneIdx,
        (els) => els.map((item) => (item.id === el.id ? next : item)),
        key
      );
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const startRotate = (e: React.PointerEvent, sceneIdx: number, el: CanvasElement) => {
    e.stopPropagation();
    const rect = activeArtboardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + (el.x + el.w / 2) * zoom;
    const cy = rect.top + (el.y + el.h / 2) * zoom;
    const key = `rotate-${el.id}-${Date.now()}`;

    const onMove = (ev: PointerEvent) => {
      const raw = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90;
      let deg = normalizeAngle(raw);
      if (ev.shiftKey) deg = Math.round(deg / 15) * 15;
      else if (Math.abs(deg) < 4) deg = 0;
      else if (Math.abs(deg - 90) < 4) deg = 90;
      else if (Math.abs(deg + 90) < 4) deg = -90;
      else if (Math.abs(Math.abs(deg) - 180) < 4) deg = 180;
      setRotatingAngle(deg);
      onUpdateElements(
        sceneIdx,
        (els) => els.map((item) => (item.id === el.id ? { ...item, rotation: deg } : item)),
        key
      );
    };

    const onUp = () => {
      setRotatingAngle(null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const startMarquee = (e: React.PointerEvent, sceneIdx: number, scene: Scene) => {
    if (e.target !== e.currentTarget) return;
    setEditingKey(null);
    if (sceneIdx !== activeSceneIndex) {
      onSelectScene(sceneIdx);
      onSelect([]);
      return;
    }
    const rect = activeArtboardRef.current?.getBoundingClientRect();
    if (!rect) {
      onSelect([]);
      return;
    }
    const startX = (e.clientX - rect.left) / zoom;
    const startY = (e.clientY - rect.top) / zoom;
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      const curX = (ev.clientX - rect.left) / zoom;
      const curY = (ev.clientY - rect.top) / zoom;
      const bx = Math.min(startX, curX);
      const by = Math.min(startY, curY);
      const bw = Math.abs(curX - startX);
      const bh = Math.abs(curY - startY);
      if (bw > 6 || bh > 6) {
        moved = true;
        setMarquee({ x: bx, y: by, w: bw, h: bh });
      }
    };

    const onUp = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (moved) {
        const curX = (ev.clientX - rect.left) / zoom;
        const curY = (ev.clientY - rect.top) / zoom;
        const bx = Math.min(startX, curX);
        const by = Math.min(startY, curY);
        const bw = Math.abs(curX - startX);
        const bh = Math.abs(curY - startY);
        const hits = scene.elements
          .filter(
            (el) =>
              el.visible &&
              !el.locked &&
              el.x < bx + bw &&
              el.x + el.w > bx &&
              el.y < by + bh &&
              el.y + el.h > by
          )
          .map((el) => el.id);
        onSelect(hits);
      } else {
        onSelect([]);
      }
      setMarquee(null);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const renderedScenes = singlePageMode
    ? [{ scene: activeScene, idx: activeSceneIndex }]
    : scenes.map((scene, idx) => ({ scene, idx }));

  return (
    <div
      className={`stage-grid relative flex flex-1 flex-col items-center overflow-auto ${
        singlePageMode ? "justify-center p-6" : "px-8 py-10"
      }`}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          setEditingKey(null);
          onSelect([]);
        }
      }}
    >
      <div className={`flex flex-col items-center ${singlePageMode ? "gap-0" : "gap-12 pb-12"}`}>
        {renderedScenes.map(({ scene, idx }) => {
          const isActive = idx === activeSceneIndex;
          const hasVideo = scene.elements.some((el) => el.type === "video" && el.visible);
          const transDur = scene.transitionDuration ?? 0.45;
          const inTransition =
            isPlaying && isActive && prevScene && scene.transition !== "none" && localTime < transDur;
          const transP = inTransition ? Math.min(1, localTime / transDur) : 1;
          const transVisual = inTransition
            ? computeTransitionVisual(scene.transition, transP)
            : { opacity: 1, transform: "none", flashOpacity: 0, dipOpacity: 0 };
          const sceneLutFilter = getColorFilterCss(scene.colorFilter);
          const combinedSceneFilter = [
            sceneLutFilter !== "none" ? sceneLutFilter : "",
            transVisual.filter || "",
          ]
            .filter(Boolean)
            .join(" ");
          const pulseClass = scene.effect === "pulse" && isPlaying && isActive ? "fx-scene-pulse" : "";

          return (
            <div
              key={scene.id}
              ref={(node) => {
                if (node) pageRefs.current.set(scene.id, node);
                else pageRefs.current.delete(scene.id);
              }}
              className="flex shrink-0 flex-col gap-2"
            >
              {/* Canva-style page toolbar directly above each stacked page (hidden in single video monitor mode) */}
              {!singlePageMode && (
                <div
                  className="flex items-center justify-between gap-2 text-xs text-muted-foreground"
                  style={{ width: Math.max(260, width * zoom) }}
                  onPointerDown={(e) => e.stopPropagation()}
                >
                <button
                  type="button"
                  onClick={() => onSelectScene(idx)}
                  className="flex min-w-0 items-center gap-1.5 text-left"
                >
                  <span
                    className={`font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap ${
                      isActive ? "text-brand" : "text-foreground"
                    }`}
                  >
                    Página {idx + 1}
                  </span>
                  {hasVideo && <Film className="size-3 shrink-0 text-brand" />}
                  <span aria-hidden="true" className="text-muted-foreground/50">
                    ·
                  </span>
                  <input
                    type="text"
                    value={scene.name}
                    onFocus={() => onSelectScene(idx)}
                    onChange={(e) => onRenamePage(idx, e.target.value)}
                    aria-label={`Nombre de página ${idx + 1}`}
                    className="w-32 rounded bg-transparent px-1 py-0.5 text-[11px] text-muted-foreground outline-none hover:bg-card/80 hover:text-foreground focus:bg-card focus:text-foreground sm:w-44 truncate"
                  />
                </button>

                <div className="flex shrink-0 items-center gap-1">
                  {scenes.length > 1 && (
                    <>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMovePage(idx, "prev")}
                        title="Mover página arriba"
                        className="flex size-6 items-center justify-center rounded-md border border-border bg-card/85 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
                      >
                        <ArrowUp className="size-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === scenes.length - 1}
                        onClick={() => onMovePage(idx, "next")}
                        title="Mover página abajo"
                        className="flex size-6 items-center justify-center rounded-md border border-border bg-card/85 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
                      >
                        <ArrowDown className="size-3" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onDuplicatePage(idx)}
                    title="Duplicar esta página debajo"
                    className="flex h-6 items-center gap-1 rounded-md border border-border bg-card/85 px-2 text-[11px] font-medium text-foreground transition-colors hover:border-brand/60 hover:bg-card whitespace-nowrap"
                  >
                    <Copy className="size-3 text-brand" />
                    <span className="hidden sm:inline">Duplicar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddPage(idx)}
                    title="Insertar página en blanco debajo"
                    className="flex size-6 items-center justify-center rounded-md border border-border bg-card/85 text-foreground transition-colors hover:border-brand/60 hover:bg-card"
                  >
                    <Plus className="size-3" />
                  </button>
                  {scenes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeletePage(idx)}
                      title="Eliminar esta página"
                      className="flex size-6 items-center justify-center rounded-md border border-border bg-card/85 text-muted-foreground transition-colors hover:border-danger/50 hover:text-danger"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  )}
                </div>
              </div>
              )}

              {/* Artboard */}
              <div
                ref={isActive ? activeArtboardRef : undefined}
                onPointerDown={(e) => startMarquee(e, idx, scene)}
                className={`artboard-shadow relative shrink-0 select-none transition-shadow ${
                  isActive ? "ring-2 ring-brand/65" : "ring-1 ring-border hover:ring-border-strong"
                }`}
                style={{
                  width: width * zoom,
                  height: height * zoom,
                  background: fillToCss(scene.background),
                  overflow: "hidden",
                  transform: transVisual.transform,
                  opacity: transVisual.opacity,
                  clipPath: transVisual.clipPath,
                  filter: combinedSceneFilter || undefined,
                }}
              >
                <div
                  className={`pointer-events-none relative origin-top-left ${pulseClass}`}
                  style={{
                    width,
                    height,
                    transform: `scale(${zoom})`,
                  }}
                >
                  {scene.elements.map((el) => {
                    if (!el.visible) return null;
                    const anim =
                      isPlaying && isActive
                        ? getElementAnimState(el, localTime, scene.duration)
                        : isActive
                          ? {
                              visible:
                                localTime >= (el.startTime || 0) &&
                                (el.endTime === null || localTime <= el.endTime + 0.05),
                              opacity: 1,
                              tx: 0,
                              ty: 0,
                              scale: 1,
                            }
                          : { visible: true, opacity: 1, tx: 0, ty: 0, scale: 1 };

                    if (!anim.visible && isPlaying && isActive) return null;
                    const dimmed = isActive && !isPlaying && !anim.visible;
                    const isSelected = isActive && selectedSet.has(el.id);
                    const isEditingThis = editingKey === `${scene.id}:${el.id}`;

                    const shadowCss = el.shadow?.enabled
                      ? `${el.shadow.x}px ${el.shadow.y}px ${el.shadow.blur}px ${el.shadow.color}`
                      : undefined;

                    return (
                      <div
                        key={el.id}
                        onPointerDown={(e) => startDrag(e, idx, scene, el)}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          if (el.type === "text" && !el.locked) {
                            onSelectScene(idx);
                            setEditingKey(`${scene.id}:${el.id}`);
                            onSelect([el.id]);
                          }
                        }}
                        className="pointer-events-auto"
                        style={{
                          position: "absolute",
                          left: el.x + anim.tx,
                          top: el.y + anim.ty,
                          width: el.w,
                          height: el.type === "text" ? Math.max(el.h, 24) : el.h,
                          transform: `rotate(${el.rotation}deg) scale(${anim.scale})`,
                          transformOrigin: "center center",
                          opacity: dimmed ? 0.18 : el.opacity * anim.opacity,
                          cursor: el.locked ? "not-allowed" : "move",
                          filter:
                            el.type === "shape" && shadowCss ? `drop-shadow(${shadowCss})` : undefined,
                        }}
                      >
                        {el.type === "shape" && <ShapeSvg el={el} uidPrefix={scene.id} />}

                        {el.type === "image" && (() => {
                          const hasComplexMask =
                            el.mask &&
                            el.mask !== "none" &&
                            !getImageMaskCssClipPath(el.mask);
                          const clipCss =
                            el.mask && el.mask !== "none"
                              ? getImageMaskCssClipPath(el.mask)
                              : undefined;
                          const maskClipId = `${scene.id}-mask-${el.id}`;
                          return (
                            <div
                              className="relative h-full w-full overflow-hidden"
                              style={{
                                borderRadius: el.mask && el.mask !== "none" ? 0 : el.radius,
                                border:
                                  !el.mask || el.mask === "none"
                                    ? el.borderWidth > 0
                                      ? `${el.borderWidth}px solid ${el.borderColor}`
                                      : undefined
                                    : undefined,
                                boxShadow:
                                  !el.mask || el.mask === "none" ? shadowCss : undefined,
                                filter:
                                  el.mask && el.mask !== "none" && shadowCss
                                    ? `drop-shadow(${shadowCss})`
                                    : undefined,
                                clipPath: clipCss
                                  ? clipCss
                                  : hasComplexMask
                                    ? `url(#${maskClipId})`
                                    : undefined,
                              }}
                            >
                              {hasComplexMask && (
                                <svg
                                  width="0"
                                  height="0"
                                  className="pointer-events-none absolute"
                                  aria-hidden="true"
                                >
                                  <defs>
                                    <clipPath id={maskClipId} clipPathUnits="userSpaceOnUse">
                                      <path d={getImageMaskPathD(el.mask!, el.w, el.h, el.radius)} />
                                    </clipPath>
                                  </defs>
                                </svg>
                              )}
                              <ResolvedImage
                                src={el.src}
                                alt={el.name}
                                className="h-full w-full pointer-events-none"
                                style={{
                                  objectFit: el.fit,
                                  transform: `scale(${el.flipX ? -1 : 1}, ${el.flipY ? -1 : 1})`,
                                  filter: filtersToCss(el.filters),
                                }}
                              />
                              {el.filters.vignette > 0 && (
                                <div
                                  className="pointer-events-none absolute inset-0"
                                  style={{
                                    background: `radial-gradient(circle, transparent 42%, rgba(0,0,0,${
                                      (el.filters.vignette / 100) * 0.8
                                    }) 100%)`,
                                  }}
                                />
                              )}
                            </div>
                          );
                        })()}

                        {el.type === "video" && (
                          <div
                            className="relative h-full w-full overflow-hidden bg-black"
                            style={{
                              borderRadius: el.radius,
                              border:
                                el.borderWidth > 0
                                  ? `${el.borderWidth}px solid ${el.borderColor}`
                                  : undefined,
                              boxShadow: shadowCss,
                            }}
                          >
                            <SyncedVideo
                              el={el}
                              isPlaying={isPlaying && isActive}
                              localTime={isActive ? localTime : 0}
                            />
                          </div>
                        )}

                        {el.linkUrl && sanitizeExternalUrl(el.linkUrl) && (
                          <div
                            title={`Enlace: ${el.linkUrl}`}
                            className="pointer-events-none absolute -top-2.5 -right-2.5 flex items-center gap-1 rounded-full border border-white/80 bg-selection px-2 py-0.5 text-[11px] font-semibold text-white shadow-md"
                            style={{ transform: `scale(${Math.max(0.75, Math.min(2.2, 1 / Math.max(0.25, zoom)))})`, transformOrigin: "top right" }}
                          >
                            <Link2 className="size-3" />
                            {el.linkLabel ? <span className="max-w-[90px] truncate">{el.linkLabel}</span> : null}
                          </div>
                        )}

                        {el.type === "text" && (
                          <div
                            className="h-full w-full"
                            style={{
                              fontFamily: `"${el.fontFamily}", sans-serif`,
                              fontSize: el.fontSize,
                              fontWeight: el.fontWeight,
                              fontStyle: el.italic ? "italic" : "normal",
                              textTransform: el.uppercase ? "uppercase" : "none",
                              color: el.color,
                              textAlign: el.align,
                              lineHeight: el.lineHeight,
                              letterSpacing: el.letterSpacing,
                              textShadow: shadowCss,
                              WebkitTextStroke:
                                el.strokeWidth > 0
                                  ? `${el.strokeWidth}px ${el.strokeColor}`
                                  : undefined,
                              paintOrder: el.strokeWidth > 0 ? "stroke fill" : undefined,
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                            }}
                          >
                            {isEditingThis ? (
                              <textarea
                                autoFocus
                                value={el.text}
                                onChange={(e) => onCommitText(idx, el.id, e.target.value)}
                                onBlur={() => setEditingKey(null)}
                                onPointerDown={(e) => e.stopPropagation()}
                                className="h-full w-full resize-none bg-transparent outline-none"
                                style={{
                                  color: "inherit",
                                  font: "inherit",
                                  textAlign: "inherit",
                                  lineHeight: "inherit",
                                  letterSpacing: "inherit",
                                }}
                              />
                            ) : el.bgEnabled ? (
                              <span
                                className="inline"
                                style={{
                                  backgroundColor: el.bgColor,
                                  padding: `${el.bgPadding * 0.45}px ${el.bgPadding}px`,
                                  borderRadius: el.bgRadius,
                                  boxDecorationBreak: "clone",
                                  WebkitBoxDecorationBreak: "clone",
                                }}
                              >
                                {el.text}
                              </span>
                            ) : (
                              el.text
                            )}
                          </div>
                        )}

                        {isSelected && !isPlaying && (
                          <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                              outline: `${Math.max(1.5, 2 / zoom)}px solid ${
                                el.locked ? "#f59e0b" : "var(--selection)"
                              }`,
                            }}
                          />
                        )}
                      </div>
                    );
                  })}

                  {/* Live scene FX, overlays, transition flash/dip & optional safe zone */}
                  <SceneOverlayLayer
                    width={width}
                    height={height}
                    effect={scene.effect}
                    overlay={scene.overlay}
                    localTime={isActive ? localTime : 0}
                    sceneDuration={scene.duration}
                    isPlaying={isPlaying && isActive}
                    flashOpacity={inTransition ? transVisual.flashOpacity : 0}
                    dipOpacity={inTransition ? transVisual.dipOpacity : 0}
                    showSafeZone={isActive && showSafeZone}
                  />

                  {/* Rule of thirds / safe grid on active page */}
                  {isActive && showGrid && (
                    <div className="pointer-events-none absolute inset-0">
                      <div className="absolute top-0 bottom-0 left-1/3 w-px bg-selection/40" />
                      <div className="absolute top-0 bottom-0 left-2/3 w-px bg-selection/40" />
                      <div className="absolute top-1/3 right-0 left-0 h-px bg-selection/40" />
                      <div className="absolute top-2/3 right-0 left-0 h-px bg-selection/40" />
                      <div className="absolute top-0 bottom-0 left-1/2 w-px border-l border-dashed border-brand/40" />
                      <div className="absolute top-1/2 right-0 left-0 h-px border-t border-dashed border-brand/40" />
                    </div>
                  )}

                  {/* Smart magnetic guides on active page */}
                  {isActive &&
                    guides.map((g, i) =>
                      g.axis === "x" ? (
                        <div
                          key={`gx-${i}`}
                          className="pointer-events-none absolute top-0 bottom-0 bg-brand"
                          style={{ left: g.pos, width: Math.max(1, 1.5 / zoom) }}
                        />
                      ) : (
                        <div
                          key={`gy-${i}`}
                          className="pointer-events-none absolute right-0 left-0 bg-brand"
                          style={{ top: g.pos, height: Math.max(1, 1.5 / zoom) }}
                        />
                      )
                    )}

                  {/* Marquee selection on active page */}
                  {isActive && marquee && (
                    <div
                      className="pointer-events-none absolute border border-selection bg-selection/15"
                      style={{
                        left: marquee.x,
                        top: marquee.y,
                        width: marquee.w,
                        height: marquee.h,
                      }}
                    />
                  )}
                </div>

                {/* Resize & rotate handles for single selected element on active page */}
                {isActive &&
                  singleSelected &&
                  !singleSelected.locked &&
                  !isPlaying &&
                  editingKey !== `${scene.id}:${singleSelected.id}` && (
                    <div
                      className="pointer-events-none absolute"
                      style={{
                        left: singleSelected.x * zoom,
                        top: singleSelected.y * zoom,
                        width: singleSelected.w * zoom,
                        height: Math.max(singleSelected.h, 24) * zoom,
                        transform: `rotate(${singleSelected.rotation}deg)`,
                        transformOrigin: "center center",
                      }}
                    >
                      {HANDLES.map((h) => (
                        <div
                          key={h.id}
                          onPointerDown={(e) => startResize(e, idx, singleSelected, h.id)}
                          className={`pointer-events-auto absolute border-2 border-selection bg-white shadow-sm ${h.className}`}
                          style={{ cursor: h.cursor }}
                        />
                      ))}

                      <div className="pointer-events-none absolute -top-9 left-1/2 flex -translate-x-1/2 flex-col items-center">
                        <button
                          type="button"
                          onPointerDown={(e) => startRotate(e, idx, singleSelected)}
                          title="Girar (mantén Shift para 15°)"
                          className="pointer-events-auto flex size-6 cursor-grab items-center justify-center rounded-full border border-selection bg-white text-selection shadow-sm active:cursor-grabbing"
                        >
                          <RotateCw className="size-3" />
                        </button>
                        <div className="h-3 w-px bg-selection" />
                      </div>

                      {rotatingAngle !== null && (
                        <div className="absolute -top-16 left-1/2 -translate-x-1/2 rounded bg-foreground px-1.5 py-0.5 font-mono text-[10px] font-semibold text-background tabular-nums">
                          {rotatingAngle}°
                        </div>
                      )}
                    </div>
                  )}
              </div>
            </div>
          );
        })}

        {/* Canva-style bottom "+ Añadir página" button matching artboard width */}
        {!singlePageMode && (
          <button
            type="button"
            onClick={() => onAddPage(scenes.length - 1)}
            style={{ width: Math.max(260, width * zoom) }}
            className="flex h-12 items-center justify-center gap-2 rounded-lg border border-dashed border-border-strong bg-card/60 text-xs font-semibold text-foreground transition-colors hover:border-brand hover:bg-card"
          >
            <Plus className="size-4 text-brand" />
            Añadir página
          </button>
        )}
      </div>
    </div>
  );
}
