import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import type {
  EcosystemProject,
  LicensedAsset,
  StudioProject,
  UserTemplate,
  VirtualModel,
} from "../src/lib/types";

export type StudioStoreData = {
  projects: StudioProject[];
  ecosystems: EcosystemProject[];
  licensedAssets: LicensedAsset[];
  userTemplates: UserTemplate[];
  models: VirtualModel[];
  updatedAt: number;
};

export type McpConfigFile = {
  keySalt: string;
  keyHash: string;
  keyPrefix: string;
  createdAt: number;
};

export type McpActivityEntry = {
  id: string;
  tool: string;
  status: "ok" | "error";
  summary: string;
  durationMs: number;
  timestamp: number;
};

export const WORKSPACE_ROOT = path.resolve(process.cwd());
const DATA_DIR = path.join(WORKSPACE_ROOT, "data");
const STORE_PATH = path.join(DATA_DIR, "studio-store.json");
const MCP_CONFIG_PATH = path.join(DATA_DIR, "mcp-config.json");

const BLOCKED_SEGMENTS = new Set([
  "node_modules",
  ".git",
  "dist",
  ".DS_Store",
]);

const BLOCKED_FILES = new Set([
  ".env",
  ".env.local",
  ".env.production",
  ".env.development",
  "mcp-config.json",
]);

const MAX_FILE_WRITE_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_ACTIVITY_ITEMS = 40;

const activityLog: McpActivityEntry[] = [];

export function recordActivity(
  tool: string,
  status: "ok" | "error",
  summary: string,
  durationMs: number
): void {
  activityLog.unshift({
    id: crypto.randomUUID(),
    tool,
    status,
    summary: summary.slice(0, 180),
    durationMs: Math.max(0, Math.round(durationMs)),
    timestamp: Date.now(),
  });
  if (activityLog.length > MAX_ACTIVITY_ITEMS) {
    activityLog.length = MAX_ACTIVITY_ITEMS;
  }
}

export function getActivityLog(): McpActivityEntry[] {
  return [...activityLog];
}

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function readStudioStore(): Promise<StudioStoreData> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<StudioStoreData>;
    return {
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      ecosystems: Array.isArray(parsed.ecosystems) ? parsed.ecosystems : [],
      licensedAssets: Array.isArray(parsed.licensedAssets) ? parsed.licensedAssets : [],
      userTemplates: Array.isArray(parsed.userTemplates) ? parsed.userTemplates : [],
      models: Array.isArray(parsed.models) ? parsed.models : [],
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return {
      projects: [],
      ecosystems: [],
      licensedAssets: [],
      userTemplates: [],
      models: [],
      updatedAt: 0,
    };
  }
}

export async function writeStudioStore(data: StudioStoreData): Promise<StudioStoreData> {
  await ensureDataDir();
  const next: StudioStoreData = {
    projects: data.projects,
    ecosystems: data.ecosystems,
    licensedAssets: data.licensedAssets,
    userTemplates: data.userTemplates || [],
    models: data.models || [],
    updatedAt: Date.now(),
  };
  await fs.writeFile(STORE_PATH, JSON.stringify(next, null, 2), "utf-8");
  return next;
}

// ---------- MCP API Key Management (scrypt hash, zero hardcoded secrets) ----------

function hashSecret(secret: string, salt: string): string {
  return crypto.scryptSync(secret, salt, 64).toString("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function safeEqualUtf8(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf-8");
  const bufB = Buffer.from(b, "utf-8");
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function readMcpConfig(): Promise<McpConfigFile | null> {
  try {
    const raw = await fs.readFile(MCP_CONFIG_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<McpConfigFile>;
    if (
      typeof parsed.keySalt === "string" &&
      typeof parsed.keyHash === "string" &&
      typeof parsed.keyPrefix === "string"
    ) {
      return {
        keySalt: parsed.keySalt,
        keyHash: parsed.keyHash,
        keyPrefix: parsed.keyPrefix,
        createdAt: typeof parsed.createdAt === "number" ? parsed.createdAt : Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getMcpAuthStatus(): Promise<{
  mode: "env" | "local-claimed" | "unconfigured";
  keyPrefix: string | null;
  createdAt: number | null;
}> {
  const envKey = process.env.MCP_API_KEY?.trim();
  if (envKey) {
    return {
      mode: "env",
      keyPrefix: `${envKey.slice(0, 6)}...`,
      createdAt: null,
    };
  }
  const cfg = await readMcpConfig();
  if (cfg) {
    return {
      mode: "local-claimed",
      keyPrefix: cfg.keyPrefix,
      createdAt: cfg.createdAt,
    };
  }
  return { mode: "unconfigured", keyPrefix: null, createdAt: null };
}

export async function generateAndSaveMcpKey(): Promise<{
  apiKey: string;
  keyPrefix: string;
  createdAt: number;
}> {
  await ensureDataDir();
  const apiKey = `sk_mcp_${crypto.randomBytes(24).toString("base64url")}`;
  const keySalt = crypto.randomBytes(16).toString("hex");
  const keyHash = hashSecret(apiKey, keySalt);
  const keyPrefix = `${apiKey.slice(0, 11)}...`;
  const createdAt = Date.now();
  const cfg: McpConfigFile = { keySalt, keyHash, keyPrefix, createdAt };
  await fs.writeFile(MCP_CONFIG_PATH, JSON.stringify(cfg, null, 2), "utf-8");
  return { apiKey, keyPrefix, createdAt };
}

export async function revokeLocalMcpKey(): Promise<void> {
  try {
    await fs.unlink(MCP_CONFIG_PATH);
  } catch {
    // Ignore if missing
  }
}

export async function verifyMcpToken(providedToken: string | undefined): Promise<boolean> {
  if (!providedToken || typeof providedToken !== "string") return false;
  const trimmed = providedToken.trim();
  if (!trimmed) return false;

  const envKey = process.env.MCP_API_KEY?.trim();
  if (envKey) {
    return safeEqualUtf8(trimmed, envKey);
  }

  const cfg = await readMcpConfig();
  if (!cfg) return false;
  const candidateHash = hashSecret(trimmed, cfg.keySalt);
  return safeEqualHex(candidateHash, cfg.keyHash);
}

// ---------- Safe Sandboxed Workspace Filesystem Helpers ----------

export function resolveSafeWorkspacePath(relativePath: string): string {
  const cleaned = (relativePath || ".").replace(/^\/+/, "");
  const resolved = path.resolve(WORKSPACE_ROOT, cleaned);
  if (resolved !== WORKSPACE_ROOT && !resolved.startsWith(WORKSPACE_ROOT + path.sep)) {
    throw new Error("Acceso denegado: la ruta está fuera del espacio de trabajo.");
  }

  const rel = path.relative(WORKSPACE_ROOT, resolved);
  if (rel) {
    const parts = rel.split(path.sep);
    for (const part of parts) {
      if (BLOCKED_SEGMENTS.has(part)) {
        throw new Error(`Acceso restringido al directorio protegido: ${part}`);
      }
      if (
        BLOCKED_FILES.has(part) ||
        part.startsWith(".env.") ||
        part.endsWith(".pem") ||
        part.endsWith(".key")
      ) {
        throw new Error(`Acceso restringido al archivo protegido: ${part}`);
      }
    }
  }
  return resolved;
}

export type WorkspaceFileEntry = {
  path: string;
  type: "file" | "directory";
  size?: number;
};

export async function listWorkspaceFiles(
  relDir = ".",
  maxDepth = 3
): Promise<WorkspaceFileEntry[]> {
  const startAbs = resolveSafeWorkspacePath(relDir);
  const out: WorkspaceFileEntry[] = [];
  const depthLimit = Math.max(1, Math.min(5, maxDepth));

  async function walk(absDir: string, depth: number) {
    if (out.length >= 400) return;
    const entries = await fs.readdir(absDir, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (out.length >= 400) break;
      if (BLOCKED_SEGMENTS.has(entry.name)) continue;
      if (
        BLOCKED_FILES.has(entry.name) ||
        entry.name.startsWith(".env.") ||
        entry.name.endsWith(".pem") ||
        entry.name.endsWith(".key")
      ) {
        continue;
      }
      const absChild = path.join(absDir, entry.name);
      const relChild = path.relative(WORKSPACE_ROOT, absChild).replace(/\\/g, "/");
      if (entry.isDirectory()) {
        out.push({ path: relChild, type: "directory" });
        if (depth < depthLimit) {
          await walk(absChild, depth + 1);
        }
      } else if (entry.isFile()) {
        const stat = await fs.stat(absChild);
        out.push({ path: relChild, type: "file", size: stat.size });
      }
    }
  }

  await walk(startAbs, 1);
  return out;
}

export async function readWorkspaceFile(
  relPath: string,
  startLine?: number,
  endLine?: number
): Promise<{ path: string; totalLines: number; content: string }> {
  const abs = resolveSafeWorkspacePath(relPath);
  const raw = await fs.readFile(abs, "utf-8");
  const lines = raw.split(/\r?\n/);
  const from = startLine ? Math.max(1, Math.floor(startLine)) : 1;
  const to = endLine ? Math.min(lines.length, Math.floor(endLine)) : lines.length;
  const sliced = lines.slice(from - 1, to).join("\n");
  return {
    path: path.relative(WORKSPACE_ROOT, abs).replace(/\\/g, "/"),
    totalLines: lines.length,
    content: sliced.slice(0, 120_000),
  };
}

export async function writeWorkspaceFile(
  relPath: string,
  content: string
): Promise<{ path: string; bytes: number }> {
  if (typeof content !== "string") {
    throw new Error("El contenido debe ser texto UTF-8.");
  }
  const bytes = Buffer.byteLength(content, "utf-8");
  if (bytes > MAX_FILE_WRITE_BYTES) {
    throw new Error("El archivo supera el límite máximo permitido de 2 MB.");
  }
  const abs = resolveSafeWorkspacePath(relPath);
  if (abs === WORKSPACE_ROOT) {
    throw new Error("Especifica un nombre de archivo válido.");
  }
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, content, "utf-8");
  return {
    path: path.relative(WORKSPACE_ROOT, abs).replace(/\\/g, "/"),
    bytes,
  };
}

export async function patchWorkspaceFile(
  relPath: string,
  search: string,
  replace: string,
  replaceAll = false
): Promise<{ path: string; replacements: number }> {
  if (!search) {
    throw new Error("El texto a buscar (search) no puede estar vacío.");
  }
  const abs = resolveSafeWorkspacePath(relPath);
  const raw = await fs.readFile(abs, "utf-8");
  if (!raw.includes(search)) {
    throw new Error("No se encontró el fragmento exacto a reemplazar en el archivo.");
  }
  const next = replaceAll ? raw.split(search).join(replace) : raw.replace(search, replace);
  const count = replaceAll ? raw.split(search).length - 1 : 1;
  await fs.writeFile(abs, next, "utf-8");
  return {
    path: path.relative(WORKSPACE_ROOT, abs).replace(/\\/g, "/"),
    replacements: count,
  };
}

export async function deleteWorkspaceFile(relPath: string): Promise<{ path: string; deleted: boolean }> {
  const abs = resolveSafeWorkspacePath(relPath);
  if (abs === WORKSPACE_ROOT) {
    throw new Error("No se puede eliminar la raíz del proyecto.");
  }
  await fs.unlink(abs);
  return {
    path: path.relative(WORKSPACE_ROOT, abs).replace(/\\/g, "/"),
    deleted: true,
  };
}
