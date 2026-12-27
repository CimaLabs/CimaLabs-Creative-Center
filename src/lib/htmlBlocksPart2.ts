import type { HtmlBlock } from "./htmlBlocks";

export const HTML_BLOCKS_PART_2: HtmlBlock[] = [
  // ==================== E-COMMERCE & DROPSHIPPING (5) ====================
  {
    id: "ecom-product-cards",
    title: "Tarjetas de Producto con Añadir Rápido",
    category: "ecommerce",
    description:
      "Cuadrícula comercial de 3 productos con precio anterior, descuento sutil y botón interactivo de compra.",
    tags: ["ecommerce", "dropshipping", "producto", "tienda", "card"],
    previewHeight: 400,
    interactive: true,
    css: `
      .ec-wrap { max-width: 1060px; margin: 0 auto; padding: 36px 24px; }
      .ec-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
      .ec-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; }
      .ec-img { height: 170px; display: grid; place-items: center; font-weight: 700; font-size: 14px; color: #fff; }
      .ec-body { padding: 16px; display: grid; gap: 8px; }
      .ec-title { font-weight: 700; font-size: 15px; }
      .ec-cat { font-size: 12px; color: var(--muted); }
      .ec-price { display: flex; align-items: baseline; gap: 8px; font-variant-numeric: tabular-nums; }
      .ec-price strong { font-size: 18px; }
      .ec-price s { font-size: 13px; color: var(--muted); }
      .ec-btn { margin-top: 4px; width: 100%; padding: 10px; border-radius: 9px; border: 0; background: var(--text); color: var(--bg); font-weight: 600; font-size: 13px; cursor: pointer; }
      .ec-btn:hover { background: var(--accent); color: #fff; }
      @media (max-width: 760px) { .ec-grid { grid-template-columns: 1fr; } }
    `,
    html: `<section class="ec-wrap">
  <div class="ec-grid">
    <article class="ec-card">
      <div class="ec-img" style="background:linear-gradient(135deg,#273043,#435470)">Auriculares Studio</div>
      <div class="ec-body">
        <div class="ec-cat">Audio inalámbrico · Envío 24h</div>
        <div class="ec-title">Auriculares Noise-Cancel Pro</div>
        <div class="ec-price"><strong>$49.90</strong><s>$79.00</s></div>
        <button type="button" class="ec-btn" onclick="this.textContent='Añadido al carrito'">Añadir al carrito</button>
      </div>
    </article>
    <article class="ec-card">
      <div class="ec-img" style="background:linear-gradient(135deg,#7c2d12,#c2410c)">Lámpara LED Táctil</div>
      <div class="ec-body">
        <div class="ec-cat">Hogar · Más vendido</div>
        <div class="ec-title">Lámpara Atmosférica USB-C</div>
        <div class="ec-price"><strong>$24.50</strong><s>$39.90</s></div>
        <button type="button" class="ec-btn" onclick="this.textContent='Añadido al carrito'">Añadir al carrito</button>
      </div>
    </article>
    <article class="ec-card">
      <div class="ec-img" style="background:linear-gradient(135deg,#134e4a,#0f766e)">Organizador Viaje</div>
      <div class="ec-body">
        <div class="ec-cat">Accesorios · Impermeable</div>
        <div class="ec-title">Estuche Compacto Tech</div>
        <div class="ec-price"><strong>$19.90</strong><s>$29.00</s></div>
        <button type="button" class="ec-btn" onclick="this.textContent='Añadido al carrito'">Añadir al carrito</button>
      </div>
    </article>
  </div>
</section>`,
  },
  {
    id: "ecom-product-detail",
    title: "Ficha de Producto (PDP) Split",
    category: "ecommerce",
    description:
      "Página de detalle lista para Shopify o dropshipping con selector de variantes, calificación y garantía.",
    tags: ["ecommerce", "pdp", "producto", "dropshipping", "compra"],
    previewHeight: 450,
    interactive: true,
    css: `
      .pd-wrap { max-width: 1020px; margin: 0 auto; padding: 36px 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 36px; align-items: start; }
      .pd-media { height: 340px; border-radius: 18px; background: linear-gradient(145deg,#1e293b,#334155); display: grid; place-items: center; color: #fff; font-weight: 700; font-size: 16px; }
      .pd-rate { font-size: 13px; color: var(--muted); margin-bottom: 8px; }
      .pd-title { margin: 0 0 10px; font-size: 28px; letter-spacing: -0.02em; }
      .pd-price { font-size: 26px; font-weight: 800; font-variant-numeric: tabular-nums; margin-bottom: 14px; }
      .pd-desc { font-size: 14px; color: var(--muted); line-height: 1.6; margin: 0 0 20px; }
      .pd-vars { display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; }
      .pd-var { padding: 8px 14px; border-radius: 8px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font-size: 13px; font-weight: 600; cursor: pointer; }
      .pd-var.on { border-color: var(--accent); background: var(--bg); }
      .pd-cta { width: 100%; padding: 13px; border-radius: 10px; border: 0; background: var(--accent); color: #fff; font-weight: 700; font-size: 14px; cursor: pointer; }
      .pd-note { margin-top: 14px; font-size: 12px; color: var(--muted); display: flex; gap: 14px; flex-wrap: wrap; }
      @media (max-width: 760px) { .pd-wrap { grid-template-columns: 1fr; } }
    `,
    html: `<section class="pd-wrap">
  <div class="pd-media">Botella Térmica Acero 750ml</div>
  <div>
    <div class="pd-rate">4.9 / 5.0 · 384 reseñas verificadas</div>
    <h1 class="pd-title">Botella Térmica Doble Pared</h1>
    <div class="pd-price">$29.90 <s style="font-size:15px;color:var(--muted);font-weight:500">$44.00</s></div>
    <p class="pd-desc">Mantiene tus bebidas frías por 24 horas o calientes por 12 horas. Acero inoxidable libre de BPA y tapa antiderrame.</p>
    <div class="pd-vars">
      <button type="button" class="pd-var on" onclick="this.parentElement.querySelectorAll('.pd-var').forEach(b=>b.classList.remove('on'));this.classList.add('on')">Negro Mate</button>
      <button type="button" class="pd-var" onclick="this.parentElement.querySelectorAll('.pd-var').forEach(b=>b.classList.remove('on'));this.classList.add('on')">Arena</button>
      <button type="button" class="pd-var" onclick="this.parentElement.querySelectorAll('.pd-var').forEach(b=>b.classList.remove('on'));this.classList.add('on')">Verde Oliva</button>
    </div>
    <button type="button" class="pd-cta" onclick="this.textContent='Producto añadido al pedido'">Comprar ahora · Envío gratis</button>
    <div class="pd-note"><span>✓ Garantía 30 días</span><span>✓ Pago contra entrega</span><span>✓ En stock</span></div>
  </div>
</section>`,
  },
  {
    id: "ecom-bundle-offer",
    title: "Oferta Bundle / Pack Ahorro",
    category: "ecommerce",
    description:
      "Selector de paquetes (1x, 2x, 3x) típico de tiendas de alta conversión para aumentar ticket promedio.",
    tags: ["ecommerce", "bundle", "pack", "dropshipping", "upsell"],
    previewHeight: 380,
    interactive: true,
    css: `
      .bd-wrap { max-width: 520px; margin: 0 auto; padding: 32px 20px; }
      .bd-title { font-size: 18px; font-weight: 700; margin: 0 0 14px; text-align: center; }
      .bd-opts { display: grid; gap: 10px; }
      .bd-opt { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; border-radius: 12px; border: 1px solid var(--border); background: var(--surface); cursor: pointer; text-align: left; color: var(--text); }
      .bd-opt.on { border-color: var(--accent); background: var(--bg); }
      .bd-opt strong { display: block; font-size: 14px; }
      .bd-opt span { font-size: 12px; color: var(--muted); }
      .bd-price { font-weight: 800; font-size: 17px; font-variant-numeric: tabular-nums; }
      .bd-btn { margin-top: 16px; width: 100%; padding: 13px; border-radius: 10px; border: 0; background: var(--accent); color: #fff; font-weight: 700; cursor: pointer; }
    `,
    html: `<section class="bd-wrap">
  <h2 class="bd-title">Elige tu pack y ahorra más</h2>
  <div class="bd-opts" id="bdList">
    <button type="button" class="bd-opt" data-total="$29.90">
      <div><strong>1 Unidad</strong><span>Precio regular</span></div>
      <div class="bd-price">$29.90</div>
    </button>
    <button type="button" class="bd-opt on" data-total="$49.90">
      <div><strong>2 Unidades · Más popular</strong><span>Ahorras $9.90 + Envío gratis</span></div>
      <div class="bd-price">$49.90</div>
    </button>
    <button type="button" class="bd-opt" data-total="$68.00">
      <div><strong>3 Unidades · Pack Familiar</strong><span>Ahorras $21.70 + Regalo</span></div>
      <div class="bd-price">$68.00</div>
    </button>
  </div>
  <button type="button" class="bd-btn" id="bdBtn">Completar pedido · $49.90</button>
</section>`,
    js: `document.querySelectorAll('#bdList .bd-opt').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('#bdList .bd-opt').forEach(b=>b.classList.remove('on'));
    btn.classList.add('on');
    document.getElementById('bdBtn').textContent = 'Completar pedido · ' + btn.getAttribute('data-total');
  });
});`,
  },
  {
    id: "ecom-trust-bar",
    title: "Barra de Confianza y Garantías",
    category: "ecommerce",
    description:
      "Franja horizontal de 4 garantías esenciales para colocar debajo del hero o botón de compra.",
    tags: ["ecommerce", "confianza", "garantia", "envio", "tienda"],
    previewHeight: 190,
    css: `
      .tr-wrap { max-width: 1080px; margin: 0 auto; padding: 30px 24px; }
      .tr-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 22px; }
      .tr-item strong { display: block; font-size: 14px; margin-bottom: 4px; }
      .tr-item span { font-size: 12px; color: var(--muted); }
      @media (max-width: 760px) { .tr-grid { grid-template-columns: 1fr 1fr; } }
      @media (max-width: 480px) { .tr-grid { grid-template-columns: 1fr; } }
    `,
    html: `<section class="tr-wrap">
  <div class="tr-grid">
    <div class="tr-item"><strong>Envío rápido asegurado</strong><span>Entrega con seguimiento en 24–72h.</span></div>
    <div class="tr-item"><strong>Devolución de 30 días</strong><span>Cambios simples sin letra pequeña.</span></div>
    <div class="tr-item"><strong>Pago 100% protegido</strong><span>Cifrado SSL y verificación bancaria.</span></div>
    <div class="tr-item"><strong>Soporte humano directo</strong><span>Atención diaria por correo y chat.</span></div>
  </div>
</section>`,
  },
  {
    id: "ecom-flash-countdown",
    title: "Banner Oferta Flash con Contador Real",
    category: "ecommerce",
    description:
      "Cintillo promocional de urgencia con reloj regresivo funcional en tiempo real (horas, minutos, segundos).",
    tags: ["ecommerce", "oferta", "flash", "contador", "dropshipping"],
    previewHeight: 220,
    interactive: true,
    css: `
      .fl-wrap { max-width: 960px; margin: 0 auto; padding: 28px 24px; }
      .fl-card { background: #161822; color: #f5f5f7; border-radius: 16px; padding: 28px 32px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; }
      .fl-card h2 { margin: 0 0 4px; font-size: 22px; }
      .fl-card p { margin: 0; font-size: 13px; color: #a1a8b8; }
      .fl-timer { display: flex; gap: 10px; }
      .fl-unit { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 10px 14px; text-align: center; min-width: 62px; }
      .fl-unit strong { display: block; font-size: 22px; font-variant-numeric: tabular-nums; }
      .fl-unit span { font-size: 11px; color: #a1a8b8; }
      .fl-btn { background: #ef5238; color: #fff; text-decoration: none; padding: 11px 20px; border-radius: 10px; font-size: 13px; font-weight: 700; }
    `,
    html: `<section class="fl-wrap">
  <div class="fl-card">
    <div>
      <h2>Venta relámpago: 30% de descuento</h2>
      <p>Válido hasta agotarse las unidades promocionales de hoy.</p>
    </div>
    <div class="fl-timer">
      <div class="fl-unit"><strong id="flH">03</strong><span>Horas</span></div>
      <div class="fl-unit"><strong id="flM">42</strong><span>Min</span></div>
      <div class="fl-unit"><strong id="flS">18</strong><span>Seg</span></div>
    </div>
    <a href="#ofertas" class="fl-btn">Aprovechar oferta</a>
  </div>
</section>`,
    js: `var secs = 3*3600 + 42*60 + 18;
setInterval(function(){
  if (secs <= 0) return;
  secs--;
  var h = String(Math.floor(secs/3600)).padStart(2,'0');
  var m = String(Math.floor((secs%3600)/60)).padStart(2,'0');
  var s = String(secs%60).padStart(2,'0');
  var he = document.getElementById('flH'), me = document.getElementById('flM'), se = document.getElementById('flS');
  if(he) he.textContent = h; if(me) me.textContent = m; if(se) se.textContent = s;
}, 1000);`,
  },

  // ==================== SOCIAL PROOF, LOGOS & FAQ (5) ====================
  {
    id: "sp-logo-cloud",
    title: "Logo Cloud de Clientes",
    category: "social-proof",
    description:
      "Franja sobria con marcas tipográficas alineadas para validar autoridad debajo del hero.",
    tags: ["logos", "clientes", "prueba-social", "landing"],
    previewHeight: 190,
    css: `
      .lc-wrap { max-width: 1020px; margin: 0 auto; padding: 36px 24px; text-align: center; }
      .lc-label { font-size: 13px; color: var(--muted); margin-bottom: 22px; }
      .lc-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 20px; align-items: center; }
      .lc-item { font-weight: 800; font-size: 18px; letter-spacing: -0.02em; color: var(--muted); opacity: 0.78; }
      @media (max-width: 680px) { .lc-row { grid-template-columns: repeat(2, 1fr); } }
    `,
    html: `<section class="lc-wrap">
  <div class="lc-label">Elegido por equipos de producto y agencias en toda la región</div>
  <div class="lc-row">
    <div class="lc-item">NortePay</div>
    <div class="lc-item">LumaLabs</div>
    <div class="lc-item">VíaSur</div>
    <div class="lc-item">KoraMedia</div>
    <div class="lc-item">Trama.co</div>
  </div>
</section>`,
  },
  {
    id: "sp-testimonials-grid",
    title: "Cuadrícula de Testimonios Atribuibles",
    category: "social-proof",
    description:
      "Tres reseñas reales con nombre completo, cargo, empresa y resultado medible antes/después.",
    tags: ["testimonios", "resenas", "prueba-social", "landing"],
    previewHeight: 330,
    css: `
      .ts-wrap { max-width: 1080px; margin: 0 auto; padding: 40px 24px; }
      .ts-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
      .ts-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 24px; display: flex; flex-direction: column; justify-content: space-between; gap: 18px; }
      .ts-card p { margin: 0; font-size: 14px; line-height: 1.65; }
      .ts-who { font-size: 13px; border-top: 1px solid var(--border); padding-top: 14px; }
      .ts-who strong { display: block; }
      .ts-who span { color: var(--muted); font-size: 12px; }
      @media (max-width: 780px) { .ts-grid { grid-template-columns: 1fr; } }
    `,
    html: `<section class="ts-wrap">
  <div class="ts-grid">
    <article class="ts-card">
      <p>“Pasamos de tardar dos semanas por landing a publicar nuevas campañas en la misma tarde, con mejores resultados en móvil.”</p>
      <div class="ts-who"><strong>Daniela Herrera</strong><span>Líder de Growth · Pulso Digital</span></div>
    </article>
    <article class="ts-card">
      <p>“Nuestro costo por adquisición bajó 28% después de reemplazar el checkout lento por estos bloques ligeros.”</p>
      <div class="ts-who"><strong>Tomás Aguirre</strong><span>Fundador · Tienda Brava</span></div>
    </article>
    <article class="ts-card">
      <p>“El código es tan limpio que nuestro equipo lo integró directo en WordPress y Shopify sin fricciones.”</p>
      <div class="ts-who"><strong>Valeria Soto</strong><span>Directora Técnica · Estudio Cobalto</span></div>
    </article>
  </div>
</section>`,
  },
  {
    id: "sp-quote-spotlight",
    title: "Cita Destacada Editorial",
    category: "social-proof",
    description:
      "Bloque amplio centrado para destacar el caso de éxito más importante de tu marca.",
    tags: ["testimonio", "cita", "editorial", "caso-exito"],
    previewHeight: 280,
    css: `
      .qs-wrap { max-width: 840px; margin: 0 auto; padding: 56px 24px; text-align: center; }
      .qs-q { font-size: clamp(1.3rem, 2.5vw, 1.9rem); line-height: 1.4; letter-spacing: -0.02em; margin: 0 0 22px; font-weight: 600; text-wrap: balance; }
      .qs-by { font-size: 14px; font-weight: 700; }
      .qs-role { font-size: 13px; color: var(--muted); }
    `,
    html: `<section class="qs-wrap">
  <blockquote class="qs-q">“Invertimos menos en herramientas externas y conseguimos una identidad visual coherente en todos nuestros sitios en menos de un mes.”</blockquote>
  <div class="qs-by">Martín Escobar</div>
  <div class="qs-role">CEO en Órbita Commerce · +140% ventas en 6 meses</div>
</section>`,
  },
  {
    id: "sp-faq-accordion",
    title: "Acordeón de Preguntas Frecuentes (FAQ)",
    category: "social-proof",
    description:
      "FAQ interactivo accesible usando HTML5 nativo (<details>/<summary>) con animaciones limpias y cero JS.",
    tags: ["faq", "preguntas", "acordeon", "landing", "ecommerce"],
    previewHeight: 370,
    css: `
      .fq-wrap { max-width: 780px; margin: 0 auto; padding: 40px 24px; }
      .fq-wrap h2 { margin: 0 0 20px; font-size: 26px; letter-spacing: -0.02em; }
      .fq-list { display: grid; gap: 10px; }
      .fq-item { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 0 18px; }
      .fq-item summary { list-style: none; padding: 16px 0; font-weight: 600; font-size: 14px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }
      .fq-item summary::-webkit-details-marker { display: none; }
      .fq-item summary::after { content: "+"; font-size: 18px; color: var(--muted); }
      .fq-item[open] summary::after { content: "−"; color: var(--accent); }
      .fq-item p { margin: 0 0 16px; color: var(--muted); font-size: 14px; line-height: 1.6; }
    `,
    html: `<section class="fq-wrap">
  <h2>Preguntas frecuentes</h2>
  <div class="fq-list">
    <details class="fq-item" open>
      <summary>¿Puedo usar estos bloques en proyectos comerciales?</summary>
      <p>Sí, todos los bloques son HTML y CSS limpio sin dependencias restrictivas. Puedes adaptarlos para tiendas propias o sitios de clientes.</p>
    </details>
    <details class="fq-item">
      <summary>¿Funcionan en WordPress, Shopify o Webflow?</summary>
      <p>Perfectamente. Solo copia el fragmento HTML/CSS e insértalo en un bloque de código personalizado.</p>
    </details>
    <details class="fq-item">
      <summary>¿Se adaptan a teléfonos y tablets?</summary>
      <p>Sí, cada bloque incluye reglas responsivas para que nunca se corte el texto ni el diseño en pantallas pequeñas.</p>
    </details>
  </div>
</section>`,
  },
  {
    id: "sp-rating-breakdown",
    title: "Desglose de Calificaciones y Reseñas",
    category: "social-proof",
    description:
      "Resumen cuantitativo de estrellas (1 a 5) con barras proporcionales ideal para e-commerce y apps.",
    tags: ["resenas", "estrellas", "rating", "ecommerce", "prueba-social"],
    previewHeight: 280,
    css: `
      .rb-wrap { max-width: 720px; margin: 0 auto; padding: 36px 24px; }
      .rb-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; display: grid; grid-template-columns: 180px 1fr; gap: 28px; align-items: center; }
      .rb-score { text-align: center; }
      .rb-big { font-size: 46px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
      .rb-stars { color: #eab308; font-size: 16px; margin: 6px 0 4px; letter-spacing: 2px; }
      .rb-cnt { font-size: 12px; color: var(--muted); }
      .rb-rows { display: grid; gap: 8px; }
      .rb-row { display: grid; grid-template-columns: 44px 1fr 38px; gap: 10px; align-items: center; font-size: 12px; font-variant-numeric: tabular-nums; }
      .rb-track { height: 8px; background: var(--surface-2); border-radius: 99px; overflow: hidden; }
      .rb-fill { height: 100%; background: var(--accent); border-radius: 99px; }
      @media (max-width: 580px) { .rb-card { grid-template-columns: 1fr; } }
    `,
    html: `<section class="rb-wrap">
  <div class="rb-card">
    <div class="rb-score">
      <div class="rb-big">4.8</div>
      <div class="rb-stars">★★★★★</div>
      <div class="rb-cnt">1,248 opiniones</div>
    </div>
    <div class="rb-rows">
      <div class="rb-row"><span>5 ★</span><div class="rb-track"><div class="rb-fill" style="width:82%"></div></div><span>82%</span></div>
      <div class="rb-row"><span>4 ★</span><div class="rb-track"><div class="rb-fill" style="width:12%"></div></div><span>12%</span></div>
      <div class="rb-row"><span>3 ★</span><div class="rb-track"><div class="rb-fill" style="width:4%"></div></div><span>4%</span></div>
      <div class="rb-row"><span>2 ★</span><div class="rb-track"><div class="rb-fill" style="width:1%"></div></div><span>1%</span></div>
      <div class="rb-row"><span>1 ★</span><div class="rb-track"><div class="rb-fill" style="width:1%"></div></div><span>1%</span></div>
    </div>
  </div>
</section>`,
  },

  // ==================== DASHBOARDS, TABLES & APP UI (6) ====================
  {
    id: "dash-kpi-cards",
    title: "Tarjetas KPI de Dashboard (4 Columnas)",
    category: "dashboard",
    description:
      "Cuatro métricas ejecutivas limpias con variación porcentual y números tabulares alineados.",
    tags: ["dashboard", "kpi", "metricas", "saas", "analytics"],
    previewHeight: 200,
    css: `
      .dk-wrap { max-width: 1080px; margin: 0 auto; padding: 28px 24px; }
      .dk-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
      .dk-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 20px; }
      .dk-lbl { font-size: 12px; color: var(--muted); font-weight: 600; }
      .dk-val { font-size: 28px; font-weight: 800; font-variant-numeric: tabular-nums; margin: 8px 0 6px; letter-spacing: -0.02em; }
      .dk-delta { font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
      .dk-up { color: var(--ok); } .dk-dn { color: var(--warn); }
      @media (max-width: 820px) { .dk-grid { grid-template-columns: 1fr 1fr; } }
      @media (max-width: 480px) { .dk-grid { grid-template-columns: 1fr; } }
    `,
    html: `<section class="dk-wrap">
  <div class="dk-grid">
    <div class="dk-card"><div class="dk-lbl">Ingresos mensuales</div><div class="dk-val">$24,890</div><div class="dk-delta dk-up">+14.2% vs mes anterior</div></div>
    <div class="dk-card"><div class="dk-lbl">Pedidos completados</div><div class="dk-val">1,428</div><div class="dk-delta dk-up">+8.6% vs mes anterior</div></div>
    <div class="dk-card"><div class="dk-lbl">Tasa de conversión</div><div class="dk-val">3.84%</div><div class="dk-delta dk-up">+0.5% vs mes anterior</div></div>
    <div class="dk-card"><div class="dk-lbl">Tickets abiertos</div><div class="dk-val">19</div><div class="dk-delta dk-dn">Tiempo medio: 2.1h</div></div>
  </div>
</section>`,
  },
  {
    id: "dash-data-table",
    title: "Tabla de Datos con Búsqueda en Vivo",
    category: "dashboard",
    description:
      "Tabla responsiva de pedidos/clientes con buscador instantáneo en JavaScript vanilla.",
    tags: ["dashboard", "tabla", "crm", "filtro", "admin"],
    previewHeight: 370,
    interactive: true,
    css: `
      .dt-wrap { max-width: 980px; margin: 0 auto; padding: 28px 24px; }
      .dt-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; margin-bottom: 14px; align-items: center; }
      .dt-top h2 { margin: 0; font-size: 18px; }
      .dt-search { padding: 8px 12px; border-radius: 9px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font-size: 13px; min-width: 220px; }
      .dt-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 12px; }
      .dt-tbl { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 560px; }
      .dt-tbl th, .dt-tbl td { padding: 12px 16px; border-bottom: 1px solid var(--border); text-align: left; font-variant-numeric: tabular-nums; }
      .dt-tbl th { background: var(--surface); color: var(--muted); font-weight: 600; }
      .dt-tbl tr:last-child td { border-bottom: 0; }
    `,
    html: `<section class="dt-wrap">
  <div class="dt-top">
    <h2>Últimos pedidos</h2>
    <input class="dt-search" type="search" id="dtQ" placeholder="Filtrar cliente o pedido…" />
  </div>
  <div class="dt-scroll">
    <table class="dt-tbl" id="dtTbl">
      <thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th>Total</th></tr></thead>
      <tbody>
        <tr><td>#4029</td><td>Ana Morales</td><td>27 Dic 2026</td><td style="color:var(--ok);font-weight:600">Entregado</td><td>$124.00</td></tr>
        <tr><td>#4028</td><td>Luis Ferreiro</td><td>26 Dic 2026</td><td style="color:var(--accent);font-weight:600">En envío</td><td>$68.50</td></tr>
        <tr><td>#4027</td><td>Paula Núñez</td><td>26 Dic 2026</td><td style="color:var(--ok);font-weight:600">Entregado</td><td>$210.00</td></tr>
        <tr><td>#4026</td><td>Jorge Castro</td><td>25 Dic 2026</td><td style="color:var(--warn);font-weight:600">Pendiente</td><td>$45.90</td></tr>
      </tbody>
    </table>
  </div>
</section>`,
    js: `document.getElementById('dtQ')?.addEventListener('input', function(){
  var q = this.value.toLowerCase();
  document.querySelectorAll('#dtTbl tbody tr').forEach(function(r){
    r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
});`,
  },
  {
    id: "dash-activity-timeline",
    title: "Línea de Tiempo / Feed de Actividad",
    category: "dashboard",
    description:
      "Historial vertical limpio para registrar cambios de proyecto, envíos o eventos de cuenta.",
    tags: ["dashboard", "timeline", "actividad", "historial"],
    previewHeight: 330,
    css: `
      .tl-wrap { max-width: 640px; margin: 0 auto; padding: 32px 24px; }
      .tl-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 24px; }
      .tl-card h2 { margin: 0 0 18px; font-size: 17px; }
      .tl-list { display: grid; gap: 16px; position: relative; padding-left: 20px; border-left: 1px solid var(--border); }
      .tl-item { position: relative; font-size: 13px; }
      .tl-item::before { content: ""; position: absolute; left: -24.5px; top: 5px; width: 8px; height: 8px; border-radius: 50%; background: var(--accent); }
      .tl-item strong { display: block; font-size: 14px; margin-bottom: 2px; }
      .tl-item span { color: var(--muted); font-size: 12px; }
    `,
    html: `<section class="tl-wrap">
  <div class="tl-card">
    <h2>Actividad reciente</h2>
    <div class="tl-list">
      <div class="tl-item"><strong>Pago confirmado · Factura #1042</strong><span>Hace 12 min · Transferencia bancaria</span></div>
      <div class="tl-item"><strong>Página de campaña publicada</strong><span>Hace 2 horas · Equipo Marketing</span></div>
      <div class="tl-item"><strong>3 nuevos leads importados</strong><span>Ayer · Formulario landing principal</span></div>
      <div class="tl-item"><strong>Dominio SSL renovado</strong><span>24 Dic · Automático</span></div>
    </div>
  </div>
</section>`,
  },
  {
    id: "dash-kanban-column",
    title: "Columna Kanban de Tareas",
    category: "dashboard",
    description:
      "Tablero compactado de 3 columnas (Por hacer, En progreso, Listo) para gestores internos y CRM.",
    tags: ["dashboard", "kanban", "tareas", "proyecto"],
    previewHeight: 330,
    css: `
      .kb-wrap { max-width: 1020px; margin: 0 auto; padding: 28px 24px; }
      .kb-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
      .kb-col { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 14px; display: grid; gap: 10px; align-content: start; }
      .kb-head { display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; padding: 2px 4px; }
      .kb-card { background: var(--bg); border: 1px solid var(--border); border-radius: 10px; padding: 12px; font-size: 13px; }
      .kb-card strong { display: block; margin-bottom: 4px; }
      .kb-card span { font-size: 11px; color: var(--muted); }
      @media (max-width: 760px) { .kb-grid { grid-template-columns: 1fr; } }
    `,
    html: `<section class="kb-wrap">
  <div class="kb-grid">
    <div class="kb-col">
      <div class="kb-head"><span>Por hacer</span><span style="color:var(--muted)">2</span></div>
      <div class="kb-card"><strong>Redactar hero v2</strong><span>Landing Q1 · Alta</span></div>
      <div class="kb-card"><strong>Optimizar imágenes WebP</strong><span>Tienda · Media</span></div>
    </div>
    <div class="kb-col">
      <div class="kb-head"><span>En progreso</span><span style="color:var(--accent)">1</span></div>
      <div class="kb-card"><strong>Integrar checkout local</strong><span>Desarrollo · Hoy</span></div>
    </div>
    <div class="kb-col">
      <div class="kb-head"><span>Listo</span><span style="color:var(--ok)">2</span></div>
      <div class="kb-card"><strong>Política de privacidad</strong><span>Legal · Publicado</span></div>
      <div class="kb-card"><strong>Correo de bienvenida</strong><span>Email · Activo</span></div>
    </div>
  </div>
</section>`,
  },
  {
    id: "dash-settings-form",
    title: "Panel de Configuración de Perfil",
    category: "dashboard",
    description:
      "Formulario de ajustes de cuenta con secciones divididas por líneas limpias y guardado instantáneo.",
    tags: ["dashboard", "ajustes", "perfil", "configuracion", "form"],
    previewHeight: 390,
    css: `
      .sf-wrap { max-width: 760px; margin: 0 auto; padding: 32px 24px; }
      .sf-form { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; display: grid; gap: 18px; }
      .sf-form h2 { margin: 0; font-size: 20px; }
      .sf-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
      .sf-field { display: grid; gap: 6px; font-size: 12px; font-weight: 600; }
      .sf-field input, .sf-field textarea { padding: 10px 12px; border-radius: 9px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 14px; }
      .sf-foot { display: flex; justify-content: flex-end; gap: 10px; border-top: 1px solid var(--border); padding-top: 16px; }
      .sf-btn { padding: 10px 18px; border-radius: 9px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-weight: 600; font-size: 13px; cursor: pointer; }
      .sf-btn.pri { background: var(--accent); color: #fff; border-color: var(--accent); }
      @media (max-width: 600px) { .sf-row { grid-template-columns: 1fr; } }
    `,
    html: `<section class="sf-wrap">
  <form class="sf-form" onsubmit="event.preventDefault(); this.querySelector('.pri').textContent='Cambios guardados';">
    <h2>Ajustes de perfil</h2>
    <div class="sf-row">
      <label class="sf-field">Nombre público<input type="text" value="Elena Vargas" /></label>
      <label class="sf-field">Correo<input type="email" value="elena@estudio.com" /></label>
    </div>
    <label class="sf-field">Biografía breve<textarea rows="3">Diseñadora y desarrolladora frontend enfocada en tiendas y productos SaaS.</textarea></label>
    <div class="sf-foot">
      <button type="reset" class="sf-btn">Cancelar</button>
      <button type="submit" class="sf-btn pri">Guardar cambios</button>
    </div>
  </form>
</section>`,
  },
  {
    id: "dash-empty-state",
    title: "Estado Vacío (Empty State) con CTA",
    category: "dashboard",
    description:
      "Pantalla limpia para cuando un usuario aún no tiene registros, proyectos o resultados de búsqueda.",
    tags: ["dashboard", "empty-state", "app", "ux"],
    previewHeight: 280,
    css: `
      .es-wrap { max-width: 560px; margin: 0 auto; padding: 48px 24px; }
      .es-box { border: 1px dashed var(--border); border-radius: 18px; padding: 44px 28px; text-align: center; background: var(--surface); }
      .es-ico { width: 46px; height: 46px; border-radius: 12px; background: var(--bg); border: 1px solid var(--border); margin: 0 auto 14px; display: grid; place-items: center; font-size: 20px; }
      .es-box h2 { margin: 0 0 8px; font-size: 19px; }
      .es-box p { margin: 0 0 20px; color: var(--muted); font-size: 14px; }
      .es-btn { background: var(--accent); color: #fff; border: 0; padding: 11px 20px; border-radius: 9px; font-weight: 600; font-size: 13px; cursor: pointer; }
    `,
    html: `<section class="es-wrap">
  <div class="es-box">
    <div class="es-ico" aria-hidden="true">+</div>
    <h2>Aún no hay proyectos en esta carpeta</h2>
    <p>Crea tu primer proyecto desde cero o importa una plantilla lista para acelerar el trabajo.</p>
    <button type="button" class="es-btn">Crear primer proyecto</button>
  </div>
</section>`,
  },

  // ==================== FORMS & LEAD GEN (4) ====================
  {
    id: "form-contact-split",
    title: "Formulario de Contacto Split",
    category: "forms",
    description:
      "Sección de contacto con datos de atención a la izquierda y formulario de consulta a la derecha.",
    tags: ["forms", "contacto", "soporte", "lead", "landing"],
    previewHeight: 420,
    css: `
      .fc-wrap { max-width: 980px; margin: 0 auto; padding: 40px 24px; display: grid; grid-template-columns: 0.9fr 1.1fr; gap: 36px; align-items: start; }
      .fc-info h2 { margin: 0 0 10px; font-size: 28px; letter-spacing: -0.02em; }
      .fc-info p { margin: 0 0 24px; color: var(--muted); font-size: 14px; line-height: 1.65; }
      .fc-detail { display: grid; gap: 12px; font-size: 13px; }
      .fc-detail strong { display: block; color: var(--text); }
      .fc-detail span { color: var(--muted); }
      .fc-form { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; display: grid; gap: 14px; }
      .fc-form label { display: grid; gap: 5px; font-size: 12px; font-weight: 600; }
      .fc-form input, .fc-form textarea { padding: 10px 12px; border-radius: 9px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 14px; }
      .fc-btn { padding: 12px; border-radius: 9px; border: 0; background: var(--accent); color: #fff; font-weight: 600; cursor: pointer; }
      @media (max-width: 760px) { .fc-wrap { grid-template-columns: 1fr; } }
    `,
    html: `<section class="fc-wrap">
  <div class="fc-info">
    <h2>Hablemos de tu próximo proyecto</h2>
    <p>Cuéntanos qué estás construyendo y te responderemos con una propuesta clara en menos de un día laboral.</p>
    <div class="fc-detail">
      <div><strong>Correo directo</strong><span>hola@tuempresa.com</span></div>
      <div><strong>Horario de atención</strong><span>Lunes a viernes · 09:00 – 18:00</span></div>
    </div>
  </div>
  <form class="fc-form" onsubmit="event.preventDefault(); this.querySelector('.fc-btn').textContent='Mensaje enviado';">
    <label>Nombre completo<input type="text" placeholder="Carlos Méndez" required /></label>
    <label>Correo electrónico<input type="email" placeholder="carlos@empresa.com" required /></label>
    <label>Mensaje<textarea rows="4" placeholder="Describe brevemente tu necesidad…" required></textarea></label>
    <button type="submit" class="fc-btn">Enviar consulta</button>
  </form>
</section>`,
  },
  {
    id: "form-newsletter-strip",
    title: "Banda de Suscripción a Newsletter",
    category: "forms",
    description:
      "Franja compacta ideal para blogs, portales de noticias o pies de página de alto rendimiento.",
    tags: ["forms", "newsletter", "correo", "blog", "lead"],
    previewHeight: 200,
    css: `
      .nl-wrap { max-width: 980px; margin: 0 auto; padding: 32px 24px; }
      .nl-box { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 28px 32px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; }
      .nl-box h2 { margin: 0 0 4px; font-size: 20px; }
      .nl-box p { margin: 0; font-size: 13px; color: var(--muted); }
      .nl-form { display: flex; gap: 8px; flex: 1; min-width: 260px; max-width: 420px; }
      .nl-form input { flex: 1; padding: 11px 14px; border-radius: 9px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 14px; }
      .nl-form button { padding: 11px 18px; border-radius: 9px; border: 0; background: var(--text); color: var(--bg); font-weight: 600; cursor: pointer; white-space: nowrap; }
    `,
    html: `<section class="nl-wrap">
  <div class="nl-box">
    <div>
      <h2>Un resumen útil cada martes</h2>
      <p>Plantillas gratuitas, recursos frontend y casos prácticos. Cero spam.</p>
    </div>
    <form class="nl-form" onsubmit="event.preventDefault(); this.querySelector('button').textContent='Suscrito';">
      <input type="email" placeholder="tu@correo.com" required />
      <button type="submit">Suscribirme</button>
    </form>
  </div>
</section>`,
  },
  {
    id: "form-quote-selector",
    title: "Cotizador Rápido por Servicio",
    category: "forms",
    description:
      "Selector visual de alcance de proyecto que estima el rango de presupuesto en vivo.",
    tags: ["forms", "cotizacion", "agencia", "lead", "calculadora"],
    previewHeight: 330,
    interactive: true,
    css: `
      .qt-wrap { max-width: 640px; margin: 0 auto; padding: 32px 24px; }
      .qt-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; display: grid; gap: 16px; }
      .qt-card h2 { margin: 0; font-size: 20px; }
      .qt-opts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
      .qt-opt { padding: 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 13px; font-weight: 600; cursor: pointer; }
      .qt-opt.on { border-color: var(--accent); color: var(--accent); }
      .qt-est { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; background: var(--bg); border-radius: 10px; border: 1px solid var(--border); }
      .qt-est strong { font-size: 22px; font-variant-numeric: tabular-nums; }
      .qt-btn { padding: 12px; border-radius: 10px; border: 0; background: var(--accent); color: #fff; font-weight: 600; cursor: pointer; }
      @media (max-width: 540px) { .qt-opts { grid-template-columns: 1fr; } }
    `,
    html: `<section class="qt-wrap">
  <div class="qt-card">
    <h2>Calcula un estimado rápido</h2>
    <div class="qt-opts" id="qtOpts">
      <button type="button" class="qt-opt on" data-p="$650 – $950">Landing Page</button>
      <button type="button" class="qt-opt" data-p="$1,200 – $1,800">Tienda Online</button>
      <button type="button" class="qt-opt" data-p="$2,400 – $4,000">Web App SaaS</button>
    </div>
    <div class="qt-est">
      <span style="font-size:13px;color:var(--muted)">Inversión estimada</span>
      <strong id="qtPrice">$650 – $950</strong>
    </div>
    <button type="button" class="qt-btn" onclick="this.textContent='Solicitud iniciada'">Pedir propuesta detallada</button>
  </div>
</section>`,
    js: `document.querySelectorAll('#qtOpts .qt-opt').forEach(b=>{
  b.addEventListener('click', ()=>{
    document.querySelectorAll('#qtOpts .qt-opt').forEach(x=>x.classList.remove('on'));
    b.classList.add('on');
    document.getElementById('qtPrice').textContent = b.getAttribute('data-p');
  });
});`,
  },
  {
    id: "form-feedback-rating",
    title: "Tarjeta de Feedback Rápido (1–5)",
    category: "forms",
    description:
      "Widget minimalista de satisfacción con selector numérico y comentario opcional.",
    tags: ["forms", "feedback", "encuesta", "nps", "ux"],
    previewHeight: 290,
    interactive: true,
    css: `
      .fb-wrap { max-width: 460px; margin: 0 auto; padding: 32px 20px; }
      .fb-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 24px; display: grid; gap: 14px; }
      .fb-card h3 { margin: 0; font-size: 17px; }
      .fb-nums { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
      .fb-nums button { padding: 10px 0; border-radius: 9px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-weight: 700; cursor: pointer; font-variant-numeric: tabular-nums; }
      .fb-nums button.on { background: var(--accent); color: #fff; border-color: var(--accent); }
      .fb-card textarea { padding: 10px 12px; border-radius: 9px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 13px; }
      .fb-send { padding: 10px; border-radius: 9px; border: 0; background: var(--text); color: var(--bg); font-weight: 600; cursor: pointer; }
    `,
    html: `<section class="fb-wrap">
  <form class="fb-card" onsubmit="event.preventDefault(); this.querySelector('.fb-send').textContent='Gracias por tu opinión';">
    <h3>¿Qué tal tu experiencia hoy?</h3>
    <div class="fb-nums" id="fbNums">
      <button type="button">1</button><button type="button">2</button><button type="button">3</button><button type="button" class="on">4</button><button type="button">5</button>
    </div>
    <textarea rows="2" placeholder="¿Qué podríamos mejorar? (opcional)"></textarea>
    <button type="submit" class="fb-send">Enviar comentario</button>
  </form>
</section>`,
    js: `document.querySelectorAll('#fbNums button').forEach(b=>{
  b.addEventListener('click', ()=>{
    document.querySelectorAll('#fbNums button').forEach(x=>x.classList.remove('on'));
    b.classList.add('on');
  });
});`,
  },

  // ==================== CONTENT, NEWS & BLOG (4) ====================
  {
    id: "content-viral-news-grid",
    title: "Grid Editorial de Noticias Virales",
    category: "content",
    description:
      "Portada tipo medio digital moderno con 3 tarjetas limpias, categoría en texto y tiempo de lectura.",
    tags: ["blog", "noticias", "editorial", "grid", "articulos"],
    previewHeight: 380,
    css: `
      .nw-wrap { max-width: 1080px; margin: 0 auto; padding: 36px 24px; }
      .nw-wrap h2 { margin: 0 0 20px; font-size: 24px; letter-spacing: -0.02em; }
      .nw-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
      .nw-card { display: grid; gap: 10px; }
      .nw-img { height: 155px; border-radius: 12px; display: flex; align-items: flex-end; padding: 14px; color: #fff; font-weight: 700; font-size: 13px; }
      .nw-meta { font-size: 12px; color: var(--muted); }
      .nw-card h3 { margin: 0; font-size: 17px; line-height: 1.3; }
      .nw-card p { margin: 0; font-size: 13px; color: var(--muted); line-height: 1.55; }
      @media (max-width: 780px) { .nw-grid { grid-template-columns: 1fr; } }
    `,
    html: `<section class="nw-wrap">
  <h2>Últimas historias</h2>
  <div class="nw-grid">
    <article class="nw-card">
      <div class="nw-img" style="background:linear-gradient(135deg,#0f172a,#334155)">Tecnología</div>
      <div class="nw-meta">Tendencias · 4 min lectura</div>
      <h3>Por qué las páginas ultraligeras venden más en tráfico móvil</h3>
      <p>Datos reales de velocidad de carga y su impacto directo en la tasa de conversión.</p>
    </article>
    <article class="nw-card">
      <div class="nw-img" style="background:linear-gradient(135deg,#7f1d1d,#dc2626)">E-commerce</div>
      <div class="nw-meta">Guía · 6 min lectura</div>
      <h3>Estructura exacta de una ficha de producto de alta conversión</h3>
      <p>El orden de bloques que genera más confianza antes del botón de pago.</p>
    </article>
    <article class="nw-card">
      <div class="nw-img" style="background:linear-gradient(135deg,#14532d,#15803d)">Diseño Web</div>
      <div class="nw-meta">Recursos · 5 min lectura</div>
      <h3>Mejores librerías gratuitas de iconos y fuentes abiertas del año</h3>
      <p>Una selección curada con licencias comerciales listas para tus proyectos.</p>
    </article>
  </div>
</section>`,
  },
  {
    id: "content-featured-article",
    title: "Artículo Destacado Split",
    category: "content",
    description:
      "Tarjeta editorial horizontal para abrir la sección de blog, documentación o revista digital.",
    tags: ["blog", "articulo", "editorial", "destacado"],
    previewHeight: 310,
    css: `
      .af-wrap { max-width: 1020px; margin: 0 auto; padding: 36px 24px; }
      .af-card { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; background: var(--surface); border: 1px solid var(--border); border-radius: 18px; overflow: hidden; align-items: center; }
      .af-img { min-height: 240px; height: 100%; background: linear-gradient(135deg,#1e1b4b,#312e81); display: grid; place-items: center; color: #fff; font-weight: 700; }
      .af-body { padding: 28px; }
      .af-meta { font-size: 12px; color: var(--accent); font-weight: 600; margin-bottom: 10px; }
      .af-body h2 { margin: 0 0 12px; font-size: 26px; line-height: 1.2; letter-spacing: -0.02em; }
      .af-body p { margin: 0 0 18px; color: var(--muted); font-size: 14px; line-height: 1.6; }
      .af-link { font-size: 14px; font-weight: 700; color: var(--text); text-decoration: none; }
      @media (max-width: 760px) { .af-card { grid-template-columns: 1fr; } .af-img { min-height: 160px; } }
    `,
    html: `<section class="af-wrap">
  <article class="af-card">
    <div class="af-img">Edición Destacada</div>
    <div class="af-body">
      <div class="af-meta">Estrategia digital · 27 Dic 2026 · 7 min</div>
      <h2>Guía completa para armar tu propio sistema de bloques reutilizables</h2>
      <p>Aprende a organizar componentes HTML y CSS para reducir horas de maquetación y mantener consistencia visual en todas tus marcas.</p>
      <a href="#leer" class="af-link">Leer artículo completo →</a>
    </div>
  </article>
</section>`,
  },
  {
    id: "content-author-bio",
    title: "Tarjeta de Autor y Enlaces de Compartir",
    category: "content",
    description:
      "Pie de artículo limpio con retrato tipográfico, breve biografía y acciones de compartir.",
    tags: ["blog", "autor", "bio", "compartir"],
    previewHeight: 210,
    css: `
      .au-wrap { max-width: 720px; margin: 0 auto; padding: 32px 24px; }
      .au-card { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; padding: 22px; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
      .au-av { width: 54px; height: 54px; border-radius: 50%; background: var(--accent); color: #fff; font-weight: 800; display: grid; place-items: center; font-size: 18px; flex-shrink: 0; }
      .au-info { flex: 1; min-width: 220px; }
      .au-info strong { display: block; font-size: 15px; }
      .au-info p { margin: 4px 0 0; font-size: 13px; color: var(--muted); }
      .au-acts { display: flex; gap: 8px; }
      .au-acts button { padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font-size: 12px; font-weight: 600; cursor: pointer; }
    `,
    html: `<section class="au-wrap">
  <div class="au-card">
    <div class="au-av">SR</div>
    <div class="au-info">
      <strong>Sofía Ramírez</strong>
      <p>Editora técnica y diseñadora de producto. Escribe sobre frontend limpio, velocidad web y conversión.</p>
    </div>
    <div class="au-acts">
      <button type="button" onclick="this.textContent='Copiado'">Copiar enlace</button>
      <button type="button">Seguir</button>
    </div>
  </div>
</section>`,
  },
  {
    id: "content-podcast-episode",
    title: "Tarjeta de Episodio Podcast / Video",
    category: "content",
    description:
      "Bloque horizontal listo para mostrar capítulos, duración y botón de reproducción en páginas de creador.",
    tags: ["blog", "podcast", "video", "audio", "creadores"],
    previewHeight: 220,
    css: `
      .ep-wrap { max-width: 780px; margin: 0 auto; padding: 32px 24px; }
      .ep-card { display: flex; flex-wrap: wrap; align-items: center; gap: 20px; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 20px; }
      .ep-cover { width: 96px; height: 96px; border-radius: 12px; background: linear-gradient(135deg,#0f172a,#ef5238); color: #fff; font-weight: 800; display: grid; place-items: center; font-size: 14px; }
      .ep-body { flex: 1; min-width: 220px; }
      .ep-meta { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }
      .ep-body h3 { margin: 4px 0 6px; font-size: 18px; }
      .ep-body p { margin: 0; font-size: 13px; color: var(--muted); }
      .ep-play { padding: 11px 18px; border-radius: 99px; border: 0; background: var(--text); color: var(--bg); font-weight: 600; font-size: 13px; cursor: pointer; }
    `,
    html: `<section class="ep-wrap">
  <article class="ep-card">
    <div class="ep-cover">EP 42</div>
    <div class="ep-body">
      <div class="ep-meta">Episodio 42 · 34 min · Publicado esta semana</div>
      <h3>Construir sitios rápidos con HTML y herramientas abiertas</h3>
      <p>Conversamos sobre flujos simples para agencias pequeñas y tiendas digitales.</p>
    </div>
    <button type="button" class="ep-play" onclick="this.textContent='Reproduciendo'">▶ Escuchar</button>
  </article>
</section>`,
  },

  // ==================== CTAS & FOOTERS (4) ====================
  {
    id: "cta-high-contrast",
    title: "Banner CTA de Alto Contraste",
    category: "footer",
    description:
      "Llamado a la acción oscuro y directo ideal para cerrar landing pages y convertir visitantes.",
    tags: ["cta", "conversion", "landing", "banner"],
    previewHeight: 270,
    css: `
      .cb-wrap { max-width: 1020px; margin: 0 auto; padding: 36px 24px; }
      .cb-box { background: #14161e; color: #f5f6f8; border-radius: 20px; padding: 48px 32px; text-align: center; }
      .cb-box h2 { margin: 0 0 12px; font-size: clamp(1.7rem, 3.5vw, 2.5rem); letter-spacing: -0.025em; }
      .cb-box p { margin: 0 auto 24px; max-width: 50ch; color: #a7adbc; font-size: 15px; }
      .cb-acts { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; }
      .cb-pri { background: #ef5238; color: #fff; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 14px; }
      .cb-sec { border: 1px solid rgba(255,255,255,0.22); color: #fff; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 14px; }
    `,
    html: `<section class="cb-wrap">
  <div class="cb-box">
    <h2>Empieza a publicar más rápido hoy mismo</h2>
    <p>Copia cualquier bloque, adáptalo a tu marca y despliega sin perder horas peleando con estilos rotos.</p>
    <div class="cb-acts">
      <a href="#empezar" class="cb-pri">Crear cuenta gratis</a>
      <a href="#contacto" class="cb-sec">Hablar con ventas</a>
    </div>
  </div>
</section>`,
  },
  {
    id: "cta-dual-split",
    title: "CTA Horizontal de Doble Acción",
    category: "footer",
    description:
      "Franja limpia alineada a la izquierda con botón primario y secundario a la derecha.",
    tags: ["cta", "split", "landing", "saas"],
    previewHeight: 190,
    css: `
      .cd-wrap { max-width: 1020px; margin: 0 auto; padding: 32px 24px; }
      .cd-box { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 30px 32px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 20px; }
      .cd-box h2 { margin: 0 0 4px; font-size: 22px; letter-spacing: -0.02em; }
      .cd-box p { margin: 0; font-size: 14px; color: var(--muted); }
      .cd-acts { display: flex; gap: 10px; flex-wrap: wrap; }
      .cd-pri { background: var(--accent); color: #fff; padding: 11px 20px; border-radius: 9px; text-decoration: none; font-weight: 600; font-size: 13px; }
      .cd-sec { border: 1px solid var(--border); background: var(--bg); color: var(--text); padding: 11px 20px; border-radius: 9px; text-decoration: none; font-weight: 600; font-size: 13px; }
    `,
    html: `<section class="cd-wrap">
  <div class="cd-box">
    <div>
      <h2>¿Listo para dar el siguiente paso?</h2>
      <p>Prueba el espacio completo durante 14 días sin ingresar tarjeta.</p>
    </div>
    <div class="cd-acts">
      <a href="#gratis" class="cd-pri">Comenzar ahora</a>
      <a href="#demo" class="cd-sec">Ver precios</a>
    </div>
  </div>
</section>`,
  },
  {
    id: "footer-4col-mega",
    title: "Footer Completo de 4 Columnas",
    category: "footer",
    description:
      "Pie de página estructurado con descripción de marca, enlaces de producto, empresa, legal y copyright.",
    tags: ["footer", "pie", "enlaces", "saas", "web"],
    previewHeight: 300,
    css: `
      .ft-wrap { border-top: 1px solid var(--border); background: var(--surface); padding: 48px 24px 28px; }
      .ft-in { max-width: 1080px; margin: 0 auto; }
      .ft-grid { display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr; gap: 32px; margin-bottom: 36px; }
      .ft-brand { font-weight: 800; font-size: 18px; margin-bottom: 10px; }
      .ft-desc { margin: 0; font-size: 13px; color: var(--muted); max-width: 30ch; line-height: 1.6; }
      .ft-col h4 { margin: 0 0 12px; font-size: 13px; font-weight: 700; }
      .ft-col a { display: block; font-size: 13px; color: var(--muted); text-decoration: none; margin-bottom: 8px; }
      .ft-col a:hover { color: var(--text); }
      .ft-bot { border-top: 1px solid var(--border); padding-top: 18px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; font-size: 12px; color: var(--muted); }
      @media (max-width: 760px) { .ft-grid { grid-template-columns: 1fr 1fr; } }
      @media (max-width: 480px) { .ft-grid { grid-template-columns: 1fr; } }
    `,
    html: `<footer class="ft-wrap">
  <div class="ft-in">
    <div class="ft-grid">
      <div>
        <div class="ft-brand">Kora Studio</div>
        <p class="ft-desc">Herramientas simples y plantillas listas para creadores, tiendas y agencias digitales.</p>
      </div>
      <div class="ft-col"><h4>Producto</h4><a href="#">Características</a><a href="#">Plantillas</a><a href="#">Precios</a></div>
      <div class="ft-col"><h4>Compañía</h4><a href="#">Nosotros</a><a href="#">Blog</a><a href="#">Contacto</a></div>
      <div class="ft-col"><h4>Legal</h4><a href="#">Privacidad</a><a href="#">Términos</a><a href="#">Licencias</a></div>
    </div>
    <div class="ft-bot">
      <span>© 2026 Kora Studio. Todos los derechos reservados.</span>
      <span>Hecho con HTML y CSS estándar</span>
    </div>
  </div>
</footer>`,
  },
  {
    id: "footer-minimal-center",
    title: "Footer Minimalista Centrado",
    category: "footer",
    description:
      "Pie de página sobrio de una sola columna para portafolios, páginas de producto único o lanzamientos.",
    tags: ["footer", "minimal", "portafolio", "landing"],
    previewHeight: 190,
    css: `
      .fm-wrap { border-top: 1px solid var(--border); padding: 36px 24px; text-align: center; background: var(--bg); }
      .fm-logo { font-weight: 800; font-size: 17px; margin-bottom: 14px; }
      .fm-links { display: flex; justify-content: center; flex-wrap: wrap; gap: 22px; margin-bottom: 18px; font-size: 13px; }
      .fm-links a { color: var(--muted); text-decoration: none; }
      .fm-links a:hover { color: var(--text); }
      .fm-copy { font-size: 12px; color: var(--muted); }
    `,
    html: `<footer class="fm-wrap">
  <div class="fm-logo">Vía Norte</div>
  <nav class="fm-links">
    <a href="#">Inicio</a>
    <a href="#">Proyectos</a>
    <a href="#">Blog</a>
    <a href="#">Contacto</a>
  </nav>
  <div class="fm-copy">© 2026 Vía Norte · Diseño y código frontend limpio</div>
</footer>`,
  },
];
