import { formatTimecode, type SceneEffectType, type SceneOverlayType } from "@/src/lib/types";

const GRAIN_SVG_URI = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.9'/%3E%3C/svg%3E")`;

export function SceneOverlayLayer({
  width,
  height,
  effect = "none",
  overlay = "none",
  localTime = 0,
  sceneDuration = 4,
  isPlaying = false,
  flashOpacity = 0,
  dipOpacity = 0,
  showSafeZone = false,
}: {
  width: number;
  height: number;
  effect?: SceneEffectType;
  overlay?: SceneOverlayType;
  localTime?: number;
  sceneDuration?: number;
  isPlaying?: boolean;
  flashOpacity?: number;
  dipOpacity?: number;
  showSafeZone?: boolean;
}) {
  const isVertical = height > width;
  const pct = Math.max(0, Math.min(100, (localTime / Math.max(0.5, sceneDuration)) * 100));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* SCENE EFFECTS */}
      {effect === "film-grain" && (
        <div
          className={`absolute -inset-[12%] mix-blend-overlay ${isPlaying ? "fx-grain-shift" : ""}`}
          style={{
            backgroundImage: GRAIN_SVG_URI,
            backgroundRepeat: "repeat",
            opacity: 0.28,
          }}
        />
      )}

      {effect === "vhs" && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 5px)",
            }}
          />
          <div
            className="absolute inset-0 mix-blend-screen"
            style={{
              background:
                "linear-gradient(90deg, rgba(255,0,90,0.12) 0%, transparent 12%, transparent 88%, rgba(0,225,255,0.12) 100%)",
            }}
          />
          <div
            className="absolute top-[16%] right-0 left-0 h-[10px] bg-white/10"
            style={{ backdropFilter: "blur(1.5px)" }}
          />
        </>
      )}

      {effect === "light-leak" && (
        <div
          className={`absolute -inset-[15%] mix-blend-screen ${isPlaying ? "fx-light-leak" : ""}`}
          style={{
            background:
              "radial-gradient(ellipse at 18% 28%, rgba(255,140,40,0.52) 0%, rgba(255,210,90,0.24) 30%, transparent 62%), radial-gradient(ellipse at 82% 76%, rgba(244,63,94,0.38) 0%, transparent 55%)",
            opacity: isPlaying ? undefined : 0.34,
          }}
        />
      )}

      {effect === "scanlines" && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "repeating-linear-gradient(0deg, rgba(0,0,0,0.26) 0px, rgba(0,0,0,0.26) 2px, transparent 2px, transparent 6px)",
            opacity: 0.72,
          }}
        />
      )}

      {effect === "vignette" && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, transparent 32%, rgba(0,0,0,0.72) 100%)",
          }}
        />
      )}

      {effect === "glitch" && (
        <>
          <div
            className={`absolute inset-0 mix-blend-screen ${isPlaying ? "fx-glitch-bar" : ""}`}
            style={{
              background:
                "linear-gradient(90deg, rgba(239,68,68,0.22) 0%, transparent 22%, transparent 78%, rgba(6,182,212,0.22) 100%)",
              opacity: isPlaying ? undefined : 0.24,
            }}
          />
          <div
            className="absolute top-[28%] right-0 left-0 h-[14px] bg-cyan-400/20"
            style={{ opacity: isPlaying ? 0.5 : 0.28 }}
          />
          <div
            className="absolute top-[62%] right-0 left-0 h-[10px] bg-rose-500/25"
            style={{ opacity: isPlaying ? 0.45 : 0.24 }}
          />
        </>
      )}

      {/* SCENE OVERLAYS */}
      {overlay === "letterbox" && (
        <>
          <div className="absolute top-0 right-0 left-0 bg-black" style={{ height: isVertical ? "11%" : "12.5%" }} />
          <div className="absolute right-0 bottom-0 left-0 bg-black" style={{ height: isVertical ? "11%" : "12.5%" }} />
        </>
      )}

      {overlay === "rec-live" && (
        <div
          className="absolute inset-0 flex flex-col justify-between"
          style={{ padding: Math.max(18, Math.round(Math.min(width, height) * 0.042)) }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 rounded-lg bg-black/55 px-4 py-2 backdrop-blur-xs">
              <span
                className={`inline-block rounded-full bg-red-500 ${isPlaying ? "fx-rec-blink" : ""}`}
                style={{
                  width: Math.max(10, Math.round(Math.min(width, height) * 0.017)),
                  height: Math.max(10, Math.round(Math.min(width, height) * 0.017)),
                }}
              />
              <span
                className="font-mono font-bold tracking-widest text-white"
                style={{ fontSize: Math.max(16, Math.round(Math.min(width, height) * 0.025)) }}
              >
                REC
              </span>
            </div>
            <div
              className="rounded-lg bg-black/55 px-4 py-2 font-mono font-semibold text-white/95 tabular-nums backdrop-blur-xs"
              style={{ fontSize: Math.max(14, Math.round(Math.min(width, height) * 0.022)) }}
            >
              {formatTimecode(localTime)}
            </div>
          </div>
          {/* Corner viewfinder brackets */}
          <div className="flex items-center justify-between font-mono text-white/60" style={{ fontSize: Math.max(13, Math.round(Math.min(width, height) * 0.018)) }}>
            <span>4K · 30FPS</span>
            <span>EN VIVO</span>
          </div>
        </div>
      )}

      {overlay === "progress-bar" && (
        <div
          className="absolute right-0 bottom-0 left-0 bg-white/25"
          style={{ height: Math.max(8, Math.round(height * 0.01)) }}
        >
          <div
            className="h-full bg-brand"
            style={{ width: `${Math.max(isPlaying ? 0 : 38, pct)}%` }}
          />
        </div>
      )}

      {overlay === "news-frame" && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-[2.6%] rounded-[6px] border-white/75"
            style={{ borderWidth: Math.max(3, Math.round(Math.min(width, height) * 0.004)) }}
          />
          <div className="absolute top-[2.6%] left-[2.6%] h-[8px] w-[14%] bg-brand" />
          <div className="absolute right-[2.6%] bottom-[2.6%] h-[8px] w-[14%] bg-brand" />
        </div>
      )}

      {overlay === "warm-bokeh" && (
        <div
          className="absolute inset-0 mix-blend-screen"
          style={{
            background:
              "radial-gradient(circle at 18% 22%, rgba(251,191,36,0.34) 0%, transparent 24%), radial-gradient(circle at 80% 18%, rgba(249,115,22,0.28) 0%, transparent 26%), radial-gradient(circle at 72% 76%, rgba(253,224,71,0.26) 0%, transparent 28%), radial-gradient(circle at 24% 82%, rgba(244,63,94,0.24) 0%, transparent 26%)",
          }}
        />
      )}

      {overlay === "dust-soft" && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.45) 1.5px, transparent 1.5px), radial-gradient(rgba(255,255,255,0.25) 2px, transparent 2px), radial-gradient(rgba(255,244,214,0.3) 1px, transparent 1px)",
            backgroundSize: "190px 190px, 270px 270px, 120px 120px",
            backgroundPosition: "12px 30px, 90px 140px, 44px 80px",
            opacity: 0.55,
          }}
        />
      )}

      {/* TRANSITION FLASH / DIP */}
      {flashOpacity > 0.01 && (
        <div className="absolute inset-0 bg-white" style={{ opacity: flashOpacity }} />
      )}
      {dipOpacity > 0.01 && (
        <div className="absolute inset-0 bg-black" style={{ opacity: dipOpacity }} />
      )}

      {/* OPTIONAL 9:16 SAFE-ZONE GUIDE (Stage editor only, never exported) */}
      {showSafeZone && (
        <div className="absolute inset-0">
          {isVertical ? (
            <>
              <div
                className="absolute top-0 right-0 left-0 flex items-end justify-center border-b-2 border-dashed border-amber-400/90 bg-amber-500/18 pb-4"
                style={{ height: "14.5%" }}
              >
                <span className="rounded bg-black/75 px-3 py-1 font-mono text-[22px] font-bold text-amber-300">
                  ZONA SUPERIOR (UI)
                </span>
              </div>
              <div
                className="absolute right-0 bottom-0 left-0 flex items-start justify-center border-t-2 border-dashed border-amber-400/90 bg-amber-500/18 pt-5"
                style={{ height: "32%" }}
              >
                <span className="rounded bg-black/75 px-3 py-1 font-mono text-[22px] font-bold text-amber-300">
                  DESCRIPCIÓN / BOTONES REEL
                </span>
              </div>
              <div
                className="absolute top-[14.5%] right-0 bottom-[32%] flex items-center justify-center border-l-2 border-dashed border-amber-400/90 bg-amber-500/14"
                style={{ width: "17.5%" }}
              >
                <span className="-rotate-90 whitespace-nowrap rounded bg-black/75 px-3 py-1 font-mono text-[20px] font-bold text-amber-300">
                  ICONOS
                </span>
              </div>
              <div
                className="absolute top-[14.5%] right-[17.5%] bottom-[32%] left-0 rounded-sm border-2 border-dashed border-emerald-400/75"
              />
            </>
          ) : (
            <div className="absolute inset-[7%] rounded-sm border-2 border-dashed border-emerald-400/80">
              <span className="absolute top-3 left-3 rounded bg-black/75 px-3 py-1 font-mono text-[20px] font-bold text-emerald-300">
                ZONA SEGURA 16:9
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
