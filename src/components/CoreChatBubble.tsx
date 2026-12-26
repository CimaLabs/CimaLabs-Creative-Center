import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Loader2,
  Radio,
  Send,
  Trash2,
  X,
} from "lucide-react";

export type CoreChatContext = {
  id: string;
  sectionLabel: string;
  shortLabel: string;
  detail: string;
  endpointHint: string;
  suggestedPrompts: string[];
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
  isImageBank: boolean;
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
      kind: "core";
      text: string;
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

function titleCaseEntity(raw: string): string {
  return raw
    .trim()
    .replace(/[.!?¿¡]+$/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (["de", "del", "la", "las", "los"].includes(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function extractRequestedSubjects(text: string): string[] {
  const normalized = text.trim();
  // Try matching phrases like "incluye en el banco de imagenes a X o Y"
  const afterPrep =
    normalized.match(
      /(?:incluye|agrega|añade|busca|trae|consigue|incorpora).*?(?:\s+a\s+|\s+de\s+|\s+sobre\s+)(.+)$/i
    ) ||
    normalized.match(/\b(?:a|sobre|de)\s+([a-záéíóúñü0-9].+)$/i);

  const rawSegment = afterPrep ? afterPrep[1] : normalized;
  const cleaned = rawSegment
    .replace(/\ben el banco(?: de im[aá]genes)?\b/gi, "")
    .replace(/\bcon licencia(?: para uso| comercial| editorial)?\b/gi, "")
    .replace(/\bpor favor\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return [];

  const parts = cleaned
    .split(/\s+(?:o|y)\s+|,/i)
    .map(titleCaseEntity)
    .filter((p) => p.length >= 2);

  return parts.length > 0 ? parts.slice(0, 5) : [titleCaseEntity(cleaned)];
}

function isImageBankIntent(text: string, contextId: string): boolean {
  const lower = text.toLowerCase();
  if (
    lower.includes("banco") ||
    lower.includes("imagen") ||
    lower.includes("imágen") ||
    lower.includes("foto") ||
    lower.includes("licencia") ||
    lower.includes("incluye") ||
    lower.includes("papa") ||
    lower.includes("uribe")
  ) {
    return true;
  }
  return contextId === "banco" && (lower.includes("agrega") || lower.includes("trae") || lower.includes("busca"));
}

function formatClock(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function RequestSimulationCard({
  request,
}: {
  request: SimulatedRequest;
}) {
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
    { label: "Orden recibida en Núcleo Central" },
    { label: `Enviando ${request.method} ${request.endpoint}` },
    { label: `Esperando callback en ${request.callbackUrl}` },
    { label: "202 Accepted · En cola de procesamiento" },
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
        <div className="flex items-center gap-2 min-w-0">
          {request.stage === "accepted" ? (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
          ) : (
            <Loader2 className="size-4 shrink-0 animate-spin text-brand" />
          )}
          <span className="truncate font-semibold text-foreground">
            {request.stage === "accepted"
              ? "Solicitud aceptada (demo)"
              : "Ejecutando petición API…"}
          </span>
        </div>
        <span className="shrink-0 rounded bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          DEMO
        </span>
      </div>

      {/* Animated progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            request.stage === "accepted" ? "bg-emerald-500" : "bg-brand"
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Pipeline steps */}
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

      {/* Expandable JSON payload + callback inspector */}
      <button
        type="button"
        onClick={() => setShowJson((v) => !v)}
        className="flex w-full items-center justify-between rounded-md border border-border bg-elevated/70 px-2.5 py-1.5 text-[10px] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <span>Ver payload y callback simulados</span>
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
              ← Callback simulado ({request.callbackUrl})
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
  onNotify,
}: {
  context: CoreChatContext;
  onNotify?: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: makeMsgId(),
      kind: "core",
      text: `Conectado al Núcleo Central en modo demostración. Estoy viendo que estás en "${context.sectionLabel}". Puedes pedirme acciones como: "Incluye en el banco de imágenes a Álvaro Uribe o el Papa" para visualizar el flujo de petición API y callbacks.`,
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
          label: `Contexto actualizado → ${context.sectionLabel}`,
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
  }, [messages, open]);

  const advanceRequestStage = (msgId: string, stage: PipelineStage) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.kind === "request"
          ? { ...m, request: { ...m.request, stage } }
          : m
      )
    );
  };

  const handleSend = (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text) return;
    if (!rawText) setInput("");

    const now = Date.now();
    const userMsg: ChatMessage = {
      id: makeMsgId(),
      kind: "user",
      text,
      timestamp: now,
    };

    const isImgBank = isImageBankIntent(text, context.id);
    const reqId = `req_${Math.random().toString(36).slice(2, 10)}`;
    const subjects = isImgBank ? extractRequestedSubjects(text) : [];
    const endpoint = isImgBank ? "/api/media-hub/licensed-search" : context.endpointHint;
    const callbackUrl = isImgBank
      ? "/api/callbacks/media-bank"
      : `/api/callbacks/${context.id}`;

    const subjectLabel =
      subjects.length > 0 ? subjects.join(", ") : "la solicitud indicada";

    const payload: Record<string, unknown> = isImgBank
      ? {
          requestId: reqId,
          originContext: context.id,
          section: context.sectionLabel,
          action: "fetch_licensed_images",
          subjects: subjects.length > 0 ? subjects : [text],
          licenseFilter: ["editorial", "comercial"],
          destination: "banco/licenciadas",
          callbackUrl,
          demoMode: true,
        }
      : {
          requestId: reqId,
          originContext: context.id,
          section: context.sectionLabel,
          command: text,
          callbackUrl,
          demoMode: true,
        };

    const callbackPayload: Record<string, unknown> = isImgBank
      ? {
          requestId: reqId,
          status: "queued",
          httpCode: 202,
          provider: "media-licensing-bridge (simulado)",
          matchedSubjects: subjects.length > 0 ? subjects : [text],
          message: "Pronto habrá resultados disponibles en el Banco de imágenes.",
          eta: "próximamente",
          receivedAt: new Date(now + 3400).toISOString(),
        }
      : {
          requestId: reqId,
          status: "queued",
          httpCode: 202,
          context: context.sectionLabel,
          message: "Orden recibida por el Núcleo Central. Pronto habrá resultados.",
          receivedAt: new Date(now + 3400).toISOString(),
        };

    const summaryText = isImgBank
      ? `Petición enviada al servicio de imágenes con licencia para: ${subjectLabel}. Pronto habrá resultados disponibles en tu sección Banco → Licenciadas. (Solo demostración, sin conexión real).`
      : `El Núcleo Central recibió tu orden desde "${context.sectionLabel}" y dejó la petición en cola. Pronto habrá resultados en esta misma conversación. (Solo demostración, sin conexión real).`;

    const reqMsgId = makeMsgId();
    const requestMsg: ChatMessage = {
      id: reqMsgId,
      kind: "request",
      timestamp: now + 50,
      request: {
        id: reqId,
        method: "POST",
        endpoint,
        callbackUrl,
        stage: "dispatching",
        subjects,
        summaryText,
        payload,
        callbackPayload,
        isImageBank: isImgBank,
      },
    };

    setMessages((prev) => [...prev, userMsg, requestMsg]);

    // Simulated async API & callback lifecycle (no real network calls)
    const t1 = window.setTimeout(() => advanceRequestStage(reqMsgId, "sending"), 700);
    const t2 = window.setTimeout(() => advanceRequestStage(reqMsgId, "awaiting_callback"), 1950);
    const t3 = window.setTimeout(() => {
      advanceRequestStage(reqMsgId, "accepted");
      onNotify?.(
        isImgBank
          ? "Callback demo recibido: pronto habrá resultados en el Banco."
          : "Callback demo recibido por el Núcleo Central."
      );
    }, 3300);

    timersRef.current.push(t1, t2, t3);
  };

  const handleClear = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setMessages([
      {
        id: makeMsgId(),
        kind: "core",
        text: `Conversación reiniciada. Núcleo Central sincronizado con "${context.sectionLabel}".`,
        timestamp: Date.now(),
      },
    ]);
  };

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="Chat con Núcleo Central"
          className="flex h-[min(560px,calc(100vh-5.5rem))] w-[min(410px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border-strong bg-panel shadow-2xl"
        >
          {/* Header with active context */}
          <header className="shrink-0 border-b border-border bg-card px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-sm">
                  <Cpu className="size-4" />
                  <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-card bg-emerald-500" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="truncate text-sm font-bold text-foreground">
                      Núcleo Central
                    </h2>
                    <span className="rounded bg-sun/20 px-1.5 py-0.5 text-[9px] font-semibold text-sun uppercase">
                      Demo
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-muted-foreground">
                    Simulación de mensajes y callbacks
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleClear}
                  title="Limpiar conversación"
                  className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
                >
                  <Trash2 className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  title="Minimizar chat"
                  className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Contextual awareness strip */}
            <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-border bg-elevated/80 px-2.5 py-1.5 text-[11px]">
              <Radio className="size-3.5 shrink-0 text-brand" />
              <div className="min-w-0 truncate">
                <span className="font-semibold text-foreground">{context.sectionLabel}</span>
                <span className="mx-1.5 text-muted-foreground">·</span>
                <span className="text-muted-foreground">{context.detail}</span>
              </div>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
            {messages.map((msg) => {
              if (msg.kind === "context") {
                return (
                  <div key={msg.id} className="flex justify-center py-1">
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
              if (msg.kind === "core") {
                return (
                  <div key={msg.id} className="flex flex-col items-start gap-0.5">
                    <div className="max-w-[90%] rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2.5 text-xs leading-relaxed text-foreground">
                      {msg.text}
                    </div>
                    <span className="pl-1 font-mono text-[9px] text-muted-foreground">
                      Núcleo · {formatClock(msg.timestamp)}
                    </span>
                  </div>
                );
              }
              return (
                <div key={msg.id} className="flex flex-col items-start gap-0.5">
                  <RequestSimulationCard request={msg.request} />
                  <span className="pl-1 font-mono text-[9px] text-muted-foreground">
                    Núcleo · {formatClock(msg.timestamp)}
                  </span>
                </div>
              );
            })}
            <div ref={scrollEndRef} />
          </div>

          {/* Contextual suggested prompts */}
          <div className="shrink-0 border-t border-border bg-card/60 px-3 pt-2">
            <div className="flex gap-1.5 overflow-x-auto pb-2">
              {context.suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="shrink-0 rounded-full border border-border bg-elevated px-2.5 py-1 text-[10px] font-medium text-foreground transition-colors hover:border-brand/60 hover:text-brand whitespace-nowrap"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex shrink-0 items-center gap-2 border-t border-border bg-card p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Escribe una orden para ${context.shortLabel}…`}
              className="h-9 flex-1 rounded-lg border border-border bg-elevated px-3 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-brand"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Enviar mensaje"
              className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-40"
            >
              <Send className="size-4" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Toggle Bubble */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Cerrar chat del Núcleo Central" : "Abrir chat del Núcleo Central"}
        className="group relative flex h-12 items-center gap-2.5 rounded-full border border-border-strong bg-card pr-4 pl-3 text-xs font-semibold text-foreground shadow-xl transition-all hover:border-brand hover:bg-elevated"
      >
        <span className="relative flex size-7 items-center justify-center rounded-full bg-brand text-brand-foreground">
          {open ? <X className="size-4" /> : <Cpu className="size-4" />}
          {!open && (
            <span
              className={`absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card ${
                unread ? "animate-ping bg-sun" : "bg-emerald-500"
              }`}
            />
          )}
        </span>
        <span className="flex flex-col items-start leading-tight">
          <span>Núcleo</span>
          <span className="text-[10px] font-normal text-muted-foreground">
            {context.shortLabel}
          </span>
        </span>
      </button>
    </div>
  );
}
