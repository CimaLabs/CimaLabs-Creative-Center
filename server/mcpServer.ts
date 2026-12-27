import crypto from "crypto";
import express, { type Request, type Response } from "express";
import { MCP_TEMPLATES, buildProjectFromMcpTemplate } from "../src/lib/mcpTemplates";
import {
  makeBlankScene,
  makeImage,
  makeShape,
  makeText,
  newId,
  type CanvasElement,
  type EcosystemChannelKey,
  type EcosystemProject,
  type LicensedAsset,
  type ProjectCategory,
  type Scene,
  type SceneEffectType,
  type SceneOverlayType,
  type ShapeKind,
  type StudioProject,
  type TransitionType,
} from "../src/lib/types";
import {
  deleteWorkspaceFile,
  generateAndSaveMcpKey,
  getActivityLog,
  getMcpAuthStatus,
  listWorkspaceFiles,
  patchWorkspaceFile,
  readStudioStore,
  readWorkspaceFile,
  recordActivity,
  revokeLocalMcpKey,
  verifyMcpToken,
  writeStudioStore,
  writeWorkspaceFile,
} from "./mcpStore";

const PROTOCOL_VERSION = "2025-03-26";
const SERVER_NAME = "spark-studio-mcp";
const SERVER_VERSION = "1.0.0";

type JsonRpcRequest = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
};

type McpToolDef = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  group: "proyectos" | "video-fx" | "plantillas" | "ecosistemas" | "banco" | "archivos";
};

export const MCP_TOOLS: McpToolDef[] = [
  // Projects CRUD
  {
    name: "list_projects",
    group: "proyectos",
    description: "Lista todos los proyectos creativos de Spark Studio (filtra por category o ecosystemId).",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string", enum: ["redes", "blog", "video"] },
        ecosystemId: { type: "string" },
      },
    },
  },
  {
    name: "get_project",
    group: "proyectos",
    description: "Obtiene el JSON completo de un proyecto incluyendo escenas, elementos, efectos y pistas de audio.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "ID del proyecto" } },
      required: ["id"],
    },
  },
  {
    name: "create_project",
    group: "proyectos",
    description: "Crea un nuevo proyecto vacío o personalizado con formato, escenas, colores y metadatos.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string" },
        category: { type: "string", enum: ["redes", "blog", "video"] },
        width: { type: "number" },
        height: { type: "number" },
        backgroundColor: { type: "string" },
        duration: { type: "number" },
        ecosystemId: { type: "string" },
        channel: { type: "string", enum: ["website", "facebook", "instagram", "tiktok", "youtube", "twitter"] },
        scenes: { type: "array", description: "Escenas completas opcionales." },
      },
      required: ["title"],
    },
  },
  {
    name: "create_project_from_template",
    group: "proyectos",
    description: "Crea un proyecto listo para editar a partir de una plantilla (noticias, curiosidades, trivias, blog, reel, etc.).",
    inputSchema: {
      type: "object",
      properties: {
        templateId: { type: "string", description: "ID obtenido de list_templates" },
        title: { type: "string" },
        headline: { type: "string" },
        subtitle: { type: "string" },
        badge: { type: "string" },
        accentColor: { type: "string" },
        bgColor: { type: "string" },
        ecosystemId: { type: "string" },
        channel: { type: "string", enum: ["website", "facebook", "instagram", "tiktok", "youtube", "twitter"] },
      },
      required: ["templateId"],
    },
  },
  {
    name: "update_project",
    group: "proyectos",
    description: "Edita propiedades, dimensiones, escenas o pistas de audio de un proyecto existente.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        patch: {
          type: "object",
          description: "Campos a actualizar (title, category, width, height, ecosystemId, channel, scenes, audioTracks).",
        },
      },
      required: ["id", "patch"],
    },
  },
  {
    name: "duplicate_project",
    group: "proyectos",
    description: "Duplica un proyecto existente con un nuevo ID y título opcional.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        newTitle: { type: "string" },
      },
      required: ["id"],
    },
  },
  {
    name: "delete_project",
    group: "proyectos",
    description: "Elimina un proyecto de Spark Studio por ID.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
    },
  },

  // Scenes & Video FX
  {
    name: "add_scene_to_project",
    group: "video-fx",
    description: "Añade una nueva escena o página a un proyecto con fondo, duración y FX de video opcionales.",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string" },
        name: { type: "string" },
        duration: { type: "number" },
        backgroundColor: { type: "string" },
        transition: { type: "string" },
        transitionDuration: { type: "number" },
        effect: { type: "string" },
        overlay: { type: "string" },
        colorFilter: { type: "string" },
        insertIndex: { type: "number" },
      },
      required: ["projectId"],
    },
  },
  {
    name: "add_elements_to_scene",
    group: "video-fx",
    description: "Inserta elementos (texto, subtítulo, forma o imagen) dentro de una escena de un proyecto.",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string" },
        sceneIndex: { type: "number", description: "Índice base 0 (por defecto 0)." },
        elements: {
          type: "array",
          description: "Arreglo de objetos { type: 'text'|'shape'|'image', ...props }.",
        },
      },
      required: ["projectId", "elements"],
    },
  },
  {
    name: "apply_video_fx",
    group: "video-fx",
    description: "Aplica transiciones, efectos (grano, vhs, light-leak, scanlines, viñeta, glitch, pulse), overlays y filtro LUT a una escena o a todo el proyecto.",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string" },
        sceneIndex: { type: "number", description: "Omitir si applyToAll=true." },
        applyToAll: { type: "boolean" },
        transition: { type: "string" },
        transitionDuration: { type: "number" },
        effect: { type: "string" },
        overlay: { type: "string" },
        colorFilter: { type: "string" },
      },
      required: ["projectId"],
    },
  },

  // Templates
  {
    name: "list_templates",
    group: "plantillas",
    description: "Lista todas las plantillas reutilizables disponibles (incluye las guardadas por el usuario).",
    inputSchema: {
      type: "object",
      properties: {
        tag: { type: "string", enum: ["noticias", "curiosidades", "trivias", "blog", "redes", "video"] },
      },
    },
  },
  {
    name: "list_models",
    group: "plantillas",
    description: "Lista todos los modelos virtuales creados en Model Studio con sus prompts, ángulos y escenas I2V.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get_template",
    group: "plantillas",
    description: "Devuelve el detalle y blueprint completo de una plantilla por su ID.",
    inputSchema: {
      type: "object",
      properties: { templateId: { type: "string" } },
      required: ["templateId"],
    },
  },

  // Ecosystems
  {
    name: "list_ecosystems",
    group: "ecosistemas",
    description: "Lista los ecosistemas multicanal (Website, Facebook, Instagram, TikTok, YouTube, X).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "create_or_update_ecosystem",
    group: "ecosistemas",
    description: "Crea o actualiza un proyecto ecosistema con sus canales y URL de puente.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        name: { type: "string" },
        description: { type: "string" },
        accentColor: { type: "string" },
        bridgeUrl: { type: "string" },
        channels: { type: "object" },
      },
      required: ["name"],
    },
  },
  {
    name: "delete_ecosystem",
    group: "ecosistemas",
    description: "Elimina un ecosistema por su ID.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
    },
  },

  // Licensed Assets / Image Bank
  {
    name: "list_licensed_assets",
    group: "banco",
    description: "Lista los activos registrados en el banco de imágenes licenciadas.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "add_licensed_asset",
    group: "banco",
    description: "Registra una nueva imagen con información de licencia dentro del banco.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        src: { type: "string" },
        provider: { type: "string" },
        licenseCode: { type: "string" },
        licenseType: { type: "string", enum: ["comercial", "editorial", "exclusiva"] },
        expiresAt: { type: "string" },
        notes: { type: "string" },
      },
      required: ["name", "src", "provider"],
    },
  },
  {
    name: "delete_licensed_asset",
    group: "banco",
    description: "Elimina un registro de imagen licenciada por ID.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
    },
  },

  // Workspace Files (sandboxed inside project directory)
  {
    name: "list_files",
    group: "archivos",
    description: "Explora archivos y carpetas del proyecto Spark Studio (excluye secretos, .env y node_modules).",
    inputSchema: {
      type: "object",
      properties: {
        dir: { type: "string", description: "Directorio relativo (por defecto '.')" },
        maxDepth: { type: "number", description: "Profundidad máxima (1 a 5)." },
      },
    },
  },
  {
    name: "read_file",
    group: "archivos",
    description: "Lee el contenido de un archivo de texto del espacio de trabajo.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Ruta relativa al proyecto." },
        startLine: { type: "number" },
        endLine: { type: "number" },
      },
      required: ["path"],
    },
  },
  {
    name: "write_file",
    group: "archivos",
    description: "Crea o sobrescribe un archivo de texto dentro del espacio de trabajo (máx. 2 MB).",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string" },
        content: { type: "string" },
      },
      required: ["path", "content"],
    },
  },
  {
    name: "patch_file",
    group: "archivos",
    description: "Reemplaza un fragmento exacto de texto dentro de un archivo del espacio de trabajo.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string" },
        search: { type: "string" },
        replace: { type: "string" },
        replaceAll: { type: "boolean" },
      },
      required: ["path", "search", "replace"],
    },
  },
  {
    name: "delete_file",
    group: "archivos",
    description: "Elimina un archivo dentro del espacio de trabajo (no permite eliminar rutas protegidas).",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string" },
      },
      required: ["path"],
    },
  },
];

function isValidHttpOrSafeSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://") || trimmed.startsWith("/") || trimmed.startsWith("indexeddb://")) {
    return true;
  }
  if (trimmed.startsWith("data:image/")) {
    return true;
  }
  return false;
}

function coerceElement(raw: Record<string, unknown>): CanvasElement {
  const kind = String(raw.type || "text");
  if (kind === "shape") {
    const shapeKind = (String(raw.shapeKind || "rect") as ShapeKind);
    return makeShape(shapeKind, {
      ...(raw as Partial<CanvasElement>),
      id: newId(),
    } as Record<string, unknown>);
  }
  if (kind === "image") {
    const src = String(raw.src || "");
    if (!isValidHttpOrSafeSrc(src)) {
      throw new Error("URL de imagen inválida (usa http(s), ruta local o data:image/).");
    }
    return makeImage({
      ...(raw as Record<string, unknown>),
      id: newId(),
      src,
    } as { src: string });
  }
  return makeText({
    ...(raw as Record<string, unknown>),
    id: newId(),
    text: String(raw.text ?? "Nuevo texto"),
  } as { text: string });
}

export async function executeMcpTool(
  name: string,
  args: Record<string, unknown> = {}
): Promise<unknown> {
  const started = Date.now();
  try {
    let result: unknown;
    let summary = name;

    switch (name) {
      case "list_projects": {
        const store = await readStudioStore();
        const cat = typeof args.category === "string" ? args.category : null;
        const ecoId = typeof args.ecosystemId === "string" ? args.ecosystemId : null;
        const items = store.projects
          .filter((p) => (!cat || p.category === cat) && (!ecoId || p.ecosystemId === ecoId))
          .map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            width: p.width,
            height: p.height,
            scenesCount: p.scenes.length,
            ecosystemId: p.ecosystemId || null,
            channel: p.channel || null,
            updatedAt: p.updatedAt,
          }));
        result = { count: items.length, projects: items };
        summary = `${items.length} proyectos listados`;
        break;
      }

      case "get_project": {
        const id = String(args.id || "");
        const store = await readStudioStore();
        const found = store.projects.find((p) => p.id === id);
        if (!found) throw new Error(`No existe un proyecto con ID: ${id}`);
        result = found;
        summary = `Proyecto leído: ${found.title}`;
        break;
      }

      case "create_project": {
        const title = String(args.title || "").trim();
        if (!title) throw new Error("El campo title es obligatorio.");
        const category = (["redes", "blog", "video"].includes(String(args.category))
          ? String(args.category)
          : "redes") as ProjectCategory;
        const width = Math.max(200, Math.min(4096, Number(args.width) || (category === "video" ? 1080 : 1080)));
        const height = Math.max(200, Math.min(4096, Number(args.height) || (category === "video" ? 1920 : 1080)));
        const bgColor = typeof args.backgroundColor === "string" ? args.backgroundColor : "#121318";
        const duration = Math.max(1, Math.min(60, Number(args.duration) || 5));
        const scenes: Scene[] =
          Array.isArray(args.scenes) && args.scenes.length > 0
            ? (args.scenes as Scene[])
            : [makeBlankScene({ kind: "solid", color: bgColor }, duration)];
        const now = Date.now();
        const proj: StudioProject = {
          id: newId(),
          title,
          category,
          width,
          height,
          ecosystemId: typeof args.ecosystemId === "string" ? args.ecosystemId : undefined,
          channel: typeof args.channel === "string" ? (args.channel as EcosystemChannelKey) : undefined,
          createdAt: now,
          updatedAt: now,
          scenes,
          audioTracks: [],
        };
        const store = await readStudioStore();
        await writeStudioStore({ ...store, projects: [proj, ...store.projects] });
        result = proj;
        summary = `Proyecto creado: ${proj.title}`;
        break;
      }

      case "create_project_from_template": {
        const templateId = String(args.templateId || "");
        const proj = buildProjectFromMcpTemplate(templateId, {
          title: typeof args.title === "string" ? args.title : undefined,
          headline: typeof args.headline === "string" ? args.headline : undefined,
          subtitle: typeof args.subtitle === "string" ? args.subtitle : undefined,
          badge: typeof args.badge === "string" ? args.badge : undefined,
          accentColor: typeof args.accentColor === "string" ? args.accentColor : undefined,
          bgColor: typeof args.bgColor === "string" ? args.bgColor : undefined,
          ecosystemId: typeof args.ecosystemId === "string" ? args.ecosystemId : undefined,
          channel: typeof args.channel === "string" ? (args.channel as EcosystemChannelKey) : undefined,
        });
        if (!proj) throw new Error(`Plantilla no encontrada: ${templateId}`);
        const store = await readStudioStore();
        await writeStudioStore({ ...store, projects: [proj, ...store.projects] });
        result = proj;
        summary = `Creado desde plantilla: ${proj.title}`;
        break;
      }

      case "update_project": {
        const id = String(args.id || "");
        const patch = (args.patch && typeof args.patch === "object"
          ? args.patch
          : null) as Partial<StudioProject> | null;
        if (!patch) throw new Error("patch debe ser un objeto JSON.");
        const store = await readStudioStore();
        const idx = store.projects.findIndex((p) => p.id === id);
        if (idx < 0) throw new Error(`No existe un proyecto con ID: ${id}`);
        const safePatch: Partial<StudioProject> = {};
        if (typeof patch.title === "string") safePatch.title = patch.title.slice(0, 180);
        if (typeof patch.category === "string" && ["redes", "blog", "video"].includes(patch.category)) {
          safePatch.category = patch.category as ProjectCategory;
        }
        if (typeof patch.width === "number") safePatch.width = Math.max(200, Math.min(4096, patch.width));
        if (typeof patch.height === "number") safePatch.height = Math.max(200, Math.min(4096, patch.height));
        if (typeof patch.ecosystemId === "string" || patch.ecosystemId === undefined) {
          safePatch.ecosystemId = patch.ecosystemId;
        }
        if (typeof patch.channel === "string" || patch.channel === undefined) {
          safePatch.channel = patch.channel;
        }
        if (Array.isArray(patch.scenes)) safePatch.scenes = patch.scenes;
        if (Array.isArray(patch.audioTracks)) safePatch.audioTracks = patch.audioTracks;
        if (typeof patch.thumbnail === "string" || patch.thumbnail === undefined) {
          safePatch.thumbnail = patch.thumbnail;
        }
        const updated: StudioProject = {
          ...store.projects[idx],
          ...safePatch,
          id,
          updatedAt: Date.now(),
        };
        const nextProjects = store.projects.map((p, i) => (i === idx ? updated : p));
        await writeStudioStore({ ...store, projects: nextProjects });
        result = updated;
        summary = `Proyecto editado: ${updated.title}`;
        break;
      }

      case "duplicate_project": {
        const id = String(args.id || "");
        const store = await readStudioStore();
        const src = store.projects.find((p) => p.id === id);
        if (!src) throw new Error(`No existe un proyecto con ID: ${id}`);
        const now = Date.now();
        const copy: StudioProject = {
          ...JSON.parse(JSON.stringify(src)),
          id: newId(),
          title: typeof args.newTitle === "string" && args.newTitle.trim() ? args.newTitle.trim() : `${src.title} (copia)`,
          createdAt: now,
          updatedAt: now,
        };
        await writeStudioStore({ ...store, projects: [copy, ...store.projects] });
        result = copy;
        summary = `Proyecto duplicado: ${copy.title}`;
        break;
      }

      case "delete_project": {
        const id = String(args.id || "");
        const store = await readStudioStore();
        const next = store.projects.filter((p) => p.id !== id);
        if (next.length === store.projects.length) {
          throw new Error(`No existe un proyecto con ID: ${id}`);
        }
        await writeStudioStore({ ...store, projects: next });
        result = { deleted: true, id };
        summary = `Proyecto eliminado: ${id}`;
        break;
      }

      case "add_scene_to_project": {
        const projectId = String(args.projectId || "");
        const store = await readStudioStore();
        const idx = store.projects.findIndex((p) => p.id === projectId);
        if (idx < 0) throw new Error(`No existe un proyecto con ID: ${projectId}`);
        const proj = store.projects[idx];
        const bgColor = typeof args.backgroundColor === "string" ? args.backgroundColor : "#121318";
        const scene = makeBlankScene(
          { kind: "solid", color: bgColor },
          Math.max(0.5, Math.min(60, Number(args.duration) || 4))
        );
        scene.name = typeof args.name === "string" && args.name.trim() ? args.name.trim() : `Escena ${proj.scenes.length + 1}`;
        if (typeof args.transition === "string") scene.transition = args.transition as TransitionType;
        if (typeof args.transitionDuration === "number") scene.transitionDuration = args.transitionDuration;
        if (typeof args.effect === "string") scene.effect = args.effect as SceneEffectType;
        if (typeof args.overlay === "string") scene.overlay = args.overlay as SceneOverlayType;
        if (typeof args.colorFilter === "string") scene.colorFilter = args.colorFilter;
        const scenes = [...proj.scenes];
        const insertAt =
          typeof args.insertIndex === "number"
            ? Math.max(0, Math.min(scenes.length, Math.floor(args.insertIndex)))
            : scenes.length;
        scenes.splice(insertAt, 0, scene);
        const updated: StudioProject = { ...proj, scenes, updatedAt: Date.now() };
        const nextProjects = store.projects.map((p, i) => (i === idx ? updated : p));
        await writeStudioStore({ ...store, projects: nextProjects });
        result = { projectId, sceneIndex: insertAt, scene };
        summary = `Escena añadida a ${proj.title}`;
        break;
      }

      case "add_elements_to_scene": {
        const projectId = String(args.projectId || "");
        const sceneIndex = Number.isFinite(Number(args.sceneIndex)) ? Math.floor(Number(args.sceneIndex)) : 0;
        const rawEls = Array.isArray(args.elements) ? args.elements : [];
        if (rawEls.length === 0) throw new Error("elements debe contener al menos un elemento.");
        const store = await readStudioStore();
        const idx = store.projects.findIndex((p) => p.id === projectId);
        if (idx < 0) throw new Error(`No existe un proyecto con ID: ${projectId}`);
        const proj = store.projects[idx];
        if (!proj.scenes[sceneIndex]) throw new Error(`No existe la escena índice ${sceneIndex}.`);
        const built = rawEls.map((el) => coerceElement(el as Record<string, unknown>));
        const scenes = proj.scenes.map((s, si) =>
          si === sceneIndex ? { ...s, elements: [...s.elements, ...built] } : s
        );
        const updated: StudioProject = { ...proj, scenes, updatedAt: Date.now() };
        await writeStudioStore({
          ...store,
          projects: store.projects.map((p, i) => (i === idx ? updated : p)),
        });
        result = { projectId, sceneIndex, addedCount: built.length, elementIds: built.map((e) => e.id) };
        summary = `${built.length} elementos añadidos a ${proj.title}`;
        break;
      }

      case "apply_video_fx": {
        const projectId = String(args.projectId || "");
        const applyToAll = Boolean(args.applyToAll);
        const sceneIndex = Number.isFinite(Number(args.sceneIndex)) ? Math.floor(Number(args.sceneIndex)) : 0;
        const store = await readStudioStore();
        const idx = store.projects.findIndex((p) => p.id === projectId);
        if (idx < 0) throw new Error(`No existe un proyecto con ID: ${projectId}`);
        const proj = store.projects[idx];
        const fxPatch: Partial<Scene> = {};
        if (typeof args.transition === "string") fxPatch.transition = args.transition as TransitionType;
        if (typeof args.transitionDuration === "number") fxPatch.transitionDuration = args.transitionDuration;
        if (typeof args.effect === "string") fxPatch.effect = args.effect as SceneEffectType;
        if (typeof args.overlay === "string") fxPatch.overlay = args.overlay as SceneOverlayType;
        if (typeof args.colorFilter === "string") fxPatch.colorFilter = args.colorFilter;
        const scenes = proj.scenes.map((s, si) =>
          applyToAll || si === sceneIndex ? { ...s, ...fxPatch } : s
        );
        const updated: StudioProject = { ...proj, scenes, updatedAt: Date.now() };
        await writeStudioStore({
          ...store,
          projects: store.projects.map((p, i) => (i === idx ? updated : p)),
        });
        result = { projectId, applyToAll, applied: fxPatch, scenesUpdated: applyToAll ? scenes.length : 1 };
        summary = `FX de video aplicado en ${proj.title}`;
        break;
      }

      case "list_templates": {
        const tag = typeof args.tag === "string" ? args.tag : null;
        const store = await readStudioStore();
        const builtin = tag
          ? MCP_TEMPLATES.filter((t) => t.tags.includes(tag as never))
          : MCP_TEMPLATES;
        const custom = tag
          ? store.userTemplates.filter((t) => t.tag === tag)
          : store.userTemplates;
        result = {
          count: builtin.length + custom.length,
          templates: builtin,
          userTemplates: custom.map((u) => ({
            id: u.id,
            name: u.name,
            tag: u.tag,
            category: u.category,
            formatLabel: u.formatLabel,
            description: u.description,
            createdAt: u.createdAt,
          })),
        };
        summary = `${builtin.length + custom.length} plantillas listadas`;
        break;
      }

      case "list_models": {
        const store = await readStudioStore();
        result = {
          count: store.models.length,
          models: store.models,
        };
        summary = `${store.models.length} modelos de Model Studio listados`;
        break;
      }

      case "get_template": {
        const tplId = String(args.templateId || "");
        const tpl = MCP_TEMPLATES.find((t) => t.id === tplId);
        if (!tpl) throw new Error(`Plantilla no encontrada: ${tplId}`);
        result = tpl;
        summary = `Plantilla leída: ${tpl.name}`;
        break;
      }

      case "list_ecosystems": {
        const store = await readStudioStore();
        result = { count: store.ecosystems.length, ecosystems: store.ecosystems };
        summary = `${store.ecosystems.length} ecosistemas listados`;
        break;
      }

      case "create_or_update_ecosystem": {
        const store = await readStudioStore();
        const now = Date.now();
        const incomingId = typeof args.id === "string" && args.id.trim() ? args.id.trim() : newId();
        const existing = store.ecosystems.find((e) => e.id === incomingId);
        const defaultChannels: EcosystemProject["channels"] = {
          website: { enabled: true, handle: "", url: "" },
          facebook: { enabled: true, handle: "", url: "" },
          instagram: { enabled: true, handle: "", url: "" },
          tiktok: { enabled: true, handle: "", url: "" },
          youtube: { enabled: false, handle: "", url: "" },
          twitter: { enabled: true, handle: "", url: "" },
        };
        const bridgeUrl = typeof args.bridgeUrl === "string" ? args.bridgeUrl : existing?.bridgeUrl || "";
        const nextEco: EcosystemProject = {
          id: incomingId,
          name: String(args.name || existing?.name || "Nuevo ecosistema"),
          description: typeof args.description === "string" ? args.description : existing?.description || "",
          accentColor: typeof args.accentColor === "string" ? args.accentColor : existing?.accentColor || "#E8452C",
          bridgeUrl,
          bridgeStatus: bridgeUrl ? "configurado" : "local",
          channels: (args.channels && typeof args.channels === "object"
            ? { ...(existing?.channels || defaultChannels), ...(args.channels as EcosystemProject["channels"]) }
            : existing?.channels || defaultChannels),
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        };
        const ecosystems = existing
          ? store.ecosystems.map((e) => (e.id === incomingId ? nextEco : e))
          : [nextEco, ...store.ecosystems];
        await writeStudioStore({ ...store, ecosystems });
        result = nextEco;
        summary = `Ecosistema guardado: ${nextEco.name}`;
        break;
      }

      case "delete_ecosystem": {
        const id = String(args.id || "");
        const store = await readStudioStore();
        await writeStudioStore({
          ...store,
          ecosystems: store.ecosystems.filter((e) => e.id !== id),
        });
        result = { deleted: true, id };
        summary = `Ecosistema eliminado: ${id}`;
        break;
      }

      case "list_licensed_assets": {
        const store = await readStudioStore();
        result = { count: store.licensedAssets.length, assets: store.licensedAssets };
        summary = `${store.licensedAssets.length} licenciadas listadas`;
        break;
      }

      case "add_licensed_asset": {
        const src = String(args.src || "");
        if (!isValidHttpOrSafeSrc(src)) {
          throw new Error("URL de activo inválida.");
        }
        const store = await readStudioStore();
        const asset: LicensedAsset = {
          id: newId(),
          name: String(args.name || "Recurso licenciado"),
          src,
          provider: String(args.provider || "Archivo"),
          licenseCode: String(args.licenseCode || `LIC-${Date.now().toString(36).toUpperCase()}`),
          licenseType: (["comercial", "editorial", "exclusiva"].includes(String(args.licenseType))
            ? String(args.licenseType)
            : "editorial") as LicensedAsset["licenseType"],
          expiresAt: String(args.expiresAt || ""),
          notes: String(args.notes || ""),
          createdAt: Date.now(),
        };
        await writeStudioStore({
          ...store,
          licensedAssets: [asset, ...store.licensedAssets],
        });
        result = asset;
        summary = `Licenciada registrada: ${asset.name}`;
        break;
      }

      case "delete_licensed_asset": {
        const id = String(args.id || "");
        const store = await readStudioStore();
        await writeStudioStore({
          ...store,
          licensedAssets: store.licensedAssets.filter((a) => a.id !== id),
        });
        result = { deleted: true, id };
        summary = `Licenciada eliminada: ${id}`;
        break;
      }

      // Workspace files
      case "list_files": {
        const dir = typeof args.dir === "string" ? args.dir : ".";
        const depth = typeof args.maxDepth === "number" ? args.maxDepth : 3;
        const files = await listWorkspaceFiles(dir, depth);
        result = { root: dir, count: files.length, files };
        summary = `${files.length} archivos en ${dir}`;
        break;
      }

      case "read_file": {
        const relPath = String(args.path || "");
        const startLine = typeof args.startLine === "number" ? args.startLine : undefined;
        const endLine = typeof args.endLine === "number" ? args.endLine : undefined;
        const file = await readWorkspaceFile(relPath, startLine, endLine);
        result = file;
        summary = `Archivo leído: ${file.path}`;
        break;
      }

      case "write_file": {
        const relPath = String(args.path || "");
        const content = String(args.content ?? "");
        const written = await writeWorkspaceFile(relPath, content);
        result = written;
        summary = `Archivo guardado: ${written.path} (${written.bytes} B)`;
        break;
      }

      case "patch_file": {
        const relPath = String(args.path || "");
        const search = String(args.search || "");
        const replace = String(args.replace ?? "");
        const replaceAll = Boolean(args.replaceAll);
        const patched = await patchWorkspaceFile(relPath, search, replace, replaceAll);
        result = patched;
        summary = `Archivo parcheado: ${patched.path} (${patched.replacements} cambios)`;
        break;
      }

      case "delete_file": {
        const relPath = String(args.path || "");
        const deleted = await deleteWorkspaceFile(relPath);
        result = deleted;
        summary = `Archivo eliminado: ${deleted.path}`;
        break;
      }

      default:
        throw new Error(`Herramienta MCP desconocida: ${name}`);
    }

    recordActivity(name, "ok", summary, Date.now() - started);
    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error ejecutando herramienta MCP.";
    recordActivity(name, "error", msg, Date.now() - started);
    throw err;
  }
}

async function handleJsonRpcMessage(msg: JsonRpcRequest): Promise<Record<string, unknown> | null> {
  const id = msg.id ?? null;
  const method = msg.method || "";
  const params = msg.params || {};

  // Notifications have no response body
  if (method.startsWith("notifications/") || (msg.id === undefined && method)) {
    return null;
  }

  try {
    switch (method) {
      case "initialize":
        return {
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: PROTOCOL_VERSION,
            capabilities: {
              tools: { listChanged: false },
              resources: { listChanged: false },
              prompts: { listChanged: false },
            },
            serverInfo: {
              name: SERVER_NAME,
              version: SERVER_VERSION,
            },
          },
        };

      case "ping":
        return { jsonrpc: "2.0", id, result: {} };

      case "tools/list":
        return {
          jsonrpc: "2.0",
          id,
          result: {
            tools: MCP_TOOLS.map(({ name, description, inputSchema }) => ({
              name,
              description,
              inputSchema,
            })),
          },
        };

      case "tools/call": {
        const toolName = typeof params.name === "string" ? params.name : "";
        const toolArgs =
          params.arguments && typeof params.arguments === "object"
            ? (params.arguments as Record<string, unknown>)
            : {};
        try {
          const data = await executeMcpTool(toolName, toolArgs);
          return {
            jsonrpc: "2.0",
            id,
            result: {
              content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
              structuredContent: data && typeof data === "object" ? data : { value: data },
              isError: false,
            },
          };
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : "Error en la herramienta.";
          return {
            jsonrpc: "2.0",
            id,
            result: {
              content: [{ type: "text", text: message }],
              isError: true,
            },
          };
        }
      }

      case "resources/list": {
        const store = await readStudioStore();
        const resources = [
          { uri: "spark://projects", name: "Proyectos Spark Studio", mimeType: "application/json" },
          { uri: "spark://templates", name: "Plantillas reutilizables", mimeType: "application/json" },
          { uri: "spark://ecosystems", name: "Ecosistemas multicanal", mimeType: "application/json" },
          { uri: "spark://licensed", name: "Banco de imágenes licenciadas", mimeType: "application/json" },
          ...store.projects.slice(0, 25).map((p) => ({
            uri: `spark://projects/${p.id}`,
            name: `${p.title} (${p.width}×${p.height})`,
            mimeType: "application/json",
          })),
        ];
        return { jsonrpc: "2.0", id, result: { resources } };
      }

      case "resources/read": {
        const uri = typeof params.uri === "string" ? params.uri : "";
        const store = await readStudioStore();
        let payload: unknown;
        if (uri === "spark://projects") payload = store.projects;
        else if (uri === "spark://templates") payload = MCP_TEMPLATES;
        else if (uri === "spark://ecosystems") payload = store.ecosystems;
        else if (uri === "spark://licensed") payload = store.licensedAssets;
        else if (uri.startsWith("spark://projects/")) {
          const pid = uri.slice("spark://projects/".length);
          payload = store.projects.find((p) => p.id === pid);
          if (!payload) throw new Error(`Proyecto no encontrado: ${pid}`);
        } else {
          throw new Error(`Recurso desconocido: ${uri}`);
        }
        return {
          jsonrpc: "2.0",
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify(payload, null, 2),
              },
            ],
          },
        };
      }

      case "prompts/list":
        return {
          jsonrpc: "2.0",
          id,
          result: {
            prompts: [
              {
                name: "crear_reel_noticia",
                description: "Crea un reel vertical de noticias 9:16 con subtítulos y efectos FX.",
                arguments: [
                  { name: "titular", description: "Titular de la noticia", required: true },
                  { name: "resumen", description: "Subtítulo o contexto", required: false },
                ],
              },
              {
                name: "crear_carrusel_editorial",
                description: "Crea un carrusel de 3 páginas 4:5 listo para Instagram/Facebook.",
                arguments: [
                  { name: "tema", description: "Tema central del carrusel", required: true },
                ],
              },
            ],
          },
        };

      case "prompts/get": {
        const promptName = typeof params.name === "string" ? params.name : "";
        const pArgs = (params.arguments && typeof params.arguments === "object"
          ? params.arguments
          : {}) as Record<string, string>;
        if (promptName === "crear_reel_noticia") {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              description: "Flujo para crear un reel de noticia en Spark Studio.",
              messages: [
                {
                  role: "user",
                  content: {
                    type: "text",
                    text: `Usa create_project_from_template con templateId="tpl-news-reel-916", headline="${pArgs.titular || "Noticia del día"}", subtitle="${pArgs.resumen || "Detalles clave en 30 segundos"}" y luego aplica apply_video_fx con transition="flash", effect="vignette", overlay="progress-bar".`,
                  },
                },
              ],
            },
          };
        }
        return {
          jsonrpc: "2.0",
          id,
          result: {
            description: "Flujo para crear un carrusel editorial en Spark Studio.",
            messages: [
              {
                role: "user",
                content: {
                  type: "text",
                  text: `Usa create_project_from_template con templateId="tpl-carousel-45" y headline="${pArgs.tema || "Claves editoriales"}".`,
                },
              },
            ],
          },
        };
      }

      default:
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Método no soportado: ${method}` },
        };
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error interno del servidor MCP.";
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32000, message },
    };
  }
}

function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice(7).trim();
  }
  const alt = req.headers["x-mcp-api-key"];
  if (typeof alt === "string" && alt.trim()) return alt.trim();
  return undefined;
}

function isSameOriginBrowserRequest(req: Request): boolean {
  const host = (req.headers["x-forwarded-host"] || req.headers.host || "").toString().split(",")[0].trim().toLowerCase();
  const origin = req.headers.origin;
  if (typeof origin === "string" && origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (originHost === host) return true;
    } catch {
      return false;
    }
    return false;
  }
  return req.headers["x-requested-with"] === "SparkStudio";
}

export function createMcpRouter(): express.Router {
  const router = express.Router();

  // Public discovery endpoint for MCP clients
  router.get("/mcp", (_req: Request, res: Response) => {
    res.json({
      name: SERVER_NAME,
      version: SERVER_VERSION,
      protocolVersion: PROTOCOL_VERSION,
      transport: "streamable-http",
      endpoint: "/mcp",
      auth: "Authorization: Bearer <MCP_API_KEY>",
      toolsCount: MCP_TOOLS.length,
    });
  });

  // Main MCP Streamable HTTP JSON-RPC 2.0 endpoint
  router.post("/mcp", async (req: Request, res: Response) => {
    const authStatus = await getMcpAuthStatus();
    if (authStatus.mode === "unconfigured") {
      res.status(503).json({
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32001,
          message:
            "Servidor MCP sin clave configurada. Genera una clave en la pestaña MCP de Spark Studio o define MCP_API_KEY en Secrets.",
        },
      });
      return;
    }

    const token = extractBearerToken(req);
    const valid = await verifyMcpToken(token);
    if (!valid) {
      res.status(401).json({
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32002,
          message: "No autorizado: incluye Authorization: Bearer <MCP_API_KEY> válido.",
        },
      });
      return;
    }

    const sessionId =
      (typeof req.headers["mcp-session-id"] === "string" && req.headers["mcp-session-id"]) ||
      crypto.randomUUID();
    res.setHeader("Mcp-Session-Id", sessionId);

    const body = req.body;
    if (Array.isArray(body)) {
      const responses = (
        await Promise.all(body.map((m) => handleJsonRpcMessage(m as JsonRpcRequest)))
      ).filter(Boolean);
      if (responses.length === 0) {
        res.status(202).end();
        return;
      }
      res.json(responses);
      return;
    }

    const reply = await handleJsonRpcMessage((body || {}) as JsonRpcRequest);
    if (!reply) {
      res.status(202).end();
      return;
    }
    res.json(reply);
  });

  // UI status & metadata (zero secrets exposed)
  router.get("/api/mcp/status", async (_req: Request, res: Response) => {
    const auth = await getMcpAuthStatus();
    const store = await readStudioStore();
    res.json({
      serverName: SERVER_NAME,
      version: SERVER_VERSION,
      protocolVersion: PROTOCOL_VERSION,
      endpointPath: "/mcp",
      authMode: auth.mode,
      keyPrefix: auth.keyPrefix,
      keyCreatedAt: auth.createdAt,
      toolsCount: MCP_TOOLS.length,
      tools: MCP_TOOLS.map(({ name, description, group }) => ({ name, description, group })),
      counts: {
        projects: store.projects.length,
        ecosystems: store.ecosystems.length,
        licensedAssets: store.licensedAssets.length,
        templates: MCP_TEMPLATES.length,
      },
      activity: getActivityLog(),
    });
  });

  // Generate or rotate local scrypt-hashed MCP key (shown ONCE in UI)
  router.post("/api/mcp/key/generate", async (req: Request, res: Response) => {
    if (!isSameOriginBrowserRequest(req)) {
      res.status(403).json({ error: "Solicitud no permitida fuera de Spark Studio." });
      return;
    }
    if (process.env.MCP_API_KEY?.trim()) {
      res.status(409).json({
        error: "MCP_API_KEY está configurada en Secrets. Rótala desde el panel de Secrets.",
      });
      return;
    }
    const created = await generateAndSaveMcpKey();
    recordActivity("mcp.key.rotate", "ok", `Nueva clave generada (${created.keyPrefix})`, 1);
    res.json(created);
  });

  router.delete("/api/mcp/key", async (req: Request, res: Response) => {
    if (!isSameOriginBrowserRequest(req)) {
      res.status(403).json({ error: "Solicitud no permitida fuera de Spark Studio." });
      return;
    }
    await revokeLocalMcpKey();
    recordActivity("mcp.key.revoke", "ok", "Clave local revocada", 1);
    res.json({ revoked: true });
  });

  // Safe built-in tool tester for read-only inspection inside dashboard UI
  router.post("/api/mcp/test", async (req: Request, res: Response) => {
    if (!isSameOriginBrowserRequest(req)) {
      res.status(403).json({ error: "Solicitud no permitida." });
      return;
    }
    const allowedReadOnly = new Set([
      "list_projects",
      "list_templates",
      "list_ecosystems",
      "list_licensed_assets",
      "list_files",
    ]);
    const tool = String((req.body as { tool?: string })?.tool || "");
    const args = ((req.body as { args?: Record<string, unknown> })?.args || {});
    if (!allowedReadOnly.has(tool)) {
      res.status(400).json({ error: "El probador rápido solo permite herramientas de lectura." });
      return;
    }
    try {
      const data = await executeMcpTool(tool, args);
      res.json({ ok: true, data });
    } catch (err: unknown) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : "Error ejecutando prueba.",
      });
    }
  });

  // Bidirectional sync between browser Spark Studio & server MCP store
  router.get("/api/studio/sync", async (_req: Request, res: Response) => {
    const store = await readStudioStore();
    res.json(store);
  });

  router.post("/api/studio/sync", async (req: Request, res: Response) => {
    if (!isSameOriginBrowserRequest(req)) {
      res.status(403).json({ error: "Solicitud de sincronización no permitida." });
      return;
    }
    const body = req.body as Partial<{
      projects: StudioProject[];
      ecosystems: EcosystemProject[];
      licensedAssets: LicensedAsset[];
      userTemplates: unknown[];
      models: unknown[];
    }>;
    const current = await readStudioStore();
    const next = await writeStudioStore({
      projects: Array.isArray(body.projects) ? body.projects : current.projects,
      ecosystems: Array.isArray(body.ecosystems) ? body.ecosystems : current.ecosystems,
      licensedAssets: Array.isArray(body.licensedAssets) ? body.licensedAssets : current.licensedAssets,
      userTemplates: Array.isArray(body.userTemplates)
        ? (body.userTemplates as typeof current.userTemplates)
        : current.userTemplates,
      models: Array.isArray(body.models) ? (body.models as typeof current.models) : current.models,
      updatedAt: Date.now(),
    });
    res.json({ ok: true, updatedAt: next.updatedAt });
  });

  return router;
}
