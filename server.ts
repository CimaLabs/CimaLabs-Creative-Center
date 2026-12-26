import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { createMcpRouter } from "./server/mcpServer";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "10mb" }));
app.use(createMcpRouter());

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
