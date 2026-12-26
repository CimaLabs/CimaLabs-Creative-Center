export type FreeModelCategory =
  | "bg-remove"
  | "inpainting"
  | "isolate"
  | "upscale"
  | "video-audio"
  | "copy-seo";

export type FreeModelEntry = {
  id: string;
  name: string;
  category: FreeModelCategory;
  categoryLabel: string;
  runtime: "Navegador (Gratis)" | "Self-host (Gratis)" | "API capa gratis";
  license: string;
  summary: string;
  bestFor: string;
  stackHint: string;
};

export const FREE_MODEL_CATEGORIES: { id: "todos" | FreeModelCategory; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "bg-remove", label: "Quitar fondo" },
  { id: "inpainting", label: "Borrar personas / objetos" },
  { id: "isolate", label: "Dejar 1 persona" },
  { id: "upscale", label: "Mejorar / Escalar" },
  { id: "video-audio", label: "Video y audio" },
  { id: "copy-seo", label: "Copy y SEO" },
];

export const FREE_MODELS: FreeModelEntry[] = [
  {
    id: "imgly-bg",
    name: "@imgly/background-removal",
    category: "bg-remove",
    categoryLabel: "Quitar fondo",
    runtime: "Navegador (Gratis)",
    license: "AGPL-3.0",
    summary:
      "Corre 100 % en el navegador usando ONNX/WebAssembly sin mandar fotos a un servidor ni pagar créditos.",
    bestFor: "Integrar recorte automático en un solo clic dentro de tu propia app.",
    stackHint: "npm + ONNX Runtime Web / WebGPU",
  },
  {
    id: "birefnet",
    name: "BiRefNet",
    category: "bg-remove",
    categoryLabel: "Quitar fondo",
    runtime: "Self-host (Gratis)",
    license: "MIT",
    summary:
      "Uno de los mejores modelos abiertos para recortes difíciles (cabello, cristal, productos complejos) con licencia comercial.",
    bestFor: "Calidad de estudio tipo remove.bg en tu propio servidor o Space.",
    stackHint: "Python / Hugging Face / Transformers.js",
  },
  {
    id: "u2net",
    name: "U²-Net (rembg)",
    category: "bg-remove",
    categoryLabel: "Quitar fondo",
    runtime: "Self-host (Gratis)",
    license: "Apache 2.0",
    summary:
      "Ligero, muy maduro y rápido incluso en CPU. Ideal para procesar lotes de imágenes para blog y e-commerce.",
    bestFor: "Automatizar recorte masivo por lote sin GPU cara.",
    stackHint: "rembg CLI o API FastAPI gratis",
  },
  {
    id: "rmbg-14",
    name: "BRIA RMBG-1.4",
    category: "bg-remove",
    categoryLabel: "Quitar fondo",
    runtime: "Self-host (Gratis)",
    license: "No comercial (revisar)",
    summary:
      "Excelente precisión en fotografía de producto y retratos. Requiere licencia comercial si se monetiza a escala.",
    bestFor: "Pruebas internas, prototipos y flujos personales.",
    stackHint: "Hugging Face / Transformers.js",
  },
  {
    id: "lama",
    name: "LaMa (Large Mask Inpainting)",
    category: "inpainting",
    categoryLabel: "Borrar personas / objetos",
    runtime: "Self-host (Gratis)",
    license: "Apache 2.0",
    summary:
      "Estándar gratuito para borrar personas, cables, marcas o texto de fotos rellenando el fondo de forma coherente y muy rápida.",
    bestFor: "Eliminar personas o intrusos de fondos urbanos y paisajes.",
    stackHint: "IOPaint / ONNX / Python",
  },
  {
    id: "iopaint",
    name: "IOPaint",
    category: "inpainting",
    categoryLabel: "Borrar personas / objetos",
    runtime: "Self-host (Gratis)",
    license: "Apache 2.0",
    summary:
      "Herramienta abierta lista para ejecutar en local que empaqueta LaMa, MAT y SDXL Inpainting con interfaz web y API.",
    bestFor: "Levantar tu propio puente HTTP gratuito de borrado mágico.",
    stackHint: "pip install iopaint (local o GPU barata)",
  },
  {
    id: "sdxl-inpaint",
    name: "SDXL Inpainting",
    category: "inpainting",
    categoryLabel: "Borrar personas / objetos",
    runtime: "Self-host (Gratis)",
    license: "OpenRAIL++",
    summary:
      "Cuando hay que reconstruir escenas complejas detrás de una persona borrada, genera texturas mucho más realistas que el relleno simple.",
    bestFor: "Reemplazo generativo de zonas grandes en GPU.",
    stackHint: "Diffusers / ComfyUI API",
  },
  {
    id: "sam2",
    name: "SAM 2 (Segment Anything 2)",
    category: "isolate",
    categoryLabel: "Dejar 1 persona",
    runtime: "Self-host (Gratis)",
    license: "Apache 2.0",
    summary:
      "Permite hacer clic en una sola persona (o seguirla en video) para aislarla del resto con bordes ultra limpios.",
    bestFor: "Dejar únicamente a un protagonista en fotos grupales y clips.",
    stackHint: "Meta SAM 2 / ONNX / Hugging Face",
  },
  {
    id: "mediapipe-seg",
    name: "MediaPipe Image Segmenter",
    category: "isolate",
    categoryLabel: "Dejar 1 persona",
    runtime: "Navegador (Gratis)",
    license: "Apache 2.0",
    summary:
      "Modelo ultra ligero de Google que separa personas del fondo en tiempo real dentro del navegador sin backend.",
    bestFor: "Recorte rápido de retratos, miniaturas de YouTube y webcam.",
    stackHint: "@mediapipe/tasks-vision (WebGL/WASM)",
  },
  {
    id: "modnet",
    name: "MODNet",
    category: "isolate",
    categoryLabel: "Dejar 1 persona",
    runtime: "Navegador (Gratis)",
    license: "Apache 2.0",
    summary:
      "Especializado en retratos humanos con bordes de pelo naturales y peso muy reducido.",
    bestFor: "Miniaturas de YouTube, portadas de reels y avatares.",
    stackHint: "Transformers.js / ONNX Web",
  },
  {
    id: "realesrgan",
    name: "Real-ESRGAN",
    category: "upscale",
    categoryLabel: "Mejorar / Escalar",
    runtime: "Self-host (Gratis)",
    license: "BSD-3",
    summary:
      "Aumenta la resolución 2× y 4× recuperando nitidez en fotos pequeñas de redes o artículos antiguos.",
    bestFor: "Rescatar imágenes comprimidas antes de subirlas a tu blog.",
    stackHint: "realesrgan-ncnn-vulkan (CPU/GPU)",
  },
  {
    id: "gfpgan",
    name: "GFPGAN / CodeFormer",
    category: "upscale",
    categoryLabel: "Mejorar / Escalar",
    runtime: "Self-host (Gratis)",
    license: "Apache 2.0 / S-Lab",
    summary:
      "Restaura rostros borrosos o de baja luz con detalle natural para portadas editoriales.",
    bestFor: "Portadas de entrevistas, noticias y miniaturas.",
    stackHint: "Python / Replicate / HF Spaces",
  },
  {
    id: "whisper",
    name: "Whisper (Transformers.js)",
    category: "video-audio",
    categoryLabel: "Video y audio",
    runtime: "Navegador (Gratis)",
    license: "MIT",
    summary:
      "Transcribe audio a texto con marcas de tiempo para generar subtítulos automáticos de Reels, TikTok y YouTube.",
    bestFor: "Subtitulado rápido gratis sin pagar plataformas mensuales.",
    stackHint: "@huggingface/transformers (tiny/small)",
  },
  {
    id: "ffmpeg-wasm",
    name: "FFmpeg.wasm",
    category: "video-audio",
    categoryLabel: "Video y audio",
    runtime: "Navegador (Gratis)",
    license: "MIT / LGPL",
    summary:
      "Convierte WebM a MP4, extrae audio, recorta clips y optimiza pesos de video directamente en tu equipo.",
    bestFor: "Exportar Reels compatibles con Instagram/TikTok sin servidor.",
    stackHint: "@ffmpeg/ffmpeg (SharedArrayBuffer)",
  },
  {
    id: "gemini-free",
    name: "Gemini (Capa gratuita)",
    category: "copy-seo",
    categoryLabel: "Copy y SEO",
    runtime: "API capa gratis",
    license: "Cuota gratuita",
    summary:
      "Ya integrado en Spark Studio para redactar titulares, guiones, captions, alt-text, meta SEO y sugerencias de paleta.",
    bestFor: "Productividad editorial diaria para tu blog y tus 6 redes.",
    stackHint: "Ya activo en /api/ai/copy y /api/ai/seo",
  },
];
