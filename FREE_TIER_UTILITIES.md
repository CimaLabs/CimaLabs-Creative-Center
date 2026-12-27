# Utilidades Multimedia — Capa Gratuita y Proveedores Instalados

Este documento detalla qué motores y servicios **de capa gratuita / open source** están instalados y conectados en Spark Studio para descargar videos, quitar marcas de agua, extraer audio y transcribir subtítulos, junto con sus límites y orden de respaldo (fallback).

---

## 1. Herramientas instaladas localmente en el servidor ($0, sin API key)

| Utilidad | Ubicación / Versión | Uso en la app | Capa gratuita / Límites | Licencia |
| :--- | :--- | :--- | :--- | :--- |
| **`yt-dlp`** | `./bin/yt-dlp` (`2026.12.12`) | Descargar videos y audio de **YouTube, Shorts, TikTok (sin marca de agua), Facebook, Instagram Reels, X/Twitter, Reddit, Vimeo, Pinterest** y +1,800 sitios. También extrae subtítulos automáticos. | **100% gratis e ilimitado** (ejecución local, sin cuota externa). Tope interno de seguridad: 65 MB por descarga. | Unlicense (Open Source) |
| **`FFmpeg` + `FFprobe`** | `/usr/bin/ffmpeg` (`4.4.2`) | Extraer audio (`MP3`, `WAV`, `M4A`), normalización `loudnorm`, limpieza/recorte/difuminado de marcas de agua (`delogo`, `crop`, `boxblur`), mezcla/fusión de video+audio y preparación 16kHz para transcripción. | **100% gratis e ilimitado** (procesamiento CPU local). | LGPL / GPL |

> **Nota de seguridad**: `yt-dlp` se invoca exclusivamente con `execFile` (sin shell), validando antes cada URL contra hosts/IPs privadas, usando `--no-exec`, `--no-playlist`, `--max-filesize` y separador `--` antes de la URL.

---

## 2. APIs públicas gratuitas conectadas (sin clave)

| Servicio | Endpoint | Uso | Capa gratuita / Límites |
| :--- | :--- | :--- | :--- |
| **TikWM Public API** | `https://www.tikwm.com/api/` | Resolución rápida de videos **TikTok HD sin marca de agua** y audio MP3 original. | Gratis sin API key. Sujeto a límite de tasa por IP (~1 req/seg recomendada). Fallback automático a `yt-dlp`. |
| **YouTube oEmbed + Miniaturas** | `https://www.youtube.com/oembed` / `i.ytimg.com` | Título, autor, incrustación y miniaturas HD/SD/HQ sin consumir cuota de YouTube Data API. | Gratis sin API key. |
| **Piped API (espejos)** | `pipedapi.kavin.rocks`, `pipedapi.adminforge.de` | Respaldo secundario de streams de YouTube cuando un origen limita la consulta directa. | Gratis sin API key (depende de disponibilidad comunitaria; timeout corto de 4.5s). |

---

## 3. Proveedores opcionales / con clave en `.env`

| Proveedor | Variable de entorno | Uso | Capa gratuita / Cómo activarlo |
| :--- | :--- | :--- | :--- |
| **Cobalt (instancia propia)** | `COBALT_API_URL` (+ opcional `COBALT_API_KEY`) | Motor open source adicional para YouTube, TikTok, Facebook, Instagram y X. | Gratis desplegando tu propia instancia Docker (`github.com/imputnet/cobalt`) en un VPS o capa gratuita de Railway. La instancia pública oficial (`api.cobalt.tools`) bloquea clientes externos con anti-bot. |
| **Gemini 3.5 Transcribe** | `GEMINI_API_KEY` (ya configurada en Secrets) | Transcripción IA precisa en español/otros idiomas de **cualquier archivo local o descargado**, más segmentación en bloques `.srt`. | Incluida en la capa gratuita de Gemini API / Google AI Studio (sujeta a límites RPM/RPD de tu clave). Cuando no está disponible o el video tiene subtítulos propios, Spark Studio usa el extractor gratuito `yt-dlp --write-auto-sub`. |

---

## 4. Orden de respaldo (Fallback Chain) por herramienta

1. **YouTube Extractor (`POST /api/video-tools/youtube`)**
   - Metadatos y miniaturas: `YouTube oEmbed` + `i.ytimg.com`.
   - Streams y duración: `yt-dlp --dump-json` → respaldo `Piped API`.
   - Descarga directa real (MP4/MP3): `yt-dlp` local + `FFmpeg` merge.
2. **TikTok Sin Marca de Agua (`POST /api/video-tools/tiktok`)**
   - 1º `TikWM API` (HD sin marca + audio MP3) → 2º `yt-dlp --dump-json` (sin marca de agua) → 3º `TikTok oEmbed` (metadatos).
   - Fallback local para videos ya guardados: `FFmpeg` (`delogo` / `crop` / `boxblur`).
3. **Descargador Universal (`POST /api/video-tools/probe-url` & `/download-url`)**
   - Facebook, Instagram, YouTube, TikTok, X/Twitter, Vimeo, Reddit, etc.:
     - 1º `yt-dlp` local (+ merge `FFmpeg` si video y audio vienen separados)
     - 2º `Cobalt` (si `COBALT_API_URL` está configurada)
     - 3º Proxy HTTP directo / OpenGraph HTML5
4. **Extractor de Audio (`POST /api/video-tools/extract-audio`)**
   - Acepta archivo local, URL directa o **cualquier enlace social** (descarga con `yt-dlp` y convierte con `FFmpeg` a `MP3`, `WAV` o `M4A` normalizado).
5. **Transcriptor de Audio y Video (`POST /api/video-tools/transcribe`)**
   - Si recibe un enlace social (YouTube/TikTok/etc.): intenta 1º **subtítulos nativos/automáticos gratis vía `yt-dlp`** (0 tokens).
   - Si es archivo local o no existen subtítulos previos: comprime con `FFmpeg` (16kHz mono MP3) y transcribe con `gemini-3.5-transcribe` + bloques `.srt`.

---

## 5. Endpoint de diagnóstico en vivo

Puedes consultar el estado real y la ficha de todos los proveedores desde:

```http
GET /api/video-tools/providers
```

También está visible dentro de la pestaña **Video → Video Tools → Proveedores gratuitos**.
