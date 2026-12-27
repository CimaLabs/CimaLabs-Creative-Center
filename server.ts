import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { createAudioToolsRouter } from "./server/audioTools";
import { createMcpRouter } from "./server/mcpServer";
import { createVideoToolsRouter } from "./server/videoTools";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "10mb" }));
app.use(createMcpRouter());
app.use(createVideoToolsRouter());
app.use(createAudioToolsRouter());

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
};

// Free-tier copywriting & creative headline helper for social posts and blog articles
app.post("/api/ai/copy", async (req, res) => {
  try {
    const { topic, format, tone, audience } = req.body as {
      topic?: string;
      format?: string;
      tone?: string;
      audience?: string;
    };

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      res.status(400).json({ error: "Escribe un tema o idea para generar textos." });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "El asistente de texto IA requiere GEMINI_API_KEY configurada en Ajustes > Secrets.",
      });
      return;
    }

    const prompt = [
      `Genera ideas de copy en español para un creativo visual.`,
      `Tema: ${topic.trim().slice(0, 400)}`,
      `Formato: ${format || "Publicación para redes sociales"}`,
      `Tono: ${tone || "Editorial y cercano"}`,
      audience ? `Público objetivo: ${audience.slice(0, 200)}` : "",
      `Devuelve titulares cortos de alto impacto (máximo 7 palabras), subtítulos claros, un caption listo para publicar, una breve introducción de blog y 6 hashtags relevantes.`,
    ]
      .filter(Boolean)
      .join("\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: prompt,
      system_instruction:
        "Eres un director creativo y redactor editorial en español. Entrega textos concisos, humanos, sin clichés ni emojis excesivos.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            headlines: {
              type: "array",
              items: { type: "string" },
              description: "4 titulares cortos de alto impacto para colocar sobre la imagen o video.",
            },
            subtitles: {
              type: "array",
              items: { type: "string" },
              description: "3 subtítulos o llamados a la acción breves.",
            },
            caption: {
              type: "string",
              description: "Caption listo para publicar en redes sociales.",
            },
            blogIntro: {
              type: "string",
              description: "Párrafo introductorio editorial para el artículo del blog.",
            },
            hashtags: {
              type: "array",
              items: { type: "string" },
              description: "6 hashtags sin espacios.",
            },
          },
          required: ["headlines", "subtitles", "caption", "blogIntro", "hashtags"],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: "La respuesta del modelo llegó vacía. Intenta de nuevo." });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error inesperado al generar textos.";
    res.status(500).json({ error: message });
  }
});

// Free-tier SEO, accessible alt-text, slug & color palette generator for blog ecosystems
app.post("/api/ai/seo", async (req, res) => {
  try {
    const { topic } = req.body as { topic?: string };
    if (!topic || typeof topic !== "string" || !topic.trim()) {
      res.status(400).json({ error: "Escribe el tema de tu artículo o imagen." });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "Las herramientas IA requieren GEMINI_API_KEY configurada en Ajustes > Secrets.",
      });
      return;
    }

    const prompt = [
      `Genera metadatos SEO y una paleta cromática armónica en español para un artículo o creativo web.`,
      `Tema: ${topic.trim().slice(0, 400)}`,
      `Incluye un meta título SEO (máximo 60 caracteres), meta descripción persuasiva (máximo 155 caracteres), texto alternativo alt-text descriptivo para la imagen, un slug URL limpio en minúsculas con guiones y 5 colores hexadecimales (#RRGGBB) armónicos que combinen con la temática.`,
    ].join("\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: prompt,
      system_instruction:
        "Eres un especialista en SEO editorial y dirección de arte web en español. Sé preciso y conciso.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            metaTitle: { type: "string" },
            metaDescription: { type: "string" },
            altText: { type: "string" },
            slug: { type: "string" },
            palette: {
              type: "array",
              items: { type: "string" },
              description: "5 colores en formato #RRGGBB.",
            },
          },
          required: ["metaTitle", "metaDescription", "altText", "slug", "palette"],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: "La respuesta llegó vacía. Intenta de nuevo." });
      return;
    }

    res.json(JSON.parse(raw));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error inesperado al generar SEO.";
    res.status(500).json({ error: message });
  }
});

// Free-tier Model Studio DNA, Master Anchor Prompt & Multi-Angle Turnaround generator (gemini-helium)
app.post("/api/ai/model-dna", async (req, res) => {
  try {
    const body = (req.body || {}) as Record<string, string>;
    const name = (body.name || "Modelo Editorial").slice(0, 80);
    const role = (body.role || "Presentadora editorial").slice(0, 120);
    const gender = (body.gender || "Femenino").slice(0, 40);
    const ageRange = (body.ageRange || "25-30").slice(0, 40);
    const origin = (body.origin || "Latino").slice(0, 80);
    const faceDetails = (body.faceDetails || "").slice(0, 260);
    const hairStyle = (body.hairStyle || "").slice(0, 200);
    const eyes = (body.eyes || "").slice(0, 120);
    const bodyType = (body.bodyType || "").slice(0, 120);
    const styleVibe = (body.styleVibe || "").slice(0, 200);
    const anchorSignature = (body.anchorSignature || "").slice(0, 200);

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: "Configura GEMINI_API_KEY en Secrets para usar el generador IA (capa gratis).",
      });
      return;
    }

    const prompt = [
      `Diseña una hoja profesional de identidad visual para un modelo virtual consistente (estilo flujo Higgsfield / Apob / Flux / Nano Banana).`,
      `Nombre: ${name}`,
      `Rol: ${role}`,
      `Género: ${gender} | Edad: ${ageRange} | Origen/rasgos: ${origin}`,
      faceDetails ? `Rostro: ${faceDetails}` : "",
      hairStyle ? `Cabello: ${hairStyle}` : "",
      eyes ? `Ojos: ${eyes}` : "",
      bodyType ? `Complexión: ${bodyType}` : "",
      styleVibe ? `Estilo/Vibe: ${styleVibe}` : "",
      anchorSignature ? `Rasgo distintivo ancla: ${anchorSignature}` : "",
      `Redacta todos los prompts fotográficos en INGLÉS (mejora precisión en motores de imagen/video), y las notas de consistencia en ESPAÑOL. Incluye 9 prompts exactos de ángulos (front, three-quarter-left, three-quarter-right, profile-left, profile-right, closeup, full-body, expression-smile, expression-serious) y 3 escenas con imagePrompt + videoMotionPrompt.`,
    ]
      .filter(Boolean)
      .join("\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: prompt,
      system_instruction:
        "Eres director de casting y especialista en consistencia de personajes IA. Escribes prompts fotorrealistas limpios, sin adjetivos basura, especificando lente, iluminación neutra y textura real de piel.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            masterPrompt: { type: "string" },
            negativePrompt: { type: "string" },
            consistencyNotes: { type: "string" },
            angles: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  key: { type: "string" },
                  prompt: { type: "string" },
                },
                required: ["key", "prompt"],
              },
            },
            scenes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  wardrobe: { type: "string" },
                  location: { type: "string" },
                  lighting: { type: "string" },
                  camera: { type: "string" },
                  imagePrompt: { type: "string" },
                  videoMotionPrompt: { type: "string" },
                },
                required: [
                  "title",
                  "wardrobe",
                  "location",
                  "lighting",
                  "camera",
                  "imagePrompt",
                  "videoMotionPrompt",
                ],
              },
            },
          },
          required: ["masterPrompt", "negativePrompt", "consistencyNotes", "angles", "scenes"],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: "Respuesta vacía del modelo. Intenta de nuevo." });
      return;
    }

    res.json(JSON.parse(raw));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error generando ADN del modelo.";
    res.status(500).json({ error: message });
  }
});

// Free-tier natural-language companion ("Lumi") for Spark Studio design platform
app.post("/api/ai/companion", async (req, res) => {
  try {
    const body = (req.body || {}) as {
      message?: string;
      history?: Array<{ role?: string; text?: string }>;
      context?: Record<string, unknown>;
    };

    const userMessage = typeof body.message === "string" ? body.message.trim().slice(0, 1200) : "";
    if (!userMessage) {
      res.status(400).json({ error: "Escribe un mensaje para conversar con Lumi." });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "El chat inteligente con Lumi requiere GEMINI_API_KEY configurada en Ajustes > Secrets.",
      });
      return;
    }

    const recentHistory = Array.isArray(body.history)
      ? body.history
          .slice(-8)
          .map((h) => `${h.role === "user" ? "Usuario" : "Lumi"}: ${String(h.text || "").slice(0, 320)}`)
          .join("\n")
      : "";

    const ctx = body.context || {};
    const prompt = [
      `Estado actual de Spark Studio:`,
      JSON.stringify(ctx),
      recentHistory ? `\nConversación reciente:\n${recentHistory}` : "",
      `\nNuevo mensaje del usuario: ${userMessage}`,
    ]
      .filter(Boolean)
      .join("\n");

    const systemInstruction = `Eres Lumi, la pequeña criatura luminosa compañera oficial de Spark Studio (una plataforma de diseño gráfico, carruseles, portadas de blog, edición de reels/videos, plantillas reutilizables, banco de imágenes, Model Studio y servidor MCP).
Responde SIEMPRE en español, con tono cercano, alegre, claro y breve (2 a 4 frases como máximo salvo que pidan una lista o guía paso a paso).
Puedes responder cualquier duda sobre diseño, tipografía, composición, colores, reels virales, SEO, enlaces a videos/imágenes, plantillas, Model Studio o cómo usar Spark Studio.
Además, cuando el usuario pida hacer algo concreto en la plataforma, devuelve una o más acciones ejecutables en "actions".

Acciones válidas (usa SOLO estos valores exactos de "type"):
- "navigate": params = { "tab": "inicio" | "proyectos" | "plantillas" | "banco" | "design" | "image-lab" | "video" | "model-studio" | "mcp" }
- "create_project": params = { "title": string, "category": "redes" | "blog" | "video", "width": number, "height": number }
  (Formatos sugeridos: Post 1:1 = 1080x1080, Carrusel 4:5 = 1080x1350, Reel/TikTok 9:16 = 1080x1920, Video HD 16:9 = 1920x1080, Portada Blog OG = 1200x630)
- "add_text": SOLO si context.inEditor === true. params = { "text": string, "fontSize": number, "color": "#FFFFFF"|"#121318"|hex, "bgEnabled": boolean, "bgColor": hex }
- "add_shape": SOLO si context.inEditor === true. params = { "shapeKind": "rect" | "ellipse" | "star" | "starburst" | "sparkle" | "heart" | "badge" | "arrow" | "ribbon" | "speech" | "line", "color": hex }
- "add_link_media": para añadir una URL de imagen, video MP4, YouTube, Vimeo, Reel de Instagram o TikTok. params = { "url": string, "label": string, "asKind": "image" | "video" }
- "apply_video_fx": SOLO si context.inEditor === true y context.activeProjectCategory === "video". params = { "transition"?: "none"|"fade"|"dip-black"|"flash"|"slide-left"|"slide-right"|"wipe-left"|"wipe-up"|"zoom"|"blur-zoom"|"spin", "effect"?: "none"|"film-grain"|"vhs"|"light-leak"|"scanlines"|"vignette"|"glitch"|"pulse", "overlay"?: "none"|"letterbox"|"rec-live"|"progress-bar"|"news-frame"|"warm-bokeh"|"dust-soft", "colorFilter"?: "none"|"cinema"|"teal-orange"|"vivid"|"noir"|"warm-film"|"cool-news"|"vintage"|"cyber"|"soft-glow" }
- "queue_licensed_image": si el usuario pide incluir/buscar fotos de personas públicas o imágenes con licencia para el Banco de imágenes. params = { "subjects": string[] }

Si solo estás respondiendo una pregunta o dando consejo creativo, devuelve "actions": [].
Si ejecutaste una acción en "actions", dilo brevemente en "reply". Nunca inventes URLs falsas.`;

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            reply: { type: "string" },
            mood: {
              type: "string",
              enum: ["idle", "happy", "thinking"],
            },
            actions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: {
                    type: "string",
                    enum: [
                      "navigate",
                      "create_project",
                      "add_text",
                      "add_shape",
                      "add_link_media",
                      "apply_video_fx",
                      "queue_licensed_image",
                    ],
                  },
                  label: { type: "string" },
                  tab: { type: "string" },
                  title: { type: "string" },
                  category: { type: "string" },
                  width: { type: "number" },
                  height: { type: "number" },
                  text: { type: "string" },
                  fontSize: { type: "number" },
                  color: { type: "string" },
                  bgEnabled: { type: "boolean" },
                  bgColor: { type: "string" },
                  shapeKind: { type: "string" },
                  url: { type: "string" },
                  asKind: { type: "string" },
                  transition: { type: "string" },
                  effect: { type: "string" },
                  overlay: { type: "string" },
                  colorFilter: { type: "string" },
                  subjects: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: ["type", "label"],
              },
            },
          },
          required: ["reply", "mood", "actions"],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: "La respuesta de Lumi llegó vacía. Intenta de nuevo." });
      return;
    }

    res.json(JSON.parse(raw));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error inesperado al conversar con Lumi.";
    res.status(500).json({ error: message });
  }
});

// Free-tier Video Content Lab director blueprint generator (Higgsfield-style workflow, gemini-helium)
app.post("/api/ai/content-lab/video", async (req, res) => {
  try {
    const body = (req.body || {}) as {
      prompt?: string;
      aspect?: string;
      engineLabel?: string;
      engineSyntax?: string;
      cameraLabel?: string;
      cameraCue?: string;
      styleLabel?: string;
      duration?: number;
      motionIntensity?: number;
      audioMood?: string;
      referenceName?: string;
      ecosystemName?: string;
      channel?: string;
    };

    const rawPrompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 1000) : "";
    if (!rawPrompt) {
      res.status(400).json({ error: "Describe la idea o escena de tu video." });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: "Content Lab requiere GEMINI_API_KEY configurada en Ajustes > Secrets.",
      });
      return;
    }

    const duration = Math.max(3, Math.min(30, Math.round(Number(body.duration) || 12)));
    const shotCount = duration <= 5 ? 2 : duration <= 10 ? 3 : 4;

    const inputPrompt = [
      `Actúa como director cinematográfico de un estudio generativo de video (estilo Higgsfield).`,
      `Brief del usuario: ${rawPrompt}`,
      `Formato principal: ${body.aspect || "9:16"} | Duración objetivo total: ${duration}s (${shotCount} planos/escenas que sumen ~${duration}s).`,
      `Motor de destino: ${body.engineLabel || "Wan 2.2 Director"} (sintaxis: ${body.engineSyntax || "explicit camera trajectory, natural physics"}).`,
      `Movimiento de cámara principal: ${body.cameraLabel || "Slow Push-In"} (${body.cameraCue || "smooth push-in"}).`,
      `Estilo visual: ${body.styleLabel || "UGC E-commerce"}. Intensidad de movimiento: ${Math.max(1, Math.min(10, Number(body.motionIntensity) || 6))}/10.`,
      `Ambiente de audio: ${body.audioMood || "Voz en off + beat sutil"}.`,
      body.referenceName ? `Referencia visual adjunta: ${body.referenceName}.` : "",
      body.ecosystemName ? `Proyecto ecosistema destino: ${body.ecosystemName} (canal: ${body.channel || "multicanal"}).` : "",
      `Redacta "masterPrompt", "negativePrompt", "lightingRecipe" y cada "visualPrompt" en INGLÉS técnico cinematográfico (optimizado para modelos I2V/T2V). Redacta "title", "hook", "aspectNotes", cada "title", "caption", "cameraAction" y "soundCue" en ESPAÑOL natural y viral.`,
      `Elige solo valores válidos exactos para transition, effect, overlay y colorFilter. "palette" debe traer 3 colores hex #RRGGBB (acento, secundario, fondo oscuro).`,
    ]
      .filter(Boolean)
      .join("\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: inputPrompt,
      system_instruction:
        "Eres director de video generativo de alto rendimiento para marcas, noticias y dropshipping. Respondes exclusivamente JSON válido con instrucciones concretas de cámara, ritmo y retención.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            hook: { type: "string" },
            masterPrompt: { type: "string" },
            negativePrompt: { type: "string" },
            lightingRecipe: { type: "string" },
            palette: {
              type: "array",
              items: { type: "string" },
            },
            aspectNotes: {
              type: "object",
              properties: {
                vertical: { type: "string" },
                square: { type: "string" },
                horizontal: { type: "string" },
              },
              required: ["vertical", "square", "horizontal"],
            },
            shots: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  index: { type: "integer" },
                  title: { type: "string" },
                  duration: { type: "number" },
                  caption: { type: "string" },
                  visualPrompt: { type: "string" },
                  cameraAction: { type: "string" },
                  transition: {
                    type: "string",
                    enum: [
                      "none",
                      "fade",
                      "dip-black",
                      "flash",
                      "slide-left",
                      "slide-right",
                      "wipe-left",
                      "wipe-up",
                      "zoom",
                      "blur-zoom",
                      "spin",
                    ],
                  },
                  effect: {
                    type: "string",
                    enum: [
                      "none",
                      "film-grain",
                      "vhs",
                      "light-leak",
                      "scanlines",
                      "vignette",
                      "glitch",
                      "pulse",
                    ],
                  },
                  colorFilter: {
                    type: "string",
                    enum: [
                      "normal",
                      "news-cool",
                      "teal-orange",
                      "cinema",
                      "editorial",
                      "sunset",
                      "vivid",
                      "vhs-90s",
                      "noir",
                      "high-contrast",
                    ],
                  },
                  overlay: {
                    type: "string",
                    enum: [
                      "none",
                      "letterbox",
                      "rec-live",
                      "progress-bar",
                      "news-frame",
                      "warm-bokeh",
                      "dust-soft",
                    ],
                  },
                  soundCue: { type: "string" },
                },
                required: [
                  "index",
                  "title",
                  "duration",
                  "caption",
                  "visualPrompt",
                  "cameraAction",
                  "transition",
                  "effect",
                  "colorFilter",
                  "overlay",
                  "soundCue",
                ],
              },
            },
          },
          required: [
            "title",
            "hook",
            "masterPrompt",
            "negativePrompt",
            "lightingRecipe",
            "palette",
            "aspectNotes",
            "shots",
          ],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: "Respuesta vacía del director de video IA." });
      return;
    }

    res.json(JSON.parse(raw));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error generando plan de video.";
    res.status(500).json({ error: message });
  }
});

// Free-tier Image Lab art-direction generator (Higgsfield-style workflow, gemini-helium)
app.post("/api/ai/content-lab/image", async (req, res) => {
  try {
    const body = (req.body || {}) as {
      prompt?: string;
      aspect?: string;
      engineLabel?: string;
      engineSyntax?: string;
      styleLabel?: string;
      lensLabel?: string;
      lightingLabel?: string;
      variantCount?: number;
      referenceName?: string;
      ecosystemName?: string;
      channel?: string;
    };

    const rawPrompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 1000) : "";
    if (!rawPrompt) {
      res.status(400).json({ error: "Describe la imagen o campaña que quieres crear." });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: "Image Lab requiere GEMINI_API_KEY configurada en Ajustes > Secrets.",
      });
      return;
    }

    const count = body.variantCount === 2 ? 2 : 4;

    const inputPrompt = [
      `Actúa como director de arte comercial de un estudio generativo de imagen (estilo Higgsfield).`,
      `Brief del usuario: ${rawPrompt}`,
      `Formato: ${body.aspect || "1:1"} | Número de variantes distintas: ${count}.`,
      `Motor destino: ${body.engineLabel || "FLUX.1 Dev"} (sintaxis: ${body.engineSyntax || "natural language studio photography"}).`,
      `Estilo: ${body.styleLabel || "Producto Estudio"} | Lente: ${body.lensLabel || "50mm"} | Iluminación: ${body.lightingLabel || "Luz suave estudio"}.`,
      body.referenceName ? `Referencia / modelo seleccionado: ${body.referenceName}.` : "",
      body.ecosystemName ? `Proyecto ecosistema destino: ${body.ecosystemName} (canal: ${body.channel || "multicanal"}).` : "",
      `Entrega exactamente ${count} conceptos visuales claramente diferenciados (ej: hero minimalista, ángulo dramático, lifestyle UGC, alto impacto promocional).`,
      `Redacta "imagePrompt", "negativePrompt", "cameraSpec", "lightingSpec" y "composition" en INGLÉS técnico fotográfico.`,
      `Redacta "label", "headline" (máx 6 palabras), "subtitle", "cta" (máx 3 palabras), "caption", "altText" y "slug" en ESPAÑOL. "palette" debe traer 4 colores hex #RRGGBB armónicos (acento, secundario, fondo oscuro, claro).`,
    ]
      .filter(Boolean)
      .join("\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: inputPrompt,
      system_instruction:
        "Eres director de arte y estratega creativo para marcas, e-commerce, blogs y redes sociales. Entregas variantes listas para convertir en piezas gráficas y plantillas reutilizables.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            variants: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  label: { type: "string" },
                  headline: { type: "string" },
                  subtitle: { type: "string" },
                  cta: { type: "string" },
                  caption: { type: "string" },
                  altText: { type: "string" },
                  slug: { type: "string" },
                  imagePrompt: { type: "string" },
                  negativePrompt: { type: "string" },
                  cameraSpec: { type: "string" },
                  lightingSpec: { type: "string" },
                  composition: { type: "string" },
                  palette: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: [
                  "id",
                  "label",
                  "headline",
                  "subtitle",
                  "cta",
                  "caption",
                  "altText",
                  "slug",
                  "imagePrompt",
                  "negativePrompt",
                  "cameraSpec",
                  "lightingSpec",
                  "composition",
                  "palette",
                ],
              },
            },
          },
          required: ["variants"],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: "Respuesta vacía del director de imagen IA." });
      return;
    }

    res.json(JSON.parse(raw));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error generando conceptos de imagen.";
    res.status(500).json({ error: message });
  }
});

// Mount Vite in dev or serve built assets in production
async function startServer() {
  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Spark Studio listo en http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("No se pudo iniciar el servidor:", err);
  process.exit(1);
});
