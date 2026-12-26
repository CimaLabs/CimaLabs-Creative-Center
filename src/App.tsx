import { useCallback, useEffect, useMemo, useState } from "react";
import { CoreChatBubble, type CoreChatContext } from "./components/CoreChatBubble";
import { DashboardView, type DashboardTab } from "./components/DashboardView";
import { EditorView } from "./components/EditorView";
import {
  createStarterEcosystems,
  loadBrandKit,
  loadEcosystems,
  loadLicensedAssets,
  loadProjects,
  loadTheme,
  removeEcosystem,
  removeLicensedAsset,
  removeProject,
  saveBrandKit,
  saveEcosystems,
  saveLicensedAssets,
  saveProjects,
  saveTheme,
  upsertEcosystem,
  upsertLicensedAsset,
  upsertProject,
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

  const [activeId, setActiveId] = useState<string | null>(null);
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>("inicio");
  const [toast, setToast] = useState<string | null>(null);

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
          }),
        });
        if (!silent && res.ok) notify("Estudio sincronizado hacia el servidor MCP.");
      } catch {
        if (!silent) notify("No se pudo sincronizar con el servidor MCP.");
      }
    },
    [projects, ecosystems, licensedAssets, notify]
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
          updatedAt?: number;
        };
        if (remote.updatedAt === 0 && (projects.length > 0 || ecosystems.length > 0)) {
          await pushToMcpServer(projects, ecosystems, licensedAssets, true);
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
        if (!silent) notify("Cambios traídos desde el servidor MCP.");
      } catch {
        if (!silent) notify("No se pudo consultar el servidor MCP.");
      }
    },
    [projects, ecosystems, licensedAssets, pushToMcpServer, notify]
  );

  // Initial sync seed on startup (populates server MCP store with starter projects if empty)
  const [mcpHydrated, setMcpHydrated] = useState(false);
  useEffect(() => {
    void pullFromMcpServer(true).finally(() => setMcpHydrated(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced auto-push whenever projects, ecosystems, or licensedAssets change in UI
  useEffect(() => {
    if (!mcpHydrated) return;
    const timer = window.setTimeout(() => {
      void pushToMcpServer(projects, ecosystems, licensedAssets, true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [mcpHydrated, projects, ecosystems, licensedAssets, pushToMcpServer]);

  const handleSaveProject = useCallback((proj: StudioProject) => {
    setProjects(upsertProject(proj));
  }, []);

  const handleCreateProject = useCallback((proj: StudioProject) => {
    const next = upsertProject(proj);
    setProjects(next);
    setDashboardTab(proj.category === "video" ? "video" : "design");
    setActiveId(proj.id);
  }, []);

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

  const handleBrandKitChange = useCallback((kit: BrandKit) => {
    setBrandKit(kit);
    saveBrandKit(kit);
  }, []);

  const activeProject = activeId ? projects.find((p) => p.id === activeId) || null : null;

  const chatContext = useMemo<CoreChatContext>(() => {
    if (activeProject) {
      const isVideo = activeProject.category === "video";
      return {
        id: isVideo ? "editor-video" : "editor-design",
        sectionLabel: isVideo ? "Editor de Video" : "Editor de Diseño",
        shortLabel: isVideo ? "Video" : "Diseño",
        detail: `${activeProject.title} · ${activeProject.width}×${activeProject.height} (${activeProject.scenes.length} ${isVideo ? "esc." : "pág."})`,
        endpointHint: isVideo ? "/api/studio/video-assistant" : "/api/studio/design-assistant",
        suggestedPrompts: isVideo
          ? [
              "Incluye en el banco de imágenes al Papa",
              "Prepara callback de subtítulos para este reel",
              "Sincroniza este video con TikTok y YouTube",
            ]
          : [
              "Incluye en el banco de imágenes a Álvaro Uribe",
              "Optimiza esta portada para WebP y SEO",
              "Adapta este diseño al resto de canales",
            ],
      };
    }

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
          sectionLabel: "Banco de imágenes",
          shortLabel: "Banco",
          detail: `Bucket · Banco · Licenciadas (${licensedAssets.length})`,
          endpointHint: "/api/media-hub/licensed-search",
          suggestedPrompts: [
            "Incluye en el banco de imágenes a Álvaro Uribe o el Papa",
            "Busca fotos editoriales con licencia comercial",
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
      case "video":
        return {
          id: "video",
          sectionLabel: "Reels y Video",
          shortLabel: "Video",
          detail: `${projects.filter((p) => p.category === "video").length} proyectos de video`,
          endpointHint: "/api/studio/video-queue",
          suggestedPrompts: [
            "Incluye en el banco de imágenes al Papa",
            "Envía este reel a la cola de subtitulado",
            "Prepara clips verticales 9:16 para TikTok",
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
  }, [activeProject, dashboardTab, ecosystems.length, licensedAssets.length, projects]);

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
          onBack={() => {
            setDashboardTab(activeProject.category === "video" ? "video" : "design");
            setActiveId(null);
          }}
          onNotify={notify}
        />
      ) : (
        <DashboardView
          projects={projects}
          ecosystems={ecosystems}
          licensedAssets={licensedAssets}
          activeTab={dashboardTab}
          onTabChange={setDashboardTab}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          onOpenProject={handleOpenProject}
          onCreateProject={handleCreateProject}
          onCreateFromImage={handleCreateFromImage}
          onDuplicateProject={handleDuplicateProject}
          onDeleteProject={handleDeleteProject}
          onImportProject={(proj) => {
            handleCreateProject(proj);
            notify("Proyecto importado correctamente.");
          }}
          onSaveEcosystem={handleSaveEcosystem}
          onDeleteEcosystem={handleDeleteEcosystem}
          onSaveLicensed={handleSaveLicensed}
          onDeleteLicensed={handleDeleteLicensed}
          onPullFromMcp={() => pullFromMcpServer(false)}
          onPushToMcp={() => pushToMcpServer(projects, ecosystems, licensedAssets, false)}
          onNotify={notify}
        />
      )}

      <CoreChatBubble context={chatContext} onNotify={notify} />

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
