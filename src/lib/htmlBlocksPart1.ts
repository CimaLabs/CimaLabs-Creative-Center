import type { HtmlBlock } from "./htmlBlocks";

export const HTML_BLOCKS_PART_1: HtmlBlock[] = [
  // ==================== LANDING PAGES & HEROES (6) ====================
  {
    id: "hero-saas-split",
    title: "Hero SaaS Split con vista previa",
    category: "landing",
    description:
      "Portada de dos columnas equilibrada con titular, doble CTA, métricas clave y tarjeta de producto interactiva.",
    tags: ["landing", "saas", "hero", "split", "startup"],
    previewHeight: 460,
    css: `
      .hs-wrap { max-width: 1120px; margin: 0 auto; padding: 56px 24px; display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 40px; align-items: center; }
      .hs-kicker { font-size: 13px; font-weight: 600; color: var(--accent); margin-bottom: 14px; }
      .hs-title { font-size: clamp(2rem, 4vw, 3.25rem); line-height: 1.08; letter-spacing: -0.03em; margin: 0 0 18px; text-wrap: balance; }
      .hs-sub { color: var(--muted); font-size: 16px; line-height: 1.65; margin: 0 0 28px; max-width: 52ch; }
      .hs-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 32px; }
      .hs-btn-pri { background: var(--accent); color: var(--accent-fg); border: 0; border-radius: 10px; padding: 12px 22px; font-weight: 600; font-size: 14px; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
      .hs-btn-pri:hover { background: var(--accent-hover); }
      .hs-btn-sec { background: transparent; color: var(--text); border: 1px solid var(--border); border-radius: 10px; padding: 12px 22px; font-weight: 600; font-size: 14px; cursor: pointer; text-decoration: none; }
      .hs-btn-sec:hover { background: var(--surface); }
      .hs-stats { display: flex; gap: 28px; flex-wrap: wrap; border-top: 1px solid var(--border); padding-top: 20px; font-size: 13px; color: var(--muted); }
      .hs-stats strong { display: block; font-size: 20px; color: var(--text); font-variant-numeric: tabular-nums; }
      .hs-card { background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 20px; }
      .hs-card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; font-size: 13px; font-weight: 600; }
      .hs-bars { display: flex; align-items: flex-end; gap: 10px; height: 150px; padding: 16px; background: var(--bg); border-radius: 12px; border: 1px solid var(--border); }
      .hs-bar { flex: 1; background: var(--surface-2); border-radius: 6px 6px 2px 2px; position: relative; }
      .hs-bar.act { background: var(--accent); }
      .hs-rows { margin-top: 16px; display: grid; gap: 10px; }
      .hs-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; background: var(--bg); border-radius: 10px; border: 1px solid var(--border); font-size: 13px; }
      .hs-row span:last-child { font-variant-numeric: tabular-nums; font-weight: 600; color: var(--ok); }
      @media (max-width: 820px) { .hs-wrap { grid-template-columns: 1fr; padding: 36px 20px; } }
    `,
    html: `<section class="hs-wrap">
  <div>
    <div class="hs-kicker">Plataforma operativa para equipos digitales</div>
    <h1 class="hs-title">Lanza campañas y mide resultados sin hojas de cálculo</h1>
    <p class="hs-sub">Centraliza leads, páginas de aterrizaje y automatizaciones en un espacio diseñado para mover rápido a tu equipo de marketing y producto.</p>
    <div class="hs-actions">
      <a href="#empezar" class="hs-btn-pri">Comenzar gratis</a>
      <a href="#demo" class="hs-btn-sec">Ver recorrido de 2 min</a>
    </div>
    <div class="hs-stats">
      <div><strong>14,200+</strong><span>Equipos activos</span></div>
      <div><strong>99.98%</strong><span>Disponibilidad</span></div>
      <div><strong>3.2×</strong><span>Más conversión</span></div>
    </div>
  </div>
  <div class="hs-card" aria-label="Resumen de métricas">
    <div class="hs-card-top">
      <span>Rendimiento semanal</span>
      <span style="color:var(--ok);font-variant-numeric:tabular-nums">+24.8%</span>
    </div>
    <div class="hs-bars">
      <div class="hs-bar" style="height:42%"></div>
      <div class="hs-bar" style="height:58%"></div>
      <div class="hs-bar" style="height:50%"></div>
      <div class="hs-bar" style="height:74%"></div>
      <div class="hs-bar" style="height:64%"></div>
      <div class="hs-bar act" style="height:92%"></div>
      <div class="hs-bar" style="height:79%"></div>
    </div>
    <div class="hs-rows">
      <div class="hs-row"><span>Landing principal</span><span>4.8% CTR</span></div>
      <div class="hs-row"><span>Embudo checkout</span><span>+18.2%</span></div>
    </div>
  </div>
</section>`,
  },
  {
    id: "hero-editorial-center",
    title: "Hero Editorial Centrado Minimalista",
    category: "landing",
    description:
      "Portada limpia y tipográfica ideal para consultorías, estudios creativos, SaaS B2B y marcas de lujo.",
    tags: ["landing", "editorial", "minimal", "agencia", "hero"],
    previewHeight: 380,
    css: `
      .he-wrap { max-width: 820px; margin: 0 auto; padding: 72px 24px; text-align: center; }
      .he-meta { font-size: 13px; color: var(--muted); margin-bottom: 18px; }
      .he-h1 { font-size: clamp(2.1rem, 4.8vw, 3.6rem); line-height: 1.08; letter-spacing: -0.03em; margin: 0 auto 20px; max-width: 18ch; text-wrap: balance; }
      .he-p { font-size: 17px; color: var(--muted); line-height: 1.65; max-width: 56ch; margin: 0 auto 32px; }
      .he-form { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; max-width: 480px; margin: 0 auto; }
      .he-input { flex: 1; min-width: 220px; padding: 12px 16px; border-radius: 10px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font-size: 14px; outline: none; }
      .he-input:focus { border-color: var(--accent); }
      .he-btn { padding: 12px 22px; border-radius: 10px; border: 0; background: var(--text); color: var(--bg); font-weight: 600; font-size: 14px; cursor: pointer; }
      .he-btn:hover { opacity: 0.9; }
      .he-note { margin-top: 14px; font-size: 12px; color: var(--muted); }
    `,
    html: `<section class="he-wrap">
  <div class="he-meta">Diseño · Estrategia · Desarrollo frontend</div>
  <h1 class="he-h1">Construimos productos web que convierten desde el primer segundo</h1>
  <p class="he-p">Sistemas de diseño sobrios, velocidad de carga real y código limpio pensado para escalar en múltiples mercados.</p>
  <form class="he-form" onsubmit="event.preventDefault(); this.querySelector('button').textContent='Solicitud enviada';">
    <input class="he-input" type="email" placeholder="tu@correo.com" required />
    <button class="he-btn" type="submit">Solicitar propuesta</button>
  </form>
  <div class="he-note">Respuesta en menos de 24 horas hábiles · Sin compromiso</div>
</section>`,
  },
  {
    id: "hero-dark-agency",
    title: "Hero Agencia Oscuro de Alto Contraste",
    category: "landing",
    description:
      "Bloque oscuro cinematográfico con cuadrícula sutil, titular impactante y fila inferior de especialidades.",
    tags: ["landing", "dark", "agencia", "portafolio", "hero"],
    previewHeight: 420,
    css: `
      .ha-wrap { background: #0f1116; color: #f4f5f7; padding: 64px 28px 40px; background-image: radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px); background-size: 26px 26px; }
      .ha-in { max-width: 1080px; margin: 0 auto; }
      .ha-eyebrow { font-size: 13px; color: #f06449; font-weight: 600; margin-bottom: 16px; }
      .ha-h1 { font-size: clamp(2.1rem, 5vw, 3.8rem); line-height: 1.04; letter-spacing: -0.03em; margin: 0 0 20px; max-width: 16ch; }
      .ha-sub { color: #a3a8b5; font-size: 16px; max-width: 52ch; line-height: 1.6; margin: 0 0 28px; }
      .ha-cta { display: inline-flex; align-items: center; gap: 10px; background: #ef5238; color: #fff; text-decoration: none; padding: 13px 24px; border-radius: 10px; font-weight: 600; font-size: 14px; }
      .ha-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 48px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.12); font-size: 13px; }
      .ha-grid strong { display: block; font-size: 15px; margin-bottom: 4px; color: #fff; }
      .ha-grid span { color: #9ea4b2; }
      @media (max-width: 720px) { .ha-grid { grid-template-columns: 1fr; } }
    `,
    html: `<section class="ha-wrap">
  <div class="ha-in">
    <div class="ha-eyebrow">Estudio creativo digital · Remoto global</div>
    <h1 class="ha-h1">Experiencias web memorables para marcas ambiciosas</h1>
    <p class="ha-sub">Combinamos dirección de arte editorial, tiendas rápidas y contenido social de alto impacto en un solo equipo.</p>
    <a href="#contacto" class="ha-cta">Agendar llamada inicial →</a>
    <div class="ha-grid">
      <div><strong>01. Identidad y UI</strong><span>Sistemas visuales escalables para web y app.</span></div>
      <div><strong>02. Landings y E-commerce</strong><span>Optimización de velocidad y conversión real.</span></div>
      <div><strong>03. Contenido y Lanzamiento</strong><span>Piezas para TikTok, Reels y campañas pagas.</span></div>
    </div>
  </div>
</section>`,
  },
  {
    id: "hero-waitlist-launch",
    title: "Hero Lista de Espera / Lanzamiento",
    category: "landing",
    description:
      "Página de prelanzamiento con contador de personas inscritas, captura de correo y confirmación instantánea.",
    tags: ["landing", "waitlist", "lanzamiento", "startup", "lead"],
    previewHeight: 390,
    interactive: true,
    css: `
      .hw-wrap { max-width: 960px; margin: 0 auto; padding: 56px 24px; text-align: center; }
      .hw-box { background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 48px 28px; }
      .hw-k { font-size: 13px; color: var(--accent); font-weight: 600; margin-bottom: 12px; }
      .hw-h1 { font-size: clamp(1.9rem, 4vw, 3rem); line-height: 1.1; letter-spacing: -0.03em; margin: 0 auto 14px; max-width: 18ch; }
      .hw-p { color: var(--muted); max-width: 50ch; margin: 0 auto 26px; font-size: 15px; }
      .hw-form { display: flex; gap: 10px; max-width: 440px; margin: 0 auto; flex-wrap: wrap; }
      .hw-form input { flex: 1; min-width: 210px; padding: 12px 14px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg); color: var(--text); }
      .hw-form button { padding: 12px 20px; border-radius: 10px; border: 0; background: var(--accent); color: #fff; font-weight: 600; cursor: pointer; }
      .hw-ok { display: none; margin-top: 14px; font-size: 13px; font-weight: 600; color: var(--ok); }
      .hw-meta { margin-top: 24px; display: inline-flex; align-items: center; gap: 10px; font-size: 13px; color: var(--muted); }
      .hw-avs { display: flex; }
      .hw-av { width: 26px; height: 26px; border-radius: 50%; border: 2px solid var(--surface); margin-left: -8px; background: var(--accent); color: #fff; font-size: 11px; font-weight: 700; display: grid; place-items: center; }
      .hw-av:first-child { margin-left: 0; background: #1e293b; }
      .hw-av:nth-child(2) { background: #0f766e; }
    `,
    html: `<section class="hw-wrap">
  <div class="hw-box">
    <div class="hw-k">Acceso anticipado abierto · Edición fundadores</div>
    <h1 class="hw-h1">Tu estudio de diseño web listo para usar en minutos</h1>
    <p class="hw-p">Regístrate gratis y asegura acceso prioritario antes de la apertura pública, con 50% de descuento de por vida.</p>
    <form class="hw-form" id="wlForm">
      <input type="email" placeholder="nombre@empresa.com" required />
      <button type="submit">Unirme a la lista</button>
    </form>
    <div class="hw-ok" id="wlOk">Listo, te enviamos tu número de acceso a tu correo.</div>
    <div class="hw-meta">
      <div class="hw-avs"><span class="hw-av">A</span><span class="hw-av">M</span><span class="hw-av">L</span></div>
      <span><strong id="wlCount" style="color:var(--text);font-variant-numeric:tabular-nums">2,418</strong> creadores ya se anotaron</span>
    </div>
  </div>
</section>`,
    js: `document.getElementById('wlForm')?.addEventListener('submit', function(e) {
  e.preventDefault();
  var c = document.getElementById('wlCount');
  if (c) c.textContent = '2,419';
  var ok = document.getElementById('wlOk');
  if (ok) ok.style.display = 'block';
  this.querySelector('button').disabled = true;
  this.querySelector('button').textContent = 'Inscrito';
});`,
  },
  {
    id: "hero-mobile-app",
    title: "Hero App Móvil con Mockup de Teléfono",
    category: "landing",
    description:
      "Sección de descarga para apps iOS/Android con marco de teléfono limpio hecho en CSS puro.",
    tags: ["landing", "app", "mobile", "descarga", "hero"],
    previewHeight: 460,
    css: `
      .hm-wrap { max-width: 1080px; margin: 0 auto; padding: 48px 24px; display: grid; grid-template-columns: 1fr 300px; gap: 48px; align-items: center; }
      .hm-h1 { font-size: clamp(2rem, 4vw, 3.2rem); line-height: 1.08; letter-spacing: -0.03em; margin: 0 0 16px; }
      .hm-p { color: var(--muted); font-size: 16px; line-height: 1.6; max-width: 48ch; margin: 0 0 26px; }
      .hm-stores { display: flex; flex-wrap: wrap; gap: 12px; }
      .hm-store { display: inline-flex; align-items: center; gap: 10px; background: var(--text); color: var(--bg); padding: 11px 18px; border-radius: 12px; text-decoration: none; font-size: 13px; }
      .hm-store strong { display: block; font-size: 14px; line-height: 1.1; }
      .hm-phone { width: 270px; margin: 0 auto; background: #14161d; border-radius: 34px; padding: 12px; box-shadow: 0 24px 60px -20px rgba(0,0,0,0.45); border: 1px solid rgba(255,255,255,0.12); }
      .hm-screen { background: var(--bg); border-radius: 24px; padding: 20px 16px; color: var(--text); }
      .hm-notch { width: 74px; height: 6px; background: var(--border); border-radius: 99px; margin: 0 auto 18px; }
      .hm-bal { font-size: 12px; color: var(--muted); }
      .hm-num { font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; margin: 2px 0 16px; }
      .hm-item { display: flex; justify-content: space-between; padding: 10px 0; border-top: 1px solid var(--border); font-size: 12px; }
      @media (max-width: 780px) { .hm-wrap { grid-template-columns: 1fr; text-align: center; } .hm-stores { justify-content: center; } }
    `,
    html: `<section class="hm-wrap">
  <div>
    <h1 class="hm-h1">Controla tus gastos y suscripciones desde el bolsillo</h1>
    <p class="hm-p">Alertas antes de cada cobro, resúmenes semanales claros y sincronización instantánea entre todos tus dispositivos.</p>
    <div class="hm-stores">
      <a href="#ios" class="hm-store"><div>Descargar en<strong>App Store</strong></div></a>
      <a href="#android" class="hm-store" style="background:var(--surface);color:var(--text);border:1px solid var(--border)"><div>Disponible en<strong>Google Play</strong></div></a>
    </div>
  </div>
  <div class="hm-phone" aria-hidden="true">
    <div class="hm-screen">
      <div class="hm-notch"></div>
      <div class="hm-bal">Presupuesto disponible</div>
      <div class="hm-num">$1,840.50</div>
      <div class="hm-item"><span>Streaming HD</span><span>-$12.99</span></div>
      <div class="hm-item"><span>Supermercado</span><span>-$64.20</span></div>
      <div class="hm-item"><span>Ingreso freelance</span><span style="color:var(--ok)">+$950.00</span></div>
      <div class="hm-item"><span>Meta ahorro</span><span>-$200.00</span></div>
    </div>
  </div>
</section>`,
  },
  {
    id: "hero-course-webinar",
    title: "Hero Curso Online / Webinar",
    category: "landing",
    description:
      "Portada orientada a registro de clases en vivo, infoproductos y mentorías con fecha y beneficios clave.",
    tags: ["landing", "curso", "webinar", "educacion", "registro"],
    previewHeight: 420,
    css: `
      .hc-wrap { max-width: 1080px; margin: 0 auto; padding: 48px 24px; display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 36px; align-items: center; }
      .hc-meta { font-size: 13px; color: var(--accent); font-weight: 600; margin-bottom: 12px; }
      .hc-h1 { font-size: clamp(1.9rem, 3.8vw, 2.9rem); line-height: 1.1; letter-spacing: -0.025em; margin: 0 0 16px; }
      .hc-list { list-style: none; padding: 0; margin: 0 0 24px; display: grid; gap: 10px; font-size: 14px; color: var(--muted); }
      .hc-list li strong { color: var(--text); }
      .hc-form { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 24px; display: grid; gap: 14px; }
      .hc-form h3 { margin: 0; font-size: 18px; }
      .hc-form label { display: grid; gap: 6px; font-size: 12px; font-weight: 600; }
      .hc-form input { padding: 10px 12px; border-radius: 9px; border: 1px solid var(--border); background: var(--bg); color: var(--text); }
      .hc-form button { padding: 12px; border-radius: 9px; border: 0; background: var(--accent); color: #fff; font-weight: 600; cursor: pointer; }
      @media (max-width: 820px) { .hc-wrap { grid-template-columns: 1fr; } }
    `,
    html: `<section class="hc-wrap">
  <div>
    <div class="hc-meta">Clase en vivo gratuita · Jueves 19:00 UTC-5</div>
    <h1 class="hc-h1">Cómo crear páginas de venta que convierten más de 4% en móvil</h1>
    <ul class="hc-list">
      <li><strong>01. Estructura de héroe:</strong> Qué mostrar en los primeros 3 segundos.</li>
      <li><strong>02. Velocidad y confianza:</strong> Cómo reducir el abandono en checkout.</li>
      <li><strong>03. Plantillas incluidas:</strong> Llévate 5 bloques HTML listos para usar.</li>
    </ul>
  </div>
  <form class="hc-form" onsubmit="event.preventDefault(); this.querySelector('button').textContent='Plaza reservada';">
    <h3>Reserva tu lugar gratis</h3>
    <label>Nombre completo<input type="text" placeholder="Ej. Sofía Paredes" required /></label>
    <label>Correo electrónico<input type="email" placeholder="sofia@correo.com" required /></label>
    <button type="submit">Asegurar acceso a la clase</button>
    <span style="font-size:12px;color:var(--muted);text-align:center">Cupos en vivo limitados · Incluye grabación</span>
  </form>
</section>`,
  },

  // ==================== AUTH, LOGINS & ONBOARDING (6) ====================
  {
    id: "auth-login-split",
    title: "Login Split con Panel de Marca",
    category: "auth",
    description:
      "Inicio de sesión profesional de dos columnas con toggle para ver contraseña, recordar sesión y panel editorial.",
    tags: ["auth", "login", "split", "acceso", "formulario"],
    previewHeight: 460,
    interactive: true,
    css: `
      .al-wrap { min-height: 440px; display: grid; grid-template-columns: 1fr 1fr; }
      .al-brand { background: #14161f; color: #f5f5f7; padding: 48px 40px; display: flex; flex-direction: column; justify-content: space-between; }
      .al-logo { font-weight: 800; font-size: 18px; letter-spacing: -0.02em; }
      .al-quote { font-size: 20px; line-height: 1.45; margin: 0 0 12px; max-width: 28ch; }
      .al-by { font-size: 13px; color: #9aa0ae; }
      .al-side { display: flex; align-items: center; justify-content: center; padding: 40px 24px; background: var(--bg); }
      .al-form { width: 100%; max-width: 360px; display: grid; gap: 16px; }
      .al-form h1 { margin: 0; font-size: 26px; letter-spacing: -0.02em; }
      .al-sub { margin: -8px 0 4px; color: var(--muted); font-size: 14px; }
      .al-field { display: grid; gap: 6px; font-size: 13px; font-weight: 600; }
      .al-input-wrap { position: relative; display: flex; align-items: center; }
      .al-field input { width: 100%; padding: 11px 13px; border-radius: 10px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font-size: 14px; }
      .al-eye { position: absolute; right: 10px; border: 0; background: transparent; color: var(--muted); font-size: 12px; cursor: pointer; font-weight: 600; }
      .al-row { display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
      .al-row a { color: var(--accent); text-decoration: none; font-weight: 500; }
      .al-btn { background: var(--accent); color: #fff; border: 0; border-radius: 10px; padding: 12px; font-weight: 600; font-size: 14px; cursor: pointer; }
      .al-btn:hover { background: var(--accent-hover); }
      .al-foot { text-align: center; font-size: 13px; color: var(--muted); }
      .al-foot a { color: var(--text); font-weight: 600; text-decoration: none; }
      @media (max-width: 780px) { .al-wrap { grid-template-columns: 1fr; } .al-brand { display: none; } }
    `,
    html: `<section class="al-wrap">
  <aside class="al-brand">
    <div class="al-logo">Norte Studio</div>
    <div>
      <p class="al-quote">“Reducimos a la mitad el tiempo de entrega de cada campaña desde que centralizamos todo en un solo acceso.”</p>
      <div class="al-by">Camila Rojas · Directora de Producto en VíaSur</div>
    </div>
  </aside>
  <div class="al-side">
    <form class="al-form" onsubmit="event.preventDefault(); this.querySelector('.al-btn').textContent='Verificando acceso…';">
      <h1>Iniciar sesión</h1>
      <p class="al-sub">Ingresa con tu cuenta de equipo.</p>
      <label class="al-field">Correo electrónico<input type="email" placeholder="tu@empresa.com" required /></label>
      <label class="al-field">Contraseña
        <div class="al-input-wrap">
          <input id="alPwd" type="password" placeholder="••••••••" required />
          <button type="button" class="al-eye" id="alToggle">Ver</button>
        </div>
      </label>
      <div class="al-row">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" /> Recordarme</label>
        <a href="#recuperar">¿Olvidaste tu clave?</a>
      </div>
      <button type="submit" class="al-btn">Entrar al panel</button>
      <div class="al-foot">¿Aún no tienes cuenta? <a href="#registro">Crear cuenta</a></div>
    </form>
  </div>
</section>`,
    js: `var btn = document.getElementById('alToggle'), inp = document.getElementById('alPwd');
btn?.addEventListener('click', function(){
  var show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  btn.textContent = show ? 'Ocultar' : 'Ver';
});`,
  },
  {
    id: "auth-login-glass",
    title: "Login Centrado Oscuro Glass",
    category: "auth",
    description:
      "Tarjeta centrada con efecto frosted glass sobre fondo atmosférico, perfecta para SaaS modernos y herramientas dev.",
    tags: ["auth", "login", "glass", "dark", "centrado"],
    previewHeight: 450,
    css: `
      .ag-bg { min-height: 440px; padding: 40px 20px; display: grid; place-items: center; background: radial-gradient(circle at 20% 20%, #2a1f3d 0%, #101219 52%, #0c0e13 100%); }
      .ag-card { width: 100%; max-width: 390px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); backdrop-filter: blur(16px); border-radius: 20px; padding: 32px; color: #f5f6f8; display: grid; gap: 16px; }
      .ag-card h1 { margin: 0; font-size: 24px; text-align: center; }
      .ag-sub { margin: -8px 0 4px; text-align: center; font-size: 13px; color: #a7adbc; }
      .ag-field { display: grid; gap: 6px; font-size: 12px; color: #d5d9e2; }
      .ag-field input { padding: 11px 13px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.16); background: rgba(0,0,0,0.28); color: #fff; font-size: 14px; outline: none; }
      .ag-field input:focus { border-color: #ef5238; }
      .ag-btn { padding: 12px; border-radius: 10px; border: 0; background: #ef5238; color: #fff; font-weight: 600; cursor: pointer; }
      .ag-social { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .ag-soc-btn { padding: 10px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.16); background: rgba(255,255,255,0.05); color: #fff; font-size: 13px; font-weight: 500; cursor: pointer; }
      .ag-div { text-align: center; font-size: 12px; color: #8c92a4; }
    `,
    html: `<section class="ag-bg">
  <form class="ag-card" onsubmit="event.preventDefault(); this.querySelector('.ag-btn').textContent='Acceso correcto';">
    <h1>Bienvenido de vuelta</h1>
    <p class="ag-sub">Conecta tu espacio de trabajo en segundos</p>
    <div class="ag-social">
      <button type="button" class="ag-soc-btn">Google</button>
      <button type="button" class="ag-soc-btn">GitHub</button>
    </div>
    <div class="ag-div">o usa tu correo</div>
    <label class="ag-field">Correo<input type="email" placeholder="dev@correo.com" required /></label>
    <label class="ag-field">Contraseña<input type="password" placeholder="••••••••" required /></label>
    <button type="submit" class="ag-btn">Continuar</button>
  </form>
</section>`,
  },
  {
    id: "auth-signup-social",
    title: "Registro de Cuenta con Validación",
    category: "auth",
    description:
      "Formulario de alta con nombre, correo, contraseña segura, términos y botones de registro social.",
    tags: ["auth", "registro", "signup", "social", "formulario"],
    previewHeight: 470,
    css: `
      .as-wrap { padding: 40px 20px; display: grid; place-items: center; background: var(--surface); min-height: 450px; }
      .as-card { width: 100%; max-width: 430px; background: var(--bg); border: 1px solid var(--border); border-radius: 18px; padding: 30px; display: grid; gap: 14px; }
      .as-card h1 { margin: 0; font-size: 23px; letter-spacing: -0.02em; }
      .as-p { margin: -8px 0 2px; font-size: 13px; color: var(--muted); }
      .as-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
      .as-label { display: grid; gap: 5px; font-size: 12px; font-weight: 600; }
      .as-label input { padding: 10px 12px; border-radius: 9px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font-size: 14px; }
      .as-check { display: flex; gap: 8px; align-items: flex-start; font-size: 12px; color: var(--muted); }
      .as-btn { padding: 12px; border-radius: 10px; border: 0; background: var(--text); color: var(--bg); font-weight: 600; cursor: pointer; }
      .as-sso { display: flex; gap: 10px; }
      .as-sso button { flex: 1; padding: 10px; border-radius: 9px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 13px; font-weight: 500; cursor: pointer; }
      @media (max-width: 480px) { .as-row2 { grid-template-columns: 1fr; } }
    `,
    html: `<section class="as-wrap">
  <form class="as-card" onsubmit="event.preventDefault(); this.querySelector('.as-btn').textContent='Cuenta creada';">
    <h1>Crea tu cuenta gratis</h1>
    <p class="as-p">Empieza con 14 días de funciones completas sin tarjeta.</p>
    <div class="as-sso">
      <button type="button">Continuar con Google</button>
      <button type="button">Continuar con Apple</button>
    </div>
    <div class="as-row2">
      <label class="as-label">Nombre<input type="text" placeholder="Mateo" required /></label>
      <label class="as-label">Apellido<input type="text" placeholder="Silva" required /></label>
    </div>
    <label class="as-label">Correo de trabajo<input type="email" placeholder="mateo@equipo.com" required /></label>
    <label class="as-label">Contraseña (mín. 8 caracteres)<input type="password" minlength="8" placeholder="Crea una clave segura" required /></label>
    <label class="as-check"><input type="checkbox" required /><span>Acepto los términos del servicio y la política de privacidad.</span></label>
    <button type="submit" class="as-btn">Crear cuenta</button>
  </form>
</section>`,
  },
  {
    id: "auth-otp-2fa",
    title: "Verificación OTP / 2FA de 6 Dígitos",
    category: "auth",
    description:
      "Pantalla de código de verificación con salto automático entre casillas y soporte de teclado.",
    tags: ["auth", "otp", "2fa", "seguridad", "codigo"],
    previewHeight: 360,
    interactive: true,
    css: `
      .ao-wrap { min-height: 340px; padding: 40px 20px; display: grid; place-items: center; background: var(--surface); }
      .ao-card { width: 100%; max-width: 400px; background: var(--bg); border: 1px solid var(--border); border-radius: 18px; padding: 32px; text-align: center; }
      .ao-card h1 { margin: 0 0 8px; font-size: 22px; }
      .ao-p { margin: 0 0 24px; font-size: 13px; color: var(--muted); }
      .ao-boxes { display: flex; justify-content: center; gap: 8px; margin-bottom: 22px; }
      .ao-boxes input { width: 44px; height: 50px; border-radius: 10px; border: 1px solid var(--border); background: var(--surface); color: var(--text); text-align: center; font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; }
      .ao-boxes input:focus { border-color: var(--accent); outline: none; }
      .ao-btn { width: 100%; padding: 12px; border-radius: 10px; border: 0; background: var(--accent); color: #fff; font-weight: 600; cursor: pointer; }
      .ao-resend { margin-top: 14px; font-size: 12px; color: var(--muted); }
      .ao-resend button { border: 0; background: transparent; color: var(--accent); font-weight: 600; cursor: pointer; }
    `,
    html: `<section class="ao-wrap">
  <form class="ao-card" onsubmit="event.preventDefault(); this.querySelector('.ao-btn').textContent='Código verificado';">
    <h1>Verifica tu correo</h1>
    <p class="ao-p">Ingresa el código de 6 dígitos que enviamos a <strong>tu@correo.com</strong>.</p>
    <div class="ao-boxes" id="otpRow">
      <input maxlength="1" inputmode="numeric" aria-label="Dígito 1" />
      <input maxlength="1" inputmode="numeric" aria-label="Dígito 2" />
      <input maxlength="1" inputmode="numeric" aria-label="Dígito 3" />
      <input maxlength="1" inputmode="numeric" aria-label="Dígito 4" />
      <input maxlength="1" inputmode="numeric" aria-label="Dígito 5" />
      <input maxlength="1" inputmode="numeric" aria-label="Dígito 6" />
    </div>
    <button type="submit" class="ao-btn">Confirmar acceso</button>
    <div class="ao-resend">¿No llegó el código? <button type="button" onclick="this.textContent='Enviado'">Reenviar</button></div>
  </form>
</section>`,
    js: `var inputs = Array.from(document.querySelectorAll('#otpRow input'));
inputs.forEach(function(el, i){
  el.addEventListener('input', function(){
    el.value = el.value.replace(/\\D/g, '').slice(0, 1);
    if (el.value && inputs[i + 1]) inputs[i + 1].focus();
  });
  el.addEventListener('keydown', function(e){
    if (e.key === 'Backspace' && !el.value && inputs[i - 1]) inputs[i - 1].focus();
  });
});`,
  },
  {
    id: "auth-password-reset",
    title: "Recuperar Contraseña Limpio",
    category: "auth",
    description:
      "Tarjeta minimalista para restablecimiento de clave con estado de confirmación claro.",
    tags: ["auth", "password", "reset", "recuperar"],
    previewHeight: 340,
    css: `
      .ar-wrap { min-height: 320px; padding: 40px 20px; display: grid; place-items: center; background: var(--surface); }
      .ar-card { width: 100%; max-width: 390px; background: var(--bg); border: 1px solid var(--border); border-radius: 18px; padding: 30px; display: grid; gap: 14px; }
      .ar-card h1 { margin: 0; font-size: 22px; }
      .ar-p { margin: -6px 0 4px; font-size: 13px; color: var(--muted); }
      .ar-card input { padding: 11px 13px; border-radius: 10px; border: 1px solid var(--border); background: var(--surface); color: var(--text); width: 100%; }
      .ar-btn { padding: 12px; border-radius: 10px; border: 0; background: var(--accent); color: #fff; font-weight: 600; cursor: pointer; }
      .ar-back { text-align: center; font-size: 13px; color: var(--muted); text-decoration: none; }
    `,
    html: `<section class="ar-wrap">
  <form class="ar-card" onsubmit="event.preventDefault(); this.querySelector('.ar-btn').textContent='Enlace enviado a tu correo';">
    <h1>Restablecer contraseña</h1>
    <p class="ar-p">Te enviaremos un enlace temporal para crear una nueva clave segura.</p>
    <input type="email" placeholder="nombre@empresa.com" required aria-label="Correo" />
    <button type="submit" class="ar-btn">Enviar enlace de recuperación</button>
    <a href="#login" class="ar-back">← Volver a iniciar sesión</a>
  </form>
</section>`,
  },
  {
    id: "auth-onboarding-steps",
    title: "Onboarding Interactivo de 3 Pasos",
    category: "auth",
    description:
      "Flujo inicial guiado con barra de progreso y botones Siguiente/Anterior listos para personalizar.",
    tags: ["auth", "onboarding", "wizard", "pasos", "app"],
    previewHeight: 370,
    interactive: true,
    css: `
      .ob-wrap { min-height: 350px; padding: 36px 20px; display: grid; place-items: center; background: var(--surface); }
      .ob-card { width: 100%; max-width: 520px; background: var(--bg); border: 1px solid var(--border); border-radius: 18px; padding: 28px; }
      .ob-prog { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 24px; }
      .ob-bar { height: 5px; border-radius: 99px; background: var(--surface-2); }
      .ob-bar.on { background: var(--accent); }
      .ob-step { display: none; }
      .ob-step.on { display: block; }
      .ob-card h2 { margin: 0 0 6px; font-size: 21px; }
      .ob-p { margin: 0 0 18px; color: var(--muted); font-size: 13px; }
      .ob-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .ob-opt { padding: 14px; border-radius: 12px; border: 1px solid var(--border); background: var(--surface); text-align: left; font-weight: 600; font-size: 13px; color: var(--text); cursor: pointer; }
      .ob-opt.sel { border-color: var(--accent); }
      .ob-nav { display: flex; justify-content: space-between; margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--border); }
      .ob-btn { padding: 10px 18px; border-radius: 9px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-weight: 600; font-size: 13px; cursor: pointer; }
      .ob-btn.pri { background: var(--accent); color: #fff; border-color: var(--accent); }
    `,
    html: `<section class="ob-wrap">
  <div class="ob-card">
    <div class="ob-prog"><div class="ob-bar on"></div><div class="ob-bar"></div><div class="ob-bar"></div></div>
    <div class="ob-step on">
      <h2>¿Cuál es tu objetivo principal?</h2>
      <p class="ob-p">Personalizaremos tu espacio inicial en función de tu flujo.</p>
      <div class="ob-opts">
        <button type="button" class="ob-opt sel" onclick="this.parentElement.querySelectorAll('.ob-opt').forEach(b=>b.classList.remove('sel'));this.classList.add('sel')">Lanzar mi tienda online</button>
        <button type="button" class="ob-opt" onclick="this.parentElement.querySelectorAll('.ob-opt').forEach(b=>b.classList.remove('sel'));this.classList.add('sel')">Crear páginas para clientes</button>
      </div>
    </div>
    <div class="ob-step">
      <h2>¿Cuántas personas usarán el panel?</h2>
      <p class="ob-p">Podrás invitar colaboradores más adelante.</p>
      <div class="ob-opts">
        <button type="button" class="ob-opt sel">Solo yo</button>
        <button type="button" class="ob-opt">Equipo (2–20 personas)</button>
      </div>
    </div>
    <div class="ob-step">
      <h2>Todo listo para empezar</h2>
      <p class="ob-p">Preparamos tus plantillas recomendadas y un proyecto de ejemplo.</p>
    </div>
    <div class="ob-nav">
      <button type="button" class="ob-btn" id="obPrev">Anterior</button>
      <button type="button" class="ob-btn pri" id="obNext">Siguiente</button>
    </div>
  </div>
</section>`,
    js: `var step = 0, steps = document.querySelectorAll('.ob-step'), bars = document.querySelectorAll('.ob-bar');
function render(){
  steps.forEach((s,i)=>s.classList.toggle('on', i===step));
  bars.forEach((b,i)=>b.classList.toggle('on', i<=step));
  document.getElementById('obNext').textContent = step === steps.length - 1 ? 'Ir al panel' : 'Siguiente';
}
document.getElementById('obNext')?.addEventListener('click', ()=>{ if(step < steps.length - 1){ step++; render(); } });
document.getElementById('obPrev')?.addEventListener('click', ()=>{ if(step > 0){ step--; render(); } });`,
  },

  // ==================== NAVBARS & HEADERS (4) ====================
  {
    id: "nav-clean-3zone",
    title: "Navbar Limpia de 3 Zonas",
    category: "navbar",
    description:
      "Barra superior de una sola línea con marca, enlaces centrados, CTA único y menú móvil funcional.",
    tags: ["navbar", "header", "menu", "navegacion", "responsive"],
    previewHeight: 200,
    interactive: true,
    css: `
      .nv-bar { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 14px 28px; border-bottom: 1px solid var(--border); background: var(--bg); }
      .nv-logo { font-weight: 800; font-size: 17px; color: var(--text); text-decoration: none; white-space: nowrap; }
      .nv-links { display: flex; gap: 24px; font-size: 14px; font-weight: 500; }
      .nv-links a { color: var(--muted); text-decoration: none; white-space: nowrap; }
      .nv-links a:hover { color: var(--text); }
      .nv-cta { background: var(--text); color: var(--bg); padding: 9px 16px; border-radius: 9px; font-size: 13px; font-weight: 600; text-decoration: none; white-space: nowrap; }
      .nv-toggle { display: none; border: 1px solid var(--border); background: var(--surface); color: var(--text); border-radius: 8px; padding: 7px 11px; cursor: pointer; }
      .nv-mobile { display: none; padding: 12px 24px 18px; border-bottom: 1px solid var(--border); background: var(--surface); gap: 10px; }
      .nv-mobile a { color: var(--text); text-decoration: none; font-size: 14px; padding: 6px 0; display: block; }
      @media (max-width: 720px) { .nv-links, .nv-cta { display: none; } .nv-toggle { display: inline-flex; } .nv-mobile.open { display: block; } }
    `,
    html: `<header>
  <div class="nv-bar">
    <a href="#" class="nv-logo">Kora Labs</a>
    <nav class="nv-links">
      <a href="#producto">Producto</a>
      <a href="#soluciones">Soluciones</a>
      <a href="#precios">Precios</a>
      <a href="#recursos">Recursos</a>
    </nav>
    <a href="#demo" class="nv-cta">Empezar gratis</a>
    <button type="button" class="nv-toggle" id="nvBtn">Menú</button>
  </div>
  <div class="nv-mobile" id="nvMob">
    <a href="#producto">Producto</a>
    <a href="#soluciones">Soluciones</a>
    <a href="#precios">Precios</a>
    <a href="#recursos">Recursos</a>
  </div>
</header>`,
    js: `document.getElementById('nvBtn')?.addEventListener('click', ()=>{
  document.getElementById('nvMob')?.classList.toggle('open');
});`,
  },
  {
    id: "nav-announcement",
    title: "Navbar con Franja de Anuncio Cerrable",
    category: "navbar",
    description:
      "Cabecera promocional superior para ofertas, nuevos lanzamientos o envíos gratis con botón de cierre.",
    tags: ["navbar", "anuncio", "banner", "promo", "header"],
    previewHeight: 190,
    interactive: true,
    css: `
      .na-top { background: var(--accent); color: #fff; font-size: 13px; padding: 8px 18px; display: flex; justify-content: center; align-items: center; gap: 12px; position: relative; }
      .na-top a { color: #fff; font-weight: 700; text-underline-offset: 3px; }
      .na-close { position: absolute; right: 14px; border: 0; background: transparent; color: #fff; font-size: 16px; cursor: pointer; }
      .na-main { display: flex; justify-content: space-between; align-items: center; padding: 14px 28px; border-bottom: 1px solid var(--border); background: var(--bg); }
      .na-brand { font-weight: 800; font-size: 17px; }
      .na-nav { display: flex; gap: 22px; font-size: 14px; color: var(--muted); }
      .na-nav a { color: inherit; text-decoration: none; }
      .na-btn { border: 1px solid var(--border); background: var(--surface); color: var(--text); padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; text-decoration: none; }
      @media (max-width: 680px) { .na-nav { display: none; } }
    `,
    html: `<header>
  <div class="na-top" id="naBar">
    <span>Envío gratis en pedidos desde $49 esta semana.</span>
    <a href="#ofertas">Ver ofertas</a>
    <button type="button" class="na-close" onclick="document.getElementById('naBar').style.display='none'" aria-label="Cerrar anuncio">×</button>
  </div>
  <div class="na-main">
    <div class="na-brand">Marea Shop</div>
    <nav class="na-nav">
      <a href="#novedades">Novedades</a>
      <a href="#coleccion">Colección</a>
      <a href="#resenas">Reseñas</a>
    </nav>
    <a href="#carrito" class="na-btn">Carrito (2)</a>
  </div>
</header>`,
  },
  {
    id: "nav-ecommerce-search",
    title: "Header E-commerce con Buscador y Carrito",
    category: "navbar",
    description:
      "Encabezado completo de tienda online con campo de búsqueda amplio, categorías rápidas y acceso al carrito.",
    tags: ["navbar", "ecommerce", "buscador", "tienda", "carrito"],
    previewHeight: 200,
    css: `
      .ne-wrap { border-bottom: 1px solid var(--border); background: var(--bg); }
      .ne-top { display: flex; align-items: center; gap: 20px; padding: 14px 24px; max-width: 1200px; margin: 0 auto; }
      .ne-logo { font-weight: 800; font-size: 18px; white-space: nowrap; }
      .ne-search { flex: 1; display: flex; max-width: 560px; }
      .ne-search input { flex: 1; padding: 10px 14px; border: 1px solid var(--border); border-right: 0; border-radius: 10px 0 0 10px; background: var(--surface); color: var(--text); font-size: 14px; }
      .ne-search button { padding: 10px 18px; border: 0; border-radius: 0 10px 10px 0; background: var(--text); color: var(--bg); font-weight: 600; font-size: 13px; cursor: pointer; }
      .ne-acts { display: flex; gap: 16px; margin-left: auto; font-size: 13px; font-weight: 600; white-space: nowrap; }
      .ne-cats { display: flex; gap: 20px; padding: 10px 24px; border-top: 1px solid var(--border); font-size: 13px; color: var(--muted); overflow-x: auto; max-width: 1200px; margin: 0 auto; }
      .ne-cats a { color: inherit; text-decoration: none; white-space: nowrap; }
      @media (max-width: 680px) { .ne-acts span { display: none; } }
    `,
    html: `<header class="ne-wrap">
  <div class="ne-top">
    <div class="ne-logo">Vértice</div>
    <form class="ne-search" onsubmit="event.preventDefault()">
      <input type="search" placeholder="Buscar productos, marcas o categorías…" />
      <button type="submit">Buscar</button>
    </form>
    <div class="ne-acts">
      <span>Mi cuenta</span>
      <a href="#cart" style="color:var(--accent);text-decoration:none">Carrito (3)</a>
    </div>
  </div>
  <nav class="ne-cats">
    <a href="#tech">Tecnología</a>
    <a href="#hogar">Hogar</a>
    <a href="#audio">Audio</a>
    <a href="#ofertas">Ofertas flash</a>
    <a href="#nuevos">Más vendidos</a>
  </nav>
</header>`,
  },
  {
    id: "nav-app-sidebar-shell",
    title: "Shell de Aplicación con Sidebar",
    category: "navbar",
    description:
      "Estructura base de panel interno (sidebar fija + topbar + área de contenido) lista para cualquier SaaS o ERP.",
    tags: ["navbar", "sidebar", "dashboard", "shell", "app"],
    previewHeight: 330,
    css: `
      .ns-shell { display: grid; grid-template-columns: 220px 1fr; min-height: 310px; border: 1px solid var(--border); border-radius: 14px; overflow: hidden; margin: 12px; background: var(--bg); }
      .ns-side { background: var(--surface); border-right: 1px solid var(--border); padding: 18px 14px; display: flex; flex-direction: column; gap: 6px; }
      .ns-brand { font-weight: 800; font-size: 16px; padding: 0 10px 14px; }
      .ns-item { padding: 9px 10px; border-radius: 8px; font-size: 13px; color: var(--muted); text-decoration: none; font-weight: 500; }
      .ns-item.act { background: var(--bg); color: var(--text); font-weight: 600; border: 1px solid var(--border); }
      .ns-main { display: flex; flex-direction: column; }
      .ns-top { display: flex; justify-content: space-between; align-items: center; padding: 14px 20px; border-bottom: 1px solid var(--border); }
      .ns-body { padding: 20px; color: var(--muted); font-size: 14px; }
      @media (max-width: 680px) { .ns-shell { grid-template-columns: 1fr; } .ns-side { border-right: 0; border-bottom: 1px solid var(--border); flex-direction: row; overflow-x: auto; } }
    `,
    html: `<div class="ns-shell">
  <aside class="ns-side">
    <div class="ns-brand">Ámbar App</div>
    <a class="ns-item act" href="#">Resumen</a>
    <a class="ns-item" href="#">Clientes</a>
    <a class="ns-item" href="#">Facturación</a>
    <a class="ns-item" href="#">Reportes</a>
    <a class="ns-item" href="#">Ajustes</a>
  </aside>
  <div class="ns-main">
    <header class="ns-top">
      <strong style="font-size:15px">Resumen mensual</strong>
      <button type="button" style="background:var(--accent);color:#fff;border:0;padding:7px 14px;border-radius:8px;font-size:12px;font-weight:600">Nuevo registro</button>
    </header>
    <div class="ns-body">Área principal del panel. Inserta aquí tus tarjetas KPI, gráficos o tablas de datos.</div>
  </div>
</div>`,
  },

  // ==================== PRICING & CHECKOUT (4) ====================
  {
    id: "pricing-3tier-toggle",
    title: "Tabla de Precios 3 Planes con Toggle Anual",
    category: "pricing",
    description:
      "Tres planes SaaS responsivos con interruptor Mensual / Anual que recalcula los precios en vivo.",
    tags: ["pricing", "precios", "saas", "toggle", "anual"],
    previewHeight: 500,
    interactive: true,
    css: `
      .pr-wrap { max-width: 1080px; margin: 0 auto; padding: 48px 24px; }
      .pr-head { text-align: center; margin-bottom: 32px; }
      .pr-head h2 { font-size: 30px; margin: 0 0 8px; letter-spacing: -0.02em; }
      .pr-head p { margin: 0 0 18px; color: var(--muted); }
      .pr-tog { display: inline-flex; padding: 4px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; gap: 4px; }
      .pr-tog button { border: 0; background: transparent; padding: 7px 14px; border-radius: 7px; font-size: 13px; font-weight: 600; color: var(--muted); cursor: pointer; }
      .pr-tog button.on { background: var(--bg); color: var(--text); box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
      .pr-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; align-items: stretch; }
      .pr-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; display: flex; flex-direction: column; }
      .pr-card.feat { background: var(--bg); border-color: var(--accent); }
      .pr-name { font-size: 16px; font-weight: 700; }
      .pr-desc { font-size: 13px; color: var(--muted); margin: 4px 0 16px; }
      .pr-price { font-size: 36px; font-weight: 800; font-variant-numeric: tabular-nums; margin-bottom: 18px; }
      .pr-price small { font-size: 14px; font-weight: 500; color: var(--muted); }
      .pr-list { list-style: none; padding: 0; margin: 0 0 24px; display: grid; gap: 9px; font-size: 13px; color: var(--muted); flex: 1; }
      .pr-btn { width: 100%; padding: 11px; border-radius: 9px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-weight: 600; font-size: 13px; cursor: pointer; }
      .pr-card.feat .pr-btn { background: var(--accent); color: #fff; border-color: var(--accent); }
      @media (max-width: 820px) { .pr-grid { grid-template-columns: 1fr; } }
    `,
    html: `<section class="pr-wrap">
  <div class="pr-head">
    <h2>Planes transparentes para crecer a tu ritmo</h2>
    <p>Cambia de plan o cancela en cualquier momento.</p>
    <div class="pr-tog">
      <button type="button" class="on" data-mode="m">Mensual</button>
      <button type="button" data-mode="y">Anual (-20%)</button>
    </div>
  </div>
  <div class="pr-grid">
    <div class="pr-card">
      <div class="pr-name">Inicial</div>
      <div class="pr-desc">Para proyectos personales y pruebas.</div>
      <div class="pr-price">$<span data-m="15" data-y="12">15</span><small>/mes</small></div>
      <ul class="pr-list"><li>3 proyectos activos</li><li>Plantillas básicas</li><li>Soporte por correo</li></ul>
      <button class="pr-btn" type="button">Elegir Inicial</button>
    </div>
    <div class="pr-card feat">
      <div class="pr-name">Profesional</div>
      <div class="pr-desc">Más popular para equipos en crecimiento.</div>
      <div class="pr-price">$<span data-m="39" data-y="31">39</span><small>/mes</small></div>
      <ul class="pr-list"><li>Proyectos ilimitados</li><li>Exportación sin marca</li><li>Colaboración en vivo</li><li>Soporte prioritario</li></ul>
      <button class="pr-btn" type="button">Probar 14 días gratis</button>
    </div>
    <div class="pr-card">
      <div class="pr-name">Empresa</div>
      <div class="pr-desc">Seguridad y control para grandes cuentas.</div>
      <div class="pr-price">$<span data-m="99" data-y="79">99</span><small>/mes</small></div>
      <ul class="pr-list"><li>SSO y permisos por rol</li><li>Auditoría de accesos</li><li>Asesor dedicado</li></ul>
      <button class="pr-btn" type="button">Contactar ventas</button>
    </div>
  </div>
</section>`,
    js: `document.querySelectorAll('.pr-tog button').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.pr-tog button').forEach(b=>b.classList.remove('on'));
    btn.classList.add('on');
    var mode = btn.getAttribute('data-mode');
    document.querySelectorAll('[data-m]').forEach(el=>{
      el.textContent = el.getAttribute('data-' + mode);
    });
  });
});`,
  },
  {
    id: "pricing-comparison",
    title: "Matriz Comparativa de Planes",
    category: "pricing",
    description:
      "Tabla limpia y scrolleable en móvil para comparar funciones técnicas entre 3 niveles de servicio.",
    tags: ["pricing", "tabla", "comparativa", "saas"],
    previewHeight: 360,
    css: `
      .pc-wrap { max-width: 960px; margin: 0 auto; padding: 36px 24px; overflow-x: auto; }
      .pc-table { width: 100%; border-collapse: collapse; font-size: 14px; min-width: 560px; }
      .pc-table th, .pc-table td { padding: 14px 16px; border-bottom: 1px solid var(--border); text-align: left; }
      .pc-table th { font-weight: 700; background: var(--surface); }
      .pc-table td:not(:first-child), .pc-table th:not(:first-child) { text-align: center; font-variant-numeric: tabular-nums; }
      .pc-yes { color: var(--ok); font-weight: 700; }
      .pc-no { color: var(--muted); }
    `,
    html: `<section class="pc-wrap">
  <table class="pc-table">
    <thead>
      <tr><th>Característica</th><th>Gratis</th><th>Pro</th><th>Equipo</th></tr>
    </thead>
    <tbody>
      <tr><td>Bloques HTML reutilizables</td><td>20</td><td>Ilimitados</td><td>Ilimitados</td></tr>
      <tr><td>Dominio personalizado</td><td class="pc-no">—</td><td class="pc-yes">Incluido</td><td class="pc-yes">Incluido</td></tr>
      <tr><td>Usuarios simultáneos</td><td>1</td><td>3</td><td>25</td></tr>
      <tr><td>Copia de seguridad diaria</td><td class="pc-no">—</td><td class="pc-yes">Incluido</td><td class="pc-yes">Incluido</td></tr>
      <tr><td>Soporte dedicado</td><td class="pc-no">—</td><td class="pc-no">—</td><td class="pc-yes">24/7</td></tr>
    </tbody>
  </table>
</section>`,
  },
  {
    id: "pricing-lifetime-deal",
    title: "Tarjeta Oferta Única / Pago de por Vida",
    category: "pricing",
    description:
      "Diseño horizontal de alta conversión para lanzamientos de pago único, licencias o paquetes de plantillas.",
    tags: ["pricing", "oferta", "pago-unico", "licencia", "cta"],
    previewHeight: 330,
    css: `
      .pl-wrap { max-width: 880px; margin: 0 auto; padding: 36px 24px; }
      .pl-card { display: grid; grid-template-columns: 1.3fr 0.7fr; gap: 28px; background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 32px; align-items: center; }
      .pl-k { font-size: 12px; font-weight: 700; color: var(--accent); margin-bottom: 6px; }
      .pl-card h2 { margin: 0 0 10px; font-size: 26px; letter-spacing: -0.02em; }
      .pl-p { margin: 0 0 18px; color: var(--muted); font-size: 14px; }
      .pl-items { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 13px; }
      .pl-box { background: var(--bg); border: 1px solid var(--border); border-radius: 14px; padding: 24px; text-align: center; }
      .pl-old { text-decoration: line-through; color: var(--muted); font-size: 14px; }
      .pl-now { font-size: 40px; font-weight: 800; font-variant-numeric: tabular-nums; margin: 4px 0 14px; }
      .pl-btn { width: 100%; padding: 12px; border-radius: 10px; border: 0; background: var(--accent); color: #fff; font-weight: 600; cursor: pointer; }
      @media (max-width: 720px) { .pl-card { grid-template-columns: 1fr; } .pl-items { grid-template-columns: 1fr; } }
    `,
    html: `<section class="pl-wrap">
  <div class="pl-card">
    <div>
      <div class="pl-k">Licencia comercial de un solo pago</div>
      <h2>Paquete completo de desarrollo web</h2>
      <p class="pl-p">Accede de por vida a todos los bloques HTML, páginas completas y futuras actualizaciones mensuales.</p>
      <div class="pl-items">
        <span>✓ +120 bloques responsivos</span>
        <span>✓ Uso en proyectos de clientes</span>
        <span>✓ Modo claro y oscuro</span>
        <span>✓ Garantía de 30 días</span>
      </div>
    </div>
    <div class="pl-box">
      <div class="pl-old">$149 USD</div>
      <div class="pl-now">$49</div>
      <button type="button" class="pl-btn">Obtener acceso hoy</button>
      <div style="margin-top:10px;font-size:11px;color:var(--muted)">Pago seguro · Acceso inmediato</div>
    </div>
  </div>
</section>`,
  },
  {
    id: "pricing-checkout-split",
    title: "Checkout Split con Resumen de Pedido",
    category: "pricing",
    description:
      "Pantalla de pago clara con datos de envío/tarjeta a la izquierda y resumen de costos a la derecha.",
    tags: ["pricing", "checkout", "pago", "ecommerce", "formulario"],
    previewHeight: 460,
    css: `
      .ck-wrap { max-width: 980px; margin: 0 auto; padding: 32px 24px; display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 28px; align-items: start; }
      .ck-panel { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 24px; display: grid; gap: 14px; }
      .ck-panel h2 { margin: 0; font-size: 18px; }
      .ck-field { display: grid; gap: 5px; font-size: 12px; font-weight: 600; }
      .ck-field input { padding: 10px 12px; border-radius: 9px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 14px; }
      .ck-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
      .ck-line { display: flex; justify-content: space-between; font-size: 13px; padding: 8px 0; border-bottom: 1px solid var(--border); font-variant-numeric: tabular-nums; }
      .ck-total { display: flex; justify-content: space-between; font-size: 18px; font-weight: 800; padding-top: 8px; font-variant-numeric: tabular-nums; }
      .ck-btn { width: 100%; padding: 12px; border-radius: 10px; border: 0; background: var(--accent); color: #fff; font-weight: 600; font-size: 14px; cursor: pointer; }
      @media (max-width: 760px) { .ck-wrap { grid-template-columns: 1fr; } }
    `,
    html: `<section class="ck-wrap">
  <form class="ck-panel" onsubmit="event.preventDefault(); this.querySelector('.ck-btn').textContent='Pedido confirmado';">
    <h2>Datos de pago</h2>
    <label class="ck-field">Correo electrónico<input type="email" placeholder="cliente@correo.com" required /></label>
    <label class="ck-field">Nombre en la tarjeta<input type="text" placeholder="Lucía Mendoza" required /></label>
    <label class="ck-field">Número de tarjeta<input type="text" placeholder="4242 •••• •••• 4242" required /></label>
    <div class="ck-2">
      <label class="ck-field">Vencimiento<input type="text" placeholder="08 / 29" required /></label>
      <label class="ck-field">CVC<input type="text" placeholder="123" required /></label>
    </div>
    <button type="submit" class="ck-btn">Pagar $78.00 USD</button>
  </form>
  <aside class="ck-panel">
    <h2>Resumen del pedido</h2>
    <div class="ck-line"><span>Lámpara Nordic LED × 1</span><span>$69.00</span></div>
    <div class="ck-line"><span>Envío estándar</span><span>$9.00</span></div>
    <div class="ck-line"><span>Descuento bienvenida</span><span style="color:var(--ok)">-$0.00</span></div>
    <div class="ck-total"><span>Total</span><span>$78.00</span></div>
    <div style="font-size:12px;color:var(--muted)">Devolución sin costo durante 30 días.</div>
  </aside>
</section>`,
  },

  // ==================== FEATURES & BENTO GRIDS (4) ====================
  {
    id: "feat-bento-grid",
    title: "Bento Grid Asimétrico de Funciones",
    category: "features",
    description:
      "Cuadrícula moderna de proporciones variadas ideal para destacar capacidades clave de producto SaaS.",
    tags: ["features", "bento", "grid", "saas", "moderno"],
    previewHeight: 420,
    css: `
      .bt-wrap { max-width: 1080px; margin: 0 auto; padding: 44px 24px; }
      .bt-head { max-width: 560px; margin-bottom: 28px; }
      .bt-head h2 { margin: 0 0 8px; font-size: 28px; letter-spacing: -0.02em; }
      .bt-head p { margin: 0; color: var(--muted); font-size: 15px; }
      .bt-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
      .bt-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 24px; display: flex; flex-direction: column; justify-content: space-between; min-height: 150px; }
      .bt-card.span2 { grid-column: span 2; }
      .bt-card.dark { background: #141720; color: #f4f5f7; border-color: rgba(255,255,255,0.1); }
      .bt-card.dark p { color: #a1a8b8; }
      .bt-card h3 { margin: 0 0 8px; font-size: 18px; }
      .bt-card p { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.55; }
      .bt-kpi { font-size: 38px; font-weight: 800; font-variant-numeric: tabular-nums; margin-top: 14px; color: var(--accent); }
      @media (max-width: 780px) { .bt-grid { grid-template-columns: 1fr; } .bt-card.span2 { grid-column: span 1; } }
    `,
    html: `<section class="bt-wrap">
  <div class="bt-head">
    <h2>Todo lo que necesitas para lanzar más rápido</h2>
    <p>Componentes modulares que funcionan juntos desde el primer día.</p>
  </div>
  <div class="bt-grid">
    <div class="bt-card span2 dark">
      <div><h3>Velocidad de carga real en móvil</h3><p>Sin librerías innecesarias ni scripts bloqueantes. Tu sitio responde al instante incluso en redes 4G.</p></div>
      <div class="bt-kpi">99 / 100</div>
    </div>
    <div class="bt-card">
      <div><h3>Modo claro y oscuro</h3><p>Variables CSS listas para cambiar de tema con un solo atributo en HTML.</p></div>
    </div>
    <div class="bt-card">
      <div><h3>Accesible por teclado</h3><p>Contrastes verificados, foco visible y estructura semántica.</p></div>
    </div>
    <div class="bt-card span2">
      <div><h3>Listo para cualquier CMS o framework</h3><p>Pega estos bloques en HTML estático, WordPress, Shopify, Astro, Next.js o Laravel sin reescribir nada.</p></div>
    </div>
  </div>
</section>`,
  },
  {
    id: "feat-alternating-split",
    title: "Sección de Características Alternadas",
    category: "features",
    description:
      "Bloque clásico de texto + visual geométrico lado a lado, ideal para explicar flujos paso a paso.",
    tags: ["features", "split", "alternado", "landing"],
    previewHeight: 380,
    css: `
      .fa-wrap { max-width: 1020px; margin: 0 auto; padding: 48px 24px; display: grid; gap: 48px; }
      .fa-row { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; align-items: center; }
      .fa-row.rev .fa-vis { order: -1; }
      .fa-h3 { margin: 0 0 10px; font-size: 24px; letter-spacing: -0.02em; }
      .fa-p { margin: 0; color: var(--muted); font-size: 15px; line-height: 1.65; }
      .fa-vis { height: 200px; border-radius: 16px; border: 1px solid var(--border); background: linear-gradient(135deg, var(--surface) 0%, var(--surface-2) 100%); display: grid; place-items: center; padding: 20px; }
      .fa-pill-demo { background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 16px 20px; font-size: 13px; width: 100%; max-width: 280px; }
      @media (max-width: 760px) { .fa-row { grid-template-columns: 1fr; } .fa-row.rev .fa-vis { order: 0; } }
    `,
    html: `<section class="fa-wrap">
  <div class="fa-row">
    <div>
      <h3 class="fa-h3">Automatiza tareas repetitivas en segundos</h3>
      <p class="fa-p">Configura reglas simples para enviar resúmenes, etiquetar pedidos y notificar a tu equipo sin escribir código.</p>
    </div>
    <div class="fa-vis"><div class="fa-pill-demo"><strong>Regla activa</strong><div style="color:var(--muted);margin-top:4px">Nuevo lead → Enviar correo bienvenida</div></div></div>
  </div>
  <div class="fa-row rev">
    <div>
      <h3 class="fa-h3">Supervisa todo desde un solo tablero</h3>
      <p class="fa-p">Consulta ingresos, tráfico y retención con números claros y comparaciones automáticas por mes.</p>
    </div>
    <div class="fa-vis"><div class="fa-pill-demo"><strong>Ingresos del mes</strong><div style="font-size:24px;font-weight:800;margin-top:4px;font-variant-numeric:tabular-nums">$12,480</div></div></div>
  </div>
</section>`,
  },
  {
    id: "feat-3col-grid",
    title: "Grid de 3 Columnas de Beneficios",
    category: "features",
    description:
      "Distribución limpia y espaciada con 6 ventajas numeradas para landings de servicios o productos.",
    tags: ["features", "grid", "beneficios", "landing"],
    previewHeight: 360,
    css: `
      .f3-wrap { max-width: 1080px; margin: 0 auto; padding: 48px 24px; }
      .f3-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
      .f3-num { font-size: 12px; font-weight: 700; color: var(--accent); font-variant-numeric: tabular-nums; margin-bottom: 8px; }
      .f3-item h3 { margin: 0 0 6px; font-size: 16px; }
      .f3-item p { margin: 0; font-size: 13px; color: var(--muted); line-height: 1.6; }
      @media (max-width: 780px) { .f3-grid { grid-template-columns: repeat(2, 1fr); } }
      @media (max-width: 520px) { .f3-grid { grid-template-columns: 1fr; } }
    `,
    html: `<section class="f3-wrap">
  <div class="f3-grid">
    <div class="f3-item"><div class="f3-num">01</div><h3>Diseño adaptable</h3><p>Cada sección se ajusta de escritorio a móvil sin desbordamientos.</p></div>
    <div class="f3-item"><div class="f3-num">02</div><h3>Código semántico</h3><p>Etiquetas HTML limpias para mejor posicionamiento en buscadores.</p></div>
    <div class="f3-item"><div class="f3-num">03</div><h3>Cero dependencias</h3><p>No requiere npm, compiladores ni librerías pesadas para funcionar.</p></div>
    <div class="f3-item"><div class="f3-num">04</div><h3>Personalización rápida</h3><p>Cambia la paleta entera editando una sola variable de color.</p></div>
    <div class="f3-item"><div class="f3-num">05</div><h3>Compatible globalmente</h3><p>Probado en navegadores modernos y plataformas de tiendas online.</p></div>
    <div class="f3-item"><div class="f3-num">06</div><h3>Listo para producción</h3><p>Contrastes legibles, formularios claros y botones táctiles cómodos.</p></div>
  </div>
</section>`,
  },
  {
    id: "feat-stats-strip",
    title: "Franja de Estadísticas / KPIs",
    category: "features",
    description:
      "Banda horizontal de 4 cifras clave con números tabulares alineados para dar respaldo cuantitativo.",
    tags: ["features", "stats", "metricas", "kpi", "landing"],
    previewHeight: 200,
    css: `
      .st-wrap { max-width: 1080px; margin: 0 auto; padding: 36px 24px; }
      .st-grid { display: grid; grid-template-columns: repeat(4, 1fr); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
      .st-cell { padding: 24px 18px; border-right: 1px solid var(--border); }
      .st-cell:last-child { border-right: 0; }
      .st-num { font-size: 32px; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
      .st-lbl { margin-top: 4px; font-size: 13px; color: var(--muted); }
      @media (max-width: 720px) { .st-grid { grid-template-columns: 1fr 1fr; } .st-cell:nth-child(2) { border-right: 0; } .st-cell { border-bottom: 1px solid var(--border); } }
    `,
    html: `<section class="st-wrap">
  <div class="st-grid">
    <div class="st-cell"><div class="st-num">+48K</div><div class="st-lbl">Proyectos publicados</div></div>
    <div class="st-cell"><div class="st-num">1.2s</div><div class="st-lbl">Tiempo medio de carga</div></div>
    <div class="st-cell"><div class="st-num">94%</div><div class="st-lbl">Clientes que renuevan</div></div>
    <div class="st-cell"><div class="st-num">32</div><div class="st-lbl">Países con equipos activos</div></div>
  </div>
</section>`,
  },
];
