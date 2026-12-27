import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { SparkMascot, type MascotMood } from "./SparkMascot";

export type CompanionAction = {
  type:
    | "navigate"
    | "create_project"
    | "add_text"
    | "add_shape"
    | "add_link_media"
    | "apply_video_fx"
    | "queue_licensed_image";
  label: string;
  tab?: string;
  title?: string;
  category?: string;
  width?: number;
  height?: number;
  text?: string;
  fontSize?: number;
  color?: string;
  bgEnabled?: boolean;
  bgColor?: string;
  shapeKind?: string;
  url?: string;
  asKind?: string;
  transition?: string;
  effect?: string;
  overlay?: string;
  colorFilter?: string;
  subjects?: string[];
};

export type CoreChatContext = {
  id: string;
  sectionLabel: string;
  shortLabel: string;
  detail: string;
  endpointHint: string;
  suggestedPrompts: string[];
  snapshot?: Record<string, unknown>;
};

type PipelineStage = "dispatching" | "sending" | "awaiting_callback" | "accepted";

type SimulatedRequest = {
  id: string;
  method: "POST";
  endpoint: string;
  callbackUrl: string;
  stage: PipelineStage;
  subjects: string[];
  summaryText: string;
  payload: Record<string, unknown>;
  callbackPayload: Record<string, unknown>;
};

type ChatMessage =
  | {
      id: string;
      kind: "user";
      text: string;
      timestamp: number;
    }
  | {
      id: string;
      kind: "companion";
      text: string;
      actions?: string[];
      error?: boolean;
      timestamp: number;
    }
  | {
      id: string;
      kind: "context";
      label: string;
      timestamp: number;
    }
  | {
      id: string;
      kind: "request";
      request: SimulatedRequest;
      timestamp: number;
    };

function makeMsgId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatClock(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function RequestSimulationCard({ request }: { request: SimulatedRequest }) {
  const [showJson, setShowJson] = useState(false);

  const stageIndex =
    request.stage === "dispatching"
      ? 0
      : request.stage === "sending"
        ? 1
        : request.stage === "awaiting_callback"
          ? 2
          : 3;

  const steps = [
    { label: "Orden recibida por Lumi" },
    { label: `Enviando ${request.method} ${request.endpoint}` },
    { label: `Esperando callback en ${request.callbackUrl}` },
    { label: "202 Accepted · En cola del Banco" },
  ];

  const progressPct =
    request.stage === "dispatching"
      ? 24
      : request.stage === "sending"
        ? 55
        : request.stage === "awaiting_callback"
          ? 84
          : 100;

  return (
    <div className="w-full space-y-2.5 rounded-xl border border-border-strong bg-card p-3 text-xs shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {request.stage === "accepted" ? (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
          ) : (
            <Loader2 className="size-4 shrink-0 animate-spin text-brand" />
          )}
          <span className="truncate font-semibold text-foreground">
            {request.stage === "accepted"
              ? "Solicitud en cola (demo)"
              : "Enviando solicitud al banco…"}
          </span>
        </div>
        <span className="shrink-0 rounded bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          DEMO
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            request.stage === "accepted" ? "bg-emerald-500" : "bg-brand"
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <ul className="space-y-1.5">
        {steps.map((s, idx) => {
          const done = idx < stageIndex || request.stage === "accepted";
          const active = idx === stageIndex && request.stage !== "accepted";
          return (
            <li
              key={s.label}
              className={`flex items-start gap-2 text-[11px] leading-snug ${
                done
                  ? "text-foreground"
                  : active
                    ? "font-medium text-brand"
                    : "text-muted-foreground/55"
              }`}
            >
              <span
                className={`mt-1 size-1.5 shrink-0 rounded-full ${
                  done
                    ? "bg-emerald-500"
                    : active
                      ? "animate-ping bg-brand"
                      : "bg-border-strong"
                }`}
              />
              <span className="break-all">{s.label}</span>
            </li>
          );
        })}
      </ul>

      {request.subjects.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 pt-0.5">
          {request.subjects.map((subj) => (
            <span
              key={subj}
              className="rounded-md border border-border bg-elevated px-2 py-0.5 text-[10px] font-medium text-foreground"
            >
              {subj}
            </span>
          ))}
        </div>
      )}

      {request.stage === "accepted" && (
        <p className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-2.5 text-[11px] leading-relaxed text-foreground">
          {request.summaryText}
        </p>
      )}

      <button
        type="button"
        onClick={() => setShowJson((v) => !v)}
        className="flex w-full items-center justify-between rounded-md border border-border bg-elevated/70 px-2.5 py-1.5 text-[10px] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <span>Ver payload y callback</span>
        {showJson ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
      </button>

      {showJson && (
        <div className="space-y-2 rounded-lg border border-border bg-stage p-2.5 font-mono text-[10px] leading-relaxed text-foreground/90">
          <div>
            <div className="mb-1 text-[9px] font-semibold uppercase tracking-wider text-brand">
              → Request ({request.method} {request.endpoint})
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all">
              {JSON.stringify(request.payload, null, 2)}
            </pre>
          </div>
          <div className="border-t border-border pt-2">
            <div className="mb-1 text-[9px] font-semibold uppercase tracking-wider text-emerald-500">
              ← Callback ({request.callbackUrl})
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all">
              {JSON.stringify(request.callbackPayload, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export function CoreChatBubble({
  context,
  onExecuteAction,
  onNotify,
}: {
  context: CoreChatContext;
  onExecuteAction?: (action: CompanionAction) => string | void;
  onNotify?: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mood, setMood] = useState<MascotMood>("idle");
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: makeMsgId(),
      kind: "companion",
      text: `¡Hola! Soy Lumi, tu compañero de Spark Studio. Estoy en "${context.sectionLabel}". Pídeme en lenguaje natural cualquier cosa: crear un reel o post, añadir un enlace, abrir plantillas, aplicar efectos o resolver dudas de diseño.`,
      timestamp: Date.now(),
    },
  ]);

  const prevContextIdRef = useRef(context.id);
  const timersRef = useRef<number[]>([]);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (prevContextIdRef.current !== context.id) {
      prevContextIdRef.current = context.id;
      setMessages((prev) => [
        ...prev,
        {
          id: makeMsgId(),
          kind: "context",
          label: `Ahora estás en ${context.sectionLabel}`,
          timestamp: Date.now(),
        },
      ]);
      if (!open) setUnread(true);
    }
  }, [context.id, context.sectionLabel, open]);

  useEffect(() => {
    if (open) {
      setUnread(false);
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, busy]);

  const pulseHappy = () => {
    setMood("happy");
    const t = window.setTimeout(() => setMood("idle"), 2600);
    timersRef.current.push(t);
  };

  const advanceRequestStage = (msgId: string, stage: PipelineStage) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.kind === "request"
          ? { ...m, request: { ...m.request, stage } }
          : m
      )
    );
  };

  const enqueueLicensedImageDemo = (subjects: string[]) => {
    const now = Date.now();
    const reqId = `req_${Math.random().toString(36).slice(2, 10)}`;
    const list = subjects.length > 0 ? subjects : ["Imágenes solicitadas"];
    const reqMsgId = makeMsgId();
    const requestMsg: ChatMessage = {
      id: reqMsgId,
      kind: "request",
      timestamp: now,
      request: {
        id: reqId,
        method: "POST",
        endpoint: "/api/media-hub/licensed-search",
        callbackUrl: "/api/callbacks/media-bank",
        stage: "dispatching",
        subjects: list,
        summaryText: `Petición enviada al servicio de imágenes con licencia para: ${list.join(", ")}. Pronto habrá resultados en Banco → Licenciadas. (Solo demostración).`,
        payload: {
          requestId: reqId,
          originContext: context.id,
          action: "fetch_licensed_images",
          subjects: list,
          licenseFilter: ["editorial", "comercial"],
          callbackUrl: "/api/callbacks/media-bank",
          demoMode: true,
        },
        callbackPayload: {
          requestId: reqId,
          status: "queued",
          httpCode: 202,
          matchedSubjects: list,
          message: "Pronto habrá resultados disponibles en el Banco de imágenes.",
          receivedAt: new Date(now + 3100).toISOString(),
        },
      },
    };
    setMessages((prev) => [...prev, requestMsg]);
    const t1 = window.setTimeout(() => advanceRequestStage(reqMsgId, "sending"), 650);
    const t2 = window.setTimeout(() => advanceRequestStage(reqMsgId, "awaiting_callback"), 1750);
    const t3 = window.setTimeout(() => {
      advanceRequestStage(reqMsgId, "accepted");
      onNotify?.("Callback demo recibido: pronto habrá resultados en el Banco.");
    }, 3000);
    timersRef.current.push(t1, t2, t3);
  };

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || busy) return;
    if (!rawText) setInput("");

    const userMsg: ChatMessage = {
      id: makeMsgId(),
      kind: "user",
      text,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setBusy(true);
    setMood("thinking");

    const historyPayload = messages
      .filter((m): m is Extract<ChatMessage, { kind: "user" | "companion" }> =>
        m.kind === "user" || (m.kind === "companion" && !m.error)
      )
      .slice(-8)
      .map((m) => ({
        role: m.kind === "user" ? "user" : "assistant",
        text: m.text,
      }));

    try {
      const res = await fetch("/api/ai/companion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
          context: {
            sectionId: context.id,
            sectionLabel: context.sectionLabel,
            detail: context.detail,
            ...(context.snapshot || {}),
          },
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        mood?: MascotMood;
        actions?: CompanionAction[];
        error?: string;
      };

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: makeMsgId(),
            kind: "companion",
            text: data.error || "No pude conectar con Lumi en este momento. Intenta de nuevo.",
            error: true,
            timestamp: Date.now(),
          },
        ]);
        setMood("idle");
        return;
      }

      const appliedLabels: string[] = [];
      let queuedSubjects: string[] | null = null;
      if (Array.isArray(data.actions)) {
        for (const action of data.actions) {
          if (action.type === "queue_licensed_image") {
            queuedSubjects = action.subjects || [];
            appliedLabels.push(action.label || "Búsqueda con licencia en cola");
          } else if (onExecuteAction) {
            const feedback = onExecuteAction(action);
            appliedLabels.push(feedback || action.label);
          }
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: makeMsgId(),
          kind: "companion",
          text: data.reply || "¡Listo!",
          actions: appliedLabels.length > 0 ? appliedLabels : undefined,
          timestamp: Date.now(),
        },
      ]);

      if (queuedSubjects) {
        enqueueLicensedImageDemo(queuedSubjects);
      }

      if (appliedLabels.length > 0 || data.mood === "happy") {
        pulseHappy();
      } else {
        setMood("idle");
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: makeMsgId(),
          kind: "companion",
          text: "Hubo un error de red al hablar con Lumi. Revisa tu conexión e intenta otra vez.",
          error: true,
          timestamp: Date.now(),
        },
      ]);
      setMood("idle");
    } finally {
      setBusy(false);
    }
  };

  const handleClear = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setMood("idle");
    setMessages([
      {
        id: makeMsgId(),
        kind: "companion",
        text: `¡Listo! Empezamos de cero en "${context.sectionLabel}". ¿Qué creamos hoy?`,
        timestamp: Date.now(),
      },
    ]);
  };

  return (
    <div className="fixed right-5 bottom-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <section
          aria-label="Chat con Lumi"
          className="flex h-[min(560px,calc(100vh-8rem))] w-[min(410px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border-strong bg-panel shadow-2xl"
        >
          {/* Header with Lumi mascot & live context */}
          <header className="shrink-0 border-b border-border bg-card px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <SparkMascot mood={mood} size={36} unread={unread} className="-my-1 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="truncate text-sm font-bold text-foreground">Lumi</h2>
                    <span className="inline-flex items-center gap-1 rounded bg-sun/20 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-sun">
                      <Sparkles className="size-2.5" />
                      {mood === "thinking" ? "Pensando…" : "En vivo"}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {context.sectionLabel} · {context.detail}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={handleClear}
                  title="Reiniciar conversación"
                  className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
                >
                  <Trash2 className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  title="Minimizar"
                  className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
          </header>

          {/* Conversation */}
          <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
            {messages.map((msg) => {
              if (msg.kind === "context") {
                return (
                  <div key={msg.id} className="flex justify-center py-0.5">
                    <span className="rounded-full border border-border bg-elevated/70 px-3 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {msg.label}
                    </span>
                  </div>
                );
              }
              if (msg.kind === "user") {
                return (
                  <div key={msg.id} className="flex flex-col items-end gap-0.5">
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-3.5 py-2 text-xs leading-relaxed text-brand-foreground shadow-sm">
                      {msg.text}
                    </div>
                    <span className="pr-1 font-mono text-[9px] text-muted-foreground">
                      {formatClock(msg.timestamp)}
                    </span>
                  </div>
                );
              }
              if (msg.kind === "companion") {
                return (
                  <div key={msg.id} className="flex flex-col items-start gap-1">
                    <div
                      className={`max-w-[92%] space-y-2 rounded-2xl rounded-bl-sm border px-3.5 py-2.5 text-xs leading-relaxed ${
                        msg.error
                          ? "border-danger/35 bg-danger/10 text-danger"
                          : "border-border bg-card text-foreground"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      {msg.actions && msg.actions.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {msg.actions.map((label, i) => (
                            <span
                              key={`${msg.id}-act-${i}`}
                              className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400"
                            >
                              <CheckCircle2 className="size-3" />
                              {label}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="pl-1 font-mono text-[9px] text-muted-foreground">
                      Lumi · {formatClock(msg.timestamp)}
                    </span>
                  </div>
                );
              }
              return (
                <div key={msg.id} className="flex flex-col items-start gap-0.5">
                  <RequestSimulationCard request={msg.request} />
                  <span className="pl-1 font-mono text-[9px] text-muted-foreground">
                    Lumi · {formatClock(msg.timestamp)}
                  </span>
                </div>
              );
            })}

            {busy && (
              <div className="flex items-center gap-2 pl-1 text-[11px] text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin text-sun" />
                <span>Lumi está pensando…</span>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Suggested natural-language prompts */}
          <div className="shrink-0 border-t border-border bg-card/60 px-3 pt-2">
            <div className="flex gap-1.5 overflow-x-auto pb-2">
              {context.suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSend(prompt)}
                  className="shrink-0 rounded-full border border-border bg-elevated px-2.5 py-1 text-[10px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-brand/60 hover:text-brand disabled:opacity-45"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="flex shrink-0 items-center gap-2 border-t border-border bg-card p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={busy}
              placeholder={`Pídele cualquier cosa a Lumi…`}
              className="h-9 flex-1 rounded-lg border border-border bg-elevated px-3 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-brand disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || busy}
              aria-label="Enviar mensaje a Lumi"
              className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-40"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            </button>
          </form>
        </section>
      )}

      {/* Floating Pokémon-like Companion Toggle with soft light sparkles */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Cerrar chat con Lumi" : "Hablar con Lumi"}
        title={`Lumi · ${context.shortLabel}`}
        className="group relative flex cursor-pointer items-center justify-center bg-transparent p-0 transition-transform duration-200 hover:scale-105 focus:outline-none active:scale-95"
      >
        <SparkMascot mood={open ? (busy ? "thinking" : mood) : mood} size={74} unread={unread} />
        {unread && !open && (
          <span
            aria-hidden="true"
            className="absolute top-3 right-1 size-2.5 animate-ping rounded-full bg-sun"
          />
        )}
        <span className="pointer-events-none absolute -top-2 right-full mr-2 hidden whitespace-nowrap rounded-lg border border-border-strong bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-lg group-hover:block">
          {open ? "Cerrar Lumi" : `Lumi · ${context.shortLabel}`}
        </span>
      </button>
    </div>
  );
}
