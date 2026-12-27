import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AudioLines,
  Bot,
  Check,
  Database,
  Download,
  Film,
  Loader2,
  Mic,
  MicOff,
  Music,
  Play,
  Plus,
  Send,
  Sliders,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Users,
  Volume2,
  Wand2,
  Waves,
} from "lucide-react";
import {
  getMediaBlob,
  listMediaAssets,
  loadAudioAgents,
  loadVoiceProfiles,
  probeAudioFile,
  saveAudioAgents,
  saveMediaBlob,
  saveVoiceProfiles,
} from "@/src/lib/storage";
import {
  makeBlankScene,
  makeText,
  newId,
  type AudioAgent,
  type GeminiVoiceId,
  type MediaAsset,
  type StudioProject,
  type VoiceProfile,
} from "@/src/lib/types";

type AudioSubTab = "tts" | "voices" | "tools" | "agents";

type AudioArtifact = {
  blob: Blob;
  url: string;
  name: string;
  duration: number;
  savedAssetId?: string;
};

type DialogueLine = {
  id: string;
  speaker: string;
  voice: GeminiVoiceId;
  style: string;
  text: string;
};

type AgentMessage = {
  id: string;
  role: "user" | "agent";
  text: string;
  audioUrl?: string;
  audioBlob?: Blob;
  duration?: number;
};

const BASE_GEMINI_VOICES: Array<{ id: GeminiVoiceId; label: string; hint: string }> = [
  { id: "Kore", label: "Kore", hint: "Femenina · Clara y editorial" },
  { id: "Zephyr", label: "Zephyr", hint: "Femenina · Cálida y conversacional" },
  { id: "Puck", label: "Puck", hint: "Masculina · Enérgica y juvenil" },
  { id: "Fenrir", label: "Fenrir", hint: "Masculina · Comercial y firme" },
  { id: "Charon", label: "Charon", hint: "Masculina · Grave y cinematográfica" },
];

const QUICK_TTS_SCRIPTS = [
  {
    label: "Hook Dropshipping",
    text: "<breath> Si todavía pierdes tiempo editando tus videos uno por uno, presta atención a esto. En menos de treinta segundos puedes transformar cualquier producto en un anuncio listo para vender.",
  },
  {
    label: "Noticia Express",
    text: "Última hora en tecnología y diseño digital. Nuevas herramientas permiten producir contenido audiovisual completo con voces naturales y automatización directa desde el navegador.",
  },
  {
    label: "Review Producto",
    text: "Lo probé durante siete días seguidos y este es el veredicto real. La calidad de construcción sorprende desde el primer segundo, y el detalle clave está en la batería.",
  },
];

const SFX_PRESETS = [
  { id: "whoosh", label: "Whoosh Transición", desc: "Barrido limpio para cambios de escena" },
  { id: "subdrop", label: "Impacto Sub-Bass", desc: "Golpe grave para títulos o hooks" },
  { id: "riser", label: "Riser Suspenso", desc: "Subida de tensión progresiva" },
  { id: "pop", label: "UI / Pop Notificación", desc: "Doble clic brillante tipo app" },
  { id: "bell", label: "Campana Editorial", desc: "Tono armónico para destacar datos" },
  { id: "glitch", label: "Glitch Digital", desc: "Textura tech para cortes rápidos" },
  { id: "ambient", label: "Cama Ambiente Suave", desc: "Ruido marrón cálido de fondo" },
];

function base64ToBlob(base64: string, mimeType = "audio/wav"): Blob {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export function AudioToolsTab({
  onCreateProject,
  onOpenAssetsTab,
  onNotify,
}: {
  onCreateProject: (project: StudioProject) => void;
  onOpenAssetsTab: () => void;
  onNotify: (msg: string) => void;
}) {
  const [subTab, setSubTab] = useState<AudioSubTab>("tts");
  const [voices, setVoices] = useState<VoiceProfile[]>(() => loadVoiceProfiles());
  const [agents, setAgents] = useState<AudioAgent[]>(() => loadAudioAgents());
  const [assets, setAssets] = useState<MediaAsset[]>([]);

  const reloadAssets = useCallback(() => {
    listMediaAssets()
      .then(setAssets)
      .catch(() => setAssets([]));
  }, []);

  useEffect(() => {
    reloadAssets();
  }, [reloadAssets]);

  const audioAndVideoAssets = useMemo(
    () => assets.filter((a) => a.kind === "audio" || a.kind === "video"),
    [assets]
  );

  // ================= 1. TTS & DIALOGUE STATE =================
  const [ttsMode, setTtsMode] = useState<"single" | "dialogue">("single");
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(voices[0]?.id || "voice-kore-news");
  const [ttsText, setTtsText] = useState(
    "Bienvenidos a Spark Studio. Hoy convertimos tus ideas en historias con voz real de estudio."
  );
  const [ttsStyleOverride, setTtsStyleOverride] = useState("");
  const [ttsSpeed, setTtsSpeed] = useState(1);
  const [ttsPitch, setTtsPitch] = useState(0);
  const [ttsWarmth, setTtsWarmth] = useState(true);
  const [ttsNormalize, setTtsNormalize] = useState(true);
  const [ttsBusy, setTtsBusy] = useState(false);
  const [ttsArtifact, setTtsArtifact] = useState<AudioArtifact | null>(null);

  const [dialogueLines, setDialogueLines] = useState<DialogueLine[]>([
    {
      id: newId(),
      speaker: "Mateo",
      voice: "Puck",
      style: "Enthusiastic young creator hosting a podcast",
      text: "¡Bienvenidos de vuelta! <breath> Hoy analizamos cómo escalar creativos con voces IA.",
    },
    {
      id: newId(),
      speaker: "Camila",
      voice: "Zephyr",
      style: "Warm articulate co-host",
      text: "Así es, |yeah| la clave está en sonar cercano y natural desde el primer segundo.",
    },
  ]);

  const selectedVoice = useMemo(
    () => voices.find((v) => v.id === selectedVoiceId) || voices[0],
    [voices, selectedVoiceId]
  );

  useEffect(() => {
    if (selectedVoice) {
      setTtsSpeed(selectedVoice.speed);
      setTtsPitch(selectedVoice.pitchSemitones);
      setTtsWarmth(selectedVoice.warmth);
    }
  }, [selectedVoice]);

  // ================= 2. VOICE DESIGN STATE =================
  const [previewingVoiceId, setPreviewingVoiceId] = useState<string | null>(null);
  const [previewAudioUrl, setPreviewAudioUrl] = useState<string>("");
  const [vdName, setVdName] = useState("");
  const [vdDesc, setVdDesc] = useState("");
  const [vdCategory, setVdCategory] = useState<VoiceProfile["category"]>("comercial");
  const [vdBaseVoice, setVdBaseVoice] = useState<GeminiVoiceId>("Kore");
  const [vdLanguage, setVdLanguage] = useState("es-ES");
  const [vdStylePrompt, setVdStylePrompt] = useState(
    "Confident warm Spanish studio voice, natural breathing, crystal clear articulation"
  );
  const [vdSpeed, setVdSpeed] = useState(1);
  const [vdPitch, setVdPitch] = useState(0);
  const [vdWarmth, setVdWarmth] = useState(true);

  // ================= 3. AUDIO PROCESSING & SFX STATE =================
  const [audioToolKind, setAudioToolKind] = useState<"isolate" | "changer" | "enhance" | "sfx">(
    "isolate"
  );
  const [toolSourceMode, setToolSourceMode] = useState<"asset" | "file" | "mic">("asset");
  const [toolAssetId, setToolAssetId] = useState("");
  const [toolFile, setToolFile] = useState<File | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string>("");
  const [isRecordingTool, setIsRecordingTool] = useState(false);
  const [changerPreset, setChangerPreset] = useState<
    "deep" | "bright" | "radio" | "cinema" | "telephone"
  >("deep");
  const [toolFormat, setToolFormat] = useState<"wav" | "mp3">("wav");
  const [toolFadeIn, setToolFadeIn] = useState(0);
  const [toolFadeOut, setToolFadeOut] = useState(0.2);
  const [sfxPreset, setSfxPreset] = useState("whoosh");
  const [sfxDuration, setSfxDuration] = useState(2);
  const [toolBusy, setToolBusy] = useState(false);
  const [toolArtifact, setToolArtifact] = useState<AudioArtifact | null>(null);

  // ================= 4. VOICE AGENTS STATE =================
  const [selectedAgentId, setSelectedAgentId] = useState<string>(agents[0]?.id || "");
  const selectedAgent = useMemo(
    () => agents.find((a) => a.id === selectedAgentId) || agents[0] || null,
    [agents, selectedAgentId]
  );
  const [agentMessages, setAgentMessages] = useState<AgentMessage[]>([]);
  const [agentInput, setAgentInput] = useState("");
  const [agentSpeakReply, setAgentSpeakReply] = useState(true);
  const [agentBusy, setAgentBusy] = useState(false);
  const [agentRecording, setAgentRecording] = useState(false);
  const [editingAgentForm, setEditingAgentForm] = useState<AudioAgent | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<BlobPart[]>([]);
  const agentAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (selectedAgent) {
      setAgentMessages([
        {
          id: newId(),
          role: "agent",
          text: selectedAgent.firstMessage,
        },
      ]);
      setEditingAgentForm({ ...selectedAgent });
    }
  }, [selectedAgentId]);

  const saveArtifactToAssets = async (
    artifact: AudioArtifact,
    setter: (updater: (prev: AudioArtifact | null) => AudioArtifact | null) => void
  ) => {
    if (artifact.savedAssetId) {
      onNotify("Este audio ya está guardado en tu Biblioteca de Assets.");
      return;
    }
    try {
      const { asset } = await saveMediaBlob(artifact.blob, {
        name: artifact.name,
        kind: "audio",
        mimeType: artifact.blob.type || "audio/wav",
        duration: artifact.duration,
      });
      setter((prev) => (prev ? { ...prev, savedAssetId: asset.id } : null));
      reloadAssets();
      onNotify(`Audio guardado en Biblioteca de Assets: ${asset.name}`);
    } catch {
      onNotify("No se pudo guardar el audio en Assets.");
    }
  };

  const openAudioInVideoEditor = async (artifact: AudioArtifact, titleHint?: string) => {
    try {
      let assetId = artifact.savedAssetId;
      if (!assetId) {
        const { asset } = await saveMediaBlob(artifact.blob, {
          name: artifact.name,
          kind: "audio",
          mimeType: artifact.blob.type || "audio/wav",
          duration: artifact.duration,
        });
        assetId = asset.id;
        reloadAssets();
      }
      const dur = Math.max(4, Math.min(30, Math.round(artifact.duration || 6)));
      const scene = makeBlankScene({ kind: "solid", color: "#121318" }, dur);
      scene.elements.push(
        makeText({
          text: titleHint || artifact.name.replace(/\.[^.]+$/, ""),
          x: 90,
          y: 780,
          w: 900,
          h: 280,
          fontSize: 64,
          color: "#FFFFFF",
          align: "center",
          fontWeight: 700,
        })
      );
      const now = Date.now();
      onCreateProject({
        id: newId(),
        title: titleHint || artifact.name.replace(/\.[^.]+$/, "") || "Reel con Voz IA",
        category: "video",
        width: 1080,
        height: 1920,
        createdAt: now,
        updatedAt: now,
        scenes: [scene],
        audioTracks: [
          {
            id: newId(),
            name: artifact.name,
            src: `indexeddb://${assetId}`,
            startTime: 0,
            duration: artifact.duration || dur,
            mediaDuration: artifact.duration || dur,
            volume: 1,
            fadeIn: 0.05,
            fadeOut: 0.3,
            muted: false,
          },
        ],
      });
    } catch {
      onNotify("No se pudo abrir el audio en el editor de video.");
    }
  };

  // ================= TTS HANDLER =================
  const handleGenerateTts = async (e: React.FormEvent) => {
    e.preventDefault();
    setTtsBusy(true);
    try {
      const payload =
        ttsMode === "dialogue"
          ? {
              mode: "dialogue",
              dialogueLines: dialogueLines.map((l) => ({
                speaker: l.speaker,
                voice: l.voice,
                style: l.style,
                text: l.text,
              })),
              warmth: ttsWarmth,
              normalize: ttsNormalize,
            }
          : {
              mode: "single",
              text: ttsText,
              voice: selectedVoice?.baseVoice || "Kore",
              language: selectedVoice?.language || "es-ES",
              stylePrompt: ttsStyleOverride.trim() || selectedVoice?.stylePrompt || "",
              speed: ttsSpeed,
              pitchSemitones: ttsPitch,
              warmth: ttsWarmth,
              normalize: ttsNormalize,
            };

      const res = await fetch("/api/audio-tools/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error generando la voz.");

      const blob = base64ToBlob(data.audioBase64, data.mimeType || "audio/wav");
      const url = URL.createObjectURL(blob);
      setTtsArtifact({
        blob,
        url,
        name:
          ttsMode === "dialogue"
            ? `dialogo-${Date.now()}.wav`
            : `${(selectedVoice?.name || "voz").split(" ")[0].toLowerCase()}-${Date.now()}.wav`,
        duration: Number(data.duration) || 4,
      });
      onNotify("Voz generada con éxito.");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "No se pudo generar la voz.");
    } finally {
      setTtsBusy(false);
    }
  };

  // ================= VOICE DESIGN HANDLERS =================
  const handlePreviewVoice = async (voice: VoiceProfile) => {
    setPreviewingVoiceId(voice.id);
    try {
      const res = await fetch("/api/audio-tools/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "single",
          text: `Hola, soy ${voice.name.split("·")[0].trim()}. Así suena mi voz lista para tus videos y proyectos en Spark Studio.`,
          voice: voice.baseVoice,
          language: voice.language,
          stylePrompt: voice.stylePrompt,
          speed: voice.speed,
          pitchSemitones: voice.pitchSemitones,
          warmth: voice.warmth,
          normalize: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo reproducir la muestra.");
      const blob = base64ToBlob(data.audioBase64, data.mimeType || "audio/wav");
      const url = URL.createObjectURL(blob);
      setPreviewAudioUrl(url);
      const aud = new Audio(url);
      aud.play().catch(() => {});
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Error previsualizando voz.");
    } finally {
      setPreviewingVoiceId(null);
    }
  };

  const handleSaveDesignedVoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vdName.trim()) {
      onNotify("Asigna un nombre a tu nueva voz.");
      return;
    }
    const created: VoiceProfile = {
      id: newId(),
      name: vdName.trim(),
      description: vdDesc.trim() || "Voz personalizada diseñada en Audio Tools",
      category: vdCategory,
      baseVoice: vdBaseVoice,
      language: vdLanguage,
      stylePrompt: vdStylePrompt.trim() || "Natural studio voice",
      speed: vdSpeed,
      pitchSemitones: vdPitch,
      warmth: vdWarmth,
      isCustom: true,
      createdAt: Date.now(),
    };
    const next = [created, ...voices];
    setVoices(next);
    saveVoiceProfiles(next);
    setSelectedVoiceId(created.id);
    setVdName("");
    setVdDesc("");
    onNotify(`Voz "${created.name}" guardada en tu biblioteca.`);
  };

  const handleDeleteVoice = (id: string) => {
    const next = voices.filter((v) => v.id !== id);
    setVoices(next);
    saveVoiceProfiles(next);
    if (selectedVoiceId === id && next[0]) {
      setSelectedVoiceId(next[0].id);
    }
    onNotify("Voz eliminada.");
  };

  // ================= AUDIO TOOLS & MIC RECORDER HANDLERS =================
  const toggleMicRecordTool = async () => {
    if (isRecordingTool && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecordingTool(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      recordChunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordChunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordChunksRef.current, { type: rec.mimeType || "audio/webm" });
        setRecordedBlob(blob);
        setRecordedUrl(URL.createObjectURL(blob));
        onNotify("Grabación lista para procesar.");
      };
      mediaRecorderRef.current = rec;
      rec.start();
      setIsRecordingTool(true);
    } catch {
      onNotify("No se pudo acceder al micrófono del navegador.");
    }
  };

  const handleRunAudioTool = async (e: React.FormEvent) => {
    e.preventDefault();
    setToolBusy(true);
    try {
      if (audioToolKind === "sfx") {
        const res = await fetch("/api/audio-tools/sfx", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            preset: sfxPreset,
            duration: sfxDuration,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Error generando SFX.");
        const blob = base64ToBlob(data.audioBase64, "audio/wav");
        setToolArtifact({
          blob,
          url: URL.createObjectURL(blob),
          name: data.fileName || `sfx-${sfxPreset}.wav`,
          duration: Number(data.duration) || sfxDuration,
        });
        onNotify("Efecto de sonido generado.");
        return;
      }

      const fd = new FormData();
      let sourceName = "audio";
      if (toolSourceMode === "asset") {
        if (!toolAssetId) throw new Error("Elige un audio o video de tu Biblioteca de Assets.");
        const blob = await getMediaBlob(toolAssetId);
        if (!blob) throw new Error("No se encontró el archivo seleccionado.");
        const asset = assets.find((a) => a.id === toolAssetId);
        sourceName = asset?.name || "asset.mp3";
        fd.append("file", blob, sourceName);
      } else if (toolSourceMode === "file") {
        if (!toolFile) throw new Error("Selecciona un archivo de audio o video.");
        sourceName = toolFile.name;
        fd.append("file", toolFile, toolFile.name);
      } else {
        if (!recordedBlob) throw new Error("Graba primero un clip con tu micrófono.");
        sourceName = "grabacion-mic.webm";
        fd.append("file", recordedBlob, sourceName);
      }

      fd.append("tool", audioToolKind);
      fd.append("preset", changerPreset);
      fd.append("format", toolFormat);
      fd.append("fadeIn", String(toolFadeIn));
      fd.append("fadeOut", String(toolFadeOut));
      fd.append("fileName", sourceName);

      const res = await fetch("/api/audio-tools/process", { method: "POST", body: fd });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Error procesando audio." }));
        throw new Error(err.error || "Error procesando audio.");
      }

      const blob = await res.blob();
      const rawHeader = res.headers.get("X-Media-Name");
      const outName = rawHeader ? decodeURIComponent(rawHeader) : `procesado-${audioToolKind}.${toolFormat}`;
      const probed = await probeAudioFile(new File([blob], outName, { type: blob.type })).catch(
        () => ({ duration: 4 })
      );
      setToolArtifact({
        blob,
        url: URL.createObjectURL(blob),
        name: outName,
        duration: probed.duration || 4,
      });
      onNotify("Audio procesado con FFmpeg correctamente.");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "No se pudo procesar el audio.");
    } finally {
      setToolBusy(false);
    }
  };

  // ================= VOICE AGENTS HANDLERS =================
  const sendAgentTurn = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || !selectedAgent) return;
    const userMsg: AgentMessage = { id: newId(), role: "user", text: clean };
    const nextMsgs = [...agentMessages, userMsg];
    setAgentMessages(nextMsgs);
    setAgentInput("");
    setAgentBusy(true);

    try {
      const voice = voices.find((v) => v.id === selectedAgent.voiceId) || voices[0];
      const res = await fetch("/api/audio-tools/agent-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agent: {
            name: selectedAgent.name,
            role: selectedAgent.role,
            systemPrompt: selectedAgent.systemPrompt,
            knowledgeBase: selectedAgent.knowledgeBase,
            language: selectedAgent.language,
          },
          voice: voice
            ? {
                baseVoice: voice.baseVoice,
                stylePrompt: voice.stylePrompt,
                speed: voice.speed,
                pitchSemitones: voice.pitchSemitones,
                warmth: voice.warmth,
              }
            : undefined,
          history: nextMsgs.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          userMessage: clean,
          speakReply: agentSpeakReply,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "El agente no pudo responder.");

      let audioBlob: Blob | undefined;
      let audioUrl: string | undefined;
      if (data.audioBase64) {
        audioBlob = base64ToBlob(data.audioBase64, data.mimeType || "audio/wav");
        audioUrl = URL.createObjectURL(audioBlob);
        if (agentAudioRef.current) {
          agentAudioRef.current.src = audioUrl;
          agentAudioRef.current.play().catch(() => {});
        }
      }

      setAgentMessages((prev) => [
        ...prev,
        {
          id: newId(),
          role: "agent",
          text: data.replyText,
          audioUrl,
          audioBlob,
          duration: data.duration || 4,
        },
      ]);
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Error hablando con el agente.");
    } finally {
      setAgentBusy(false);
    }
  };

  const toggleAgentMicTurn = async () => {
    if (agentRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setAgentRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      recordChunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordChunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordChunksRef.current, { type: rec.mimeType || "audio/webm" });
        setAgentBusy(true);
        try {
          const fd = new FormData();
          fd.append("file", blob, "voz-usuario.webm");
          fd.append("language", "español");
          fd.append("includeSubtitles", "false");
          const tr = await fetch("/api/video-tools/transcribe", { method: "POST", body: fd });
          const trData = await tr.json();
          if (!tr.ok || !trData.text) {
            throw new Error(trData.error || "No se entendió el audio.");
          }
          await sendAgentTurn(trData.text);
        } catch (err: unknown) {
          onNotify(err instanceof Error ? err.message : "Error transcribiendo micrófono.");
          setAgentBusy(false);
        }
      };
      mediaRecorderRef.current = rec;
      rec.start();
      setAgentRecording(true);
    } catch {
      onNotify("Permite acceso al micrófono para hablar con el agente.");
    }
  };

  const handleSaveAgentConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAgentForm || !editingAgentForm.name.trim()) return;
    const updated: AudioAgent = {
      ...editingAgentForm,
      name: editingAgentForm.name.trim(),
      updatedAt: Date.now(),
    };
    const exists = agents.some((a) => a.id === updated.id);
    const next = exists
      ? agents.map((a) => (a.id === updated.id ? updated : a))
      : [updated, ...agents];
    setAgents(next);
    saveAudioAgents(next);
    setSelectedAgentId(updated.id);
    onNotify(`Agente "${updated.name}" guardado.`);
  };

  const handleCreateNewAgent = () => {
    const now = Date.now();
    const blank: AudioAgent = {
      id: newId(),
      name: "Nuevo Agente de Voz",
      role: "Asistente conversacional",
      voiceId: voices[0]?.id || "voice-kore-news",
      language: "es-419",
      firstMessage: "¡Hola! ¿En qué te puedo ayudar hoy?",
      systemPrompt:
        "Eres un asistente amable y claro. Responde en máximo 3 frases listas para ser habladas.",
      knowledgeBase: "",
      temperatureNote: "Natural y directo",
      isCustom: true,
      createdAt: now,
      updatedAt: now,
    };
    const next = [blank, ...agents];
    setAgents(next);
    saveAudioAgents(next);
    setSelectedAgentId(blank.id);
    setEditingAgentForm(blank);
  };

  const handleDeleteAgent = (id: string) => {
    if (agents.length <= 1) {
      onNotify("Conserva al menos un agente en la consola.");
      return;
    }
    const next = agents.filter((a) => a.id !== id);
    setAgents(next);
    saveAudioAgents(next);
    if (selectedAgentId === id && next[0]) {
      setSelectedAgentId(next[0].id);
    }
    onNotify("Agente eliminado.");
  };

  return (
    <div className="space-y-6 pb-10">
      <audio ref={agentAudioRef} className="hidden" />

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-brand">
            <AudioLines className="size-4" />
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Audio Studio · Suite Propia de Voz & Agentes
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Audio Tools
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Genera locuciones y diálogos multi-voz, diseña voces propias, limpia o transforma audio con FFmpeg, crea efectos SFX y conversa con agentes de voz.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAssetsTab}
          className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/60 whitespace-nowrap"
        >
          <Database className="size-3.5 text-brand" />
          Biblioteca de Assets ({audioAndVideoAssets.length})
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(
          [
            {
              id: "tts",
              label: "Voces IA & Diálogo",
              desc: "TTS simple y podcast 2 voces",
              icon: Volume2,
            },
            {
              id: "voices",
              label: "Voces & Voice Design",
              desc: `${voices.length} perfiles listos`,
              icon: Sparkles,
            },
            {
              id: "tools",
              label: "Herramientas & SFX",
              desc: "Aislar, cambiar voz, master y SFX",
              icon: Sliders,
            },
            {
              id: "agents",
              label: "Agentes de Voz",
              desc: `${agents.length} agentes conversacionales`,
              icon: Bot,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                active
                  ? "border-brand bg-brand/10 text-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-border-strong hover:text-foreground"
              }`}
            >
              <div
                className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${
                  active ? "bg-brand text-white" : "bg-elevated text-foreground"
                }`}
              >
                <Icon className="size-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-foreground">{item.label}</div>
                <div className="truncate text-[11px] text-muted-foreground">{item.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ================= 1. TTS & MULTI-SPEAKER ================= */}
      {subTab === "tts" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_0.95fr]">
          <form
            onSubmit={handleGenerateTts}
            className="space-y-4 rounded-2xl border border-border bg-card p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-elevated p-1">
                <button
                  type="button"
                  onClick={() => setTtsMode("single")}
                  className={`flex h-7 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                    ttsMode === "single"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Mic className="size-3.5" />
                  Voz Única
                </button>
                <button
                  type="button"
                  onClick={() => setTtsMode("dialogue")}
                  className={`flex h-7 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                    ttsMode === "dialogue"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Users className="size-3.5" />
                  Diálogo / Podcast (2 Voces)
                </button>
              </div>

              {ttsMode === "single" && (
                <div className="flex flex-wrap items-center gap-1">
                  {QUICK_TTS_SCRIPTS.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => setTtsText(q.text)}
                      className="rounded-md border border-border bg-elevated px-2 py-1 text-[10px] font-medium text-muted-foreground hover:border-brand/50 hover:text-foreground"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {ttsMode === "single" ? (
              <>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                      Guion o texto a locutar
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      {["<breath>", "<laugh>", "<gasp>", "|yeah|", "|mhm|"].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setTtsText((prev) => `${prev.trim()} ${tag} `)}
                          className="rounded bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground hover:text-brand"
                          title="Insertar expresión natural"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    rows={5}
                    value={ttsText}
                    onChange={(e) => setTtsText(e.target.value)}
                    placeholder="Escribe lo que quieres que narre tu voz..."
                    className="w-full rounded-xl border border-border bg-elevated p-3 text-sm text-foreground outline-none focus:border-brand"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      Perfil de Voz
                    </span>
                    <select
                      value={selectedVoiceId}
                      onChange={(e) => setSelectedVoiceId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                    >
                      {voices.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.baseVoice})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      Dirección de estilo / emoción (opcional)
                    </span>
                    <input
                      type="text"
                      value={ttsStyleOverride}
                      onChange={(e) => setTtsStyleOverride(e.target.value)}
                      placeholder={selectedVoice?.stylePrompt || "Ej. Susurro dramático / alegre"}
                      className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-elevated/45 p-3 sm:grid-cols-4">
                  <label className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-muted-foreground">Velocidad</span>
                      <span className="font-mono tabular-nums text-foreground">
                        {ttsSpeed.toFixed(2)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.75}
                      max={1.35}
                      step={0.02}
                      value={ttsSpeed}
                      onChange={(e) => setTtsSpeed(Number(e.target.value))}
                      className="w-full accent-brand"
                    />
                  </label>
                  <label className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-muted-foreground">Tono</span>
                      <span className="font-mono tabular-nums text-foreground">
                        {ttsPitch > 0 ? `+${ttsPitch}` : ttsPitch} st
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-5}
                      max={5}
                      step={0.5}
                      value={ttsPitch}
                      onChange={(e) => setTtsPitch(Number(e.target.value))}
                      className="w-full accent-brand"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
                    <input
                      type="checkbox"
                      checked={ttsWarmth}
                      onChange={(e) => setTtsWarmth(e.target.checked)}
                      className="accent-brand"
                    />
                    EQ Calidez estudio
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
                    <input
                      type="checkbox"
                      checked={ttsNormalize}
                      onChange={(e) => setTtsNormalize(e.target.checked)}
                      className="accent-brand"
                    />
                    Normalizar -15 LUFS
                  </label>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                {dialogueLines.map((line, idx) => (
                  <div
                    key={line.id}
                    className="space-y-2 rounded-xl border border-border bg-elevated/50 p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        #{idx + 1}
                      </span>
                      <input
                        type="text"
                        value={line.speaker}
                        onChange={(e) =>
                          setDialogueLines((prev) =>
                            prev.map((x) =>
                              x.id === line.id ? { ...x, speaker: e.target.value } : x
                            )
                          )
                        }
                        placeholder="Habla..."
                        className="h-8 w-28 rounded-md border border-border bg-card px-2 text-xs font-semibold text-foreground outline-none focus:border-brand"
                      />
                      <select
                        value={line.voice}
                        onChange={(e) =>
                          setDialogueLines((prev) =>
                            prev.map((x) =>
                              x.id === line.id
                                ? { ...x, voice: e.target.value as GeminiVoiceId }
                                : x
                            )
                          )
                        }
                        className="h-8 rounded-md border border-border bg-card px-2 text-xs text-foreground outline-none focus:border-brand"
                      >
                        {BASE_GEMINI_VOICES.map((bv) => (
                          <option key={bv.id} value={bv.id}>
                            {bv.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={line.style}
                        onChange={(e) =>
                          setDialogueLines((prev) =>
                            prev.map((x) =>
                              x.id === line.id ? { ...x, style: e.target.value } : x
                            )
                          )
                        }
                        placeholder="Estilo (ej. Entusiasta, curioso)"
                        className="h-8 min-w-[140px] flex-1 rounded-md border border-border bg-card px-2 text-xs text-foreground outline-none focus:border-brand"
                      />
                      {dialogueLines.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDialogueLines((prev) => prev.filter((x) => x.id !== line.id))
                          }
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:text-danger"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      value={line.text}
                      onChange={(e) =>
                        setDialogueLines((prev) =>
                          prev.map((x) => (x.id === line.id ? { ...x, text: e.target.value } : x))
                        )
                      }
                      placeholder="Línea de diálogo (admite <breath>, <laugh>, |yeah|, |mhm|)..."
                      className="w-full rounded-lg border border-border bg-card p-2 text-xs text-foreground outline-none focus:border-brand"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setDialogueLines((prev) => [
                      ...prev,
                      {
                        id: newId(),
                        speaker: prev.length % 2 === 0 ? "Mateo" : "Camila",
                        voice: prev.length % 2 === 0 ? "Puck" : "Zephyr",
                        style: "Natural podcast co-host",
                        text: "",
                      },
                    ])
                  }
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-dashed border-border-strong px-3 text-xs font-medium text-foreground hover:border-brand"
                >
                  <Plus className="size-3.5" />
                  Añadir intervención
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={ttsBusy}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
            >
              {ttsBusy ? <Loader2 className="size-4 animate-spin" /> : <AudioLines className="size-4" />}
              {ttsBusy
                ? "Sintetizando voz de estudio…"
                : ttsMode === "dialogue"
                  ? "Generar Diálogo Multi-Voz"
                  : "Generar Locución con IA"}
            </button>
          </form>

          {/* Output Player & Timeline Integration */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5">
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-foreground">Resultado de Audio</h2>
              <p className="text-xs text-muted-foreground">
                Escucha la pista generada, guárdala en tu Biblioteca de Assets o envíala directamente al editor de video con línea de tiempo.
              </p>
            </div>

            {ttsArtifact ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-brand/30 bg-brand/5 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-semibold text-foreground">{ttsArtifact.name}</span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {ttsArtifact.duration.toFixed(1)}s · WAV 24kHz
                    </span>
                  </div>
                  <audio src={ttsArtifact.url} controls className="w-full" />
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => saveArtifactToAssets(ttsArtifact, setTtsArtifact)}
                    className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-xs font-semibold text-foreground hover:border-brand/60"
                  >
                    {ttsArtifact.savedAssetId ? (
                      <Check className="size-3.5 text-emerald-500" />
                    ) : (
                      <Database className="size-3.5 text-brand" />
                    )}
                    {ttsArtifact.savedAssetId ? "Guardado en Assets" : "Guardar en Assets"}
                  </button>
                  <a
                    href={ttsArtifact.url}
                    download={ttsArtifact.name}
                    className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-xs font-semibold text-foreground hover:border-brand/60"
                  >
                    <Download className="size-3.5" />
                    Descargar .wav
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => openAudioInVideoEditor(ttsArtifact, "Reel con Locución IA")}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-xs font-semibold text-background transition-opacity hover:opacity-90"
                >
                  <Film className="size-4" />
                  Montar en Editor de Video
                </button>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-elevated/35 p-8 text-center">
                <Waves className="mb-2 size-8 text-muted-foreground/60" />
                <p className="text-xs font-medium text-foreground">
                  Tu audio aparecerá aquí
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Admite etiquetas naturales como &lt;breath&gt;, &lt;laugh&gt; y |yeah| para locuciones realistas.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= 2. VOICES & VOICE DESIGN ================= */}
      {subTab === "voices" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.9fr]">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">
                Biblioteca de Voces ({voices.length})
              </h2>
              {previewAudioUrl && (
                <audio src={previewAudioUrl} controls className="h-8 max-w-[220px]" />
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {voices.map((v) => {
                const isSelected = selectedVoiceId === v.id;
                return (
                  <div
                    key={v.id}
                    className={`flex flex-col justify-between gap-3 rounded-xl border bg-card p-4 transition-colors ${
                      isSelected ? "border-brand" : "border-border hover:border-border-strong"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-foreground">{v.name}</div>
                          <div className="text-[11px] text-muted-foreground tabular-nums">
                            {v.baseVoice} · {v.language} · {v.category}
                          </div>
                        </div>
                        {v.isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteVoice(v.id)}
                            title="Eliminar voz personalizada"
                            className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:text-danger"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="line-clamp-2 text-xs text-muted-foreground">{v.description}</p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                      <button
                        type="button"
                        disabled={previewingVoiceId === v.id}
                        onClick={() => handlePreviewVoice(v)}
                        className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-elevated px-2.5 text-[11px] font-medium text-foreground hover:border-brand/60 disabled:opacity-50"
                      >
                        {previewingVoiceId === v.id ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          <Play className="size-3" />
                        )}
                        Escuchar muestra
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVoiceId(v.id);
                          setSubTab("tts");
                        }}
                        className="h-7 rounded-md bg-brand px-2.5 text-[11px] font-semibold text-white hover:bg-brand-hover"
                      >
                        Usar voz
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Voice Design Form */}
          <form
            onSubmit={handleSaveDesignedVoice}
            className="space-y-3.5 rounded-2xl border border-border bg-card p-5"
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-brand">
                <Sparkles className="size-4" />
                <span className="text-[11px] font-semibold uppercase tracking-wider">
                  Voice Design Studio
                </span>
              </div>
              <h3 className="text-base font-bold text-foreground">Crear nueva voz desde cero</h3>
              <p className="text-xs text-muted-foreground">
                Combina un motor vocal Gemini, estilo dirigido y ecualización propia para guardar tu voz exclusiva.
              </p>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Nombre de la voz</span>
              <input
                type="text"
                required
                value={vdName}
                onChange={(e) => setVdName(e.target.value)}
                placeholder="Ej. Andrés · Documental Nocturno"
                className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Descripción corta</span>
              <input
                type="text"
                value={vdDesc}
                onChange={(e) => setVdDesc(e.target.value)}
                placeholder="Para qué contenido funciona mejor"
                className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
              />
            </label>

            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-muted-foreground">Motor base</span>
                <select
                  value={vdBaseVoice}
                  onChange={(e) => setVdBaseVoice(e.target.value as GeminiVoiceId)}
                  className="h-8 w-full rounded-lg border border-border bg-elevated px-2 text-xs text-foreground outline-none focus:border-brand"
                >
                  {BASE_GEMINI_VOICES.map((bv) => (
                    <option key={bv.id} value={bv.id}>
                      {bv.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-muted-foreground">Categoría</span>
                <select
                  value={vdCategory}
                  onChange={(e) => setVdCategory(e.target.value as VoiceProfile["category"])}
                  className="h-8 w-full rounded-lg border border-border bg-elevated px-2 text-xs text-foreground outline-none focus:border-brand"
                >
                  <option value="comercial">Comercial</option>
                  <option value="narracion">Narración</option>
                  <option value="ugc">UGC / Reels</option>
                  <option value="podcast">Podcast</option>
                  <option value="personaje">Personaje</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-muted-foreground">Idioma</span>
                <select
                  value={vdLanguage}
                  onChange={(e) => setVdLanguage(e.target.value)}
                  className="h-8 w-full rounded-lg border border-border bg-elevated px-2 text-xs text-foreground outline-none focus:border-brand"
                >
                  <option value="es-419">Español Latam</option>
                  <option value="es-ES">Español España</option>
                  <option value="en-US">Inglés US</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted-foreground">
                Prompt de diseño de voz (personalidad, ritmo, edad)
              </span>
              <textarea
                rows={3}
                value={vdStylePrompt}
                onChange={(e) => setVdStylePrompt(e.target.value)}
                className="w-full rounded-lg border border-border bg-elevated p-2.5 text-xs text-foreground outline-none focus:border-brand"
              />
            </label>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-elevated/45 p-3">
              <label className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">Velocidad</span>
                  <span className="font-mono tabular-nums text-foreground">
                    {vdSpeed.toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={1.3}
                  step={0.02}
                  value={vdSpeed}
                  onChange={(e) => setVdSpeed(Number(e.target.value))}
                  className="w-full accent-brand"
                />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">Timbre (semitonos)</span>
                  <span className="font-mono tabular-nums text-foreground">
                    {vdPitch > 0 ? `+${vdPitch}` : vdPitch} st
                  </span>
                </div>
                <input
                  type="range"
                  min={-5}
                  max={5}
                  step={0.5}
                  value={vdPitch}
                  onChange={(e) => setVdPitch(Number(e.target.value))}
                  className="w-full accent-brand"
                />
              </label>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
              <input
                type="checkbox"
                checked={vdWarmth}
                onChange={(e) => setVdWarmth(e.target.checked)}
                className="accent-brand"
              />
              Aplicar calidez de micrófono broadcast automáticamente
            </label>

            <button
              type="submit"
              className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand text-xs font-semibold text-white hover:bg-brand-hover"
            >
              <Plus className="size-4" />
              Guardar Voz en Biblioteca
            </button>
          </form>
        </div>
      )}

      {/* ================= 3. AUDIO TOOLS & SFX ================= */}
      {subTab === "tools" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_0.95fr]">
          <form
            onSubmit={handleRunAudioTool}
            className="space-y-4 rounded-2xl border border-border bg-card p-5"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(
                [
                  { id: "isolate", label: "Aislar Voz", desc: "Quita ruido ambiente" },
                  { id: "changer", label: "Voice Changer", desc: "Cambia timbre y edad" },
                  { id: "enhance", label: "Master Estudio", desc: "EQ + compresión -14 LUFS" },
                  { id: "sfx", label: "Efectos SFX", desc: "Whoosh, golpes, risers" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAudioToolKind(t.id)}
                  className={`rounded-xl border p-2.5 text-left transition-colors ${
                    audioToolKind === t.id
                      ? "border-brand bg-brand/10 text-foreground"
                      : "border-border bg-elevated/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <div className="text-xs font-semibold text-foreground">{t.label}</div>
                  <div className="mt-0.5 text-[10px] text-muted-foreground">{t.desc}</div>
                </button>
              ))}
            </div>

            {audioToolKind === "sfx" ? (
              <div className="space-y-3">
                <span className="block text-xs font-medium text-muted-foreground">
                  Elige el tipo de efecto sonoro
                </span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SFX_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSfxPreset(p.id)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        sfxPreset === p.id
                          ? "border-brand bg-brand/10"
                          : "border-border bg-elevated/50 hover:border-border-strong"
                      }`}
                    >
                      <div className="text-xs font-semibold text-foreground">{p.label}</div>
                      <div className="text-[11px] text-muted-foreground">{p.desc}</div>
                    </button>
                  ))}
                </div>
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Duración del SFX</span>
                    <span className="font-mono tabular-nums text-foreground">{sfxDuration}s</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={10}
                    step={0.5}
                    value={sfxDuration}
                    onChange={(e) => setSfxDuration(Number(e.target.value))}
                    className="w-full accent-brand"
                  />
                </label>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-elevated p-1">
                  {(
                    [
                      ["asset", "Desde Assets", Database],
                      ["file", "Subir archivo", Upload],
                      ["mic", "Grabar micrófono", Mic],
                    ] as const
                  ).map(([mKey, mLabel, MIcon]) => (
                    <button
                      key={mKey}
                      type="button"
                      onClick={() => setToolSourceMode(mKey)}
                      className={`flex h-7 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                        toolSourceMode === mKey
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <MIcon className="size-3.5" />
                      {mLabel}
                    </button>
                  ))}
                </div>

                {toolSourceMode === "asset" && (
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      Selecciona audio o video guardado
                    </span>
                    <select
                      value={toolAssetId}
                      onChange={(e) => setToolAssetId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
                    >
                      <option value="">-- Elegir recurso de Assets --</option>
                      {audioAndVideoAssets.map((a) => (
                        <option key={a.id} value={a.id}>
                          [{a.kind.toUpperCase()}] {a.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                {toolSourceMode === "file" && (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-elevated/40 p-5 text-center hover:border-brand/60">
                    <Upload className="mb-1.5 size-5 text-brand" />
                    <span className="text-xs font-semibold text-foreground">
                      {toolFile ? toolFile.name : "Seleccionar archivo MP3, WAV, M4A o MP4"}
                    </span>
                    <input
                      type="file"
                      accept="audio/*,video/*"
                      onChange={(e) => setToolFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                )}

                {toolSourceMode === "mic" && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-elevated/50 p-4">
                    <button
                      type="button"
                      onClick={toggleMicRecordTool}
                      className={`flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-semibold text-white transition-colors ${
                        isRecordingTool
                          ? "bg-danger hover:opacity-90"
                          : "bg-brand hover:bg-brand-hover"
                      }`}
                    >
                      {isRecordingTool ? (
                        <>
                          <Square className="size-3.5 fill-white" />
                          Detener grabación
                        </>
                      ) : (
                        <>
                          <Mic className="size-3.5" />
                          Grabar voz ahora
                        </>
                      )}
                    </button>
                    {recordedUrl && <audio src={recordedUrl} controls className="h-8 flex-1" />}
                  </div>
                )}

                {audioToolKind === "changer" && (
                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-muted-foreground">
                      Efecto de transformación de voz
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                      {(
                        [
                          ["deep", "Grave Locutor"],
                          ["bright", "Agudo Juvenil"],
                          ["radio", "Radio FM"],
                          ["cinema", "Cine Profundo"],
                          ["telephone", "Teléfono Lo-Fi"],
                        ] as const
                      ).map(([pKey, pLabel]) => (
                        <button
                          key={pKey}
                          type="button"
                          onClick={() => setChangerPreset(pKey)}
                          className={`h-8 rounded-lg border px-2 text-[11px] font-semibold transition-colors ${
                            changerPreset === pKey
                              ? "border-brand bg-brand/15 text-foreground"
                              : "border-border bg-elevated text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {pLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3">
                  <label className="space-y-1">
                    <span className="text-[11px] text-muted-foreground">Formato salida</span>
                    <select
                      value={toolFormat}
                      onChange={(e) => setToolFormat(e.target.value as "wav" | "mp3")}
                      className="h-8 w-full rounded-lg border border-border bg-elevated px-2 text-xs text-foreground"
                    >
                      <option value="wav">WAV Sin pérdida</option>
                      <option value="mp3">MP3 192 kbps</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-muted-foreground">Fade In (s)</span>
                    <input
                      type="number"
                      min={0}
                      max={4}
                      step={0.1}
                      value={toolFadeIn}
                      onChange={(e) => setToolFadeIn(Number(e.target.value))}
                      className="h-8 w-full rounded-lg border border-border bg-elevated px-2 text-xs font-mono text-foreground"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-muted-foreground">Fade Out (s)</span>
                    <input
                      type="number"
                      min={0}
                      max={4}
                      step={0.1}
                      value={toolFadeOut}
                      onChange={(e) => setToolFadeOut(Number(e.target.value))}
                      className="h-8 w-full rounded-lg border border-border bg-elevated px-2 text-xs font-mono text-foreground"
                    />
                  </label>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={toolBusy}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
            >
              {toolBusy ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
              {toolBusy
                ? "Procesando audio…"
                : audioToolKind === "sfx"
                  ? "Generar Efecto SFX"
                  : "Procesar Audio con FFmpeg"}
            </button>
          </form>

          {/* Tool Output */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-foreground">Audio Procesado / SFX</h2>
              <p className="text-xs text-muted-foreground">
                Guarda el resultado directamente en tu Biblioteca de Assets o úsalo como pista principal en un video nuevo.
              </p>
            </div>

            {toolArtifact ? (
              <div className="space-y-4">
                <div className="space-y-3 rounded-xl border border-brand/30 bg-brand/5 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-semibold text-foreground">
                      {toolArtifact.name}
                    </span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {toolArtifact.duration.toFixed(1)}s
                    </span>
                  </div>
                  <audio src={toolArtifact.url} controls className="w-full" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => saveArtifactToAssets(toolArtifact, setToolArtifact)}
                    className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-xs font-semibold text-foreground hover:border-brand/60"
                  >
                    <Database className="size-3.5 text-brand" />
                    {toolArtifact.savedAssetId ? "En Assets" : "Guardar en Assets"}
                  </button>
                  <a
                    href={toolArtifact.url}
                    download={toolArtifact.name}
                    className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-xs font-semibold text-foreground hover:border-brand/60"
                  >
                    <Download className="size-3.5" />
                    Descargar
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => openAudioInVideoEditor(toolArtifact, toolArtifact.name)}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-xs font-semibold text-background hover:opacity-90"
                >
                  <Film className="size-4" />
                  Abrir en Editor de Video
                </button>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-elevated/35 p-8 text-center">
                <Music className="mb-2 size-8 text-muted-foreground/60" />
                <p className="text-xs font-medium text-foreground">Listo para procesar</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Limpia ruido de tus grabaciones, cambia el carácter vocal o sintetiza efectos SFX limpios.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= 4. CONVERSATIONAL VOICE AGENTS ================= */}
      {subTab === "agents" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.95fr_1.25fr]">
          {/* Agent Roster + Configuration */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-foreground">Mis Agentes de Voz</h2>
              <button
                type="button"
                onClick={handleCreateNewAgent}
                className="flex h-8 items-center gap-1 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
              >
                <Plus className="size-3.5" />
                Nuevo agente
              </button>
            </div>

            <div className="space-y-2">
              {agents.map((ag) => {
                const active = ag.id === selectedAgent?.id;
                const vName = voices.find((v) => v.id === ag.voiceId)?.name || "Voz estándar";
                return (
                  <div
                    key={ag.id}
                    onClick={() => setSelectedAgentId(ag.id)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-3 transition-colors ${
                      active
                        ? "border-brand bg-brand/10"
                        : "border-border bg-card hover:border-border-strong"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-foreground">{ag.name}</div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {ag.role} · {vName.split("·")[0].trim()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteAgent(ag.id);
                      }}
                      title="Eliminar agente"
                      className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:text-danger"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {editingAgentForm && (
              <form
                onSubmit={handleSaveAgentConfig}
                className="space-y-3 rounded-2xl border border-border bg-card p-4"
              >
                <div className="text-xs font-bold text-foreground">Configuración del Agente</div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="space-y-1">
                    <span className="text-[11px] text-muted-foreground">Nombre</span>
                    <input
                      type="text"
                      value={editingAgentForm.name}
                      onChange={(e) =>
                        setEditingAgentForm({ ...editingAgentForm, name: e.target.value })
                      }
                      className="h-8 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground outline-none focus:border-brand"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-muted-foreground">Voz del Agente</span>
                    <select
                      value={editingAgentForm.voiceId}
                      onChange={(e) =>
                        setEditingAgentForm({ ...editingAgentForm, voiceId: e.target.value })
                      }
                      className="h-8 w-full rounded-lg border border-border bg-elevated px-2 text-xs text-foreground outline-none focus:border-brand"
                    >
                      {voices.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] text-muted-foreground">Rol / Especialidad</span>
                  <input
                    type="text"
                    value={editingAgentForm.role}
                    onChange={(e) =>
                      setEditingAgentForm({ ...editingAgentForm, role: e.target.value })
                    }
                    className="h-8 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground outline-none focus:border-brand"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] text-muted-foreground">Saludo inicial</span>
                  <input
                    type="text"
                    value={editingAgentForm.firstMessage}
                    onChange={(e) =>
                      setEditingAgentForm({ ...editingAgentForm, firstMessage: e.target.value })
                    }
                    className="h-8 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground outline-none focus:border-brand"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] text-muted-foreground">
                    Instrucciones / Personalidad (System Prompt)
                  </span>
                  <textarea
                    rows={3}
                    value={editingAgentForm.systemPrompt}
                    onChange={(e) =>
                      setEditingAgentForm({ ...editingAgentForm, systemPrompt: e.target.value })
                    }
                    className="w-full rounded-lg border border-border bg-elevated p-2 text-xs text-foreground outline-none focus:border-brand"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] text-muted-foreground">
                    Base de conocimiento (Precios, FAQ, políticas)
                  </span>
                  <textarea
                    rows={2}
                    value={editingAgentForm.knowledgeBase}
                    onChange={(e) =>
                      setEditingAgentForm({ ...editingAgentForm, knowledgeBase: e.target.value })
                    }
                    className="w-full rounded-lg border border-border bg-elevated p-2 text-xs text-foreground outline-none focus:border-brand"
                  />
                </label>

                <button
                  type="submit"
                  className="h-8 w-full rounded-lg border border-border bg-elevated text-xs font-semibold text-foreground hover:border-brand"
                >
                  Guardar cambios del agente
                </button>
              </form>
            )}
          </div>

          {/* Live Voice Agent Simulator */}
          <div className="flex h-[600px] flex-col overflow-hidden rounded-2xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border bg-panel px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg bg-brand/15 text-brand">
                  <Bot className="size-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-foreground">
                    {selectedAgent?.name || "Agente de Voz"}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Simulador conversacional en vivo
                  </div>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={agentSpeakReply}
                  onChange={(e) => setAgentSpeakReply(e.target.checked)}
                  className="accent-brand"
                />
                Responder con voz IA
              </label>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {agentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[82%] space-y-2 rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-brand text-white"
                        : "border border-border bg-elevated text-foreground"
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.audioUrl && (
                      <div className="flex items-center gap-2 border-t border-border/50 pt-2">
                        <audio src={msg.audioUrl} controls className="h-7 flex-1" />
                        {msg.audioBlob && (
                          <button
                            type="button"
                            onClick={async () => {
                              const { asset } = await saveMediaBlob(msg.audioBlob!, {
                                name: `agente-${Date.now()}.wav`,
                                kind: "audio",
                                mimeType: "audio/wav",
                                duration: msg.duration || 4,
                              });
                              reloadAssets();
                              onNotify(`Respuesta guardada en Assets: ${asset.name}`);
                            }}
                            title="Guardar audio en Biblioteca de Assets"
                            className="flex size-7 shrink-0 items-center justify-center rounded-md bg-card text-foreground hover:text-brand"
                          >
                            <Database className="size-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {agentBusy && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin text-brand" />
                  El agente está pensando y preparando su voz…
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendAgentTurn(agentInput);
              }}
              className="flex items-center gap-2 border-t border-border bg-panel p-3"
            >
              <button
                type="button"
                onClick={toggleAgentMicTurn}
                disabled={agentBusy}
                title={agentRecording ? "Detener y enviar voz" : "Hablar por micrófono"}
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  agentRecording
                    ? "border-danger bg-danger text-white"
                    : "border-border bg-elevated text-foreground hover:border-brand"
                }`}
              >
                {agentRecording ? <MicOff className="size-4" /> : <Mic className="size-4" />}
              </button>
              <input
                type="text"
                value={agentInput}
                onChange={(e) => setAgentInput(e.target.value)}
                disabled={agentBusy || agentRecording}
                placeholder={
                  agentRecording
                    ? "Escuchando micrófono… pulsa de nuevo para enviar"
                    : "Escribe o usa el micrófono para hablar con el agente…"
                }
                className="h-9 flex-1 rounded-lg border border-border bg-elevated px-3 text-xs text-foreground outline-none focus:border-brand"
              />
              <button
                type="submit"
                disabled={agentBusy || !agentInput.trim()}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
              >
                <Send className="size-3.5" />
                Enviar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
