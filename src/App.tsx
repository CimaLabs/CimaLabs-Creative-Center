import { useCallback, useEffect, useMemo, useState } from "react";
import { CoreChatBubble, type CompanionAction, type CoreChatContext } from "./components/CoreChatBubble";
import { DashboardView, type DashboardTab } from "./components/DashboardView";
import { EditorView } from "./components/EditorView";
import {
  createStarterEcosystems,
  createStarterModels,
  loadBrandKit,
  loadEcosystems,
  loadLicensedAssets,
  loadModels,
  loadProjects,
  loadTheme,
  loadUserTemplates,
  removeEcosystem,
  removeLicensedAsset,
  removeModel,
  removeProject,
  removeUserTemplate,
  saveBrandKit,
  saveEcosystems,
  saveLicensedAssets,
  saveModels,
  saveProjects,
  saveTheme,
  saveUserTemplates,
  upsertEcosystem,
  upsertLicensedAsset,
  upsertModel,
  upsertProject,
  upsertUserTemplate,
  type StudioTheme,
} from "./lib/storage";
import { createStarterProjects } from "./lib/templates";
import {
  makeBlankScene,
  makeImage,
  newId,
  type BrandKit,
  type EcosystemChannelKey,
  type EcosystemProject,
  type LicensedAsset,
  type StudioProject,
  type UserTemplate,
  type VirtualModel,
} from "./lib/types";

export default function App() {
  const [theme, setTheme] = useState<StudioTheme>(() => loadTheme());
  const [brandKit, setBrandKit] = useState<BrandKit>(() => loadBrandKit());
  const [projects, setProjects] = useState<StudioProject[]>(() => {
    const saved = loadProjects();
    if (saved.length > 0) return saved;
    const starters = createStarterProjects();
    saveProjects(starters);
    return starters;
  });
  const [ecosystems, setEcosystems] = useState<EcosystemProject[]>(() => {
    const saved = loadEcosystems();
    if (saved.length > 0) return saved;
    const starters = createStarterEcosystems();
    saveEcosystems(starters);
    return starters;
  });
  const [licensedAssets, setLicensedAssets] = useState<LicensedAsset[]>(() =>
    loadLicensedAssets()
  );
  const [userTemplates, setUserTemplates] = useState<UserTemplate[]>(() =>
    loadUserTemplates()
  );
  const [models, setModels] = useState<VirtualModel[]>(() => {
    const saved = loadModels();
    if (saved.length > 0) return saved;
    const starters = createStarterModels();
    saveModels(starters);
    return starters;
  });

  const [activeId, setActiveId] = useState<string | null>(null);
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>("inicio");
  const [toast, setToast] = useState<string | null>(null);
  const [pendingEditorCmd, setPendingEditorCmd] = useState<{
    id: string;
    action: CompanionAction;
  } | null>(null);

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const pushToMcpServer = useCallback(
    async (
      nextProjects: StudioProject[] = projects,
      nextEcosystems: EcosystemProject[] = ecosystems,
      nextLicensed: LicensedAsset[] = licensedAssets,
      nextUserTemplates: UserTemplate[] = userTemplates,
      nextModels: VirtualModel[] = models,
      silent = true
    ) => {
      try {
        const res = await fetch("/api/studio/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Requested-With": "SparkStudio" },
          body: JSON.stringify({
            projects: nextProjects,
            ecosystems: nextEcosystems,
            licensedAssets: nextLicensed,
            userTemplates: nextUserTemplates,
            models: nextModels,
          }),
        });
        if (!silent && res.ok) notify("Estudio sincronizado hacia el servidor MCP.");
      } catch {
        if (!silent) notify("No se pudo sincronizar con el servidor MCP.");
      }
    },
    [projects, ecosystems, licensedAssets, userTemplates, models, notify]
  );

  const pullFromMcpServer = useCallback(
    async (silent = false) => {
      try {
        const res = await fetch("/api/studio/sync");
        if (!res.ok) return;
        const remote = (await res.json()) as {
          projects?: StudioProject[];
          ecosystems?: EcosystemProject[];
          licensedAssets?: LicensedAsset[];
          userTemplates?: UserTemplate[];
          models?: VirtualModel[];
          updatedAt?: number;
        };
        if (remote.updatedAt === 0 && (projects.length > 0 || ecosystems.length > 0)) {
          await pushToMcpServer(projects, ecosystems, licensedAssets, userTemplates, models, true);
          return;
        }
        if (Array.isArray(remote.projects) && remote.projects.length > 0) {
          saveProjects(remote.projects);
          setProjects(remote.projects);
        }
        if (Array.isArray(remote.ecosystems) && remote.ecosystems.length > 0) {
          saveEcosystems(remote.ecosystems);
          setEcosystems(remote.ecosystems);
        }
        if (Array.isArray(remote.licensedAssets)) {
          saveLicensedAssets(remote.licensedAssets);
          setLicensedAssets(remote.licensedAssets);
        }
        if (Array.isArray(remote.userTemplates)) {
          saveUserTemplates(remote.userTemplates);
          setUserTemplates(remote.userTemplates);
        }
        if (Array.isArray(remote.models) && remote.models.length > 0) {
          saveModels(remote.models);
          setModels(remote.models);
        }
        if (!silent) notify("Cambios traídos desde el servidor MCP.");
      } catch {
        if (!silent) notify("No se pudo consultar el servidor MCP.");
      }
    },
    [projects, ecosystems, licensedAssets, userTemplates, models, pushToMcpServer, notify]
  );

  // Initial sync seed on startup (populates server MCP store with starter projects if empty)
  const [mcpHydrated, setMcpHydrated] = useState(false);
  useEffect(() => {
    void pullFromMcpServer(true).finally(() => setMcpHydrated(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced auto-push whenever studio data changes in UI
  useEffect(() => {
    if (!mcpHydrated) return;
    const timer = window.setTimeout(() => {
      void pushToMcpServer(projects, ecosystems, licensedAssets, userTemplates, models, true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [mcpHydrated, projects, ecosystems, licensedAssets, userTemplates, models, pushToMcpServer]);

  const handleSaveProject = useCallback((proj: StudioProject) => {
    setProjects(upsertProject(proj));
  }, []);

  const handleCreateProject = useCallback((proj: StudioProject) => {
    const next = upsertProject(proj);
    setProjects(next);
    setDashboardTab(proj.category === "video" ? "video" : "design");
    setActiveId(proj.id);
  }, []);

  const handleSyncProjectsBatch = useCallback(
    (newItems: StudioProject[], message: string) => {
      if (newItems.length === 0) return;
      let latest = projects;
      for (const item of newItems) {
        latest = upsertProject(item);
      }
      setProjects(latest);
      void pushToMcpServer(latest, ecosystems, licensedAssets, userTemplates, models, true);
      notify(message);
    },
    [projects, ecosystems, licensedAssets, userTemplates, models, pushToMcpServer, notify]
  );

  const handleCreateFromImage = useCallback(
    (
      src: string,
      name: string,
      w?: number,
      h?: number,
      ecosystemId?: string,
      channel?: EcosystemChannelKey
    ) => {
      const canvasW = w && w >= 200 ? Math.min(2000, w) : 1080;
      const canvasH = h && h >= 200 ? Math.min(2000, h) : 1080;
      const now = Date.now();
      const scene = makeBlankScene({ kind: "solid", color: "#FFFFFF" }, 4);
      scene.elements.push(
        makeImage({
          src,
          name: name || "Imagen",
          x: 0,
          y: 0,
          w: canvasW,
          h: canvasH,
          fit: "contain",
        })
      );
      const proj: StudioProject = {
        id: newId(),
        title: name.replace(/\.[^.]+$/, "") || "Diseño con imagen",
        category: canvasW > canvasH * 1.25 ? "blog" : "redes",
        ecosystemId,
        channel,
        width: canvasW,
        height: canvasH,
        createdAt: now,
        updatedAt: now,
        scenes: [scene],
        audioTracks: [],
      };
      const next = upsertProject(proj);
      setProjects(next);
      setDashboardTab("design");
      setActiveId(proj.id);
    },
    []
  );

  const handleOpenProject = useCallback(
    (id: string) => {
      const target = projects.find((p) => p.id === id);
      if (target) {
        setDashboardTab(target.category === "video" ? "video" : "design");
      }
      setActiveId(id);
    },
    [projects]
  );

  const handleDuplicateProject = useCallback(
    (id: string) => {
      const target = projects.find((p) => p.id === id);
      if (!target) return;
      const now = Date.now();
      const copy: StudioProject = {
        ...target,
        id: newId(),
        title: `${target.title} (copia)`,
        createdAt: now,
        updatedAt: now,
      };
      setProjects(upsertProject(copy));
      notify("Proyecto duplicado.");
    },
    [projects, notify]
  );

  const handleDeleteProject = useCallback(
    (id: string) => {
      setProjects(removeProject(id));
      if (activeId === id) setActiveId(null);
      notify("Proyecto eliminado.");
    },
    [activeId, notify]
  );

  const handleSaveEcosystem = useCallback((eco: EcosystemProject) => {
    setEcosystems(upsertEcosystem(eco));
  }, []);

  const handleDeleteEcosystem = useCallback((id: string) => {
    setEcosystems(removeEcosystem(id));
  }, []);

  const handleSaveLicensed = useCallback((asset: LicensedAsset) => {
    setLicensedAssets(upsertLicensedAsset(asset));
  }, []);

  const handleDeleteLicensed = useCallback((id: string) => {
    setLicensedAssets(removeLicensedAsset(id));
  }, []);

  const handleSaveUserTemplate = useCallback((tpl: UserTemplate) => {
    setUserTemplates(upsertUserTemplate(tpl));
  }, []);

  const handleDeleteUserTemplate = useCallback(
    (id: string) => {
      setUserTemplates(removeUserTemplate(id));
      notify("Plantilla eliminada.");
    },
    [notify]
  );

  const handleSaveModel = useCallback((model: VirtualModel) => {
    setModels(upsertModel(model));
  }, []);

  const handleDeleteModel = useCallback(
    (id: string) => {
      setModels(removeModel(id));
      notify("Modelo eliminado de Model Studio.");
    },
    [notify]
  );

  const handleBrandKitChange = useCallback((kit: BrandKit) => {
    setBrandKit(kit);
    saveBrandKit(kit);
  }, []);

  const activeProject = activeId ? projects.find((p) => p.id === activeId) || null : null;

  const chatContext = useMemo<CoreChatContext>(() => {
    const baseSnapshot = {
      inEditor: Boolean(activeProject),
      activeTab: dashboardTab,
      activeProjectTitle: activeProject?.title ?? null,
      activeProjectCategory: activeProject?.category ?? null,
      activeProjectSize: activeProject ? `${activeProject.width}x${activeProject.height}` : null,
      activeProjectScenes: activeProject?.scenes.length ?? 0,
      counts: {
        projects: projects.length,
        ecosystems: ecosystems.length,
        userTemplates: userTemplates.length,
        licensedAssets: licensedAssets.length,
        models: models.length,
      },
    };

    if (activeProject) {
      const isVideo = activeProject.category === "video";
      return {
        id: isVideo ? "editor-video" : "editor-design",
        sectionLabel: isVideo ? "Editor de Video" : "Editor de Diseño",
        shortLabel: isVideo ? "Video" : "Diseño",
        detail: `${activeProject.title} · ${activeProject.width}×${activeProject.height} (${activeProject.scenes.length} ${isVideo ? "esc." : "pág."})`,
        endpointHint: isVideo ? "/api/studio/video-assistant" : "/api/studio/design-assistant",
        snapshot: baseSnapshot,
        suggestedPrompts: isVideo
          ? [
              "Aplica filtro cine y grano de película",
              "Agrega un subtítulo llamativo",
              "¿Qué transición va mejor para un reel?",
            ]
          : [
              "Agrega un título llamativo en blanco",
              "Dame ideas de paleta de color editorial",
              "Crea un reel vertical nuevo de noticias",
            ],
      };
    }

    const dashCtx: Omit<CoreChatContext, "snapshot"> = (() => {
      switch (dashboardTab) {
      case "proyectos":
        return {
          id: "proyectos",
          sectionLabel: "Proyectos ecosistema",
          shortLabel: "Proyectos",
          detail: `${ecosystems.length} ecosistemas · 6 canales conectados`,
          endpointHint: "/api/bridge/sync-ecosystem",
          suggestedPrompts: [
            "Sincroniza el puente con Website, FB, IG, TikTok, YT y X",
            "Incluye en el banco de imágenes a Álvaro Uribe",
            "Envía estado de colas a mi CMS",
          ],
        };
      case "archivos":
        return {
          id: "archivos",
          sectionLabel: "Archivos y trabajos guardados",
          shortLabel: "Archivos",
          detail: `${projects.length} proyectos · ${userTemplates.length} plantillas · ${models.length} modelos`,
          endpointHint: "/api/projects",
          suggestedPrompts: [
            "Llévame a Diseño para crear una imagen",
            "Crea un reel vertical nuevo para TikTok",
            "Llévame a Proyectos ecosistema",
          ],
        };
      case "plantillas":
        return {
          id: "plantillas",
          sectionLabel: "Centro de plantillas",
          shortLabel: "Plantillas",
          detail: "Noticias, curiosidades, trivias, blog y reels",
          endpointHint: "/api/templates/request",
          suggestedPrompts: [
            "Solicita una plantilla nueva de noticia de última hora",
            "Incluye en el banco de imágenes a Álvaro Uribe o el Papa",
            "Genera un lote de trivias para la semana",
          ],
        };
      case "banco":
        return {
          id: "banco",
          sectionLabel: "Biblioteca de Assets",
          shortLabel: "Assets",
          detail: `Mis Assets · Banco · Licenciadas (${licensedAssets.length})`,
          endpointHint: "/api/media-hub/licensed-search",
          suggestedPrompts: [
            "Incluye en la biblioteca de assets a Álvaro Uribe o el Papa",
            "Llévame a Video Tools para extraer audio",
            "Actualiza el catálogo de licencias vigentes",
          ],
        };
      case "design":
        return {
          id: "design",
          sectionLabel: "Diseño y Blog",
          shortLabel: "Diseño",
          detail: `${projects.filter((p) => p.category !== "video").length} diseños estáticos`,
          endpointHint: "/api/studio/design-queue",
          suggestedPrompts: [
            "Incluye en el banco de imágenes a Álvaro Uribe",
            "Prepara un carrusel de curiosidades 4:5",
            "Optimiza imágenes pendientes para el blog",
          ],
        };
      case "image-lab":
        return {
          id: "image-lab",
          sectionLabel: "Image Lab · Estudio generativo",
          shortLabel: "Image Lab",
          detail: "Variantes visuales, plantillas y sync a ecosistemas",
          endpointHint: "/api/ai/content-lab/image",
          suggestedPrompts: [
            "Dame ideas para una campaña dropshipping en 4:5",
            "Crea una portada horizontal para mi blog",
            "Llévame a Video Content Lab",
          ],
        };
      case "video":
        return {
          id: "video",
          sectionLabel: "Video, Content Lab y Video Tools",
          shortLabel: "Video",
          detail: `${projects.filter((p) => p.category === "video").length} proyectos · Extracción FFmpeg y Transcripción`,
          endpointHint: "/api/video-tools/transcribe",
          suggestedPrompts: [
            "Dame un gancho viral de 3 segundos para TikTok",
            "Crea un reel vertical nuevo de noticias",
            "Llévame a la Biblioteca de Assets",
          ],
        };
      case "model-studio":
        return {
          id: "model-studio",
          sectionLabel: "Model Studio",
          shortLabel: "Models",
          detail: `${models.length} modelos · flujo multi-ángulo e I2V`,
          endpointHint: "/api/ai/model-dna",
          suggestedPrompts: [
            "Genera ADN y 9 ángulos para una nueva modelo",
            "Prepara prompts de movimiento para un Reel",
            "Exporta el Model Sheet al servidor MCP",
          ],
        };
      case "mcp":
        return {
          id: "mcp",
          sectionLabel: "Servidor MCP",
          shortLabel: "MCP",
          detail: "Acceso completo para agentes de código (/mcp)",
          endpointHint: "/mcp",
          suggestedPrompts: [
            "Lista los proyectos creados por agentes",
            "Crea un reel desde plantilla de noticias",
            "Revisa permisos de acceso a archivos",
          ],
        };
      case "inicio":
      default:
        return {
          id: "inicio",
          sectionLabel: "Inicio · Centro creativo",
          shortLabel: "Inicio",
          detail: `${projects.length} piezas · ${ecosystems.length} ecosistemas`,
          endpointHint: "/api/core/dispatch",
          suggestedPrompts: [
            "Incluye en el banco de imágenes a Álvaro Uribe o el Papa",
            "Resume el estado de mis proyectos ecosistema",
            "Prepara cola de herramientas gratuitas",
          ],
        };
    }
    })();

    return {
      ...dashCtx,
      snapshot: baseSnapshot,
    };
  }, [activeProject, dashboardTab, ecosystems.length, licensedAssets.length, models.length, projects.length, userTemplates.length]);

  const handleCompanionAction = useCallback(
    (action: CompanionAction): string | void => {
      if (action.type === "navigate" && action.tab) {
        const validTabs: DashboardTab[] = [
          "inicio", "proyectos", "archivos", "plantillas", "banco", "design", "image-lab", "video", "model-studio", "mcp",
        ];
        if (validTabs.includes(action.tab as DashboardTab)) {
          setActiveId(null);
          setDashboardTab(action.tab as DashboardTab);
          return action.label || `Ir a ${action.tab}`;
        }
      }
      if (action.type === "create_project") {
        const cat =
          action.category === "video" || action.category === "blog" || action.category === "redes"
            ? action.category
            : "redes";
        const w = typeof action.width === "number" && action.width >= 200 ? Math.min(2400, Math.round(action.width)) : cat === "video" ? 1080 : cat === "blog" ? 1200 : 1080;
        const h = typeof action.height === "number" && action.height >= 200 ? Math.min(2400, Math.round(action.height)) : cat === "video" ? 1920 : cat === "blog" ? 630 : 1080;
        const now = Date.now();
        const proj: StudioProject = {
          id: newId(),
          title: action.title?.trim() || (cat === "video" ? "Nuevo reel" : "Nuevo diseño"),
          category: cat,
          width: w,
          height: h,
          createdAt: now,
          updatedAt: now,
          scenes: [makeBlankScene({ kind: "solid", color: cat === "video" ? "#121318" : "#FFFFFF" }, cat === "video" ? 6 : 4)],
          audioTracks: [],
        };
        handleCreateProject(proj);
        notify(`Lumi creó "${proj.title}".`);
        return `Creado: ${proj.title}`;
      }
      if (
        activeId &&
        (action.type === "add_text" ||
          action.type === "add_shape" ||
          action.type === "add_link_media" ||
          action.type === "apply_video_fx")
      ) {
        setPendingEditorCmd({ id: newId(), action });
        return action.label;
      }
      if (!activeId && action.type === "add_link_media" && action.url) {
        const now = Date.now();
        const proj: StudioProject = {
          id: newId(),
          title: action.label || "Recurso enlazado",
          category: action.asKind === "image" ? "redes" : "video",
          width: 1080,
          height: action.asKind === "image" ? 1080 : 1920,
          createdAt: now,
          updatedAt: now,
          scenes: [makeBlankScene({ kind: "solid", color: "#121318" }, 8)],
          audioTracks: [],
          externalUrl: action.url,
          externalLabel: action.label,
        };
        handleCreateProject(proj);
        setPendingEditorCmd({ id: newId(), action });
        return action.label;
      }
      return action.label;
    },
    [activeId, handleCreateProject, notify]
  );

  return (
    <div className="h-full w-full overflow-hidden">
      {activeProject ? (
        <EditorView
          key={activeProject.id}
          initialProject={activeProject}
          brandKit={brandKit}
          theme={theme}
          onBrandKitChange={handleBrandKitChange}
          onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          onSaveProject={handleSaveProject}
          onSaveAsTemplate={handleSaveUserTemplate}
          pendingCommand={pendingEditorCmd}
          onCommandConsumed={() => setPendingEditorCmd(null)}
          onBack={() => {
            setDashboardTab(activeProject.category === "video" ? "video" : "design");
            setActiveId(null);
          }}
          onOpenAssetsLibrary={() => {
            setDashboardTab("banco");
            setActiveId(null);
          }}
          onNotify={notify}
        />
      ) : (
        <DashboardView
          projects={projects}
          ecosystems={ecosystems}
          licensedAssets={licensedAssets}
          userTemplates={userTemplates}
          models={models}
          activeTab={dashboardTab}
          onTabChange={setDashboardTab}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          onOpenProject={handleOpenProject}
          onCreateProject={handleCreateProject}
          onUpdateProject={handleSaveProject}
          onSyncProjectsBatch={handleSyncProjectsBatch}
          onCreateFromImage={handleCreateFromImage}
          onDuplicateProject={handleDuplicateProject}
          onDeleteProject={handleDeleteProject}
          onImportProject={(proj) => {
            handleCreateProject(proj);
            notify("Proyecto importado correctamente.");
          }}
          onSaveUserTemplate={handleSaveUserTemplate}
          onDeleteUserTemplate={handleDeleteUserTemplate}
          onSaveModel={handleSaveModel}
          onDeleteModel={handleDeleteModel}
          onSaveEcosystem={handleSaveEcosystem}
          onDeleteEcosystem={handleDeleteEcosystem}
          onSaveLicensed={handleSaveLicensed}
          onDeleteLicensed={handleDeleteLicensed}
          onPullFromMcp={() => pullFromMcpServer(false)}
          onPushToMcp={() =>
            pushToMcpServer(projects, ecosystems, licensedAssets, userTemplates, models, false)
          }
          onNotify={notify}
        />
      )}

      <CoreChatBubble
        context={chatContext}
        onExecuteAction={handleCompanionAction}
        onNotify={notify}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-[60] rounded-lg border border-border-strong bg-card px-4 py-2.5 text-xs font-medium text-foreground shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
