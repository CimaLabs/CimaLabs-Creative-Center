import { GRADIENT_PRESETS, SWATCHES, type FillStyle } from "@/src/lib/types";

export function SolidColorPicker({
  value,
  onChange,
  label,
  swatches = SWATCHES,
}: {
  value: string;
  onChange: (hex: string) => void;
  label?: string;
  swatches?: string[];
}) {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#121318";
  return (
    <div className="space-y-2">
      {label && <span className="block text-xs font-medium text-muted-foreground">{label}</span>}
      <div className="flex items-center gap-2">
        <label className="relative size-8 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border-strong">
          <input
            type="color"
            value={safeHex}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label={label || "Elegir color"}
          />
          <span className="block h-full w-full" style={{ backgroundColor: value }} />
        </label>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-full rounded-md border border-border bg-elevated px-2.5 font-mono text-xs text-foreground outline-none focus:border-brand"
        />
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        {swatches.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => onChange(hex)}
            title={hex}
            className={`h-6 w-full rounded-md border transition-transform hover:scale-105 ${
              value.toLowerCase() === hex.toLowerCase()
                ? "border-brand ring-1 ring-brand"
                : "border-border-strong"
            }`}
            style={{ backgroundColor: hex }}
          />
        ))}
      </div>
    </div>
  );
}

export function FillPicker({
  value,
  onChange,
  brandColors = [],
}: {
  value: FillStyle;
  onChange: (next: FillStyle) => void;
  brandColors?: string[];
}) {
  const isGrad = value.kind === "gradient";

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-elevated p-1">
        <button
          type="button"
          onClick={() =>
            onChange({
              kind: "solid",
              color: value.kind === "solid" ? value.color : value.from,
            })
          }
          className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            !isGrad
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Sólido
        </button>
        <button
          type="button"
          onClick={() =>
            onChange(
              value.kind === "gradient"
                ? value
                : { kind: "gradient", from: value.color, to: "#121318", angle: 135 }
            )
          }
          className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            isGrad
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Degradado
        </button>
      </div>

      {value.kind === "solid" ? (
        <div className="space-y-2.5">
          {brandColors.length > 0 && (
            <div className="space-y-1">
              <span className="text-[11px] font-medium text-muted-foreground">Tu marca</span>
              <div className="flex flex-wrap gap-1.5">
                {brandColors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChange({ kind: "solid", color: c })}
                    className="size-6 rounded-md border border-border-strong transition-transform hover:scale-105"
                    style={{ backgroundColor: c }}
                    title={c}
                  />
                ))}
              </div>
            </div>
          )}
          <SolidColorPicker
            value={value.color}
            onChange={(color) => onChange({ kind: "solid", color })}
          />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-[11px] text-muted-foreground">Color inicio</span>
              <div className="flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2 py-1">
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(value.from) ? value.from : "#E8452C"}
                  onChange={(e) => onChange({ ...value, from: e.target.value })}
                  className="size-5 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[11px] text-foreground truncate">{value.from}</span>
              </div>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-muted-foreground">Color fin</span>
              <div className="flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2 py-1">
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(value.to) ? value.to : "#121318"}
                  onChange={(e) => onChange({ ...value, to: e.target.value })}
                  className="size-5 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[11px] text-foreground truncate">{value.to}</span>
              </div>
            </label>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Ángulo</span>
              <span className="font-mono tabular-nums">{value.angle}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={5}
              value={value.angle}
              onChange={(e) => onChange({ ...value, angle: Number(e.target.value) })}
              className="studio-slider w-full"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
            <input
              type="checkbox"
              checked={Boolean(value.radial)}
              onChange={(e) => onChange({ ...value, radial: e.target.checked })}
              className="accent-brand"
            />
            Degradado radial
          </label>

          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-muted-foreground">Combinaciones rápidas</span>
            <div className="grid grid-cols-4 gap-1.5">
              {GRADIENT_PRESETS.map((g) => (
                <button
                  key={g.label}
                  type="button"
                  title={g.label}
                  onClick={() =>
                    onChange({ kind: "gradient", from: g.from, to: g.to, angle: g.angle })
                  }
                  className="h-8 rounded-md border border-border-strong transition-transform hover:scale-105"
                  style={{ background: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
