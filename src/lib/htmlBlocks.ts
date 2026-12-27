export type HtmlBlockCategory =
  | "landing"
  | "auth"
  | "navbar"
  | "pricing"
  | "features"
  | "ecommerce"
  | "social-proof"
  | "dashboard"
  | "forms"
  | "content"
  | "footer"
  | "quotes"
  | "invoices"
  | "emails";

export interface HtmlBlock {
  id: string;
  title: string;
  category: HtmlBlockCategory;
  description: string;
  tags: string[];
  /** Min recommended iframe preview height in px at desktop width */
  previewHeight: number;
  /** Whether the block includes interactive inline JS (tabs, accordion, countdown, toggle, etc.) */
  interactive?: boolean;
  /** Whether the block is optimized for printing / Save as PDF (quotes, budgets, invoices) */
  printable?: boolean;
  /** Complete self-contained CSS scoped to the block */
  css: string;
  /** Semantic, clean HTML markup */
  html: string;
  /** Optional tiny vanilla JS snippet for interactivity */
  js?: string;
}

export const HTML_BLOCK_CATEGORIES: {
  id: HtmlBlockCategory;
  label: string;
  shortLabel: string;
}[] = [
  { id: "quotes", label: "Presupuestos y Cotizaciones", shortLabel: "Cotizaciones" },
  { id: "invoices", label: "Facturas, Recibos e Invoices", shortLabel: "Facturas / Invoices" },
  { id: "emails", label: "Emails Transaccionales y Newsletters", shortLabel: "Emails" },
  { id: "landing", label: "Landing Pages y Heroes", shortLabel: "Landings" },
  { id: "auth", label: "Logins, Registro y Auth", shortLabel: "Logins / Auth" },
  { id: "navbar", label: "Barras de Navegación", shortLabel: "Navbars" },
  { id: "pricing", label: "Precios y Checkout", shortLabel: "Precios" },
  { id: "features", label: "Features y Bento Grids", shortLabel: "Bento / Features" },
  { id: "ecommerce", label: "E-commerce y Dropshipping", shortLabel: "E-commerce" },
  { id: "social-proof", label: "Testimonios, Logos y FAQ", shortLabel: "Prueba Social" },
  { id: "dashboard", label: "Dashboards, Tablas y App UI", shortLabel: "Dashboards" },
  { id: "forms", label: "Formularios y Captación", shortLabel: "Formularios" },
  { id: "content", label: "Noticias, Blog y Editorial", shortLabel: "Blog / Noticias" },
  { id: "footer", label: "CTAs y Footers", shortLabel: "CTAs / Footers" },
];

export function getCategoryLabel(category: HtmlBlockCategory): string {
  return (
    HTML_BLOCK_CATEGORIES.find((c) => c.id === category)?.label || category
  );
}

/**
 * Generates a standalone copy-paste HTML5 document for download or full-page use.
 * Zero external CDN dependencies so it renders identically offline and online.
 * Includes clean @media print defaults for invoices, quotes, and proposals.
 */
export function buildStandaloneHtml(
  block: HtmlBlock,
  theme: "light" | "dark" = "light",
  includePrintBridge = false
): string {
  const safeTitle = block.title.replace(/[<>]/g, "");
  const themeAttr = theme === "dark" ? ' data-theme="dark"' : "";
  const printBridge = includePrintBridge
    ? `\n  <script>window.addEventListener('message',function(e){if(e.data==='spark-print'){window.print();}});</script>`
    : "";
  const jsBlock = block.js ? `\n  <script>\n${block.js}\n  </script>` : "";

  return `<!DOCTYPE html>
<html lang="es"${themeAttr}>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <style>
    :root {
      --bg: #ffffff;
      --surface: #f7f7f5;
      --surface-2: #efefef;
      --text: #141418;
      --muted: #5d5d68;
      --border: rgba(20, 20, 24, 0.12);
      --accent: #e8452c;
      --accent-hover: #cf3922;
      --accent-fg: #ffffff;
      --ok: #15803d;
      --warn: #b45309;
      --radius: 12px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "DM Sans", Roboto, Helvetica, Arial, sans-serif;
    }
    [data-theme="dark"] {
      --bg: #111318;
      --surface: #191c24;
      --surface-2: #222631;
      --text: #f3f4f6;
      --muted: #9aa0ae;
      --border: rgba(255, 255, 255, 0.1);
      --accent: #ef5238;
      --accent-hover: #f4664d;
      --accent-fg: #ffffff;
      --ok: #4ade80;
      --warn: #fbbf24;
    }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    img, svg { max-width: 100%; display: block; }
    button, input, select, textarea { font: inherit; }
    @media print {
      :root, [data-theme="dark"] {
        --bg: #ffffff !important;
        --surface: #f8f8f6 !important;
        --surface-2: #f0f0ed !important;
        --text: #111114 !important;
        --muted: #55555f !important;
        --border: rgba(0, 0, 0, 0.14) !important;
      }
      body { background: #ffffff !important; color: #111114 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .no-print { display: none !important; }
      @page { margin: 12mm; }
    }
${block.css}
  </style>
</head>
<body>
${block.html}${jsBlock}${printBridge}
</body>
</html>`;
}

/**
 * Generates a snippet-only copy payload (style + html + optional script)
 * ready to embed inside an existing webpage or CMS custom HTML block.
 */
export function buildSnippetHtml(block: HtmlBlock): string {
  const jsPart = block.js ? `\n<script>\n${block.js}\n</script>` : "";
  return `<!-- ${block.title} -->\n<style>\n${block.css}\n</style>\n\n${block.html}${jsPart}`;
}
