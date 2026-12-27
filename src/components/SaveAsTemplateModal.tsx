import { useState } from "react";
import { BookmarkPlus, X } from "lucide-react";
import {
  newId,
  type StudioProject,
  type TemplateTag,
  type UserTemplate,
} from "@/src/lib/types";

const TAG_OPTIONS: { id: TemplateTag; label: string }[] = [
  { id: "tiktok", label: "TikTok" },
  { id: "instagram", label: "Instagram" },
  { id: "dropshipping", label: "Dropshipping" },
  { id: "ecommerce", label: "E-commerce" },
  { id: "producto-pagina", label: "Pág. producto" },
  { id: "producto-post", label: "Post producto" },
  { id: "producto-historia", label: "Historia / Reel" },
  { id: "producto-web", label: "Web producto" },
  { id: "producto-review", label: "Review / Reseña" },
  { id: "noticias", label: "Noticias Virales" },
  { id: "web", label: "Web / Landing" },
  { id: "blog", label: "Blog" },
  { id: "curiosidades", label: "Curiosidades" },
  { id: "trivias", label: "Trivias" },
  { id: "redes", label: "Redes" },
  { id: "video", label: "Reels y Video" },
];

export function SaveAsTemplateModal({
  project,
  onSave,
  onClose,
}: {
  project: StudioProject;
  onSave: (tpl: UserTemplate) => void;
  onClose: () => void;
}) {
  const defaultTag: TemplateTag =
    project.category === "video" ? "video" : project.category === "blog" ? "blog" : "redes";

  const [name, setName] = useState(`${project.title}`);
  const [description, setDescription] = useState("");
  const [tag, setTag] = useState<TemplateTag>(defaultTag);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || project.title || "Plantilla guardada";
    const clonedProject: StudioProject = JSON.parse(JSON.stringify(project));
    const tpl: UserTemplate = {
      id: newId(),
      name: cleanName,
      description: description.trim(),
      category: project.category,
      tag,
      formatLabel: `${project.width}×${project.height}`,
      project: clonedProject,
      createdAt: Date.now(),
    };
    onSave(tpl);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-2xl border border-border-strong bg-card p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <BookmarkPlus className="size-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">Convertir en plantilla</h3>
              <p className="text-[11px] text-muted-foreground">
                {project.width}×{project.height} · {project.scenes.length}{" "}
                {project.category === "video" ? "esc." : "pág."} · se guardará en tu galería
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Nombre de la plantilla</span>
          <input
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Noticia Breaking 9:16"
            className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-sm text-foreground outline-none focus:border-brand"
          />
        </label>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Categoría en galería</span>
          <div className="grid grid-cols-3 gap-1.5">
            {TAG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTag(opt.id)}
                className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                  tag === opt.id
                    ? "border-brand bg-brand/12 text-brand"
                    : "border-border bg-elevated text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-muted-foreground">
            Notas de uso (opcional)
          </span>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej: Ideal para carruseles de 3 páginas o reels rápidos con subtítulos..."
            className="w-full resize-none rounded-lg border border-border bg-elevated p-2.5 text-xs text-foreground outline-none focus:border-brand"
          />
        </label>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-border px-4 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
          >
            <BookmarkPlus className="size-3.5" />
            Guardar en Plantillas
          </button>
        </div>
      </form>
    </div>
  );
}
