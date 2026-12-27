import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { LinkedVideoSurface, ResolvedImage, useResolvedMedia } from "./MediaTag";
import { SceneOverlayLayer } from "./SceneOverlayLayer";
import { isDirectVideoSrc, sanitizeExternalUrl } from "@/src/lib/links";
import { getElementAnimState } from "@/src/lib/renderer";
import { resolveMediaUrl } from "@/src/lib/storage";
import { computeTransitionVisual, getColorFilterCss } from "@/src/lib/videoFx";
import {
  fillToCss,
  filtersToCss,
  formatTimecode,
  getSceneAtTime,
  getTotalDuration,
  type CanvasElement,
  type Scene,
  type ShapeElement,
  type StudioProject,
  type VideoElement,
} from "@/src/lib/types";

function PresentShape({ el }: { el: ShapeElement }) {
  const gradId = `pres-grad-${el.id}`;
  const fillVal = el.fill.kind === "solid" ? el.fill.color : `url(#${gradId})`;
  const sw = el.borderWidth;
  const stroke = sw > 0 ? el.borderColor : "none";

  const geom = () => {
    switch (el.shapeKind) {
      case "ellipse":
        return (
          <ellipse
            cx={el.w / 2}
            cy={el.h / 2}
            rx={Math.max(1, el.w / 2 - sw / 2)}
            ry={Math.max(1, el.h / 2 - sw / 2)}
            fill={fillVal}
            stroke={stroke}
            strokeWidth={sw}
          />
        );
      case "triangle":
        return (
          <polygon
            points={`${el.w / 2},${sw} ${el.w - sw},${el.h - sw} ${sw},${el.h - sw}`}
            fill={fillVal}
            stroke={stroke}
            strokeWidth={sw}
          />
        );
      case "star": {
        const pts: string[] = [];
        const cx = el.w / 2;
        const cy = el.h / 2;
        const outer = Math.min(el.w, el.h) / 2 - sw;
        const inner = outer * 0.44;
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? outer : inner;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          pts.push(`${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`);
        }
        return <polygon points={pts.join(" ")} fill={fillVal} stroke={stroke} strokeWidth={sw} />;
      }
      case "arrow": {
        const shaft = el.h * 0.34;
        const headW = Math.min(el.w * 0.45, el.h * 0.85);
        const pts = [
          `0,${(el.h - shaft) / 2}`,
          `${el.w - headW},${(el.h - shaft) / 2}`,
          `${el.w - headW},0`,
          `${el.w},${el.h / 2}`,
          `${el.w - headW},${el.h}`,
          `${el.w - headW},${(el.h + shaft) / 2}`,
          `0,${(el.h + shaft) / 2}`,
        ];
        return <polygon points={pts.join(" ")} fill={fillVal} stroke={stroke} strokeWidth={sw} />;
      }
      default: {
        const rad =
          el.shapeKind === "badge" || el.shapeKind === "line"
            ? Math.min(el.w, el.h) / 2
            : Math.min(el.radius, Math.min(el.w, el.h) / 2);
        return (
          <rect
            x={sw / 2}
            y={sw / 2}
            width={Math.max(1, el.w - sw)}
            height={Math.max(1, el.h - sw)}
            rx={rad}
            fill={fillVal}
            stroke={stroke}
            strokeWidth={sw}
          />
        );
      }
    }
  };

  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${Math.max(1, el.w)} ${Math.max(1, el.h)}`} className="block overflow-visible">
      {el.fill.kind === "gradient" && (
        <defs>
          {el.fill.radial ? (
            <radialGradient id={gradId} cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor={el.fill.from} />
              <stop offset="100%" stopColor={el.fill.to} />
            </radialGradient>
          ) : (
            <linearGradient id={gradId} gradientTransform={`rotate(${el.fill.angle - 90}, 0.5, 0.5)`}>
              <stop offset="0%" stopColor={el.fill.from} />
              <stop offset="100%" stopColor={el.fill.to} />
            </linearGradient>
          )}
        </defs>
      )}
      {geom()}
    </svg>
  );
}

function PresentVideo({
  el,
  isPlaying,
  mutedGlobal,
  localTime,
}: {
  el: VideoElement;
  isPlaying: boolean;
  mutedGlobal: boolean;
  localTime: number;
}) {
  const url = useResolvedMedia(el.src);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || !url) return;
    v.playbackRate = el.speed || 1;
    v.muted = mutedGlobal || el.muted;
    v.volume = v.muted ? 0 : Math.max(0, Math.min(1, el.volume));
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
  }, [url, isPlaying, mutedGlobal, localTime, el.mediaStart, el.startTime, el.speed, el.muted, el.volume]);

  if (!url) return null;
  if (!isDirectVideoSrc(el.src)) {
    return <LinkedVideoSurface src={el.src} name={el.name} interactive />;
  }

  return (
    <video
      ref={ref}
      src={url}
      playsInline
      className="h-full w-full"
      style={{
        objectFit: el.fit,
        transform: `scale(${el.flipX ? -1 : 1}, ${el.flipY ? -1 : 1})`,
        filter: filtersToCss(el.filters),
      }}
    />
  );
}

function SlideContent({
  scene,
  width,
  height,
  scale,
  localTime,
  animate,
  isPlaying,
  muted,
}: {
  scene: Scene;
  width: number;
  height: number;
  scale: number;
  localTime: number;
  animate: boolean;
  isPlaying: boolean;
  muted: boolean;
}) {
  const lutFilter = getColorFilterCss(scene.colorFilter);
  const pulseClass = scene.effect === "pulse" && isPlaying ? "fx-scene-pulse" : "";
  return (
    <div
      className="relative overflow-hidden shadow-2xl"
      style={{
        width: width * scale,
        height: height * scale,
        background: fillToCss(scene.background),
        filter: lutFilter !== "none" ? lutFilter : undefined,
      }}
    >
      <div
        className={`relative origin-top-left ${pulseClass}`}
        style={{
          width,
          height,
          transform: `scale(${scale})`,
        }}
      >
        {scene.elements.map((el: CanvasElement) => {
          if (!el.visible) return null;
          const anim = animate
            ? getElementAnimState(el, localTime, scene.duration)
            : { visible: true, opacity: 1, tx: 0, ty: 0, scale: 1 };
          if (!anim.visible) return null;

          const shadowCss = el.shadow?.enabled
            ? `${el.shadow.x}px ${el.shadow.y}px ${el.shadow.blur}px ${el.shadow.color}`
            : undefined;

          return (
            <div
              key={el.id}
              style={{
                position: "absolute",
                left: el.x + anim.tx,
                top: el.y + anim.ty,
                width: el.w,
                height: el.type === "text" ? Math.max(el.h, 24) : el.h,
                transform: `rotate(${el.rotation}deg) scale(${anim.scale})`,
                transformOrigin: "center center",
                opacity: el.opacity * anim.opacity,
                filter: el.type === "shape" && shadowCss ? `drop-shadow(${shadowCss})` : undefined,
              }}
            >
              {el.type === "shape" && <PresentShape el={el} />}

              {el.type === "image" && (
                <div
                  className="relative h-full w-full overflow-hidden"
                  style={{
                    borderRadius: el.radius,
                    border: el.borderWidth > 0 ? `${el.borderWidth}px solid ${el.borderColor}` : undefined,
                    boxShadow: shadowCss,
                  }}
                >
                  <ResolvedImage
                    src={el.src}
                    alt={el.name}
                    className="h-full w-full"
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
              )}

              {el.type === "video" && (
                <div
                  className="relative h-full w-full overflow-hidden bg-black"
                  style={{
                    borderRadius: el.radius,
                    border: el.borderWidth > 0 ? `${el.borderWidth}px solid ${el.borderColor}` : undefined,
                    boxShadow: shadowCss,
                  }}
                >
                  <PresentVideo
                    el={el}
                    isPlaying={isPlaying}
                    mutedGlobal={muted}
                    localTime={localTime}
                  />
                </div>
              )}

              {el.linkUrl && (() => {
                const safeHref = sanitizeExternalUrl(el.linkUrl);
                if (!safeHref) return null;
                return (
                  <a
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Abrir enlace: ${safeHref}`}
                    className="absolute right-2 bottom-2 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1.5 text-sm font-semibold text-white shadow-lg backdrop-blur-sm transition-transform hover:scale-105 hover:bg-brand"
                  >
                    <ExternalLink className="size-3.5" />
                    <span>{el.linkLabel || "Abrir enlace"}</span>
                  </a>
                );
              })()}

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
                      el.strokeWidth > 0 ? `${el.strokeWidth}px ${el.strokeColor}` : undefined,
                    paintOrder: el.strokeWidth > 0 ? "stroke fill" : undefined,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {el.bgEnabled ? (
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
            </div>
          );
        })}
        <SceneOverlayLayer
          width={width}
          height={height}
          effect={scene.effect}
          overlay={scene.overlay}
          localTime={localTime}
          sceneDuration={scene.duration}
          isPlaying={isPlaying}
        />
      </div>
    </div>
  );
}

export function PresentationModal({
  project,
  initialIndex,
  mode,
  onClose,
}: {
  project: StudioProject;
  initialIndex: number;
  mode: "present" | "autoplay";
  onClose: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(mode === "autoplay");
  const [muted, setMuted] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const audioElsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const hideTimerRef = useRef<number | null>(null);

  const totalDur = useMemo(() => getTotalDuration(project), [project]);

  const sceneOffsets = useMemo(() => {
    const arr: number[] = [];
    let acc = 0;
    for (const s of project.scenes) {
      arr.push(acc);
      acc += Math.max(0.5, s.duration);
    }
    return arr;
  }, [project.scenes]);

  const [playhead, setPlayhead] = useState(() =>
    mode === "autoplay" ? 0 : sceneOffsets[initialIndex] || 0
  );
  const [manualIndex, setManualIndex] = useState(initialIndex);

  const activeInfo = isPlaying
    ? getSceneAtTime(project, playhead)
    : {
        scene: project.scenes[manualIndex] || project.scenes[0],
        index: manualIndex,
        localTime: Math.max(
          0,
          Math.min(
            (project.scenes[manualIndex]?.duration || 4),
            playhead - (sceneOffsets[manualIndex] || 0)
          )
        ),
        prevScene: manualIndex > 0 ? project.scenes[manualIndex - 1] : null,
      };

  // Auto-enter browser fullscreen when launched in autoplay fullscreen mode
  useEffect(() => {
    if (mode === "autoplay" && containerRef.current?.requestFullscreen) {
      containerRef.current.requestFullscreen().catch(() => {});
    }
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      audioElsRef.current.forEach((a) => a.pause());
    };
  }, [mode]);

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Playback loop
  useEffect(() => {
    if (!isPlaying) {
      audioElsRef.current.forEach((a) => a.pause());
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPlayhead((prev) => {
        const next = prev + dt;
        if (next >= totalDur) {
          setIsPlaying(false);
          setManualIndex(project.scenes.length - 1);
          return totalDur;
        }
        const info = getSceneAtTime(project, next);
        setManualIndex(info.index);
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, totalDur, project]);

  // Sync audio tracks during presentation autoplay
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
          !muted &&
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
  }, [isPlaying, playhead, muted, project.audioTracks]);

  const goToPage = (idx: number) => {
    const clamped = Math.max(0, Math.min(project.scenes.length - 1, idx));
    setIsPlaying(false);
    setManualIndex(clamped);
    setPlayhead(sceneOffsets[clamped] || 0);
  };

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        goToPage(manualIndex + 1);
      } else if (e.key === "ArrowLeft") {
        goToPage(manualIndex - 1);
      } else if (e.key === " ") {
        e.preventDefault();
        if (!isPlaying && playhead >= totalDur - 0.1) setPlayhead(0);
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const handleMouseMove = () => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    if (isPlaying) {
      hideTimerRef.current = window.setTimeout(() => setControlsVisible(false), 2400);
    }
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current?.requestFullscreen?.().catch(() => {});
    }
  };

  const padX = isFullscreen ? 48 : 110;
  const padY = isFullscreen ? 110 : 150;
  const scale = Math.min(
    (viewport.w - padX) / project.width,
    (viewport.h - padY) / project.height,
    1.2
  );

  const transDur = activeInfo.scene.transitionDuration ?? 0.45;
  const inTrans =
    isPlaying &&
    activeInfo.prevScene &&
    activeInfo.scene.transition !== "none" &&
    activeInfo.localTime < transDur;
  const transP = inTrans ? Math.min(1, activeInfo.localTime / transDur) : 1;
  const transVisual = inTrans
    ? computeTransitionVisual(activeInfo.scene.transition, transP)
    : { opacity: 1, transform: "none", flashOpacity: 0, dipOpacity: 0 };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#090A0D] text-white select-none"
    >
      {/* Top bar */}
      <div
        className={`absolute top-0 right-0 left-0 z-20 flex items-center justify-between px-6 py-4 transition-opacity duration-200 ${
          controlsVisible || !isPlaying ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="flex items-center gap-2.5 text-sm font-semibold">
          <span className="truncate max-w-[40vw]">{project.title}</span>
          <span aria-hidden="true" className="text-white/40">
            ·
          </span>
          <span className="font-mono text-xs font-normal text-white/75 tabular-nums">
            {activeInfo.index + 1} / {project.scenes.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20"
          >
            {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
            <span className="hidden sm:inline">
              {isFullscreen ? "Ventana" : "Pantalla completa"}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Cerrar presentación (Esc)"
            className="flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Main slide */}
      <div
        className="relative"
        style={{
          opacity: transVisual.opacity,
          transform: transVisual.transform,
          clipPath: transVisual.clipPath,
          filter: transVisual.filter,
          transition: inTrans ? "none" : "opacity 180ms ease",
        }}
      >
        <SlideContent
          scene={activeInfo.scene}
          width={project.width}
          height={project.height}
          scale={Math.max(0.2, scale)}
          localTime={activeInfo.localTime}
          animate={isPlaying}
          isPlaying={isPlaying}
          muted={muted}
        />
        {inTrans && transVisual.flashOpacity > 0.01 && (
          <div
            className="pointer-events-none absolute inset-0 bg-white"
            style={{ opacity: transVisual.flashOpacity }}
          />
        )}
        {inTrans && transVisual.dipOpacity > 0.01 && (
          <div
            className="pointer-events-none absolute inset-0 bg-black"
            style={{ opacity: transVisual.dipOpacity }}
          />
        )}
      </div>

      {/* Manual Prev / Next arrows */}
      {project.scenes.length > 1 && (
        <>
          <button
            type="button"
            disabled={activeInfo.index === 0}
            onClick={() => goToPage(activeInfo.index - 1)}
            aria-label="Página anterior"
            className={`absolute left-5 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-sm transition-all hover:bg-white/20 disabled:opacity-20 ${
              controlsVisible || !isPlaying ? "opacity-100" : "opacity-0"
            }`}
          >
            <ChevronLeft className="size-6" />
          </button>
          <button
            type="button"
            disabled={activeInfo.index === project.scenes.length - 1}
            onClick={() => goToPage(activeInfo.index + 1)}
            aria-label="Página siguiente"
            className={`absolute right-5 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-sm transition-all hover:bg-white/20 disabled:opacity-20 ${
              controlsVisible || !isPlaying ? "opacity-100" : "opacity-0"
            }`}
          >
            <ChevronRight className="size-6" />
          </button>
        </>
      )}

      {/* Bottom playback & slide progress bar */}
      <div
        className={`absolute right-0 bottom-0 left-0 z-20 flex flex-col items-center gap-3 px-6 pb-5 transition-opacity duration-200 ${
          controlsVisible || !isPlaying ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {/* Interactive slide indicator bar */}
        <div className="flex w-full max-w-xl items-center gap-1.5">
          {project.scenes.map((s, idx) => {
            const start = sceneOffsets[idx];
            const dur = Math.max(0.5, s.duration);
            const pct = isPlaying
              ? Math.max(0, Math.min(100, ((playhead - start) / dur) * 100))
              : idx <= activeInfo.index
                ? 100
                : 0;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goToPage(idx)}
                title={`Ir a página ${idx + 1}`}
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25 transition-colors hover:bg-white/40"
              >
                <div
                  className="h-full bg-brand transition-all duration-100"
                  style={{ width: `${pct}%` }}
                />
              </button>
            );
          })}
        </div>

        {/* Control pill */}
        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-4 py-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              setPlayhead(0);
              setManualIndex(0);
            }}
            title="Reiniciar"
            className="flex size-8 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isPlaying && playhead >= totalDur - 0.1) setPlayhead(0);
              setIsPlaying((p) => !p);
            }}
            title="Reproducir / Pausar (Espacio)"
            className="flex h-8 items-center gap-1.5 rounded-full bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover"
          >
            {isPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5 ml-0.5" />}
            {isPlaying ? "Pausar" : "Reproducir"}
          </button>
          <span className="px-1 font-mono text-[11px] text-white/80 tabular-nums">
            {formatTimecode(playhead)} / {formatTimecode(totalDur)}
          </span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            title={muted ? "Activar sonido" : "Silenciar"}
            className="flex size-8 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
          >
            {muted ? <VolumeX className="size-4 text-brand" /> : <Volume2 className="size-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
