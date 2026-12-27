import { useRef, useState } from "react";
import {
  Camera,
  Check,
  Clapperboard,
  Copy,
  Download,
  ImagePlus,
  Loader2,
  Plus,
  Scissors,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  Wand2,
} from "lucide-react";
import { ResolvedImage } from "./MediaTag";
import {
  buildDefaultAngles,
  probeImageFile,
  saveMediaBlob,
} from "@/src/lib/storage";
import {
  newId,
  type ModelAngleKey,
  type ModelSceneCard,
  type VirtualModel,
} from "@/src/lib/types";

type StepId = "dna" | "master" | "angles" | "scenes" | "export";

const STEPS: { id: StepId; num: string; label: string }[] = [
  { id: "dna", num: "1", label: "ADN e Identidad" },
  { id: "master", num: "2", label: "Imagen Maestra" },
  { id: "angles", num: "3", label: "Ángulos (9 vistas)" },
  { id: "scenes", num: "4", label: "Escenas y Video" },
  { id: "export", num: "5", label: "Hoja y Flujo" },
];

function buildLocalPromptFallback(m: VirtualModel) {
  const idParts = [
    m.name,
    m.ageRange ? `${m.ageRange}` : "",
    m.origin,
    m.gender,
    m.role,
    m.faceDetails,
    m.hairStyle ? `hair: ${m.hairStyle}` : "",
    m.eyes ? `eyes: ${m.eyes}` : "",
    m.bodyType ? `body: ${m.bodyType}` : "",
    m.anchorSignature ? `signature: ${m.anchorSignature}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  return {
    masterPrompt: `Photorealistic studio reference portrait of ${idParts}, wearing a clean neutral minimalist crew-neck top, looking directly into camera, calm relaxed expression, soft diffused key light, light gray seamless backdrop, 85mm f/2.8 lens, authentic skin pores and micro-texture, RAW photography.`,
    negativePrompt:
      "plastic skin, airbrushed, distorted eyes, asymmetrical pupils, extra fingers, cartoon, 3d render, watermark, text, blurry face, changing hair length or color, heavy filter",
    consistencyNotes: `Mantener constantes en cada ángulo y video: ${m.anchorSignature || m.hairStyle || "rasgos faciales y peinado"}. Usar siempre la Imagen Maestra como referencia de identidad.`,
    angles: buildDefaultAngles(idParts),
    scenes: [
      {
        id: newId(),
        title: "Estudio editorial 9:16",
        wardrobe: m.styleVibe || "Blazer minimalista tono neutro",
        location: "Set moderno minimalista con fondo suave desenfocado",
        lighting: "Luz clave frontal suave + contraluz sutil",
        camera: "Plano medio 50mm f/2.0",
        imagePrompt: `Vertical medium portrait of ${idParts}, ${m.styleVibe || "minimalist chic attire"}, modern editorial studio background with soft bokeh, looking straight into camera, photorealistic RAW.`,
        videoMotionPrompt:
          "Subtle breathing, natural blinking, slight confident smile and calm hand gesture talking to camera, smooth 3% slow push-in over 5 seconds.",
      },
      {
        id: newId(),
        title: "Exteriores lifestyle",
        wardrobe: "Casual elegante en tonos tierra o crema",
        location: "Avenida urbana luminosa al atardecer",
        lighting: "Hora dorada natural lateral",
        camera: "Retrato vertical 85mm",
        imagePrompt: `Candid editorial portrait of ${idParts}, casual smart wardrobe, sunlit city street bokeh at golden hour, natural skin detail, authentic film realism.`,
        videoMotionPrompt:
          "Gentle breeze moving hair, head turning softly toward camera with natural eye contact, stabilized handheld gimbal movement.",
      },
    ],
  };
}

export function ModelStudioTab({
  models,
  onSaveModel,
  onDeleteModel,
  onUseInDesign,
  onOpenRemoveBg,
  onNotify,
}: {
  models: VirtualModel[];
  onSaveModel: (model: VirtualModel) => void;
  onDeleteModel: (id: string) => void;
  onUseInDesign: (src: string, name: string, w?: number, h?: number) => void;
  onOpenRemoveBg: (src: string, name: string) => void;
  onNotify: (msg: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(models[0]?.id || "");
  const [step, setStep] = useState<StepId>("dna");
  const [aiLoading, setAiLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const masterInputRef = useRef<HTMLInputElement>(null);
  const angleInputRef = useRef<HTMLInputElement>(null);
  const sceneInputRef = useRef<HTMLInputElement>(null);
  const activeUploadAngleRef = useRef<ModelAngleKey | null>(null);
  const activeUploadSceneRef = useRef<string | null>(null);

  const activeModel = models.find((m) => m.id === selectedId) || models[0] || null;

  const updateModel = (patch: Partial<VirtualModel>) => {
    if (!activeModel) return;
    onSaveModel({ ...activeModel, ...patch, updatedAt: Date.now() });
  };

  const handleCreateModel = () => {
    const now = Date.now();
    const id = newId();
    const blank: VirtualModel = {
      id,
      name: `Nuevo modelo ${models.length + 1}`,
      role: "Creador / Presentador",
      gender: "Femenino",
      ageRange: "24–28 años",
      origin: "Latina",
      faceDetails: "",
      hairStyle: "",
      eyes: "",
      bodyType: "",
      styleVibe: "Minimalismo moderno",
      anchorSignature: "",
      seedHint: String(Math.floor(1000000 + Math.random() * 8999999)),
      consistencyNotes: "",
      masterPrompt: "",
      negativePrompt:
        "plastic skin, deformed eyes, extra fingers, cartoon, 3d render, watermark, blurry",
      angles: buildDefaultAngles("same photorealistic model"),
      scenes: [],
      createdAt: now,
      updatedAt: now,
    };
    onSaveModel(blank);
    setSelectedId(id);
    setStep("dna");
    onNotify("Nuevo modelo creado. Define su ADN en el paso 1.");
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedKey(key);
      onNotify("Prompt copiado.");
      window.setTimeout(() => setCopiedKey(null), 1600);
    });
  };

  const handleGenerateDna = async () => {
    if (!activeModel) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/model-dna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(activeModel),
      });
      if (!res.ok) {
        const fb = buildLocalPromptFallback(activeModel);
        updateModel({
          masterPrompt: fb.masterPrompt,
          negativePrompt: fb.negativePrompt,
          consistencyNotes: fb.consistencyNotes,
          angles: activeModel.angles.map((slot) => {
            const match = fb.angles.find((a) => a.key === slot.key);
            return match ? { ...slot, prompt: match.prompt } : slot;
          }),
          scenes: fb.scenes,
        });
        onNotify("ADN y prompts generados localmente (sin clave Gemini configurada).");
        return;
      }
      const data = (await res.json()) as {
        masterPrompt: string;
        negativePrompt: string;
        consistencyNotes: string;
        angles: { key: string; prompt: string }[];
        scenes: Omit<ModelSceneCard, "id">[];
      };
      updateModel({
        masterPrompt: data.masterPrompt || activeModel.masterPrompt,
        negativePrompt: data.negativePrompt || activeModel.negativePrompt,
        consistencyNotes: data.consistencyNotes || activeModel.consistencyNotes,
        angles: activeModel.angles.map((slot) => {
          const match = data.angles?.find((a) => a.key === slot.key);
          return match?.prompt ? { ...slot, prompt: match.prompt } : slot;
        }),
        scenes: (data.scenes || []).map((s) => ({ ...s, id: newId() })),
      });
      onNotify("Hoja de ADN, 9 ángulos y escenas I2V generados con IA gratis.");
    } catch {
      const fb = buildLocalPromptFallback(activeModel);
      updateModel(fb);
      onNotify("Hoja de prompts generada en modo local.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleUploadMaster = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/") || !activeModel) return;
    const { width, height } = await probeImageFile(file);
    const { src } = await saveMediaBlob(file, {
      name: `${activeModel.name}-master`,
      kind: "image",
      mimeType: file.type,
      width,
      height,
    });
    updateModel({ masterImageSrc: src });
    onNotify("Imagen maestra guardada localmente.");
  };

  const handleUploadAngle = async (file: File | undefined) => {
    const angleKey = activeUploadAngleRef.current;
    if (!file || !file.type.startsWith("image/") || !activeModel || !angleKey) return;
    const { width, height } = await probeImageFile(file);
    const { src } = await saveMediaBlob(file, {
      name: `${activeModel.name}-${angleKey}`,
      kind: "image",
      mimeType: file.type,
      width,
      height,
    });
    updateModel({
      angles: activeModel.angles.map((a) =>
        a.key === angleKey ? { ...a, imageSrc: src } : a
      ),
    });
    onNotify("Ángulo guardado en la hoja de turnaround.");
  };

  const handleUploadScene = async (file: File | undefined) => {
    const sceneId = activeUploadSceneRef.current;
    if (!file || !file.type.startsWith("image/") || !activeModel || !sceneId) return;
    const { width, height } = await probeImageFile(file);
    const { src } = await saveMediaBlob(file, {
      name: `${activeModel.name}-scene`,
      kind: "image",
      mimeType: file.type,
      width,
      height,
    });
    updateModel({
      scenes: activeModel.scenes.map((s) =>
        s.id === sceneId ? { ...s, imageSrc: src } : s
      ),
    });
    onNotify("Frame de escena guardado.");
  };

  const handleAddScene = () => {
    if (!activeModel) return;
    const nextScene: ModelSceneCard = {
      id: newId(),
      title: `Escena ${activeModel.scenes.length + 1}`,
      wardrobe: activeModel.styleVibe || "Ropa neutra editorial",
      location: "Estudio / locación",
      lighting: "Luz natural suave",
      camera: "Plano medio 50mm",
      imagePrompt: `Medium shot of ${activeModel.name}, ${activeModel.anchorSignature || "identical face features"}, editorial photography, natural skin texture.`,
      videoMotionPrompt:
        "Subtle natural movement, blinking, looking toward camera, smooth slow gimbal push-in over 5s.",
    };
    updateModel({ scenes: [...activeModel.scenes, nextScene] });
  };

  const handleExportJson = () => {
    if (!activeModel) return;
    const blob = new Blob([JSON.stringify(activeModel, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeModel.name.toLowerCase().replace(/[^a-z0-9]+/gi, "-") || "modelo"}.model-sheet.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify("Model Sheet exportado en JSON.");
  };

  const completedAngles = activeModel
    ? activeModel.angles.filter((a) => Boolean(a.imageSrc)).length
    : 0;

  return (
    <div className="space-y-6 pb-8">
      {/* Hidden file inputs */}
      <input
        ref={masterInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleUploadMaster(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <input
        ref={angleInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleUploadAngle(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <input
        ref={sceneInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleUploadScene(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {/* Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand/12 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
            <UserRound className="size-3.5" />
            Flujo Higgsfield / Apob interno
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Model Studio
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Crea modelos y presentadores consistentes desde cero: define su ADN, fija la imagen maestra,
            organiza los 9 ángulos de turnaround y genera escenas + prompts de movimiento para video.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateModel}
          className="flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
        >
          <Plus className="size-4" />
          Nuevo modelo
        </button>
      </section>

      <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
        {/* Models Sidebar */}
        <aside className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1">
            Tus modelos ({models.length})
          </div>
          {models.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-strong bg-card/60 p-4 text-center text-xs text-muted-foreground">
              Crea tu primer modelo para iniciar el flujo multi-ángulo.
            </div>
          ) : (
            models.map((m) => {
              const active = activeModel?.id === m.id;
              const count = m.angles.filter((a) => Boolean(a.imageSrc)).length;
              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedId(m.id)}
                  className={`group flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 transition-colors ${
                    active
                      ? "border-brand bg-brand/8"
                      : "border-border bg-card hover:border-brand/40"
                  }`}
                >
                  <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-elevated text-muted-foreground">
                    {m.masterImageSrc ? (
                      <ResolvedImage
                        src={m.masterImageSrc}
                        alt={m.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound className="size-5 text-brand" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-foreground">{m.name}</div>
                    <div className="truncate text-[10px] text-muted-foreground">{m.role}</div>
                    <div className="mt-0.5 font-mono text-[9px] text-brand tabular-nums">
                      {count}/9 ángulos · {m.scenes.length} esc.
                    </div>
                  </div>
                  {models.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteModel(m.id);
                      }}
                      title="Eliminar modelo"
                      className="rounded p-1 text-muted-foreground opacity-0 hover:text-danger group-hover:opacity-100"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </aside>

        {/* Main Workflow Studio */}
        {activeModel && (
          <div className="space-y-4">
            {/* Stepper */}
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-card p-1.5">
              {STEPS.map((s) => {
                const active = step === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={`flex flex-1 min-w-[120px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? "bg-brand text-brand-foreground shadow-xs"
                        : "text-muted-foreground hover:bg-elevated hover:text-foreground"
                    }`}
                  >
                    <span
                      className={`flex size-5 items-center justify-center rounded-full font-mono text-[10px] ${
                        active ? "bg-white/20 text-white" : "bg-elevated text-foreground"
                      }`}
                    >
                      {s.num}
                    </span>
                    {s.label}
                  </button>
                );
              })}
            </div>

            {/* STEP 1: ADN E IDENTIDAD */}
            {step === "dna" && (
              <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-foreground">
                      Paso 1 · Definir ADN e identidad base
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Fija rasgos únicos para que el modelo no cambie de rostro al generar ángulos y escenas.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleGenerateDna}
                    className="flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
                  >
                    {aiLoading ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="size-3.5" />
                    )}
                    Generar prompts + 9 ángulos
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {(
                    [
                      ["name", "Nombre del modelo", "Ej: Sofía Vega"],
                      ["role", "Rol / Arquetipo", "Presentadora de noticias, lifestyle..."],
                      ["gender", "Género", "Femenino / Masculino / No binario"],
                      ["ageRange", "Edad aparente", "26–30 años"],
                      ["origin", "Origen / Rasgos", "Latina, Mediterránea, etc."],
                      ["eyes", "Ojos", "Color y forma"],
                      ["hairStyle", "Cabello y peinado fijo", "Largo, color, textura, raya"],
                      ["bodyType", "Complexión y estatura", "Atlética, 1.69 m"],
                      ["seedHint", "Seed de referencia", "4829104"],
                    ] as const
                  ).map(([field, label, placeholder]) => (
                    <label key={field} className="block space-y-1">
                      <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
                      <input
                        type="text"
                        value={activeModel[field]}
                        onChange={(e) => updateModel({ [field]: e.target.value })}
                        placeholder={placeholder}
                        className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                      />
                    </label>
                  ))}
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Rasgos faciales detallados
                    </span>
                    <textarea
                      rows={2}
                      value={activeModel.faceDetails}
                      onChange={(e) => updateModel({ faceDetails: e.target.value })}
                      placeholder="Estructura facial, cejas, nariz, piel..."
                      className="w-full resize-none rounded-lg border border-border bg-elevated p-2.5 text-xs text-foreground outline-none focus:border-brand"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Ancla de identidad (rasgo inolvidable)
                    </span>
                    <textarea
                      rows={2}
                      value={activeModel.anchorSignature}
                      onChange={(e) => updateModel({ anchorSignature: e.target.value })}
                      placeholder="Ej: Pecas sutiles en la nariz, lunar mejilla izquierda, aretes de plata..."
                      className="w-full resize-none rounded-lg border border-border bg-elevated p-2.5 text-xs text-foreground outline-none focus:border-brand"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Vestuario base / Estilo visual
                  </span>
                  <input
                    type="text"
                    value={activeModel.styleVibe}
                    onChange={(e) => updateModel({ styleVibe: e.target.value })}
                    className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                  />
                </label>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setStep("master")}
                    className="h-9 rounded-lg border border-brand/60 bg-brand/10 px-4 text-xs font-semibold text-brand hover:bg-brand/20"
                  >
                    Continuar a Imagen Maestra →
                  </button>
                </div>
              </section>
            )}

            {/* STEP 2: IMAGEN MAESTRA */}
            {step === "master" && (
              <section className="grid gap-5 rounded-2xl border border-border bg-card p-5 lg:grid-cols-[300px_1fr]">
                <div className="space-y-3">
                  <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-border-strong bg-elevated">
                    {activeModel.masterImageSrc ? (
                      <ResolvedImage
                        src={activeModel.masterImageSrc}
                        alt={activeModel.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="space-y-2 p-6 text-center text-muted-foreground">
                        <Camera className="mx-auto size-8 text-brand/80" />
                        <div className="text-xs font-semibold text-foreground">
                          Imagen Maestra (Anchor)
                        </div>
                        <p className="text-[11px]">
                          Sube aquí el retrato frontal limpio que servirá como referencia para los demás ángulos.
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => masterInputRef.current?.click()}
                      className="flex h-9 items-center justify-center gap-1.5 rounded-lg bg-brand text-xs font-semibold text-white hover:bg-brand-hover"
                    >
                      <Upload className="size-3.5" />
                      {activeModel.masterImageSrc ? "Cambiar" : "Subir foto"}
                    </button>
                    {activeModel.masterImageSrc && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenRemoveBg(activeModel.masterImageSrc!, `${activeModel.name}-master`)
                        }
                        className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated text-xs font-semibold text-foreground hover:border-brand/50"
                      >
                        <Scissors className="size-3.5" />
                        Sin fondo
                      </button>
                    )}
                  </div>
                  {activeModel.masterImageSrc && (
                    <button
                      type="button"
                      onClick={() =>
                        onUseInDesign(activeModel.masterImageSrc!, `${activeModel.name} (Master)`)
                      }
                      className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:border-brand/60"
                    >
                      <ImagePlus className="size-3.5 text-brand" />
                      Abrir en el editor
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-foreground">
                        Prompt Maestro (Imagen Base · inglés recomendado)
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText("master", activeModel.masterPrompt)}
                        className="flex items-center gap-1 rounded-md border border-border bg-elevated px-2.5 py-1 text-[10px] font-semibold text-foreground hover:border-brand/50"
                      >
                        {copiedKey === "master" ? (
                          <Check className="size-3 text-success" />
                        ) : (
                          <Copy className="size-3" />
                        )}
                        Copiar prompt
                      </button>
                    </div>
                    <textarea
                      rows={5}
                      value={activeModel.masterPrompt}
                      onChange={(e) => updateModel({ masterPrompt: e.target.value })}
                      className="w-full rounded-xl border border-border bg-elevated p-3 font-mono text-xs leading-relaxed text-foreground outline-none focus:border-brand"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-foreground">Negative Prompt</span>
                      <button
                        type="button"
                        onClick={() => copyText("neg", activeModel.negativePrompt)}
                        className="text-[10px] font-semibold text-brand hover:underline"
                      >
                        Copiar
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={activeModel.negativePrompt}
                      onChange={(e) => updateModel({ negativePrompt: e.target.value })}
                      className="w-full rounded-xl border border-border bg-elevated p-2.5 font-mono text-[11px] text-muted-foreground outline-none focus:border-brand"
                    />
                  </div>

                  <div className="rounded-xl border border-border bg-elevated/70 p-3.5 text-xs text-muted-foreground space-y-1">
                    <div className="font-semibold text-foreground">
                      Reglas de oro para consistencia (Higgsfield / Apob / Flux / Nano Banana)
                    </div>
                    <p>1. Fondo gris neutro y luz uniforme para que el motor aprenda solo el rostro.</p>
                    <p>2. Expresión neutra y mirada directa al lente 85mm sin sombras duras.</p>
                    <p>
                      3. Usa la foto maestra como <strong>Image Reference / Face Lock</strong> antes de pasar al paso 3 (9 ángulos).
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* STEP 3: TURNAROUND 9 ÁNGULOS */}
            {step === "angles" && (
              <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-foreground">
                      Paso 3 · Hoja de 9 ángulos y expresiones ({completedAngles}/9 listos)
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Copia cada prompt manteniendo adjunta tu Imagen Maestra y sube el resultado en su casilla.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {activeModel.angles.map((slot) => (
                    <article
                      key={slot.key}
                      className="flex flex-col overflow-hidden rounded-xl border border-border bg-elevated/50"
                    >
                      <div className="relative aspect-[4/5] w-full bg-stage">
                        {slot.imageSrc ? (
                          <ResolvedImage
                            src={slot.imageSrc}
                            alt={slot.label}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              activeUploadAngleRef.current = slot.key;
                              angleInputRef.current?.click();
                            }}
                            className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-muted-foreground hover:text-brand"
                          >
                            <Upload className="size-6" />
                            <span className="text-[11px] font-semibold">Subir {slot.label}</span>
                          </button>
                        )}
                        <span className="absolute top-2 left-2 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                          {slot.label}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col gap-2 bg-card p-3">
                        <div className="text-[10px] text-muted-foreground">{slot.hint}</div>
                        <textarea
                          rows={3}
                          value={slot.prompt}
                          onChange={(e) =>
                            updateModel({
                              angles: activeModel.angles.map((a) =>
                                a.key === slot.key ? { ...a, prompt: e.target.value } : a
                              ),
                            })
                          }
                          className="w-full resize-none rounded-lg border border-border bg-elevated p-2 font-mono text-[10px] text-foreground outline-none focus:border-brand"
                        />
                        <div className="mt-auto flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyText(slot.key, slot.prompt)}
                            className="flex h-7 flex-1 items-center justify-center gap-1 rounded-md border border-border bg-elevated text-[10px] font-semibold text-foreground hover:border-brand/60"
                          >
                            {copiedKey === slot.key ? (
                              <Check className="size-3 text-success" />
                            ) : (
                              <Copy className="size-3" />
                            )}
                            Prompt
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              activeUploadAngleRef.current = slot.key;
                              angleInputRef.current?.click();
                            }}
                            className="flex h-7 items-center justify-center rounded-md border border-border bg-elevated px-2 text-[10px] font-semibold text-foreground hover:border-brand/60"
                          >
                            Subir
                          </button>
                          {slot.imageSrc && (
                            <button
                              type="button"
                              onClick={() =>
                                onUseInDesign(slot.imageSrc!, `${activeModel.name} - ${slot.label}`)
                              }
                              title="Enviar al editor"
                              className="flex h-7 items-center justify-center rounded-md bg-brand px-2 text-[10px] font-semibold text-white"
                            >
                              Usar
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* STEP 4: ESCENAS Y VIDEO (I2V) */}
            {step === "scenes" && (
              <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-foreground">
                      Paso 4 · Escenas, vestuario y movimiento de video (Image → Video)
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Combina tus ángulos aprobados con locaciones, vestuario y prompts de cámara para Reels y noticias.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddScene}
                    className="flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
                  >
                    <Plus className="size-3.5" />
                    Añadir escena
                  </button>
                </div>

                {activeModel.scenes.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border-strong bg-elevated/40 py-10 text-center text-xs text-muted-foreground">
                    Pulsa &ldquo;Añadir escena&rdquo; o genera el paquete completo en el Paso 1.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeModel.scenes.map((sc) => (
                      <article
                        key={sc.id}
                        className="grid gap-4 rounded-xl border border-border bg-elevated/50 p-4 md:grid-cols-[180px_1fr]"
                      >
                        <div className="space-y-2">
                          <div className="flex aspect-[9/16] max-h-60 w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-border-strong bg-stage">
                            {sc.imageSrc ? (
                              <ResolvedImage
                                src={sc.imageSrc}
                                alt={sc.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  activeUploadSceneRef.current = sc.id;
                                  sceneInputRef.current?.click();
                                }}
                                className="flex flex-col items-center gap-1 text-[10px] font-medium text-muted-foreground hover:text-brand"
                              >
                                <Clapperboard className="size-5" />
                                Subir frame
                              </button>
                            )}
                          </div>
                          {sc.imageSrc && (
                            <button
                              type="button"
                              onClick={() => onUseInDesign(sc.imageSrc!, sc.title)}
                              className="h-7 w-full rounded-md bg-brand text-[10px] font-semibold text-white"
                            >
                              Abrir en Diseño
                            </button>
                          )}
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={sc.title}
                              onChange={(e) =>
                                updateModel({
                                  scenes: activeModel.scenes.map((x) =>
                                    x.id === sc.id ? { ...x, title: e.target.value } : x
                                  ),
                                })
                              }
                              className="h-8 flex-1 rounded-md border border-border bg-card px-2.5 text-xs font-bold text-foreground"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateModel({
                                  scenes: activeModel.scenes.filter((x) => x.id !== sc.id),
                                })
                              }
                              className="flex size-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-danger"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              value={sc.wardrobe}
                              placeholder="Vestuario"
                              onChange={(e) =>
                                updateModel({
                                  scenes: activeModel.scenes.map((x) =>
                                    x.id === sc.id ? { ...x, wardrobe: e.target.value } : x
                                  ),
                                })
                              }
                              className="h-8 rounded-md border border-border bg-card px-2.5 text-[11px] text-foreground"
                            />
                            <input
                              type="text"
                              value={sc.location}
                              placeholder="Locación / Fondo"
                              onChange={(e) =>
                                updateModel({
                                  scenes: activeModel.scenes.map((x) =>
                                    x.id === sc.id ? { ...x, location: e.target.value } : x
                                  ),
                                })
                              }
                              className="h-8 rounded-md border border-border bg-card px-2.5 text-[11px] text-foreground"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground">
                              <span>Prompt de Imagen (Keyframe)</span>
                              <button
                                type="button"
                                onClick={() => copyText(`img-${sc.id}`, sc.imagePrompt)}
                                className="text-brand hover:underline"
                              >
                                Copiar
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={sc.imagePrompt}
                              onChange={(e) =>
                                updateModel({
                                  scenes: activeModel.scenes.map((x) =>
                                    x.id === sc.id ? { ...x, imagePrompt: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-full rounded-md border border-border bg-card p-2 font-mono text-[10px] text-foreground"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground">
                              <span>Prompt de Movimiento (Image-to-Video)</span>
                              <button
                                type="button"
                                onClick={() => copyText(`vid-${sc.id}`, sc.videoMotionPrompt)}
                                className="text-brand hover:underline"
                              >
                                Copiar
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={sc.videoMotionPrompt}
                              onChange={(e) =>
                                updateModel({
                                  scenes: activeModel.scenes.map((x) =>
                                    x.id === sc.id ? { ...x, videoMotionPrompt: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-full rounded-md border border-border bg-card p-2 font-mono text-[10px] text-foreground"
                            />
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* STEP 5: EXPORTAR & FLUJO */}
            {step === "export" && (
              <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-foreground">
                      Paso 5 · Hoja de consistencia y exportación
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Descarga el ADN completo de <strong>{activeModel.name}</strong> en JSON o copia su ficha para usarla en motores externos o vía MCP.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          "sheet-json",
                          JSON.stringify(activeModel, null, 2)
                        )
                      }
                      className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-elevated px-3.5 text-xs font-semibold text-foreground hover:border-brand/60"
                    >
                      <Copy className="size-3.5" />
                      Copiar JSON
                    </button>
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover"
                    >
                      <Download className="size-3.5" />
                      Descargar .json
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <div className="rounded-xl border border-border bg-elevated/60 p-3.5">
                    <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                      Ángulos completados
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold text-foreground tabular-nums">
                      {completedAngles} / 9
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-elevated/60 p-3.5">
                    <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                      Escenas I2V listas
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold text-foreground tabular-nums">
                      {activeModel.scenes.length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-elevated/60 p-3.5">
                    <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                      Seed de referencia
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold text-brand tabular-nums">
                      {activeModel.seedHint || "Libre"}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-elevated/60 p-4 text-xs text-muted-foreground space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-foreground">
                    <Wand2 className="size-3.5 text-brand" />
                    Notas de consistencia fijadas
                  </div>
                  <p>{activeModel.consistencyNotes || "Sin notas aún. Genera el ADN en el Paso 1."}</p>
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
