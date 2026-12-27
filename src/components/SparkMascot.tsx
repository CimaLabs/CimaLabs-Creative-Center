import { useId } from "react";

export type MascotMood = "idle" | "thinking" | "happy";

/**
 * Original cute glowing Pokémon-inspired companion figure ("Lumi")
 * that gently floats and releases soft, delicate light sparkles above its head.
 */
export function SparkMascot({
  mood = "idle",
  size = 76,
  unread = false,
  className = "",
}: {
  mood?: MascotMood;
  size?: number;
  unread?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const isActive = mood === "thinking" || mood === "happy";
  const haloColor =
    mood === "thinking"
      ? "#FDE68A"
      : mood === "happy"
        ? "#86EFAC"
        : unread
          ? "#FCD34D"
          : "#FFF6D6";
  const bodyTop = mood === "thinking" ? "#FFFDF5" : "#FFFBF0";
  const bodyBottom = mood === "happy" ? "#F7F3E6" : "#F5E7CE";
  const tuftColor = mood === "happy" ? "#FB7185" : "#F47E5E";
  const gemColor = mood === "thinking" ? "#FBBF24" : "#FDE68A";

  return (
    <div
      className={`relative select-none ${className}`}
      style={{ width: size, height: Math.round(size * 1.18) }}
    >
      <svg
        viewBox="0 0 96 114"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-aura`} cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor={haloColor} stopOpacity={isActive ? "0.72" : "0.42"} />
            <stop offset="65%" stopColor="#FDE68A" stopOpacity={isActive ? "0.22" : "0.1"} />
            <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-body`} x1="48" y1="42" x2="48" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={bodyTop} />
            <stop offset="100%" stopColor={bodyBottom} />
          </linearGradient>
          <linearGradient id={`${uid}-ear`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={tuftColor} />
            <stop offset="100%" stopColor="#FDE2B8" />
          </linearGradient>
          <radialGradient id={`${uid}-crown`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="45%" stopColor={gemColor} stopOpacity="0.7" />
            <stop offset="100%" stopColor={gemColor} stopOpacity="0" />
          </radialGradient>
          <filter id={`${uid}-drop`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#1B1A22" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* Soft ambient ground shadow */}
        <ellipse
          cx="48"
          cy="104"
          rx="20"
          ry="4.5"
          fill="#1B1A22"
          className="lumi-shadow"
          style={{ transformOrigin: "48px 104px" }}
        />

        {/* Delicate rising light sparkles (destellos de luz tenue encima de él) */}
        <g className="pointer-events-none">
          {/* Soft glowing aura right above the head */}
          <circle
            cx="48"
            cy="24"
            r={isActive ? "24" : "19"}
            fill={`url(#${uid}-aura)`}
            className="lumi-halo"
          />

          {/* Sparkle 1 (left rising 4-point star) */}
          <g className="lumi-spark-1" style={{ transformOrigin: "36px 26px" }}>
            <path
              d="M36 20 L37.3 24.7 L42 26 L37.3 27.3 L36 32 L34.7 27.3 L30 26 L34.7 24.7 Z"
              fill="#FFF8DC"
              opacity="0.92"
            />
            <circle cx="36" cy="26" r="5" fill="#FDE68A" opacity="0.28" />
          </g>

          {/* Sparkle 2 (center tall rising star) */}
          <g className="lumi-spark-2" style={{ transformOrigin: "48px 20px" }}>
            <path
              d="M48 12.5 L49.6 18.4 L55.5 20 L49.6 21.6 L48 27.5 L46.4 21.6 L40.5 20 L46.4 18.4 Z"
              fill="#FFFFFF"
              opacity="0.95"
            />
            <circle cx="48" cy="20" r="6.5" fill="#FDE68A" opacity="0.34" />
          </g>

          {/* Sparkle 3 (right soft rising star) */}
          <g className="lumi-spark-3" style={{ transformOrigin: "60px 25px" }}>
            <path
              d="M60 20 L61.1 23.9 L65 25 L61.1 26.1 L60 30 L58.9 26.1 L55 25 L58.9 23.9 Z"
              fill="#FFF3C4"
              opacity="0.9"
            />
            <circle cx="60" cy="25" r="4.5" fill="#FDBA74" opacity="0.26" />
          </g>

          {/* Tiny floating light motes */}
          <circle cx="41" cy="14" r="1.7" fill="#FFFBEB" className="lumi-spark-2" opacity="0.7" />
          <circle cx="55" cy="17" r="1.4" fill="#FEF3C7" className="lumi-spark-1" opacity="0.65" />
          <circle cx="48" cy="9" r="1.3" fill="#FFFFFF" className="lumi-spark-3" opacity="0.6" />
        </g>

        {/* Main floating companion creature */}
        <g
          className={isActive ? "lumi-float-excited" : "lumi-float"}
          filter={`url(#${uid}-drop)`}
          style={{ transformOrigin: "48px 72px" }}
        >
          {/* Floating tiny halo gem above forehead */}
          <circle cx="48" cy="36" r="8" fill={`url(#${uid}-crown)`} className="lumi-halo" />
          <path
            d="M48 31.5 L51.5 36 L48 40.5 L44.5 36 Z"
            fill={gemColor}
            stroke="#FFFBEB"
            strokeWidth="1.2"
          />

          {/* Cute fox/bunny-like plush ears */}
          <path
            d="M29 56 C22 44, 21 32, 28 30 C34 29, 39 40, 41 49 Z"
            fill={`url(#${uid}-ear)`}
            stroke="#3B2B2B"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M29 36 C27 38, 29 45, 34 49"
            stroke="#FFF5EB"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M67 56 C74 44, 75 32, 68 30 C62 29, 57 40, 55 49 Z"
            fill={`url(#${uid}-ear)`}
            stroke="#3B2B2B"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M67 36 C69 38, 67 45, 62 49"
            stroke="#FFF5EB"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Glowing little tail peeking right */}
          <path
            d="M72 78 C83 74, 86 64, 80 60 C76 58, 72 64, 70 70"
            fill="#FDE68A"
            stroke="#3B2B2B"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Chubby soft body */}
          <path
            d="M48 45 C64 45, 76 56, 75 74 C74 89, 63 96, 48 96 C33 96, 22 89, 21 74 C20 56, 32 45, 48 45 Z"
            fill={`url(#${uid}-body)`}
            stroke="#3B2B2B"
            strokeWidth="2.2"
          />

          {/* Soft golden belly tuft */}
          <ellipse cx="48" cy="83" rx="14" ry="8.5" fill="#FFFFFF" opacity="0.62" />

          {/* Tiny tuft curl on head */}
          <path
            d="M44 46 C46 41, 50 41, 52 46"
            fill={bodyTop}
            stroke="#3B2B2B"
            strokeWidth="1.9"
            strokeLinecap="round"
          />

          {/* Cute rosy cheeks */}
          <ellipse cx="31.5" cy="72" rx="4.8" ry="3" fill="#FCA5A5" opacity="0.75" />
          <ellipse cx="64.5" cy="72" rx="4.8" ry="3" fill="#FCA5A5" opacity="0.75" />

          {/* Glossy blinking eyes */}
          <g className="lumi-eye-blink">
            <ellipse cx="38.5" cy="66.5" rx="4.1" ry="4.7" fill="#231D26" />
            <circle cx="37.2" cy="64.8" r="1.5" fill="#FFFFFF" />
            <circle cx="39.8" cy="68.2" r="0.8" fill="#FDE68A" opacity="0.9" />
          </g>
          <g className="lumi-eye-blink">
            <ellipse cx="57.5" cy="66.5" rx="4.1" ry="4.7" fill="#231D26" />
            <circle cx="56.2" cy="64.8" r="1.5" fill="#FFFFFF" />
            <circle cx="58.8" cy="68.2" r="0.8" fill="#FDE68A" opacity="0.9" />
          </g>

          {/* Little happy smile */}
          {mood === "happy" ? (
            <path
              d="M43 72.5 Q48 78.5 53 72.5"
              fill="#F87171"
              stroke="#3B2B2B"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : mood === "thinking" ? (
            <circle cx="48" cy="74" r="2" fill="#3B2B2B" />
          ) : (
            <path
              d="M44 72.8 Q46 75.5 48 73 Q50 75.5 52 72.8"
              stroke="#3B2B2B"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}

          {/* Tiny stubby paws */}
          <ellipse
            cx="33"
            cy="88.5"
            rx="5.5"
            ry="4"
            fill={bodyTop}
            stroke="#3B2B2B"
            strokeWidth="1.9"
          />
          <ellipse
            cx="63"
            cy="88.5"
            rx="5.5"
            ry="4"
            fill={bodyTop}
            stroke="#3B2B2B"
            strokeWidth="1.9"
          />
        </g>
      </svg>
    </div>
  );
}
