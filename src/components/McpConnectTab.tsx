import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  KeyRound,
  Play,
  Plug,
  RefreshCw,
  ShieldCheck,
  Terminal,
  Trash2,
} from "lucide-react";

type McpToolInfo = {
  name: string;
  description: string;
  group: string;
};

type McpActivity = {
  id: string;
  tool: string;
  status: "ok" | "error";
  summary: string;
  durationMs: number;
  timestamp: number;
};

type McpStatusPayload = {
  serverName: string;
  version: string;
  protocolVersion: string;
  endpointPath: string;
  authMode: "env" | "local-claimed" | "unconfigured";
  keyPrefix: string | null;
  keyCreatedAt: number | null;
  toolsCount: number;
  tools: McpToolInfo[];
  counts: {
    projects: number;
    ecosystems: number;
    licensedAssets: number;
    templates: number;
  };
  activity: McpActivity[];
};

const GROUP_LABELS: Record<string, string> = {
  proyectos: "Proyectos",
  "video-fx": "Escenas y Video FX",
  plantillas: "Plantillas",
  ecosistemas: "Ecosistemas",
  banco: "Banco licenciado",
  archivos: "Archivos del proyecto",
};

export function McpConnectTab({
  onPullFromServer,
  onPushToServer,
  onNotify,
}: {
  onPullFromServer: () => Promise<void>;
  onPushToServer: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [status, setStatus] = useState<McpStatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [newKeyOnce, setNewKeyOnce] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testingTool, setTestingTool] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const endpointUrl =
    typeof window !== "undefined" ? `${window.location.origin}/mcp` : "/mcp";

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/mcp/status");
      if (res.ok) {
        setStatus((await res.json()) as McpStatusPayload);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
    const timer = window.setInterval(loadStatus, 8000);
    return () => window.clearInterval(timer);
  }, [loadStatus]);

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(id);
      onNotify("Copiado al portapapeles.");
      window.setTimeout(() => setCopiedId(null), 1800);
    });
  };

  const handleGenerateKey = async () => {
    const res = await fetch("/api/mcp/key/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Requested-With": "SparkStudio" },
    });
    const data = (await res.json()) as { apiKey?: string; error?: string };
    if (!res.ok || !data.apiKey) {
      onNotify(data.error || "No se pudo generar la clave MCP.");
      return;
    }
    setNewKeyOnce(data.apiKey);
    onNotify("Nueva clave MCP creada. Cópiala ahora (se muestra solo una vez).");
    loadStatus();
  };

  const handleRevokeKey = async () => {
    const res = await fetch("/api/mcp/key", {
      method: "DELETE",
      headers: { "X-Requested-With": "SparkStudio" },
    });
    if (res.ok) {
      setNewKeyOnce(null);
      onNotify("Clave MCP local revocada.");
      loadStatus();
    }
  };

  const handleTestTool = async (tool: string) => {
    setTestingTool(tool);
    setTestResult(null);
    try {
      const res = await fetch("/api/mcp/test", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Requested-With": "SparkStudio" },
        body: JSON.stringify({ tool, args: {} }),
      });
      const data = await res.json();
      setTestResult(JSON.stringify(data, null, 2));
      loadStatus();
    } finally {
      setTestingTool(null);
    }
  };

  const handleSync = async (dir: "pull" | "push") => {
    setSyncing(true);
    try {
      if (dir === "pull") await onPullFromServer();
      else await onPushToServer();
      await loadStatus();
    } finally {
      setSyncing(false);
    }
  };

  const displayedKey = newKeyOnce || "TU_MCP_API_KEY";

  const cursorConfigJson = JSON.stringify(
    {
      mcpServers: {
        "spark-studio": {
          url: endpointUrl,
          headers: {
            Authorization: `Bearer ${displayedKey}`,
          },
        },
      },
    },
    null,
    2
  );

  const curlExample = `curl -X POST "${endpointUrl}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${displayedKey}" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`;

  const groupedTools = (status?.tools || []).reduce<Record<string, McpToolInfo[]>>((acc, t) => {
    if (!acc[t.group]) acc[t.group] = [];
    acc[t.group].push(t);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand/12 px-2.5 py-1 text-[11px] font-semibold text-brand">
              <Plug className="size-3.5" />
              Model Context Protocol · Streamable HTTP
            </div>
            <h2 className="text-2xl font-extrabold text-foreground">
              Servidor MCP de Spark Studio
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Conecta cualquier agente de código (Cursor, Claude Desktop, Windsurf, VS Code o Gemini CLI)
              para listar, inspeccionar, editar y crear proyectos, plantillas, escenas FX, ecosistemas y archivos
              del espacio de trabajo con permisos completos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={syncing}
              onClick={() => handleSync("push")}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-xs font-semibold text-foreground hover:border-brand/60 disabled:opacity-50"
            >
              <RefreshCw className={`size-3.5 ${syncing ? "animate-spin" : ""}`} />
              Subir estudio → MCP
            </button>
            <button
              type="button"
              disabled={syncing}
              onClick={() => handleSync("pull")}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
            >
              <RefreshCw className={`size-3.5 ${syncing ? "animate-spin" : ""}`} />
              Traer cambios MCP
            </button>
          </div>
        </div>

        {/* Endpoint + Counters */}
        <div className="mt-5 grid gap-3 md:grid-cols-[1.6fr_repeat(4,1fr)]">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-elevated px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Endpoint MCP
              </div>
              <div className="truncate font-mono text-xs font-semibold text-foreground">
                {endpointUrl}
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyText("endpoint", endpointUrl)}
              className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:border-brand/50"
              title="Copiar URL MCP"
            >
              {copiedId === "endpoint" ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
            </button>
          </div>

          <div className="rounded-xl border border-border bg-elevated px-3 py-2.5">
            <div className="text-[10px] font-medium text-muted-foreground">Herramientas</div>
            <div className="font-mono text-lg font-bold text-foreground tabular-nums">
              {status?.toolsCount ?? 23}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-elevated px-3 py-2.5">
            <div className="text-[10px] font-medium text-muted-foreground">Proyectos en MCP</div>
            <div className="font-mono text-lg font-bold text-foreground tabular-nums">
              {status?.counts.projects ?? 0}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-elevated px-3 py-2.5">
            <div className="text-[10px] font-medium text-muted-foreground">Plantillas</div>
            <div className="font-mono text-lg font-bold text-foreground tabular-nums">
              {status?.counts.templates ?? 0}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-elevated px-3 py-2.5">
            <div className="text-[10px] font-medium text-muted-foreground">Ecosistemas</div>
            <div className="font-mono text-lg font-bold text-foreground tabular-nums">
              {status?.counts.ecosystems ?? 0}
            </div>
          </div>
        </div>
      </section>

      {/* Auth Key & Connection Config */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="size-4 text-brand" />
              <h3 className="text-sm font-bold text-foreground">Acceso seguro (Bearer Token)</h3>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                status?.authMode === "env"
                  ? "bg-success/15 text-success"
                  : status?.authMode === "local-claimed"
                    ? "bg-brand/15 text-brand"
                    : "bg-amber-500/15 text-amber-500"
              }`}
            >
              {loading
                ? "Cargando..."
                : status?.authMode === "env"
                  ? "MCP_API_KEY activa"
                  : status?.authMode === "local-claimed"
                    ? `Clave local (${status.keyPrefix})`
                    : "Sin clave configurada"}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            Cada petición a <code className="font-mono text-foreground">/mcp</code> exige un token Bearer
            válido. La clave se almacena únicamente como hash seguro en el servidor (nunca en texto plano).
            Antes de publicar o compartir la app, puedes fijar <code className="font-mono text-foreground">MCP_API_KEY</code> en{" "}
            <strong className="text-foreground">Settings → Secrets</strong>.
          </p>

          {newKeyOnce && (
            <div className="space-y-2 rounded-xl border border-brand/50 bg-brand/8 p-3.5">
              <div className="text-[11px] font-semibold text-brand">
                Copia tu nueva clave ahora (no se volverá a mostrar):
              </div>
              <div className="flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg bg-card px-2.5 py-2 font-mono text-xs text-foreground">
                  {newKeyOnce}
                </code>
                <button
                  type="button"
                  onClick={() => copyText("new-key", newKeyOnce)}
                  className="flex h-8 items-center gap-1 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
                >
                  {copiedId === "new-key" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  Copiar
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {status?.authMode !== "env" && (
              <button
                type="button"
                onClick={handleGenerateKey}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
              >
                <KeyRound className="size-3.5" />
                {status?.authMode === "local-claimed" ? "Rotar clave MCP" : "Generar clave MCP"}
              </button>
            )}
            {status?.authMode === "local-claimed" && (
              <button
                type="button"
                onClick={handleRevokeKey}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-xs font-semibold text-danger hover:border-danger/50"
              >
                <Trash2 className="size-3.5" />
                Revocar
              </button>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-border bg-elevated/70 p-3 text-[11px] text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
            <span>
              Las herramientas de archivos están confinadas a la raíz de Spark Studio y bloquean
              automáticamente <code className="font-mono">.env</code>, <code className="font-mono">node_modules</code>,{" "}
              <code className="font-mono">.git</code> y la configuración de claves.
            </span>
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="size-4 text-brand" />
              <h3 className="text-sm font-bold text-foreground">
                Configuración para Cursor / Claude / Windsurf
              </h3>
            </div>
            <button
              type="button"
              onClick={() => copyText("mcp-json", cursorConfigJson)}
              className="flex items-center gap-1 rounded-md border border-border bg-elevated px-2.5 py-1 text-[11px] font-medium text-foreground hover:border-brand/50"
            >
              {copiedId === "mcp-json" ? <Check className="size-3 text-success" /> : <Copy className="size-3" />}
              Copiar JSON
            </button>
          </div>
          <pre className="max-h-48 overflow-auto rounded-xl border border-border bg-[#0d0e12] p-3 font-mono text-[11px] text-zinc-200">
            {cursorConfigJson}
          </pre>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] font-semibold text-muted-foreground">Prueba rápida cURL</span>
            <button
              type="button"
              onClick={() => copyText("curl", curlExample)}
              className="text-[11px] font-semibold text-brand hover:underline"
            >
              {copiedId === "curl" ? "¡Copiado!" : "Copiar cURL"}
            </button>
          </div>
          <pre className="overflow-auto rounded-xl border border-border bg-[#0d0e12] p-3 font-mono text-[10px] text-zinc-300">
            {curlExample}
          </pre>
        </section>
      </div>

      {/* Live Tool Tester + Activity */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <h3 className="text-sm font-bold text-foreground">Probador rápido (solo lectura)</h3>
          <div className="flex flex-wrap gap-1.5">
            {["list_projects", "list_templates", "list_ecosystems", "list_licensed_assets", "list_files"].map(
              (tool) => (
                <button
                  key={tool}
                  type="button"
                  disabled={testingTool !== null}
                  onClick={() => handleTestTool(tool)}
                  className="flex items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 py-1.5 font-mono text-[11px] font-medium text-foreground hover:border-brand/60 disabled:opacity-50"
                >
                  <Play className="size-3 text-brand" />
                  {tool}
                </button>
              )
            )}
          </div>
          <pre className="max-h-56 min-h-24 overflow-auto rounded-xl border border-border bg-[#0d0e12] p-3 font-mono text-[10px] text-emerald-300">
            {testingTool
              ? `Ejecutando ${testingTool}...`
              : testResult || "Pulsa cualquier herramienta para verificar la respuesta JSON del servidor MCP."}
          </pre>
        </section>

        <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <h3 className="text-sm font-bold text-foreground">Actividad reciente de agentes</h3>
          {!status?.activity?.length ? (
            <p className="rounded-xl border border-dashed border-border-strong bg-elevated/50 py-8 text-center text-xs text-muted-foreground">
              Aún no hay llamadas registradas. Conecta tu agente o usa el probador rápido.
            </p>
          ) : (
            <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
              {status.activity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-elevated px-3 py-2 text-[11px]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`size-2 rounded-full ${
                          item.status === "ok" ? "bg-success" : "bg-danger"
                        }`}
                      />
                      <span className="font-mono font-semibold text-foreground">{item.tool}</span>
                    </div>
                    <div className="truncate text-[10px] text-muted-foreground">{item.summary}</div>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
                    {item.durationMs}ms
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Full Tools Catalog */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-foreground">
            Permisos y herramientas MCP desplegadas ({status?.toolsCount ?? 23})
          </h3>
          <span className="font-mono text-[11px] text-muted-foreground">
            Protocolo {status?.protocolVersion || "2025-03-26"}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Object.entries(groupedTools).map(([group, tools]) => (
            <div key={group} className="space-y-2 rounded-xl border border-border bg-elevated/50 p-3.5">
              <div className="text-xs font-bold text-foreground">
                {GROUP_LABELS[group] || group}
              </div>
              <div className="space-y-1.5">
                {tools.map((t) => (
                  <div key={t.name} className="rounded-lg bg-card px-2.5 py-2 border border-border/70">
                    <div className="font-mono text-[11px] font-semibold text-brand">{t.name}</div>
                    <div className="mt-0.5 text-[10px] leading-snug text-muted-foreground">
                      {t.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
