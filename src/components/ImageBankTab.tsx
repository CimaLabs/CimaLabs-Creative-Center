import { useCallback, useEffect, useRef, useState } from "react";
import {
  AudioLines,
  Database,
  Download,
  Eraser,
  FileAudio,
  Film,
  Focus,
  Image as ImageIcon,
  Play,
  Plus,
  Scissors,
  ShieldCheck,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { ResolvedImage, useResolvedMedia } from "./MediaTag";
import {
  deleteMediaAsset,
  listMediaAssets,
  probeAudioFile,
  probeImageFile,
  probeVideoFile,
  resolveMediaUrl,
  saveMediaBlob,
} from "@/src/lib/storage";
import { STOCK_PHOTOS } from "@/src/lib/templates";
import { newId, type LicensedAsset, type MediaAsset } from "@/src/lib/types";

type BankSubTab = "bucket" | "banco" | "licenciadas";

function BucketMediaPreview({ asset }: { asset: MediaAsset }) {
  const src = `indexeddb://${asset.id}`;
  const url = useResolvedMedia(src);

  if (asset.kind === "image") {
    return <ResolvedImage src={src} alt={asset.name} className="h-full w-full object-contain" />;
  }
  if (asset.kind === "video") {
    return url ? (
      <video src={url} controls preload="metadata" className="h-full w-full bg-black object-contain" />
    ) : (
      <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
        <Film className="mr-1.5 size-4" /> Cargando video…
      </div>
    );
  }
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-elevated px-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-brand">
        <FileAudio className="size-4" />
        Audio {asset.duration ? `· ${asset.duration.toFixed(1)}s` : ""}
      </div>
      {url && <audio src={url} controls className="h-8 w-full max-w-[240px]" />}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ImageBankTab({
  licensedAssets,
  onSaveLicensed,
  onDeleteLicensed,
  onUseInDesign,
  onUseMediaInVideo,
  onOpenInVideoTools,
  onOpenRemoveBg,
  onOpenMagicTool,
  onNotify,
}: {
  licensedAssets: LicensedAsset[];
  onSaveLicensed: (asset: LicensedAsset) => void;
  onDeleteLicensed: (id: string) => void;
  onUseInDesign: (src: string, name: string, w?: number, h?: number) => void;
  onUseMediaInVideo?: (asset: MediaAsset) => void;
  onOpenInVideoTools?: (assetId: string, tool: "extract-audio" | "tiktok" | "transcribe") => void;
  onOpenRemoveBg: (src: string, name: string) => void;
  onOpenMagicTool: (mode: "erase" | "isolate", src: string, name: string) => void;
  onNotify: (msg: string) => void;
}) {
  const [subTab, setSubTab] = useState<BankSubTab>("bucket");
  const [bucketItems, setBucketItems] = useState<MediaAsset[]>([]);
  const [bucketFilter, setBucketFilter] = useState<"todos" | "image" | "video" | "audio">("todos");
  const [bancoGroup, setBancoGroup] = useState<"todos" | "ecommerce" | "noticias" | "editorial">("todos");
  const [uploading, setUploading] = useState(false);

  const [licenseModalOpen, setLicenseModalOpen] = useState(false);
  const [licForm, setLicForm] = useState<LicensedAsset | null>(null);

  const bucketInputRef = useRef<HTMLInputElement>(null);
  const licFileInputRef = useRef<HTMLInputElement>(null);

  const refreshBucket = useCallback(async () => {
    const items = await listMediaAssets();
    setBucketItems(items);
  }, []);

  useEffect(() => {
    refreshBucket();
  }, [refreshBucket]);

  const handleBucketUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (file.type.startsWith("image/")) {
          const dims = await probeImageFile(file);
          await saveMediaBlob(file, {
            name: file.name,
            kind: "image",
            mimeType: file.type,
            width: dims.width,
            height: dims.height,
          });
        } else if (file.type.startsWith("video/")) {
          const info = await probeVideoFile(file);
          await saveMediaBlob(file, {
            name: file.name,
            kind: "video",
            mimeType: file.type,
            width: info.width,
            height: info.height,
            duration: info.duration,
          });
        } else if (file.type.startsWith("audio/")) {
          const info = await probeAudioFile(file);
          await saveMediaBlob(file, {
            name: file.name,
            kind: "audio",
            mimeType: file.type,
            duration: info.duration,
          });
        }
      }
      await refreshBucket();
      onNotify("Archivos añadidos a tu Bucket local.");
    } catch {
      onNotify("No se pudo guardar uno o más archivos en el navegador.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteBucketItem = async (id: string) => {
    await deleteMediaAsset(id);
    await refreshBucket();
    onNotify("Archivo eliminado del Bucket.");
  };

  const handleDownloadBucketItem = async (asset: MediaAsset) => {
    const url = await resolveMediaUrl(`indexeddb://${asset.id}`);
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = asset.name;
    a.click();
  };

  const openNewLicensed = () => {
    setLicForm({
      id: newId(),
      src: "",
      name: "",
      provider: "",
      licenseCode: "",
      licenseType: "comercial",
      expiresAt: "",
      notes: "",
      createdAt: Date.now(),
    });
    setLicenseModalOpen(true);
  };

  const handleLicFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !licForm) return;
    const dims = await probeImageFile(file);
    const { src } = await saveMediaBlob(file, {
      name: file.name,
      kind: "image",
      mimeType: file.type || "image/png",
      width: dims.width,
      height: dims.height,
    });
    setLicForm({
      ...licForm,
      src,
      name: licForm.name || file.name.replace(/\.[^.]+$/, ""),
    });
    await refreshBucket();
    e.target.value = "";
  };

  const handleSaveLicensed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!licForm || !licForm.name.trim() || !licForm.src.trim()) {
      onNotify("Sube una imagen o pega su URL y asigna un nombre.");
      return;
    }
    onSaveLicensed({
      ...licForm,
      name: licForm.name.trim(),
      provider: licForm.provider.trim() || "Proveedor propio",
      licenseCode: licForm.licenseCode.trim() || "SIN-CODIGO",
      notes: licForm.notes.trim(),
    });
    setLicenseModalOpen(false);
    setLicForm(null);
    onNotify("Imagen licenciada registrada.");
  };

  const filteredBucket =
    bucketFilter === "todos"
      ? bucketItems
      : bucketItems.filter((a) => a.kind === bucketFilter);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Biblioteca de Assets
          </h1>
          <p className="text-sm text-muted-foreground">
            Todos tus videos, audios extraídos, descargas e imágenes en un solo lugar: tus Assets locales, el Banco editorial y tus Licenciadas.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-border bg-elevated/80 p-1">
          <button
            type="button"
            onClick={() => setSubTab("bucket")}
            className={`flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === "bucket"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Database className="size-3.5" />
            Mis Assets
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {bucketItems.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("banco")}
            className={`flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === "banco"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ImageIcon className="size-3.5" />
            Banco
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {STOCK_PHOTOS.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("licenciadas")}
            className={`flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === "licenciadas"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShieldCheck className="size-3.5" />
            Licenciadas
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {licensedAssets.length}
            </span>
          </button>
        </div>
      </div>

      {/* BUCKET (Local IndexedDB uploads) */}
      {subTab === "bucket" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-border bg-elevated/70 p-0.5">
              {(
                [
                  ["todos", "Todo"],
                  ["image", "Imágenes"],
                  ["video", "Videos"],
                  ["audio", "Audio"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBucketFilter(key)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    bucketFilter === key
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div>
              <input
                ref={bucketInputRef}
                type="file"
                multiple
                accept="image/*,video/*,audio/*"
                onChange={(e) => {
                  handleBucketUpload(e.target.files);
                  e.target.value = "";
                }}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => bucketInputRef.current?.click()}
                className="flex h-9 items-center gap-2 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
              >
                <Upload className="size-3.5" />
                {uploading ? "Subiendo…" : "Subir al Bucket"}
              </button>
            </div>
          </div>

          {filteredBucket.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border-strong bg-card/50 px-6 py-14 text-center">
              <Database className="size-8 text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">Tu Bucket local está vacío</p>
                <p className="text-xs text-muted-foreground">
                  Todo lo que subas o proceses con las herramientas locales (PNG sin fondo, borrado mágico, sujeto aislado) se guarda aquí en IndexedDB.
                </p>
              </div>
              <button
                type="button"
                onClick={() => bucketInputRef.current?.click()}
                className="mt-1 h-8 rounded-lg border border-border bg-elevated px-4 text-xs font-semibold text-foreground hover:border-brand/60"
              >
                Subir primer archivo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredBucket.map((asset) => {
                const src = `indexeddb://${asset.id}`;
                return (
                  <div
                    key={asset.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
                  >
                    <div className="checkerboard flex h-40 w-full items-center justify-center overflow-hidden">
                      <BucketMediaPreview asset={asset} />
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-2.5 border-t border-border p-3">
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-foreground">
                          {asset.name}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
                          {asset.kind.toUpperCase()}
                          {asset.duration ? ` · ${asset.duration.toFixed(1)}s` : ""}
                          {asset.width && asset.height ? ` · ${asset.width}×${asset.height}` : ""}
                          {` · ${formatBytes(asset.size)}`}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        {asset.kind === "image" ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onUseInDesign(src, asset.name, asset.width, asset.height)}
                              className="h-7 flex-1 rounded-md bg-elevated px-2 text-[11px] font-semibold text-foreground hover:bg-brand hover:text-brand-foreground"
                            >
                              Usar
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenRemoveBg(src, asset.name)}
                              title="Quitar fondo"
                              className="flex size-7 items-center justify-center rounded-md border border-border bg-elevated text-muted-foreground hover:border-brand/60 hover:text-foreground"
                            >
                              <Scissors className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenMagicTool("erase", src, asset.name)}
                              title="Borrar objeto"
                              className="flex size-7 items-center justify-center rounded-md border border-border bg-elevated text-muted-foreground hover:border-brand/60 hover:text-foreground"
                            >
                              <Eraser className="size-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            {onUseMediaInVideo && (
                              <button
                                type="button"
                                onClick={() => onUseMediaInVideo(asset)}
                                className="flex h-7 flex-1 items-center justify-center gap-1 rounded-md bg-elevated px-2 text-[11px] font-semibold text-foreground hover:bg-brand hover:text-brand-foreground"
                              >
                                <Play className="size-3" />
                                Video
                              </button>
                            )}
                            {onOpenInVideoTools && (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenInVideoTools(
                                    asset.id,
                                    asset.kind === "video" ? "extract-audio" : "transcribe"
                                  )
                                }
                                title="Procesar en Video Tools"
                                className="flex h-7 items-center gap-1 rounded-md border border-border bg-elevated px-2 text-[11px] font-semibold text-foreground hover:border-brand/60"
                              >
                                {asset.kind === "video" ? (
                                  <AudioLines className="size-3 text-brand" />
                                ) : (
                                  <Wand2 className="size-3 text-brand" />
                                )}
                                Tools
                              </button>
                            )}
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDownloadBucketItem(asset)}
                          title="Descargar"
                          className="flex size-7 items-center justify-center rounded-md border border-border bg-elevated text-muted-foreground hover:text-foreground"
                        >
                          <Download className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBucketItem(asset.id)}
                          title="Eliminar"
                          className="flex size-7 items-center justify-center rounded-md border border-border bg-elevated text-muted-foreground hover:text-danger"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* BANCO (Bundled editorial & news stock gallery) */}
      {subTab === "banco" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-border bg-elevated/70 p-0.5">
              {(
                [
                  ["todos", "Todo"],
                  ["ecommerce", "E-commerce"],
                  ["noticias", "Noticias y TV"],
                  ["editorial", "Editorial"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBancoGroup(key)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    bancoGroup === key
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              {
                STOCK_PHOTOS.filter(
                  (p) => bancoGroup === "todos" || p.group === bancoGroup
                ).length
              }{" "}
              recursos listos sin copyright
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STOCK_PHOTOS.filter(
              (p) => bancoGroup === "todos" || p.group === bancoGroup
            ).map((photo) => {
              const ratioLabel =
                photo.ratio === 1
                  ? "1:1"
                  : photo.ratio > 1.5
                    ? "16:9"
                    : photo.ratio < 0.65
                      ? "9:16"
                      : photo.ratio > 1.2
                        ? "4:3"
                        : "3:4";
              return (
                <div
                  key={photo.src}
                  className="overflow-hidden rounded-xl border border-border bg-card"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-stage">
                    <img
                      src={photo.src}
                      alt={photo.label}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white capitalize backdrop-blur-xs">
                      {photo.group}
                    </span>
                  </div>
                  <div className="space-y-3 border-t border-border p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {photo.label}
                      </span>
                      <span className="rounded-md bg-elevated px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                        {ratioLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUseInDesign(photo.src, photo.label)}
                        className="h-8 flex-1 rounded-lg bg-brand px-3 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
                      >
                        Usar en Diseño
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenRemoveBg(photo.src, photo.label)}
                        title="Quitar fondo"
                        className="flex size-8 items-center justify-center rounded-lg border border-border bg-elevated text-muted-foreground hover:border-brand/60 hover:text-foreground"
                      >
                        <Scissors className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenMagicTool("erase", photo.src, photo.label)}
                        title="Borrar persona u objeto"
                        className="flex size-8 items-center justify-center rounded-lg border border-border bg-elevated text-muted-foreground hover:border-brand/60 hover:text-foreground"
                      >
                        <Eraser className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenMagicTool("isolate", photo.src, photo.label)}
                        title="Dejar una sola persona"
                        className="flex size-8 items-center justify-center rounded-lg border border-border bg-elevated text-muted-foreground hover:border-brand/60 hover:text-foreground"
                      >
                        <Focus className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LICENCIADAS (Commercial licensed registry) */}
      {subTab === "licenciadas" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Registra tus imágenes con derechos comerciales o editoriales junto con su proveedor, código y fecha de vencimiento.
            </p>
            <button
              type="button"
              onClick={openNewLicensed}
              className="flex h-9 items-center gap-2 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
            >
              <Plus className="size-4" />
              Registrar licencia
            </button>
          </div>

          {licensedAssets.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border-strong bg-card/50 px-6 py-14 text-center">
              <ShieldCheck className="size-8 text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  Sin imágenes licenciadas registradas
                </p>
                <p className="text-xs text-muted-foreground">
                  Guarda aquí comprobantes de Shutterstock, Adobe Stock, Envato, Freepik Premium o tus fotografías exclusivas.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewLicensed}
                className="mt-1 h-8 rounded-lg border border-border bg-elevated px-4 text-xs font-semibold text-foreground hover:border-brand/60"
              >
                Añadir primera licencia
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {licensedAssets.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
                >
                  <div className="relative h-44 w-full overflow-hidden bg-stage">
                    <ResolvedImage
                      src={item.src}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white uppercase backdrop-blur-xs">
                      {item.licenseType}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3 border-t border-border p-4">
                    <div className="space-y-1">
                      <div className="truncate text-sm font-semibold text-foreground">
                        {item.name}
                      </div>
                      <div className="text-xs text-muted-foreground">{item.provider}</div>
                      <div className="font-mono text-[11px] text-foreground/85">
                        ID: {item.licenseCode}
                      </div>
                      {item.expiresAt && (
                        <div className="text-[11px] text-muted-foreground">
                          Vence: {item.expiresAt}
                        </div>
                      )}
                      {item.notes && (
                        <p className="line-clamp-2 pt-0.5 text-[11px] text-muted-foreground">
                          {item.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 border-t border-border pt-3">
                      <button
                        type="button"
                        onClick={() => onUseInDesign(item.src, item.name)}
                        className="h-8 flex-1 rounded-lg bg-elevated text-xs font-semibold text-foreground hover:bg-brand hover:text-brand-foreground"
                      >
                        Usar en Diseño
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLicForm({ ...item });
                          setLicenseModalOpen(true);
                        }}
                        className="h-8 rounded-lg border border-border px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteLicensed(item.id);
                          onNotify("Licencia eliminada del registro.");
                        }}
                        className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-danger"
                        title="Eliminar"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* License registration modal */}
      {licenseModalOpen && licForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setLicenseModalOpen(false)}
        >
          <form
            onSubmit={handleSaveLicensed}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-border-strong bg-card p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-foreground">
                {licensedAssets.some((a) => a.id === licForm.id)
                  ? "Editar imagen licenciada"
                  : "Registrar imagen licenciada"}
              </h3>
              <button
                type="button"
                onClick={() => setLicenseModalOpen(false)}
                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  ref={licFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLicFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => licFileInputRef.current?.click()}
                  className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-xs font-medium text-foreground hover:border-brand/60 whitespace-nowrap"
                >
                  <Upload className="size-3.5" />
                  Subir archivo
                </button>
                <input
                  type="text"
                  value={licForm.src}
                  onChange={(e) => setLicForm({ ...licForm, src: e.target.value })}
                  placeholder="O pega URL de la imagen…"
                  className="h-9 flex-1 rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                />
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Nombre descriptivo</span>
                <input
                  type="text"
                  required
                  value={licForm.name}
                  onChange={(e) => setLicForm({ ...licForm, name: e.target.value })}
                  placeholder="Ej. Portada campaña verano"
                  className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-sm text-foreground outline-none focus:border-brand"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-medium text-muted-foreground">Proveedor</span>
                  <input
                    type="text"
                    value={licForm.provider}
                    onChange={(e) => setLicForm({ ...licForm, provider: e.target.value })}
                    placeholder="Adobe Stock / Envato…"
                    className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-muted-foreground">Código de licencia</span>
                  <input
                    type="text"
                    value={licForm.licenseCode}
                    onChange={(e) => setLicForm({ ...licForm, licenseCode: e.target.value })}
                    placeholder="LIC-2026-001"
                    className="h-9 w-full rounded-lg border border-border bg-elevated px-3 font-mono text-xs text-foreground outline-none focus:border-brand"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-medium text-muted-foreground">Tipo de uso</span>
                  <select
                    value={licForm.licenseType}
                    onChange={(e) =>
                      setLicForm({
                        ...licForm,
                        licenseType: e.target.value as LicensedAsset["licenseType"],
                      })
                    }
                    className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                  >
                    <option value="comercial">Comercial</option>
                    <option value="editorial">Editorial</option>
                    <option value="exclusiva">Exclusiva</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-muted-foreground">Vencimiento</span>
                  <input
                    type="date"
                    value={licForm.expiresAt}
                    onChange={(e) => setLicForm({ ...licForm, expiresAt: e.target.value })}
                    className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Notas / Atribución</span>
                <textarea
                  rows={2}
                  value={licForm.notes}
                  onChange={(e) => setLicForm({ ...licForm, notes: e.target.value })}
                  placeholder="Restricciones, autor, enlace de factura…"
                  className="w-full rounded-lg border border-border bg-elevated p-2.5 text-xs text-foreground outline-none focus:border-brand"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setLicenseModalOpen(false)}
                className="h-9 rounded-lg border border-border px-4 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-9 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
              >
                Guardar licencia
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
