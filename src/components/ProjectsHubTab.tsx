import { useState } from "react";
import {
  Camera,
  Check,
  Copy,
  Download,
  Edit3,
  Film,
  Globe,
  Link2,
  MessageCircle,
  PlaySquare,
  Plus,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import {
  makeBlankScene,
  newId,
  type EcosystemChannelKey,
  type EcosystemProject,
  type ProjectCategory,
  type StudioProject,
} from "@/src/lib/types";

export type ChannelMeta = {
  key: EcosystemChannelKey;
  label: string;
  shortLabel: string;
  icon: typeof Globe;
  defaultCategory: ProjectCategory;
  defaultWidth: number;
  defaultHeight: number;
  formatHint: string;
};

export const ECOSYSTEM_CHANNELS: ChannelMeta[] = [
  {
    key: "website",
    label: "Website / Blog",
    shortLabel: "Web",
    icon: Globe,
    defaultCategory: "blog",
    defaultWidth: 1200,
    defaultHeight: 630,
    formatHint: "OG 1200×630",
  },
  {
    key: "facebook",
    label: "Facebook",
    shortLabel: "Facebook",
    icon: Share2,
    defaultCategory: "redes",
    defaultWidth: 1080,
    defaultHeight: 1080,
    formatHint: "Post 1:1",
  },
  {
    key: "instagram",
    label: "Instagram",
    shortLabel: "Instagram",
    icon: Camera,
    defaultCategory: "redes",
    defaultWidth: 1080,
    defaultHeight: 1350,
    formatHint: "Carrusel 4:5",
  },
  {
    key: "tiktok",
    label: "TikTok",
    shortLabel: "TikTok",
    icon: Film,
    defaultCategory: "video",
    defaultWidth: 1080,
    defaultHeight: 1920,
    formatHint: "Reel 9:16",
  },
  {
    key: "youtube",
    label: "YouTube",
    shortLabel: "YouTube",
    icon: PlaySquare,
    defaultCategory: "video",
    defaultWidth: 1920,
    defaultHeight: 1080,
    formatHint: "HD 16:9",
  },
  {
    key: "twitter",
    label: "Twitter / X",
    shortLabel: "X / Twitter",
    icon: MessageCircle,
    defaultCategory: "redes",
    defaultWidth: 1200,
    defaultHeight: 675,
    formatHint: "Card 16:9",
  },
];

const ACCENT_SWATCHES = ["#E8452C", "#F2B632", "#2F6F4F", "#2B4BD6", "#0F3B46", "#8C4A32"];

function createEmptyChannels(): EcosystemProject["channels"] {
  return {
    website: { enabled: true, handle: "", url: "" },
    facebook: { enabled: true, handle: "", url: "" },
    instagram: { enabled: true, handle: "", url: "" },
    tiktok: { enabled: true, handle: "", url: "" },
    youtube: { enabled: true, handle: "", url: "" },
    twitter: { enabled: true, handle: "", url: "" },
  };
}

export function ProjectsHubTab({
  ecosystems,
  projects,
  onSaveEcosystem,
  onDeleteEcosystem,
  onOpenProject,
  onCreateProject,
  onNotify,
}: {
  ecosystems: EcosystemProject[];
  projects: StudioProject[];
  onSaveEcosystem: (eco: EcosystemProject) => void;
  onDeleteEcosystem: (id: string) => void;
  onOpenProject: (id: string) => void;
  onCreateProject: (proj: StudioProject) => void;
  onNotify: (msg: string) => void;
}) {
  const [selectedEcoId, setSelectedEcoId] = useState<string>(ecosystems[0]?.id || "");
  const [channelFilter, setChannelFilter] = useState<"todos" | EcosystemChannelKey>("todos");

  const [formOpen, setFormOpen] = useState(false);
  const [editingEco, setEditingEco] = useState<EcosystemProject | null>(null);
  const [bridgeEco, setBridgeEco] = useState<EcosystemProject | null>(null);
  const [copiedPayload, setCopiedPayload] = useState(false);

  const selectedEco = ecosystems.find((e) => e.id === selectedEcoId) || ecosystems[0] || null;

  const ecoProjects = selectedEco
    ? projects.filter((p) => p.ecosystemId === selectedEco.id)
    : [];
  const filteredProjects =
    channelFilter === "todos"
      ? ecoProjects
      : ecoProjects.filter((p) => p.channel === channelFilter);

  const openNewEco = () => {
    const now = Date.now();
    setEditingEco({
      id: newId(),
      name: "",
      description: "",
      accentColor: ACCENT_SWATCHES[0],
      bridgeUrl: "",
      bridgeStatus: "local",
      channels: createEmptyChannels(),
      createdAt: now,
      updatedAt: now,
    });
    setFormOpen(true);
  };

  const openEditEco = (eco: EcosystemProject) => {
    setEditingEco({
      ...eco,
      channels: {
        website: { ...eco.channels.website },
        facebook: { ...eco.channels.facebook },
        instagram: { ...eco.channels.instagram },
        tiktok: { ...eco.channels.tiktok },
        youtube: { ...eco.channels.youtube },
        twitter: { ...eco.channels.twitter },
      },
    });
    setFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEco || !editingEco.name.trim()) {
      onNotify("Escribe un nombre para el ecosistema.");
      return;
    }
    const cleanUrl = editingEco.bridgeUrl.trim();
    const saved: EcosystemProject = {
      ...editingEco,
      name: editingEco.name.trim(),
      description: editingEco.description.trim(),
      bridgeUrl: cleanUrl,
      bridgeStatus: cleanUrl ? "configurado" : "local",
      updatedAt: Date.now(),
    };
    onSaveEcosystem(saved);
    setSelectedEcoId(saved.id);
    setFormOpen(false);
    setEditingEco(null);
    onNotify("Proyecto ecosistema guardado.");
  };

  const handleCreateForChannel = (eco: EcosystemProject, meta: ChannelMeta) => {
    const now = Date.now();
    const isVideo = meta.defaultCategory === "video";
    onCreateProject({
      id: newId(),
      title: `${eco.name} · ${meta.shortLabel}`,
      category: meta.defaultCategory,
      ecosystemId: eco.id,
      channel: meta.key,
      width: meta.defaultWidth,
      height: meta.defaultHeight,
      createdAt: now,
      updatedAt: now,
      scenes: [
        makeBlankScene(
          { kind: "solid", color: isVideo ? "#121318" : "#FFFFFF" },
          isVideo ? 5 : 4
        ),
      ],
      audioTracks: [],
    });
  };

  const buildBridgePayload = (eco: EcosystemProject) => {
    const linked = projects
      .filter((p) => p.ecosystemId === eco.id)
      .map((p) => ({
        id: p.id,
        title: p.title,
        channel: p.channel || "website",
        category: p.category,
        width: p.width,
        height: p.height,
        pages: p.scenes.length,
        updatedAt: new Date(p.updatedAt).toISOString(),
      }));
    return JSON.stringify(
      {
        ecosystem: {
          id: eco.id,
          name: eco.name,
          description: eco.description,
          bridgeUrl: eco.bridgeUrl || null,
          bridgeStatus: eco.bridgeStatus,
        },
        channels: eco.channels,
        creatives: linked,
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
  };

  const handleCopyPayload = (eco: EcosystemProject) => {
    navigator.clipboard?.writeText(buildBridgePayload(eco)).then(() => {
      setCopiedPayload(true);
      onNotify("Payload JSON del puente copiado.");
      window.setTimeout(() => setCopiedPayload(false), 1800);
    });
  };

  const handleDownloadPayload = (eco: EcosystemProject) => {
    const blob = new Blob([buildBridgePayload(eco)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${eco.name.toLowerCase().replace(/[^a-z0-9]+/gi, "-") || "ecosistema"}.bridge.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-8 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Proyectos ecosistema
          </h1>
          <p className="text-sm text-muted-foreground">
            Cada proyecto conecta Website, Facebook, Instagram, TikTok, YouTube y Twitter/X mediante un puente JSON/Webhook listo para tu CMS o automatizador.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewEco}
          className="flex h-9 items-center gap-2 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-hover whitespace-nowrap"
        >
          <Plus className="size-4" />
          Nuevo ecosistema
        </button>
      </div>

      {/* Ecosystem selector cards */}
      {ecosystems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong bg-card/50 p-10 text-center">
          <p className="text-sm font-semibold text-foreground">
            Aún no tienes proyectos ecosistema creados.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Crea uno para agrupar tu sitio web y tus 5 redes sociales con un solo puente.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {ecosystems.map((eco) => {
            const isSelected = selectedEco?.id === eco.id;
            const activeChannelsCount = ECOSYSTEM_CHANNELS.filter(
              (c) => eco.channels[c.key]?.enabled
            ).length;
            const linkedCount = projects.filter((p) => p.ecosystemId === eco.id).length;

            return (
              <div
                key={eco.id}
                onClick={() => setSelectedEcoId(eco.id)}
                className={`cursor-pointer rounded-2xl border bg-card p-5 transition-colors ${
                  isSelected
                    ? "border-brand shadow-md"
                    : "border-border hover:border-border-strong"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className="mt-1 size-3 shrink-0 rounded-full"
                      style={{ backgroundColor: eco.accentColor }}
                    />
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-bold text-foreground">
                        {eco.name}
                      </h2>
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                        {eco.description || "Sin descripción"}
                      </p>
                    </div>
                  </div>
                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setBridgeEco(eco)}
                      title="Configurar puente"
                      className="flex h-7 items-center gap-1 rounded-md border border-border bg-elevated px-2 text-[11px] font-medium text-foreground hover:border-brand/60"
                    >
                      <Link2 className="size-3" />
                      Puente
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditEco(eco)}
                      title="Editar ecosistema"
                      className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground"
                    >
                      <Edit3 className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteEcosystem(eco.id);
                        onNotify("Ecosistema eliminado.");
                      }}
                      title="Eliminar ecosistema"
                      className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-danger"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="rounded-md bg-elevated px-2 py-0.5 font-mono tabular-nums">
                    {activeChannelsCount}/6 canales activos
                  </span>
                  <span className="rounded-md bg-elevated px-2 py-0.5 font-mono tabular-nums">
                    {linkedCount} {linkedCount === 1 ? "pieza" : "piezas"}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 font-medium ${
                      eco.bridgeStatus === "configurado"
                        ? "bg-emerald-500/15 text-emerald-500"
                        : "bg-elevated text-muted-foreground"
                    }`}
                  >
                    {eco.bridgeStatus === "configurado"
                      ? "Puente configurado"
                      : "Puente local"}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {ECOSYSTEM_CHANNELS.map((ch) => {
                    const conf = eco.channels[ch.key];
                    const Icon = ch.icon;
                    return (
                      <div
                        key={ch.key}
                        className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-center ${
                          conf?.enabled
                            ? "border-border bg-elevated/80 text-foreground"
                            : "border-border/50 bg-transparent text-muted-foreground/45"
                        }`}
                      >
                        <Icon className="size-3.5" />
                        <span className="text-[10px] font-medium leading-none truncate w-full">
                          {ch.shortLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected ecosystem channels & quick creative launchers */}
      {selectedEco && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-foreground">
                Canales de <span className="text-brand">{selectedEco.name}</span>
              </h3>
              <p className="text-xs text-muted-foreground">
                Crea una pieza con el formato exacto de cada canal y quedará vinculada automáticamente al puente de este proyecto.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBridgeEco(selectedEco)}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:border-brand/60"
            >
              <Link2 className="size-3.5 text-brand" />
              Ver payload del puente
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ECOSYSTEM_CHANNELS.map((ch) => {
              const conf = selectedEco.channels[ch.key];
              const Icon = ch.icon;
              const count = ecoProjects.filter((p) => p.channel === ch.key).length;
              return (
                <div
                  key={ch.key}
                  className={`flex flex-col justify-between gap-3 rounded-xl border bg-card p-4 ${
                    conf?.enabled ? "border-border" : "border-border/50 opacity-60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-elevated text-foreground">
                        <Icon className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-foreground">{ch.label}</div>
                        <div className="truncate text-xs text-muted-foreground">
                          {conf?.handle || (conf?.enabled ? "Sin usuario definido" : "Desactivado")}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                      {count} piezas
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {ch.formatHint}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCreateForChannel(selectedEco, ch)}
                      className="flex h-7 items-center gap-1 rounded-md bg-elevated px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-brand hover:text-brand-foreground"
                    >
                      <Plus className="size-3" />
                      Crear pieza
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Linked creatives list */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-foreground">
                Piezas vinculadas ({filteredProjects.length})
              </h4>
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-elevated/70 p-0.5">
                <button
                  type="button"
                  onClick={() => setChannelFilter("todos")}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    channelFilter === "todos"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Todos
                </button>
                {ECOSYSTEM_CHANNELS.map((ch) => (
                  <button
                    key={ch.key}
                    type="button"
                    onClick={() => setChannelFilter(ch.key)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      channelFilter === ch.key
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {ch.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border-strong bg-card/40 px-5 py-8 text-center text-xs text-muted-foreground">
                Todavía no hay creativos vinculados a este filtro. Usa el botón “Crear pieza” en cualquiera de los 6 canales arriba o asigna una plantilla desde el centro de plantillas.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((proj) => {
                  const chMeta = ECOSYSTEM_CHANNELS.find((c) => c.key === proj.channel);
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onOpenProject(proj.id)}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5 text-left transition-colors hover:border-brand/60"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-foreground">
                          {proj.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                          {chMeta?.shortLabel || proj.category} · {proj.width}×{proj.height} ·{" "}
                          {proj.scenes.length} {proj.category === "video" ? "esc." : "pág."}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md bg-elevated px-2 py-1 text-[10px] font-semibold text-foreground">
                        Abrir
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Create / Edit Ecosystem Modal */}
      {formOpen && editingEco && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setFormOpen(false)}
        >
          <form
            onSubmit={handleSaveForm}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border-strong bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h3 className="text-base font-bold text-foreground">
                {ecosystems.some((e) => e.id === editingEco.id)
                  ? "Editar ecosistema"
                  : "Nuevo proyecto ecosistema"}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1">
                  <span className="text-xs font-medium text-muted-foreground">Nombre</span>
                  <input
                    type="text"
                    required
                    value={editingEco.name}
                    onChange={(e) => setEditingEco({ ...editingEco, name: e.target.value })}
                    placeholder="Ej. Marca Principal"
                    className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-sm text-foreground outline-none focus:border-brand"
                  />
                </label>
                <div className="space-y-1">
                  <span className="text-xs font-medium text-muted-foreground">Color identificador</span>
                  <div className="flex h-9 items-center gap-2">
                    {ACCENT_SWATCHES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setEditingEco({ ...editingEco, accentColor: c })}
                        className={`size-6 rounded-full border-2 transition-transform ${
                          editingEco.accentColor === c
                            ? "scale-110 border-foreground"
                            : "border-transparent"
                        }`}
                        style={{ backgroundColor: c }}
                        aria-label={c}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Descripción</span>
                <input
                  type="text"
                  value={editingEco.description}
                  onChange={(e) => setEditingEco({ ...editingEco, description: e.target.value })}
                  placeholder="Objetivo editorial y tipo de contenido"
                  className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-sm text-foreground outline-none focus:border-brand"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">
                  URL del puente (Webhook / CMS / API — opcional)
                </span>
                <input
                  type="url"
                  value={editingEco.bridgeUrl}
                  onChange={(e) => setEditingEco({ ...editingEco, bridgeUrl: e.target.value })}
                  placeholder="https://tusistema.com/api/puente-creativos"
                  className="h-9 w-full rounded-lg border border-border bg-elevated px-3 font-mono text-xs text-foreground outline-none focus:border-brand"
                />
              </label>

              <div className="space-y-2 border-t border-border pt-3">
                <span className="text-xs font-semibold text-foreground">
                  Canales conectados (Website + 5 redes)
                </span>
                <div className="space-y-2">
                  {ECOSYSTEM_CHANNELS.map((ch) => {
                    const conf = editingEco.channels[ch.key];
                    const Icon = ch.icon;
                    return (
                      <div
                        key={ch.key}
                        className="grid grid-cols-1 items-center gap-2 rounded-lg border border-border bg-elevated/50 p-2.5 sm:grid-cols-[150px_1fr_1fr]"
                      >
                        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                          <input
                            type="checkbox"
                            checked={conf.enabled}
                            onChange={(e) =>
                              setEditingEco({
                                ...editingEco,
                                channels: {
                                  ...editingEco.channels,
                                  [ch.key]: { ...conf, enabled: e.target.checked },
                                },
                              })
                            }
                            className="accent-brand"
                          />
                          <Icon className="size-3.5 text-muted-foreground" />
                          <span>{ch.shortLabel}</span>
                        </label>
                        <input
                          type="text"
                          value={conf.handle}
                          onChange={(e) =>
                            setEditingEco({
                              ...editingEco,
                              channels: {
                                ...editingEco.channels,
                                [ch.key]: { ...conf, handle: e.target.value },
                              },
                            })
                          }
                          placeholder={ch.key === "website" ? "tudominio.com" : "@tuusuario"}
                          className="h-8 rounded-md border border-border bg-card px-2.5 text-xs text-foreground outline-none focus:border-brand"
                        />
                        <input
                          type="text"
                          value={conf.url}
                          onChange={(e) =>
                            setEditingEco({
                              ...editingEco,
                              channels: {
                                ...editingEco.channels,
                                [ch.key]: { ...conf, url: e.target.value },
                              },
                            })
                          }
                          placeholder="URL del canal (opcional)"
                          className="h-8 rounded-md border border-border bg-card px-2.5 text-xs text-foreground outline-none focus:border-brand"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="h-9 rounded-lg border border-border px-4 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-9 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
              >
                Guardar ecosistema
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bridge Payload Modal */}
      {bridgeEco && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setBridgeEco(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border-strong bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Puente de ecosistema · {bridgeEco.name}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {bridgeEco.bridgeUrl
                    ? `Endpoint configurado: ${bridgeEco.bridgeUrl}`
                    : "Sin endpoint externo aún: usa este payload JSON para conectar tu CMS, n8n, Make o API propia."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBridgeEco(null)}
                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <pre className="overflow-x-auto rounded-xl border border-border bg-stage p-4 font-mono text-[11px] leading-relaxed text-foreground">
                {buildBridgePayload(bridgeEco)}
              </pre>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-3">
              <button
                type="button"
                onClick={() => {
                  const target = bridgeEco;
                  setBridgeEco(null);
                  openEditEco(target);
                }}
                className="h-8 rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:border-brand/60"
              >
                Editar URL del puente
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyPayload(bridgeEco)}
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-xs font-medium text-foreground hover:border-brand/60"
                >
                  {copiedPayload ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
                  {copiedPayload ? "Copiado" : "Copiar JSON"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPayload(bridgeEco)}
                  className="flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
                >
                  <Download className="size-3.5" />
                  Descargar .json
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
