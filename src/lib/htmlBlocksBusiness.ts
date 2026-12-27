import type { HtmlBlock } from "./htmlBlocks";

export const HTML_BLOCKS_BUSINESS: HtmlBlock[] = [
  // ==================== PRESUPUESTOS Y COTIZACIONES (8) ====================
  {
    id: "quote-web-dev",
    title: "Cotización Desarrollo Web y Software",
    category: "quotes",
    description:
      "Presupuesto editable por fases (UI, desarrollo, QA, despliegue) con cálculo automático en vivo de subtotal, IVA y total.",
    tags: ["cotizacion", "presupuesto", "web", "software", "agencia", "editable"],
    previewHeight: 620,
    interactive: true,
    printable: true,
    css: `
      .qw-page { max-width: 820px; margin: 24px auto; background: var(--bg); border: 1px solid var(--border); border-radius: 14px; padding: 40px; }
      .qw-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; border-bottom: 1px solid var(--border); padding-bottom: 22px; margin-bottom: 24px; }
      .qw-brand { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
      .qw-sub { font-size: 12px; color: var(--muted); margin-top: 4px; }
      .qw-doc { text-align: right; }
      .qw-doc h1 { margin: 0; font-size: 22px; letter-spacing: -0.02em; }
      .qw-meta { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; margin-top: 4px; }
      .qw-parties { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 26px; font-size: 13px; }
      .qw-lbl { font-size: 11px; font-weight: 700; color: var(--muted); margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.04em; }
      .qw-tbl { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
      .qw-tbl th, .qw-tbl td { padding: 11px 10px; border-bottom: 1px solid var(--border); text-align: left; vertical-align: top; }
      .qw-tbl th { font-size: 11px; color: var(--muted); font-weight: 700; background: var(--surface); }
      .qw-num { text-align: right !important; font-variant-numeric: tabular-nums; white-space: nowrap; }
      .qw-totals { margin-left: auto; width: 100%; max-width: 280px; display: grid; gap: 8px; font-size: 13px; font-variant-numeric: tabular-nums; }
      .qw-trow { display: flex; justify-content: space-between; color: var(--muted); }
      .qw-grand { display: flex; justify-content: space-between; font-size: 18px; font-weight: 800; color: var(--text); border-top: 1px solid var(--border); padding-top: 10px; margin-top: 4px; }
      .qw-terms { margin-top: 28px; padding-top: 18px; border-top: 1px solid var(--border); display: grid; grid-template-columns: 1fr 1fr; gap: 20px; font-size: 12px; color: var(--muted); }
      .qw-terms strong { display: block; color: var(--text); margin-bottom: 4px; }
      .qw-ctrl { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; font-size: 12px; color: var(--muted); }
      .qw-ctrl input { width: 64px; padding: 5px 8px; border: 1px solid var(--border); border-radius: 6px; background: var(--surface); color: var(--text); font-variant-numeric: tabular-nums; }
      @media (max-width: 640px) { .qw-page { padding: 22px; margin: 10px; } .qw-head, .qw-parties, .qw-terms { grid-template-columns: 1fr; flex-direction: column; } .qw-doc { text-align: left; } }
    `,
    html: `<article class="qw-page">
  <header class="qw-head">
    <div>
      <div class="qw-brand">NorteDev Studio</div>
      <div class="qw-sub">Desarrollo Web & Producto Digital · hola@nortedev.io</div>
    </div>
    <div class="qw-doc">
      <h1>Cotización #COT-2026-084</h1>
      <div class="qw-meta">Emisión: 27 Dic 2026 · Válida por 15 días</div>
    </div>
  </header>

  <section class="qw-parties">
    <div>
      <div class="qw-lbl">Preparado para</div>
      <strong>Comercial Aurora S.A.</strong><br/>
      Atención: Lic. Andrés Morales<br/>
      am@aurora.example
    </div>
    <div>
      <div class="qw-lbl">Proyecto</div>
      <strong>Rediseño E-commerce + Checkout</strong><br/>
      Plazo estimado: 4 semanas<br/>
      Moneda: USD
    </div>
  </section>

  <table class="qw-tbl" id="qwTbl">
    <thead>
      <tr><th>Concepto y entregable</th><th>Cant.</th><th class="qw-num">Tarifa</th><th class="qw-num">Importe</th></tr>
    </thead>
    <tbody>
      <tr data-qty="1" data-unit="950"><td><strong>Diseño UX/UI responsivo</strong><br/><span style="color:var(--muted);font-size:12px">Wireframes, sistema visual y 5 vistas en Figma.</span></td><td>1</td><td class="qw-num">$950.00</td><td class="qw-num">$950.00</td></tr>
      <tr data-qty="1" data-unit="1600"><td><strong>Desarrollo Frontend & Tienda</strong><br/><span style="color:var(--muted);font-size:12px">Catálogo, filtros, carrito y optimización Core Web Vitals.</span></td><td>1</td><td class="qw-num">$1,600.00</td><td class="qw-num">$1,600.00</td></tr>
      <tr data-qty="8" data-unit="60"><td><strong>Integración de pagos y QA</strong><br/><span style="color:var(--muted);font-size:12px">Pasarela local, webhooks, pruebas móviles y despliegue.</span></td><td>8 h</td><td class="qw-num">$60.00</td><td class="qw-num">$480.00</td></tr>
    </tbody>
  </table>

  <div class="qw-ctrl no-print">
    <span>Ajustar impuesto / IVA (%): <input id="qwTax" type="number" min="0" max="40" value="16" /></span>
    <span>Tip: Pulsa Imprimir / PDF para guardar listo</span>
  </div>

  <div class="qw-totals">
    <div class="qw-trow"><span>Subtotal</span><span id="qwSub">$3,030.00</span></div>
    <div class="qw-trow"><span id="qwTaxLbl">IVA (16%)</span><span id="qwTaxVal">$484.80</span></div>
    <div class="qw-grand"><span>Total USD</span><span id="qwGrand">$3,514.80</span></div>
  </div>

  <section class="qw-terms">
    <div><strong>Forma de pago</strong>50% anticipo para iniciar · 50% al publicar en producción. Transferencia bancaria o tarjeta.</div>
    <div><strong>Incluye</strong>Garantía técnica de 30 días post-lanzamiento y capacitación de 1 hora al equipo.</div>
  </section>
</article>`,
    js: `function qwCalc(){
  var sub = 0;
  document.querySelectorAll('#qwTbl tbody tr').forEach(function(tr){
    sub += Number(tr.dataset.qty||1) * Number(tr.dataset.unit||0);
  });
  var pct = Number(document.getElementById('qwTax')?.value || 0);
  var tax = sub * (pct / 100);
  var fmt = function(n){ return '$' + n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}); };
  document.getElementById('qwSub').textContent = fmt(sub);
  document.getElementById('qwTaxLbl').textContent = 'IVA (' + pct + '%)';
  document.getElementById('qwTaxVal').textContent = fmt(tax);
  document.getElementById('qwGrand').textContent = fmt(sub + tax);
}
document.getElementById('qwTax')?.addEventListener('input', qwCalc);`,
  },
  {
    id: "quote-marketing-agency",
    title: "Presupuesto Agencia Marketing y Redes",
    category: "quotes",
    description:
      "Propuesta comparativa de 3 retainers mensuales (Gestión Social, Growth y Full Funnel) para cerrar clientes rápido.",
    tags: ["presupuesto", "marketing", "redes", "tiktok", "agencia", "cotizacion"],
    previewHeight: 540,
    printable: true,
    css: `
      .qm-page { max-width: 900px; margin: 24px auto; padding: 36px; border: 1px solid var(--border); border-radius: 14px; background: var(--bg); }
      .qm-top { display: flex; justify-content: space-between; gap: 20px; border-bottom: 1px solid var(--border); padding-bottom: 18px; margin-bottom: 24px; }
      .qm-top h1 { margin: 0; font-size: 24px; letter-spacing: -0.02em; }
      .qm-meta { font-size: 12px; color: var(--muted); }
      .qm-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
      .qm-plan { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 22px; display: flex; flex-direction: column; }
      .qm-plan.rec { background: var(--bg); border-color: var(--accent); }
      .qm-plan h2 { margin: 0; font-size: 16px; }
      .qm-price { font-size: 28px; font-weight: 800; font-variant-numeric: tabular-nums; margin: 10px 0 4px; }
      .qm-note { font-size: 12px; color: var(--muted); margin-bottom: 14px; }
      .qm-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; font-size: 12.5px; color: var(--muted); flex: 1; }
      .qm-list li { padding-left: 14px; position: relative; }
      .qm-list li::before { content: "•"; color: var(--accent); position: absolute; left: 0; font-weight: 800; }
      .qm-foot { margin-top: 22px; padding-top: 16px; border-top: 1px solid var(--border); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; font-size: 12px; color: var(--muted); }
      @media (max-width: 740px) { .qm-grid { grid-template-columns: 1fr; } .qm-top { flex-direction: column; } }
    `,
    html: `<article class="qm-page">
  <header class="qm-top">
    <div>
      <div class="qm-meta">Propuesta #MKT-118 · Pulso Social Media</div>
      <h1>Plan de Contenido y Crecimiento Digital</h1>
    </div>
    <div style="text-align:right" class="qm-meta">
      <strong style="color:var(--text);display:block">Cliente: Cafetería Origen</strong>
      Vigencia: 20 días · Sin permanencia forzosa
    </div>
  </header>

  <div class="qm-grid">
    <section class="qm-plan">
      <h2>Presencia</h2>
      <div class="qm-price">$490<span style="font-size:13px;font-weight:500;color:var(--muted)">/mes</span></div>
      <div class="qm-note">Ideal para mantener marca activa</div>
      <ul class="qm-list">
        <li>12 posts estáticos / carruseles</li>
        <li>4 Reels o TikToks editados</li>
        <li>Copywriting y calendario mensual</li>
        <li>Reporte básico de alcance</li>
      </ul>
    </section>

    <section class="qm-plan rec">
      <div style="font-size:11px;font-weight:700;color:var(--accent);margin-bottom:4px">Opción recomendada</div>
      <h2>Growth Viral</h2>
      <div class="qm-price">$950<span style="font-size:13px;font-weight:500;color:var(--muted)">/mes</span></div>
      <div class="qm-note">Producción + pauta en Meta/TikTok</div>
      <ul class="qm-list">
        <li>16 diseños + 10 videos cortos</li>
        <li>Gestión de pauta (hasta $2K ad spend)</li>
        <li>Pruebas A/B de ganchos y creativos</li>
        <li>Llamada quincenal de optimización</li>
      </ul>
    </section>

    <section class="qm-plan">
      <h2>Full Funnel</h2>
      <div class="qm-price">$1,750<span style="font-size:13px;font-weight:500;color:var(--muted)">/mes</span></div>
      <div class="qm-note">Adquisición multicanal + web</div>
      <ul class="qm-list">
        <li>20 videos cortos + UGC guionado</li>
        <li>Meta Ads + Google Ads + Email</li>
        <li>Optimización de landings de oferta</li>
        <li>Tablero KPI actualizado semanal</li>
      </ul>
    </section>
  </div>

  <footer class="qm-foot">
    <span>* El presupuesto de pauta publicitaria se factura directo a la cuenta del cliente.</span>
    <span>Contacto: crecimiento@pulsosocial.co</span>
  </footer>
</article>`,
  },
  {
    id: "quote-construction",
    title: "Cotización Construcción y Remodelación",
    category: "quotes",
    description:
      "Presupuesto de obra civil / reformas con partidas por m², materiales, mano de obra y cronograma de avance.",
    tags: ["cotizacion", "construccion", "remodelacion", "obra", "arquitectura"],
    previewHeight: 580,
    printable: true,
    css: `
      .qc-page { max-width: 840px; margin: 24px auto; padding: 36px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); }
      .qc-bar { border-bottom: 2px solid var(--text); padding-bottom: 16px; margin-bottom: 20px; display: flex; justify-content: space-between; gap: 16px; }
      .qc-bar h1 { margin: 0; font-size: 22px; }
      .qc-info { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; margin-bottom: 20px; font-size: 12.5px; }
      .qc-info span { color: var(--muted); display: block; font-size: 11px; }
      .qc-tbl { width: 100%; border-collapse: collapse; font-size: 12.5px; margin-bottom: 18px; }
      .qc-tbl th, .qc-tbl td { padding: 10px 8px; border-bottom: 1px solid var(--border); text-align: left; }
      .qc-tbl th { background: var(--surface); font-size: 11px; color: var(--muted); }
      .qc-r { text-align: right !important; font-variant-numeric: tabular-nums; }
      .qc-sum { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 24px; align-items: start; }
      .qc-notes { font-size: 12px; color: var(--muted); line-height: 1.55; }
      .qc-tot { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 16px; font-size: 13px; display: grid; gap: 7px; font-variant-numeric: tabular-nums; }
      .qc-tot div { display: flex; justify-content: space-between; }
      .qc-tot .big { font-size: 17px; font-weight: 800; border-top: 1px solid var(--border); padding-top: 8px; margin-top: 2px; }
      @media (max-width: 660px) { .qc-info, .qc-sum { grid-template-columns: 1fr; } .qc-bar { flex-direction: column; } }
    `,
    html: `<article class="qc-page">
  <header class="qc-bar">
    <div>
      <h1>Presupuesto de Obra #OBR-409</h1>
      <div style="font-size:12px;color:var(--muted)">Constructora Eje Sur · Lic. Obra #88412</div>
    </div>
    <div style="font-size:12px;text-align:right;color:var(--muted)">
      <strong style="color:var(--text);display:block">27 Diciembre 2026</strong>
      Vigencia: 30 días calendario
    </div>
  </header>

  <section class="qc-info">
    <div><span>Cliente</span><strong>Familia Delgado</strong></div>
    <div><span>Ubicación</span><strong>Local Av. Central 412</strong></div>
    <div><span>Superficie / Plazo</span><strong>68 m² · 5 semanas</strong></div>
  </section>

  <table class="qc-tbl">
    <thead>
      <tr><th>Partida</th><th>Unidad</th><th class="qc-r">Cant.</th><th class="qc-r">P. Unit.</th><th class="qc-r">Subtotal</th></tr>
    </thead>
    <tbody>
      <tr><td>Demolición y retiro de escombros</td><td>Global</td><td class="qc-r">1</td><td class="qc-r">$850.00</td><td class="qc-r">$850.00</td></tr>
      <tr><td>Porcelanato rectificado 60×60 + pega</td><td>m²</td><td class="qc-r">68</td><td class="qc-r">$42.00</td><td class="qc-r">$2,856.00</td></tr>
      <tr><td>Cielo raso en drywall + luminarias LED</td><td>m²</td><td class="qc-r">68</td><td class="qc-r">$26.00</td><td class="qc-r">$1,768.00</td></tr>
      <tr><td>Pintura interior lavable (2 manos)</td><td>m²</td><td class="qc-r">145</td><td class="qc-r">$9.00</td><td class="qc-r">$1,305.00</td></tr>
      <tr><td>Instalación eléctrica e interruptores</td><td>Punto</td><td class="qc-r">18</td><td class="qc-r">$38.00</td><td class="qc-r">$684.00</td></tr>
    </tbody>
  </table>

  <section class="qc-sum">
    <div class="qc-notes">
      <strong style="color:var(--text)">Condiciones de obra</strong><br/>
      40% anticipo materiales · 30% avance gris · 30% entrega final. No incluye permisos municipales ni cambios fuera del plano aprobado. Garantía estructural de 12 meses.
    </div>
    <div class="qc-tot">
      <div><span>Materiales + mano de obra</span><span>$7,463.00</span></div>
      <div><span>Imprevistos sugeridos (5%)</span><span>$373.15</span></div>
      <div class="big"><span>Total estimado</span><span>$7,836.15</span></div>
    </div>
  </section>
</article>`,
  },
  {
    id: "quote-photo-video",
    title: "Presupuesto Fotografía y Video",
    category: "quotes",
    description:
      "Cotización audiovisual para marcas y creadores con día de rodaje, equipo, edición, color y cesión de derechos.",
    tags: ["presupuesto", "video", "fotografia", "produccion", "cotizacion", "creadores"],
    previewHeight: 540,
    printable: true,
    css: `
      .qv-page { max-width: 820px; margin: 24px auto; padding: 36px; border: 1px solid var(--border); border-radius: 14px; background: var(--bg); }
      .qv-head { background: #14161e; color: #f5f6f8; border-radius: 12px; padding: 24px 28px; display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 24px; }
      .qv-head h1 { margin: 0; font-size: 21px; }
      .qv-head span { font-size: 12px; color: #a7adbc; }
      .qv-list { display: grid; gap: 10px; margin-bottom: 22px; }
      .qv-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding: 14px 16px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; font-size: 13px; }
      .qv-row strong { display: block; margin-bottom: 2px; }
      .qv-row small { color: var(--muted); font-size: 12px; }
      .qv-row b { font-variant-numeric: tabular-nums; white-space: nowrap; font-size: 15px; }
      .qv-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px; border-top: 1px solid var(--border); padding-top: 18px; }
      .qv-total { font-size: 26px; font-weight: 800; font-variant-numeric: tabular-nums; }
      @media (max-width: 600px) { .qv-head { flex-direction: column; align-items: flex-start; } }
    `,
    html: `<article class="qv-page">
  <header class="qv-head">
    <div>
      <h1>Producción Campaña de Producto</h1>
      <span>Óptica Brava Films · Cotización #AV-062</span>
    </div>
    <div style="text-align:right">
      <strong style="display:block;font-size:14px">Entrega: 7 días hábiles</strong>
      <span>Derechos digitales incluidos</span>
    </div>
  </header>

  <section class="qv-list">
    <div class="qv-row"><div><strong>Jornada de rodaje (1 día · 8h)</strong><small>Dirección, cámara 4K, iluminación continua, estabilizador y audio.</small></div><b>$850.00</b></div>
    <div class="qv-row"><div><strong>Sesión fotográfica editorial (25 fotos)</strong><small>Retoque de piel/producto y exportación web + e-commerce.</small></div><b>$420.00</b></div>
    <div class="qv-row"><div><strong>Edición 4 Reels/TikToks verticales</strong><small>Corte rítmico, subtítulos dinámicos, color grading y música con licencia.</small></div><b>$540.00</b></div>
    <div class="qv-row"><div><strong>Cesión de derechos anuncios (12 meses)</strong><small>Uso pagado en Meta Ads, TikTok Ads y sitio web.</small></div><b>$180.00</b></div>
  </section>

  <footer class="qv-foot">
    <div style="font-size:12px;color:var(--muted);max-width:380px">Incluye 2 rondas de ajustes por pieza. Archivos maestros en Drive por 60 días.</div>
    <div style="text-align:right"><div style="font-size:11px;color:var(--muted)">Inversión total (antes de imp.)</div><div class="qv-total">$1,990.00 USD</div></div>
  </footer>
</article>`,
  },
  {
    id: "quote-branding-design",
    title: "Cotización Diseño Gráfico y Branding",
    category: "quotes",
    description:
      "Presupuesto elegante para proyectos de identidad visual, logotipo, manual de marca y kit para redes.",
    tags: ["cotizacion", "branding", "diseno", "identidad", "logo"],
    previewHeight: 520,
    printable: true,
    css: `
      .qb-page { max-width: 800px; margin: 24px auto; padding: 38px; border: 1px solid var(--border); border-radius: 14px; background: var(--bg); }
      .qb-top { margin-bottom: 24px; }
      .qb-k { font-size: 12px; font-weight: 700; color: var(--accent); margin-bottom: 6px; }
      .qb-top h1 { margin: 0 0 6px; font-size: 28px; letter-spacing: -0.025em; }
      .qb-top p { margin: 0; font-size: 13.5px; color: var(--muted); }
      .qb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 24px; }
      .qb-item { padding: 16px; border: 1px solid var(--border); border-radius: 12px; background: var(--surface); }
      .qb-item strong { display: block; font-size: 14px; margin-bottom: 4px; }
      .qb-item span { font-size: 12px; color: var(--muted); }
      .qb-item b { display: block; margin-top: 10px; font-size: 16px; font-variant-numeric: tabular-nums; }
      .qb-bar { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border); padding-top: 18px; }
      @media (max-width: 600px) { .qb-grid { grid-template-columns: 1fr; } }
    `,
    html: `<article class="qb-page">
  <header class="qb-top">
    <div class="qb-k">Estudio Cobalto · Propuesta #BR-2026-19</div>
    <h1>Sistema de Identidad Visual Completo</h1>
    <p>Preparado para Marca Lumen · Plazo estimado: 3 semanas · 2 propuestas conceptuales.</p>
  </header>
  <section class="qb-grid">
    <div class="qb-item"><strong>01. Estrategia y moodboard</strong><span>Territorio visual, referencias tipográficas y dirección cromática.</span><b>$280.00</b></div>
    <div class="qb-item"><strong>02. Logotipo y variantes</strong><span>Principal, símbolo, monocromático y versiones digitales SVG/PNG.</span><b>$650.00</b></div>
    <div class="qb-item"><strong>03. Manual de marca (PDF)</strong><span>Usos correctos, paleta CMYK/RGB/HEX y jerarquía tipográfica.</span><b>$390.00</b></div>
    <div class="qb-item"><strong>04. Kit para redes sociales</strong><span>10 plantillas editables para posts, historias y portadas.</span><b>$320.00</b></div>
  </section>
  <footer class="qb-bar">
    <div style="font-size:12px;color:var(--muted)">Pago: 50% al aprobar · 50% contra entrega de archivos editables.</div>
    <div style="font-size:24px;font-weight:800;font-variant-numeric:tabular-nums">$1,640.00</div>
  </footer>
</article>`,
  },
  {
    id: "quote-it-support",
    title: "Presupuesto Soporte Técnico y Mantenimiento IT",
    category: "quotes",
    description:
      "Cotización técnica con horas de soporte, licencias, respaldos y SLA de respuesta para pymes.",
    tags: ["presupuesto", "it", "soporte", "mantenimiento", "servidores", "cotizacion"],
    previewHeight: 500,
    printable: true,
    css: `
      .qi-page { max-width: 820px; margin: 24px auto; padding: 34px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); }
      .qi-head { display: flex; justify-content: space-between; border-bottom: 1px solid var(--border); padding-bottom: 16px; margin-bottom: 20px; gap: 14px; }
      .qi-head h1 { margin: 0; font-size: 20px; }
      .qi-tbl { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 18px; }
      .qi-tbl th, .qi-tbl td { padding: 11px 10px; border-bottom: 1px solid var(--border); text-align: left; }
      .qi-tbl th { background: var(--surface); font-size: 11px; color: var(--muted); }
      .qi-r { text-align: right !important; font-variant-numeric: tabular-nums; }
      .qi-sla { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 18px; font-size: 12px; }
      .qi-box { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 12px; }
      .qi-box strong { display: block; font-size: 15px; font-variant-numeric: tabular-nums; }
      @media (max-width: 600px) { .qi-sla { grid-template-columns: 1fr; } .qi-head { flex-direction: column; } }
    `,
    html: `<article class="qi-page">
  <header class="qi-head">
    <div><h1>Cotización Mantenimiento IT #IT-304</h1><div style="font-size:12px;color:var(--muted)">RedBase Soluciones · Soporte Corporativo</div></div>
    <div style="font-size:12px;color:var(--muted);text-align:right">Contrato mensual renovable<br/><strong style="color:var(--text)">12 estaciones de trabajo</strong></div>
  </header>
  <table class="qi-tbl">
    <thead><tr><th>Servicio</th><th>Frecuencia</th><th class="qi-r">Mensual</th></tr></thead>
    <tbody>
      <tr><td>Monitoreo de equipos, parches y antivirus gestionado</td><td>Continuo</td><td class="qi-r">$240.00</td></tr>
      <tr><td>Copias de seguridad cifradas en la nube (500 GB)</td><td>Diaria</td><td class="qi-r">$95.00</td></tr>
      <tr><td>Bolsa de soporte remoto / presencial (6 horas)</td><td>Mensual</td><td class="qi-r">$210.00</td></tr>
      <tr><td>Auditoría básica de red y credenciales</td><td>Trimestral</td><td class="qi-r">Incluido</td></tr>
    </tbody>
  </table>
  <div style="text-align:right;font-size:20px;font-weight:800;font-variant-numeric:tabular-nums">Total mensual: $545.00 USD</div>
  <section class="qi-sla">
    <div class="qi-box"><strong>&lt; 30 min</strong><span style="color:var(--muted)">Respuesta incidentes críticos</span></div>
    <div class="qi-box"><strong>&lt; 4 horas</strong><span style="color:var(--muted)">Soporte operativo estándar</span></div>
    <div class="qi-box"><strong>99.9%</strong><span style="color:var(--muted)">Respaldo diario verificado</span></div>
  </section>
</article>`,
  },
  {
    id: "quote-events-catering",
    title: "Cotización Eventos, Catering y Banquetes",
    category: "quotes",
    description:
      "Presupuesto claro por número de invitados con menú, barra, montaje, personal de servicio y depósito.",
    tags: ["cotizacion", "evento", "catering", "boda", "corporativo"],
    previewHeight: 500,
    printable: true,
    css: `
      .qe-page { max-width: 800px; margin: 24px auto; padding: 36px; border: 1px solid var(--border); border-radius: 14px; background: var(--bg); }
      .qe-head { text-align: center; border-bottom: 1px solid var(--border); padding-bottom: 20px; margin-bottom: 22px; }
      .qe-head h1 { margin: 4px 0; font-size: 26px; letter-spacing: -0.02em; }
      .qe-meta { font-size: 12.5px; color: var(--muted); }
      .qe-tbl { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
      .qe-tbl th, .qe-tbl td { padding: 11px 10px; border-bottom: 1px solid var(--border); text-align: left; }
      .qe-tbl th { font-size: 11px; color: var(--muted); background: var(--surface); }
      .qe-r { text-align: right !important; font-variant-numeric: tabular-nums; }
      .qe-end { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px; }
    `,
    html: `<article class="qe-page">
  <header class="qe-head">
    <div class="qe-meta">Mesa & Brasa Catering · Presupuesto #EV-091</div>
    <h1>Cena Corporativa de Fin de Año</h1>
    <div class="qe-meta">Fecha tentativa: 15 Ene 2027 · 80 invitados · Salón Mirador</div>
  </header>
  <table class="qe-tbl">
    <thead><tr><th>Concepto</th><th class="qe-r">Invitados / Cant.</th><th class="qe-r">Unitario</th><th class="qe-r">Importe</th></tr></thead>
    <tbody>
      <tr><td>Menú 3 tiempos (entrada, plato fuerte, postre)</td><td class="qe-r">80</td><td class="qe-r">$34.00</td><td class="qe-r">$2,720.00</td></tr>
      <tr><td>Barra abierta sin alcohol + café de especialidad</td><td class="qe-r">80</td><td class="qe-r">$11.00</td><td class="qe-r">$880.00</td></tr>
      <tr><td>Personal de sala, vajilla y montaje de mesas</td><td class="qe-r">1</td><td class="qe-r">$650.00</td><td class="qe-r">$650.00</td></tr>
    </tbody>
  </table>
  <footer class="qe-end">
    <div style="font-size:12px;color:var(--muted);max-width:340px">Reserva de fecha con 35% de depósito. Confirmación final de asistentes hasta 7 días antes del evento.</div>
    <div style="text-align:right;font-variant-numeric:tabular-nums"><div style="font-size:12px;color:var(--muted)">Total paquete 80 personas</div><div style="font-size:26px;font-weight:800">$4,250.00</div></div>
  </footer>
</article>`,
  },
  {
    id: "quote-commercial-proposal",
    title: "Propuesta Comercial Ejecutiva con Firma",
    category: "quotes",
    description:
      "Documento listo para enviar a clientes B2B con resumen ejecutivo, cronograma por semanas y bloque doble de firma.",
    tags: ["propuesta", "cotizacion", "contrato", "b2b", "firma", "ejecutivo"],
    previewHeight: 590,
    printable: true,
    css: `
      .qp-page { max-width: 820px; margin: 24px auto; padding: 40px; border: 1px solid var(--border); border-radius: 14px; background: var(--bg); }
      .qp-top { border-bottom: 1px solid var(--border); padding-bottom: 20px; margin-bottom: 22px; }
      .qp-top h1 { margin: 6px 0; font-size: 27px; letter-spacing: -0.025em; }
      .qp-sec { margin-bottom: 22px; }
      .qp-sec h2 { margin: 0 0 8px; font-size: 14px; color: var(--accent); }
      .qp-sec p { margin: 0; font-size: 13.5px; color: var(--muted); line-height: 1.65; }
      .qp-tl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
      .qp-phase { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px; font-size: 12.5px; }
      .qp-phase strong { display: block; margin-bottom: 4px; }
      .qp-sign { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; margin-top: 34px; padding-top: 18px; }
      .qp-line { border-top: 1px solid var(--text); padding-top: 8px; font-size: 12px; color: var(--muted); }
      .qp-line strong { display: block; color: var(--text); font-size: 13px; }
      @media (max-width: 640px) { .qp-tl, .qp-sign { grid-template-columns: 1fr; } }
    `,
    html: `<article class="qp-page">
  <header class="qp-top">
    <div style="font-size:12px;color:var(--muted)">Propuesta comercial #PR-2026-52 · Confidencial</div>
    <h1>Implementación de Sistema de Captación Comercial</h1>
    <div style="font-size:13px;color:var(--muted)">Preparada para Grupo Horizonte · Inversión total: <strong style="color:var(--text)">$2,800.00 USD</strong></div>
  </header>
  <section class="qp-sec">
    <h2>01. Resumen ejecutivo</h2>
    <p>Diseñaremos e implementaremos un ecosistema digital de generación de prospectos integrado con CRM, páginas rápidas de aterrizaje y automatización de correos de seguimiento para duplicar citas calificadas en 90 días.</p>
  </section>
  <section class="qp-sec">
    <h2>02. Cronograma de ejecución</h2>
    <div class="qp-tl">
      <div class="qp-phase"><strong>Semana 1</strong>Auditoría, arquitectura del embudo y copywriting.</div>
      <div class="qp-phase"><strong>Semana 2–3</strong>Diseño, desarrollo web y flujos de email.</div>
      <div class="qp-phase"><strong>Semana 4</strong>Pruebas, analítica y entrega al equipo.</div>
    </div>
  </section>
  <section class="qp-sign">
    <div class="qp-line"><strong>Por el proveedor</strong>Fecha: ____ / ____ / 2026</div>
    <div class="qp-line"><strong>Aceptación del cliente</strong>Nombre y firma autorizada</div>
  </section>
</article>`,
  },

  // ==================== FACTURAS, RECIBOS E INVOICES (6) ====================
  {
    id: "inv-minimal-b2b",
    title: "Factura Comercial Estándar B2B (Invoice)",
    category: "invoices",
    description:
      "Factura limpia imprimible a PDF con datos fiscales, número consecutivo, desglose de IVA e instrucciones de pago.",
    tags: ["invoice", "factura", "b2b", "iva", "pdf", "contabilidad"],
    previewHeight: 600,
    printable: true,
    css: `
      .im-page { max-width: 800px; margin: 24px auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 40px; }
      .im-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin-bottom: 28px; }
      .im-logo { font-size: 20px; font-weight: 800; }
      .im-h1 { margin: 0; font-size: 28px; letter-spacing: -0.02em; text-align: right; }
      .im-meta { font-size: 12px; color: var(--muted); text-align: right; font-variant-numeric: tabular-nums; margin-top: 4px; }
      .im-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding: 18px 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); margin-bottom: 24px; font-size: 13px; }
      .im-tbl { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 22px; }
      .im-tbl th, .im-tbl td { padding: 11px 8px; border-bottom: 1px solid var(--border); text-align: left; }
      .im-tbl th { font-size: 11px; color: var(--muted); background: var(--surface); }
      .im-r { text-align: right !important; font-variant-numeric: tabular-nums; }
      .im-sum { margin-left: auto; max-width: 270px; display: grid; gap: 7px; font-size: 13px; font-variant-numeric: tabular-nums; }
      .im-sum div { display: flex; justify-content: space-between; }
      .im-sum .tot { font-size: 18px; font-weight: 800; border-top: 1px solid var(--text); padding-top: 8px; margin-top: 4px; }
      .im-pay { margin-top: 28px; padding: 16px; background: var(--surface); border-radius: 10px; font-size: 12px; color: var(--muted); }
      @media (max-width: 600px) { .im-top, .im-grid { grid-template-columns: 1fr; flex-direction: column; } .im-h1, .im-meta { text-align: left; } }
    `,
    html: `<article class="im-page">
  <header class="im-top">
    <div>
      <div class="im-logo">Kora Digital S.L.</div>
      <div style="font-size:12px;color:var(--muted)">ID Fiscal: B-98432109<br/>Calle Mayor 45, Madrid</div>
    </div>
    <div>
      <h1 class="im-h1">FACTURA</h1>
      <div class="im-meta">Nº FAC-2026-0148<br/>Fecha: 27 Dic 2026<br/>Vencimiento: 10 Ene 2027</div>
    </div>
  </header>
  <section class="im-grid">
    <div><div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:4px">FACTURAR A</div><strong>Inversiones Terra S.A.</strong><br/>NIF: A-44551290<br/>facturacion@terra.example</div>
    <div><div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:4px">ESTADO Y REFERENCIA</div><strong style="color:var(--warn)">Pendiente de pago</strong><br/>Orden de compra: OC-882<br/>Moneda: EUR (€)</div>
  </section>
  <table class="im-tbl">
    <thead><tr><th>Descripción</th><th class="im-r">Cant.</th><th class="im-r">Precio</th><th class="im-r">Importe</th></tr></thead>
    <tbody>
      <tr><td>Diseño y maquetación landing de lanzamiento</td><td class="im-r">1</td><td class="im-r">€1,200.00</td><td class="im-r">€1,200.00</td></tr>
      <tr><td>Mantenimiento y optimización mensual</td><td class="im-r">1</td><td class="im-r">€350.00</td><td class="im-r">€350.00</td></tr>
      <tr><td>Descuento pronto pago</td><td class="im-r">1</td><td class="im-r">-€50.00</td><td class="im-r">-€50.00</td></tr>
    </tbody>
  </table>
  <div class="im-sum">
    <div><span style="color:var(--muted)">Base imponible</span><span>€1,500.00</span></div>
    <div><span style="color:var(--muted)">IVA (21%)</span><span>€315.00</span></div>
    <div class="tot"><span>Total a pagar</span><span>€1,815.00</span></div>
  </div>
  <div class="im-pay"><strong style="color:var(--text)">Transferencia bancaria:</strong> Banco Central Europa · IBAN ES91 2100 0418 4502 0005 1332 · Concepto: FAC-2026-0148</div>
</article>`,
  },
  {
    id: "inv-dark-studio",
    title: "Factura Estudio Creativo (Header Oscuro)",
    category: "invoices",
    description:
      "Invoice moderna de alto impacto visual pensada para agencias digitales, diseñadores y consultores.",
    tags: ["invoice", "factura", "agencia", "creativo", "oscuro"],
    previewHeight: 540,
    printable: true,
    css: `
      .id-page { max-width: 790px; margin: 24px auto; border: 1px solid var(--border); border-radius: 14px; overflow: hidden; background: var(--bg); }
      .id-hero { background: #14161f; color: #f5f6f8; padding: 30px 36px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
      .id-hero h1 { margin: 0; font-size: 24px; letter-spacing: -0.02em; }
      .id-amt { text-align: right; font-variant-numeric: tabular-nums; }
      .id-amt small { display: block; color: #9aa0ae; font-size: 11px; }
      .id-amt strong { font-size: 28px; color: #ef5238; }
      .id-body { padding: 30px 36px; }
      .id-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--border); font-size: 13.5px; font-variant-numeric: tabular-nums; }
      .id-foot { margin-top: 24px; display: flex; justify-content: space-between; font-size: 12px; color: var(--muted); }
      @media (max-width: 600px) { .id-hero { flex-direction: column; align-items: flex-start; } .id-amt { text-align: left; } .id-body { padding: 22px; } }
    `,
    html: `<article class="id-page">
  <header class="id-hero">
    <div>
      <div style="font-size:12px;color:#9aa0ae">Studio Atelier · Invoice #INV-209</div>
      <h1>Servicios Creativos Diciembre</h1>
    </div>
    <div class="id-amt">
      <small>Total adeudado</small>
      <strong>$2,140.00</strong>
    </div>
  </header>
  <div class="id-body">
    <div style="font-size:13px;margin-bottom:18px;color:var(--muted)">Emitida para <strong style="color:var(--text)">VíaSur Commerce</strong> · 27 Dic 2026 · Vence 12 Ene 2027</div>
    <div class="id-row"><span>Campaña visual TikTok & Reels (12 piezas)</span><strong>$1,100.00</strong></div>
    <div class="id-row"><span>Rediseño página de producto principal</span><strong>$780.00</strong></div>
    <div class="id-row"><span>Licencia tipografía y recursos</span><strong>$260.00</strong></div>
    <div class="id-foot"><span>Gracias por confiar en Studio Atelier</span><span>pagos@studioatelier.co</span></div>
  </div>
</article>`,
  },
  {
    id: "inv-freelance-intl",
    title: "Invoice Freelancer Internacional (USD / SWIFT)",
    category: "invoices",
    description:
      "Plantilla lista para cobrar clientes en EE. UU. o Europa con campos SWIFT, IBAN, Tax ID y PayPal/Wise.",
    tags: ["invoice", "freelance", "internacional", "usd", "swift", "iban"],
    previewHeight: 540,
    printable: true,
    css: `
      .if-page { max-width: 790px; margin: 24px auto; padding: 36px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); }
      .if-head { display: flex; justify-content: space-between; border-bottom: 1px solid var(--border); padding-bottom: 16px; margin-bottom: 20px; }
      .if-head h1 { margin: 0; font-size: 22px; }
      .if-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; font-size: 12.5px; margin-bottom: 20px; }
      .if-tbl { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
      .if-tbl th, .if-tbl td { padding: 10px 8px; border-bottom: 1px solid var(--border); text-align: left; font-variant-numeric: tabular-nums; }
      .if-tbl th { font-size: 11px; color: var(--muted); background: var(--surface); }
      .if-bank { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; font-size: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      @media (max-width: 600px) { .if-cols, .if-bank { grid-template-columns: 1fr; } }
    `,
    html: `<article class="if-page">
  <header class="if-head">
    <div><h1>INVOICE #2026-14</h1><div style="font-size:12px;color:var(--muted)">Issued: Dec 27, 2026 · Net 15</div></div>
    <div style="text-align:right"><strong style="font-size:20px;font-variant-numeric:tabular-nums">$1,850.00 USD</strong><div style="font-size:11px;color:var(--muted)">Tax Exempt / Reverse Charge</div></div>
  </header>
  <section class="if-cols">
    <div><strong style="display:block;margin-bottom:3px">From</strong>Diego Méndez — Senior Frontend Dev<br/>VAT/Tax ID: ES-12345678Z<br/>diego@mendez.dev</div>
    <div><strong style="display:block;margin-bottom:3px">Bill To</strong>Acme Software LLC<br/>548 Market St, San Francisco, CA<br/>ap@acmesoftware.example</div>
  </section>
  <table class="if-tbl">
    <thead><tr><th>Service</th><th>Hours / Qty</th><th style="text-align:right">Rate</th><th style="text-align:right">Amount</th></tr></thead>
    <tbody>
      <tr><td>Frontend sprint — Dashboard UI components</td><td>22 h</td><td style="text-align:right">$75.00</td><td style="text-align:right">$1,650.00</td></tr>
      <tr><td>Performance audit & Lighthouse fixes</td><td>1</td><td style="text-align:right">$200.00</td><td style="text-align:right">$200.00</td></tr>
    </tbody>
  </table>
  <section class="if-bank">
    <div><strong>Wire / Wise / ACH</strong><br/>Routing: 026073150 · Account: 8310948271</div>
    <div><strong>International SWIFT / PayPal</strong><br/>SWIFT: CMFGUS33 · PayPal: diego@mendez.dev</div>
  </section>
</article>`,
  },
  {
    id: "inv-paid-receipt",
    title: "Recibo de Pago Confirmado (Paid Receipt)",
    category: "invoices",
    description:
      "Comprobante de pago minimalista con sello tipográfico de 'PAGADO', método y código de autorización.",
    tags: ["recibo", "receipt", "pago", "comprobante", "invoice"],
    previewHeight: 460,
    printable: true,
    css: `
      .ir-page { max-width: 560px; margin: 24px auto; padding: 34px; border: 1px solid var(--border); border-radius: 14px; background: var(--bg); }
      .ir-top { text-align: center; border-bottom: 1px solid var(--border); padding-bottom: 20px; margin-bottom: 20px; }
      .ir-stamp { display: inline-block; font-size: 11px; font-weight: 800; color: var(--ok); letter-spacing: 0.08em; border: 1.5px solid var(--ok); padding: 3px 10px; border-radius: 6px; margin-bottom: 10px; }
      .ir-amt { font-size: 38px; font-weight: 800; font-variant-numeric: tabular-nums; margin: 4px 0; }
      .ir-row { display: flex; justify-content: space-between; font-size: 13px; padding: 9px 0; border-bottom: 1px solid var(--border); font-variant-numeric: tabular-nums; }
      .ir-row span:first-child { color: var(--muted); }
      .ir-foot { text-align: center; margin-top: 20px; font-size: 12px; color: var(--muted); }
    `,
    html: `<article class="ir-page">
  <header class="ir-top">
    <div class="ir-stamp">PAGADO</div>
    <div style="font-size:13px;color:var(--muted)">Recibo #REC-99410 · Kora SaaS</div>
    <div class="ir-amt">$39.00</div>
    <div style="font-size:12px;color:var(--muted)">Cobrado el 27 Dic 2026 · 10:14 UTC</div>
  </header>
  <div>
    <div class="ir-row"><span>Concepto</span><strong>Suscripción Plan Pro (Mensual)</strong></div>
    <div class="ir-row"><span>Cliente</span><strong>Sofía Paredes</strong></div>
    <div class="ir-row"><span>Método de pago</span><strong>Visa •••• 4242</strong></div>
    <div class="ir-row"><span>Referencia</span><strong>TXN-8F29-KA10</strong></div>
  </div>
  <footer class="ir-foot">Conserva este comprobante para tus registros contables · soporte@korasaas.io</footer>
</article>`,
  },
  {
    id: "inv-credit-note",
    title: "Nota de Crédito / Reembolso",
    category: "invoices",
    description:
      "Documento contable formal para emitir devoluciones parciales o totales vinculadas a una factura original.",
    tags: ["nota-credito", "reembolso", "factura", "contabilidad", "invoice"],
    previewHeight: 450,
    printable: true,
    css: `
      .cn-page { max-width: 760px; margin: 24px auto; padding: 34px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); }
      .cn-head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid var(--border); padding-bottom: 16px; margin-bottom: 20px; gap: 16px; }
      .cn-head h1 { margin: 0; font-size: 22px; }
      .cn-box { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; font-size: 13px; margin-bottom: 18px; }
      .cn-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--border); font-size: 13px; font-variant-numeric: tabular-nums; }
      .cn-tot { text-align: right; font-size: 22px; font-weight: 800; color: var(--accent); margin-top: 14px; font-variant-numeric: tabular-nums; }
    `,
    html: `<article class="cn-page">
  <header class="cn-head">
    <div><h1>Nota de Crédito #NC-0028</h1><div style="font-size:12px;color:var(--muted)">Fecha: 27 Dic 2026 · Factura origen: FAC-2026-0112</div></div>
    <div style="font-size:12px;text-align:right;color:var(--muted)"><strong style="color:var(--text);display:block">Comercial Norte S.A.</strong>ID Fiscal: 20-33445511-9</div>
  </header>
  <section class="cn-box"><strong>Motivo del ajuste:</strong> Devolución parcial de 2 unidades en pedido #4018 recibidas con daño de transporte.</section>
  <div class="cn-row"><span>Auriculares Inalámbricos Studio × 2</span><span>-$99.80</span></div>
  <div class="cn-row"><span>Impuesto IVA (16%)</span><span>-$15.97</span></div>
  <div class="cn-tot">Saldo a favor / Reembolso: -$115.77</div>
</article>`,
  },
  {
    id: "inv-account-statement",
    title: "Estado de Cuenta Mensual",
    category: "invoices",
    description:
      "Resumen financiero mensual con saldo anterior, facturas emitidas, abonos recibidos y balance pendiente.",
    tags: ["estado-cuenta", "statement", "facturas", "pagos", "finanzas"],
    previewHeight: 500,
    printable: true,
    css: `
      .st-page { max-width: 820px; margin: 24px auto; padding: 34px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); }
      .st-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 18px 0 22px; }
      .st-k { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 12px; font-variant-numeric: tabular-nums; }
      .st-k span { font-size: 11px; color: var(--muted); display: block; }
      .st-k strong { font-size: 17px; }
      .st-tbl { width: 100%; border-collapse: collapse; font-size: 12.5px; }
      .st-tbl th, .st-tbl td { padding: 10px 8px; border-bottom: 1px solid var(--border); text-align: left; font-variant-numeric: tabular-nums; }
      .st-tbl th { font-size: 11px; color: var(--muted); background: var(--surface); }
      .st-r { text-align: right !important; }
      @media (max-width: 640px) { .st-kpis { grid-template-columns: 1fr 1fr; } }
    `,
    html: `<article class="st-page">
  <header style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px">
    <div><h1 style="margin:0;font-size:21px">Estado de Cuenta · Diciembre 2026</h1><div style="font-size:12px;color:var(--muted)">Cliente: Distribuidora Solís · Cuenta #CL-884</div></div>
    <div style="font-size:12px;color:var(--muted)">Corte al 27 Dic 2026</div>
  </header>
  <section class="st-kpis">
    <div class="st-k"><span>Saldo anterior</span><strong>$420.00</strong></div>
    <div class="st-k"><span>Nuevos cargos</span><strong>$1,280.00</strong></div>
    <div class="st-k"><span>Pagos recibidos</span><strong style="color:var(--ok)">-$900.00</strong></div>
    <div class="st-k"><span>Balance actual</span><strong style="color:var(--accent)">$800.00</strong></div>
  </section>
  <table class="st-tbl">
    <thead><tr><th>Fecha</th><th>Documento</th><th>Detalle</th><th class="st-r">Cargo</th><th class="st-r">Abono</th><th class="st-r">Saldo</th></tr></thead>
    <tbody>
      <tr><td>02 Dic</td><td>FAC-101</td><td>Servicio mensual plataforma</td><td class="st-r">$640.00</td><td class="st-r">—</td><td class="st-r">$1,060.00</td></tr>
      <tr><td>10 Dic</td><td>PAG-482</td><td>Transferencia recibida</td><td class="st-r">—</td><td class="st-r">$900.00</td><td class="st-r">$160.00</td></tr>
      <tr><td>21 Dic</td><td>FAC-118</td><td>Módulo adicional e-commerce</td><td class="st-r">$640.00</td><td class="st-r">—</td><td class="st-r">$800.00</td></tr>
    </tbody>
  </table>
</article>`,
  },
];
