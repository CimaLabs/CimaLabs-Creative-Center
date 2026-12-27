import { execFile } from "child_process";
import express from "express";
import fs from "fs/promises";
import multer from "multer";
import os from "os";
import path from "path";
import { promisify } from "util";
import { GoogleGenAI } from "@google/genai";

const execFileAsync = promisify(execFile);

const FFMPEG_BIN = "/usr/bin/ffmpeg";
const FFPROBE_BIN = "/usr/bin/ffprobe";
const MAX_UPLOAD_BYTES = 80 * 1024 * 1024;

const ALLOWED_VOICES = new Set(["Kore", "Puck", "Charon", "Fenrir", "Zephyr"]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, os.tmpdir()),
    filename: (_req, file, cb) => {
      const ext = path
        .extname(file.originalname || "")
        .replace(/[^a-zA-Z0-9.]/g, "")
        .slice(0, 12);
      cb(null, `spark-aud-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
    },
  }),
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

let cachedTextAi: GoogleGenAI | null = null;
let cachedAudioAi: GoogleGenAI | null = null;

function getTextAi(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!cachedTextAi) {
    cachedTextAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return cachedTextAi;
}

function getAudioAi(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!cachedAudioAi) {
    cachedAudioAi = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return cachedAudioAi;
}

function sanitizeVoice(v?: string): string {
  return v && ALLOWED_VOICES.has(v) ? v : "Kore";
}

function sanitizeFilename(name: string, fallback = "audio"): string {
  const clean = name
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return clean || fallback;
}

async function probeDuration(filePath: string): Promise<number> {
  try {
    const { stdout } = await execFileAsync(
      FFPROBE_BIN,
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        filePath,
      ],
      { timeout: 10_000 }
    );
    const d = Number(String(stdout).trim());
    return Number.isFinite(d) && d > 0 ? d : 3;
  } catch {
    return 3;
  }
}

async function postProcessWavWithFfmpeg(
  wavBuf: Buffer,
  opts: {
    speed?: number;
    pitchSemitones?: number;
    warmth?: boolean;
    normalize?: boolean;
  }
): Promise<{ buffer: Buffer; duration: number }> {
  const speed = Math.max(0.7, Math.min(1.45, Number(opts.speed) || 1));
  const pitch = Math.max(-6, Math.min(6, Number(opts.pitchSemitones) || 0));
  const warmth = Boolean(opts.warmth);
  const normalize = opts.normalize !== false;

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "spark-tts-fx-"));
  try {
    const inPath = path.join(tmpDir, "in.wav");
    const outPath = path.join(tmpDir, "out.wav");
    await fs.writeFile(inPath, wavBuf);

    const needsFx =
      Math.abs(speed - 1) > 0.015 || Math.abs(pitch) > 0.05 || warmth || normalize;

    if (!needsFx) {
      const dur = await probeDuration(inPath);
      return { buffer: wavBuf, duration: dur };
    }

    const filters: string[] = [];
    if (Math.abs(pitch) > 0.05) {
      const factor = Math.pow(2, pitch / 12);
      const baseRate = 24000;
      const newRate = Math.round(baseRate * factor);
      const tempoComp = Math.max(0.5, Math.min(2.0, speed / factor));
      filters.push(`asetrate=${newRate}`, `aresample=${baseRate}`, `atempo=${tempoComp.toFixed(3)}`);
    } else if (Math.abs(speed - 1) > 0.015) {
      filters.push(`atempo=${speed.toFixed(3)}`);
    }

    if (warmth) {
      filters.push(
        "highpass=f=75",
        "equalizer=f=180:t=q:w=1.1:g=2.5",
        "equalizer=f=3200:t=q:w=1.2:g=2.2",
        "acompressor=threshold=-18dB:ratio=2.8:attack=12:release=140"
      );
    }

    if (normalize) {
      filters.push("loudnorm=I=-15:TP=-1.5:LRA=9");
    }

    await execFileAsync(
      FFMPEG_BIN,
      [
        "-y",
        "-i",
        inPath,
        "-af",
        filters.join(","),
        "-c:a",
        "pcm_s16le",
        "-ar",
        "24000",
        "-ac",
        "1",
        outPath,
      ],
      { timeout: 30_000, maxBuffer: 1024 * 1024 * 8 }
    );

    const outBuf = await fs.readFile(outPath);
    const dur = await probeDuration(outPath);
    return { buffer: outBuf, duration: dur };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

export function createAudioToolsRouter(): express.Router {
  const router = express.Router();

  // 1. Gemini 3.8 TTS (Single-speaker Voice Design + Multi-speaker Dialogue)
  router.post("/api/audio-tools/tts", async (req, res) => {
    try {
      const audioAi = getAudioAi();
      if (!audioAi) {
        res.status(503).json({
          error: "Las voces IA requieren GEMINI_API_KEY configurada en Ajustes > Secrets.",
        });
        return;
      }

      const body = (req.body || {}) as {
        mode?: "single" | "dialogue";
        text?: string;
        voice?: string;
        language?: string;
        stylePrompt?: string;
        speed?: number;
        pitchSemitones?: number;
        warmth?: boolean;
        normalize?: boolean;
        highExpressive?: boolean;
        dialogueLines?: Array<{
          speaker: string;
          voice: string;
          style?: string;
          text: string;
        }>;
      };

      const mode = body.mode === "dialogue" ? "dialogue" : "single";
      const language = (body.language || "es-ES").trim() || "es-ES";

      let interaction: Awaited<ReturnType<typeof audioAi.interactions.create>>;

      if (mode === "dialogue") {
        const lines = Array.isArray(body.dialogueLines)
          ? body.dialogueLines.filter((l) => l && typeof l.text === "string" && l.text.trim())
          : [];
        if (lines.length === 0) {
          res.status(400).json({ error: "Agrega al menos una línea de diálogo." });
          return;
        }

        const speakerMap = new Map<string, string>();
        for (const l of lines) {
          const sp = (l.speaker || "Voz 1").trim().slice(0, 32);
          if (!speakerMap.has(sp)) {
            speakerMap.set(sp, sanitizeVoice(l.voice));
          }
        }
        const speakersCfg = Array.from(speakerMap.entries())
          .slice(0, 2)
          .map(([speaker, voice]) => ({ speaker, voice }));

        if (speakersCfg.length < 2) {
          speakersCfg.push({
            speaker: "Co-host",
            voice: speakersCfg[0]?.voice === "Kore" ? "Puck" : "Kore",
          });
        }

        const inputBlocks = lines.slice(0, 16).map((l) => {
          const sp = (l.speaker || speakersCfg[0].speaker).trim().slice(0, 32);
          return {
            type: "text" as const,
            text: `${sp}: ${l.text.trim().slice(0, 1200)}`,
            annotations: [
              {
                type: "speech_metadata" as const,
                speaker: sp,
                style: (l.style || "Natural, expressive conversational delivery").slice(0, 220),
              },
            ],
          };
        });

        interaction = await audioAi.interactions.create({
          model: "gemini-3.8-flash-tts",
          input: inputBlocks,
          response_format: { type: "audio" },
          generation_config: {
            speech_config: {
              speakers: speakersCfg,
            } as unknown as Record<string, unknown>[],
          } as unknown as Record<string, unknown>,
          store: false,
        });
      } else {
        const text = typeof body.text === "string" ? body.text.trim().slice(0, 4500) : "";
        if (!text) {
          res.status(400).json({ error: "Escribe el guion o texto para convertir en voz." });
          return;
        }

        const voice = sanitizeVoice(body.voice);
        const stylePrompt = (body.stylePrompt || "").trim().slice(0, 260);
        const hasExpressiveTags = /<(laugh|gasp|breath)>|\|(mhm|yeah)\|/i.test(text);
        const useFlagship = Boolean(body.highExpressive || stylePrompt || hasExpressiveTags);

        interaction = await audioAi.interactions.create({
          model: useFlagship ? "gemini-3.8-flash-tts" : "gemini-3.8-flash-lite-tts",
          input: [
            {
              type: "text",
              text,
              ...(stylePrompt
                ? {
                    annotations: [
                      {
                        type: "speech_metadata" as const,
                        style: stylePrompt,
                      },
                    ],
                  }
                : {}),
            },
          ],
          response_format: { type: "audio" },
          generation_config: {
            speech_config: [
              {
                language,
                voice,
              },
            ],
          },
          store: false,
        });
      }

      const outAudio = interaction.output_audio;
      if (!outAudio?.data) {
        res.status(502).json({ error: "El modelo TTS no devolvió pista de audio." });
        return;
      }

      const rawWav = Buffer.from(outAudio.data, "base64");
      const processed = await postProcessWavWithFfmpeg(rawWav, {
        speed: mode === "single" ? body.speed : 1,
        pitchSemitones: mode === "single" ? body.pitchSemitones : 0,
        warmth: body.warmth,
        normalize: body.normalize,
      });

      res.json({
        audioBase64: processed.buffer.toString("base64"),
        mimeType: "audio/wav",
        duration: Number(processed.duration.toFixed(2)),
        fileName: `voz-${Date.now()}.wav`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error generando voz con IA.";
      res.status(500).json({ error: msg });
    }
  });

  // 2. FFmpeg Audio Studio Tools (Voice Isolator, Voice Changer, Podcast Enhancer, Trim)
  router.post("/api/audio-tools/process", upload.single("file"), async (req, res) => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "spark-audproc-"));
    const uploadedPath = req.file?.path;
    try {
      if (!uploadedPath) {
        res.status(400).json({ error: "Sube o selecciona un archivo de audio o video." });
        return;
      }

      const tool = String(req.body?.tool || "enhance");
      const preset = String(req.body?.preset || "broadcast");
      const format = req.body?.format === "mp3" ? "mp3" : "wav";
      const baseName = sanitizeFilename(req.body?.fileName || req.file?.originalname || "audio");
      const trimStart = Math.max(0, Number(req.body?.trimStart) || 0);
      const trimDuration = Math.max(0, Number(req.body?.trimDuration) || 0);
      const fadeIn = Math.max(0, Math.min(5, Number(req.body?.fadeIn) || 0));
      const fadeOut = Math.max(0, Math.min(5, Number(req.body?.fadeOut) || 0));

      const metaDur = await probeDuration(uploadedPath);
      const filters: string[] = [];

      if (tool === "isolate") {
        // Voice isolator: remove rumble/hiss, boost vocal presence 2.8kHz, gentle gate + loudnorm
        filters.push(
          "highpass=f=95",
          "lowpass=f=8800",
          "afftdn=nf=-26:tn=1",
          "equalizer=f=2800:t=q:w=1.2:g=3.5",
          "acompressor=threshold=-20dB:ratio=3.5:attack=10:release=120",
          "loudnorm=I=-14:TP=-1.2:LRA=8"
        );
      } else if (tool === "changer") {
        // Voice changer presets
        if (preset === "deep") {
          const f = Math.pow(2, -3.5 / 12);
          filters.push(
            `asetrate=${Math.round(44100 * f)}`,
            "aresample=44100",
            `atempo=${(1 / f).toFixed(3)}`,
            "equalizer=f=140:t=q:w=1.1:g=4",
            "loudnorm=I=-15:TP=-1.5:LRA=8"
          );
        } else if (preset === "bright") {
          const f = Math.pow(2, 3.2 / 12);
          filters.push(
            `asetrate=${Math.round(44100 * f)}`,
            "aresample=44100",
            `atempo=${(1 / f).toFixed(3)}`,
            "equalizer=f=3200:t=q:w=1.2:g=3",
            "loudnorm=I=-15:TP=-1.5:LRA=8"
          );
        } else if (preset === "radio") {
          filters.push(
            "highpass=f=340",
            "lowpass=f=3200",
            "acompressor=threshold=-24dB:ratio=6:attack=5:release=60",
            "equalizer=f=1400:t=q:w=1.4:g=4.5",
            "loudnorm=I=-14:TP=-1:LRA=6"
          );
        } else if (preset === "cinema") {
          const f = Math.pow(2, -2.2 / 12);
          filters.push(
            `asetrate=${Math.round(44100 * f)}`,
            "aresample=44100",
            `atempo=${(1 / f).toFixed(3)}`,
            "aecho=0.8:0.75:48:0.25",
            "equalizer=f=110:t=q:w=1.0:g=4",
            "loudnorm=I=-15:TP=-1.5:LRA=9"
          );
        } else {
          // Telephone / Lo-Fi
          filters.push(
            "highpass=f=480",
            "lowpass=f=2400",
            "acrusher=bits=8:mode=log:aa=1",
            "loudnorm=I=-16:TP=-1.5:LRA=7"
          );
        }
      } else {
        // Podcast / Broadcast Master Enhancer
        filters.push(
          "highpass=f=75",
          "equalizer=f=160:t=q:w=1.1:g=2.5",
          "equalizer=f=3400:t=q:w=1.3:g=2.5",
          "acompressor=threshold=-18dB:ratio=3:attack=12:release=140",
          "loudnorm=I=-14:TP=-1.2:LRA=8"
        );
      }

      const effDur = trimDuration > 0 ? trimDuration : Math.max(0.5, metaDur - trimStart);
      if (fadeIn > 0) filters.push(`afade=t=in:st=0:d=${fadeIn}`);
      if (fadeOut > 0 && effDur > fadeOut + 0.1) {
        filters.push(`afade=t=out:st=${(effDur - fadeOut).toFixed(2)}:d=${fadeOut}`);
      }

      const outExt = format === "mp3" ? "mp3" : "wav";
      const outPath = path.join(tmpDir, `processed.${outExt}`);
      const args: string[] = ["-y"];
      if (trimStart > 0) args.push("-ss", String(trimStart));
      args.push("-i", uploadedPath);
      if (trimDuration > 0) args.push("-t", String(trimDuration));
      args.push("-vn", "-af", filters.join(","));
      if (format === "mp3") {
        args.push("-c:a", "libmp3lame", "-b:a", "192k", "-ar", "44100", "-ac", "2");
      } else {
        args.push("-c:a", "pcm_s16le", "-ar", "44100", "-ac", "2");
      }
      args.push(outPath);

      await execFileAsync(FFMPEG_BIN, args, { timeout: 60_000, maxBuffer: 1024 * 1024 * 8 });
      const outBuf = await fs.readFile(outPath);
      const finalName = `${baseName.replace(/\.[^.]+$/, "")}-${tool}.${outExt}`;

      res.setHeader("Content-Type", format === "mp3" ? "audio/mpeg" : "audio/wav");
      res.setHeader("X-Media-Name", encodeURIComponent(finalName));
      res.setHeader("Content-Disposition", `attachment; filename="${finalName}"`);
      res.send(outBuf);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo procesar el audio.";
      res.status(500).json({ error: msg });
    } finally {
      if (uploadedPath) await fs.unlink(uploadedPath).catch(() => {});
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  });

  // 3. Procedural SFX & Transition Sound Generator (FFmpeg lavfi)
  router.post("/api/audio-tools/sfx", async (req, res) => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "spark-sfx-"));
    try {
      const preset = String(req.body?.preset || "whoosh");
      const dur = Math.max(0.5, Math.min(12, Number(req.body?.duration) || 2));
      const half = Math.max(0.15, dur / 2).toFixed(2);
      const endFade = Math.max(0.1, dur - 0.12).toFixed(2);

      let filterSrc = "";
      switch (preset) {
        case "subdrop":
          filterSrc = `aevalsrc=0.85*exp(-2.8*t)*sin(2*PI*(115*exp(-1.9*t)+34)*t):s=44100:d=${dur},lowpass=f=280,alimiter=limit=0.95`;
          break;
        case "riser":
          filterSrc = `aevalsrc=0.45*min(1\\,t/${dur})*sin(2*PI*(120+460*(t/${dur})*(t/${dur}))*t):s=44100:d=${dur},afade=t=out:st=${endFade}:d=0.1`;
          break;
        case "pop":
          filterSrc = `aevalsrc=0.6*exp(-14*t)*sin(2*PI*(680+520*exp(-18*t))*t)+0.4*exp(-12*max(0\\,t-0.09))*if(gt(t\\,0.09)\\,sin(2*PI*1040*(t-0.09))\\,0):s=44100:d=${dur}`;
          break;
        case "bell":
          filterSrc = `aevalsrc=0.45*exp(-2.0*t)*(sin(2*PI*880*t)+0.5*sin(2*PI*1760*t)+0.25*sin(2*PI*2640*t)):s=44100:d=${dur}`;
          break;
        case "glitch":
          filterSrc = `aevalsrc=0.42*sin(2*PI*(240+880*floor(mod(t*22\\,5)))*t)*gt(mod(t*18\\,1)\\,0.35):s=44100:d=${dur},afade=t=out:st=${endFade}:d=0.08`;
          break;
        case "ambient":
          filterSrc = `anoisesrc=d=${dur}:c=brown,lowpass=f=1100,highpass=f=85,volume=0.55,afade=t=in:st=0:d=0.35,afade=t=out:st=${Math.max(0.2, dur - 0.35).toFixed(2)}:d=0.35`;
          break;
        case "whoosh":
        default:
          filterSrc = `anoisesrc=d=${dur}:c=pink,highpass=f=180,lowpass=f=2400,afade=t=in:st=0:d=${half},afade=t=out:st=${half}:d=${half},volume=1.5`;
          break;
      }

      const outPath = path.join(tmpDir, "sfx.wav");
      await execFileAsync(
        FFMPEG_BIN,
        ["-y", "-f", "lavfi", "-i", filterSrc, "-c:a", "pcm_s16le", "-ar", "44100", "-ac", "2", outPath],
        { timeout: 20_000, maxBuffer: 1024 * 1024 * 4 }
      );

      const outBuf = await fs.readFile(outPath);
      res.json({
        audioBase64: outBuf.toString("base64"),
        mimeType: "audio/wav",
        duration: dur,
        fileName: `sfx-${preset}-${dur}s.wav`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error generando efecto de sonido.";
      res.status(500).json({ error: msg });
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  });

  // 4. Conversational Voice Agent Turn (Text LLM + Optional Spoken Gemini 3.8 TTS Reply)
  router.post("/api/audio-tools/agent-chat", async (req, res) => {
    try {
      const textAi = getTextAi();
      const audioAi = getAudioAi();
      if (!textAi) {
        res.status(503).json({
          error: "Los agentes de voz requieren GEMINI_API_KEY configurada en Ajustes > Secrets.",
        });
        return;
      }

      const body = (req.body || {}) as {
        agent?: {
          name?: string;
          role?: string;
          systemPrompt?: string;
          knowledgeBase?: string;
          language?: string;
        };
        voice?: {
          baseVoice?: string;
          stylePrompt?: string;
          speed?: number;
          pitchSemitones?: number;
          warmth?: boolean;
        };
        history?: Array<{ role: "user" | "agent"; text: string }>;
        userMessage?: string;
        speakReply?: boolean;
      };

      const userMessage = typeof body.userMessage === "string" ? body.userMessage.trim().slice(0, 1500) : "";
      if (!userMessage) {
        res.status(400).json({ error: "Escribe o dicta un mensaje para hablar con el agente." });
        return;
      }

      const agent = body.agent || {};
      const sysParts = [
        `Eres ${agent.name || "Agente de Voz"} (${agent.role || "Asistente conversacional"}).`,
        agent.systemPrompt || "Responde de forma natural, breve y apta para ser leída en voz alta.",
        agent.knowledgeBase ? `Base de conocimiento / Contexto:\n${agent.knowledgeBase}` : "",
        `Reglas de voz: habla directo al usuario en 1 a 3 frases claras, sin markdown, sin asteriscos ni viñetas, como en una llamada telefónica o conversación real en ${agent.language || "español"}.`,
      ]
        .filter(Boolean)
        .join("\n\n");

      const recentHistory = Array.isArray(body.history) ? body.history.slice(-8) : [];
      const transcriptContext = recentHistory
        .map((h) => `${h.role === "user" ? "Usuario" : agent.name || "Agente"}: ${h.text}`)
        .join("\n");

      const llmPrompt = transcriptContext
        ? `Historial reciente:\n${transcriptContext}\n\nUsuario: ${userMessage}`
        : `Usuario: ${userMessage}`;

      const textInteraction = await textAi.interactions.create({
        model: "gemini-helium",
        input: llmPrompt,
        system_instruction: sysParts,
        generation_config: { thinking_level: "minimal" },
        store: false,
      });

      const replyText = (textInteraction.output_text || "").trim();
      if (!replyText) {
        res.status(502).json({ error: "El agente no devolvió respuesta." });
        return;
      }

      let audioBase64: string | undefined;
      let duration = 0;

      if (body.speakReply !== false && audioAi) {
        try {
          const v = body.voice || {};
          const voiceId = sanitizeVoice(v.baseVoice);
          const stylePrompt = (v.stylePrompt || "").trim().slice(0, 220);

          const ttsResp = await audioAi.interactions.create({
            model: stylePrompt ? "gemini-3.8-flash-tts" : "gemini-3.8-flash-lite-tts",
            input: [
              {
                type: "text",
                text: replyText,
                ...(stylePrompt
                  ? {
                      annotations: [
                        {
                          type: "speech_metadata" as const,
                          style: stylePrompt,
                        },
                      ],
                    }
                  : {}),
              },
            ],
            response_format: { type: "audio" },
            generation_config: {
              speech_config: [
                {
                  language: agent.language || "es-ES",
                  voice: voiceId,
                },
              ],
            },
            store: false,
          });

          if (ttsResp.output_audio?.data) {
            const rawWav = Buffer.from(ttsResp.output_audio.data, "base64");
            const fx = await postProcessWavWithFfmpeg(rawWav, {
              speed: v.speed,
              pitchSemitones: v.pitchSemitones,
              warmth: v.warmth,
              normalize: true,
            });
            audioBase64 = fx.buffer.toString("base64");
            duration = Number(fx.duration.toFixed(2));
          }
        } catch {
          // Return text response even if TTS generation fails
        }
      }

      res.json({
        replyText,
        audioBase64,
        mimeType: audioBase64 ? "audio/wav" : undefined,
        duration,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error procesando conversación con el agente.";
      res.status(500).json({ error: msg });
    }
  });

  return router;
}
