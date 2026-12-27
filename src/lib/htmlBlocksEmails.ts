import type { HtmlBlock } from "./htmlBlocks";

export const HTML_BLOCKS_EMAILS: HtmlBlock[] = [
  // ==================== EMAILS TRANSACCIONALES & MARKETING (12) ====================
  {
    id: "email-welcome-saas",
    title: "Email de Bienvenida / Onboarding SaaS",
    category: "emails",
    description:
      "Correo transaccional limpio de 600px compatible con Gmail y Outlook, con 3 primeros pasos y botón CTA.",
    tags: ["email", "transaccional", "bienvenida", "onboarding", "saas"],
    previewHeight: 480,
    css: `
      .em-bg { background: var(--surface); padding: 32px 16px; }
      .em-card { max-width: 580px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
      .em-body { padding: 34px 32px; }
      .em-logo { font-weight: 800; font-size: 16px; margin-bottom: 22px; }
      .em-h1 { margin: 0 0 12px; font-size: 23px; letter-spacing: -0.02em; }
      .em-p { margin: 0 0 18px; font-size: 14.5px; color: var(--muted); line-height: 1.65; }
      .em-steps { background: var(--surface); border-radius: 10px; padding: 16px 18px; margin-bottom: 24px; font-size: 13.5px; display: grid; gap: 8px; }
      .em-btn { display: inline-block; background: var(--accent); color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 9px; font-weight: 700; font-size: 14px; }
      .em-foot { border-top: 1px solid var(--border); padding: 18px 32px; font-size: 12px; color: var(--muted); }
    `,
    html: `<div class="em-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="em-card">
    <tr><td class="em-body">
      <div class="em-logo">Kora Studio</div>
      <h1 class="em-h1">¡Bienvenido, Mateo! Tu cuenta está lista</h1>
      <p class="em-p">Nos alegra tenerte a bordo. En menos de 3 minutos puedes crear tu primer proyecto o elegir una plantilla lista para publicar.</p>
      <div class="em-steps">
        <div><strong>1.</strong> Elige tu formato (landing, tienda o correo).</div>
        <div><strong>2.</strong> Personaliza colores y textos con tu marca.</div>
        <div><strong>3.</strong> Exporta o comparte con tu equipo.</div>
      </div>
      <a href="#empezar" class="em-btn">Ir a mi panel de trabajo</a>
    </td></tr>
    <tr><td class="em-foot">¿Tienes dudas? Responde directamente a este correo · © 2026 Kora Studio</td></tr>
  </table>
</div>`,
  },
  {
    id: "email-verify-otp",
    title: "Email Verificación con Código OTP",
    category: "emails",
    description:
      "Correo de seguridad minimalista con código numérico destacado en tipografía monoespaciada y aviso de expiración.",
    tags: ["email", "transaccional", "otp", "verificacion", "seguridad"],
    previewHeight: 400,
    css: `
      .eo-bg { background: var(--surface); padding: 32px 16px; }
      .eo-card { max-width: 520px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 34px 30px; text-align: center; }
      .eo-h1 { margin: 0 0 10px; font-size: 22px; }
      .eo-p { margin: 0 0 22px; color: var(--muted); font-size: 14px; line-height: 1.6; }
      .eo-code { display: inline-block; background: var(--surface); border: 1px dashed var(--border); border-radius: 10px; padding: 14px 28px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 30px; font-weight: 800; letter-spacing: 0.24em; margin-bottom: 18px; }
      .eo-note { font-size: 12px; color: var(--muted); }
    `,
    html: `<div class="eo-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="eo-card">
    <tr><td>
      <h1 class="eo-h1">Tu código de verificación</h1>
      <p class="eo-p">Introduce este código para confirmar tu correo electrónico e iniciar sesión de forma segura:</p>
      <div class="eo-code">482 910</div>
      <p class="eo-note">Este código caduca en <strong>10 minutos</strong>. Si no solicitaste este acceso, ignora este mensaje.</p>
    </td></tr>
  </table>
</div>`,
  },
  {
    id: "email-password-reset",
    title: "Email Restablecer Contraseña",
    category: "emails",
    description:
      "Plantilla transaccional sobria para recuperación de cuenta con enlace directo de respaldo.",
    tags: ["email", "transaccional", "password", "reset", "seguridad"],
    previewHeight: 390,
    css: `
      .er-bg { background: var(--surface); padding: 32px 16px; }
      .er-card { max-width: 540px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 34px 30px; }
      .er-h1 { margin: 0 0 10px; font-size: 21px; }
      .er-p { margin: 0 0 20px; font-size: 14px; color: var(--muted); line-height: 1.6; }
      .er-btn { display: inline-block; background: var(--text); color: var(--bg); padding: 12px 24px; border-radius: 9px; text-decoration: none; font-weight: 700; font-size: 14px; margin-bottom: 18px; }
      .er-url { font-size: 11.5px; color: var(--muted); word-break: break-all; border-top: 1px solid var(--border); padding-top: 14px; }
    `,
    html: `<div class="er-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="er-card">
    <tr><td>
      <h1 class="er-h1">Restablece tu contraseña</h1>
      <p class="er-p">Recibimos una solicitud para cambiar la clave asociada a tu cuenta. Pulsa el botón de abajo para elegir una nueva contraseña:</p>
      <a href="#reset" class="er-btn">Crear nueva contraseña</a>
      <p class="er-p" style="font-size:13px">El enlace estará activo durante 60 minutos por motivos de seguridad.</p>
      <div class="er-url">Si el botón no funciona, copia esta URL:<br/>https://app.ejemplo.com/reset?token=8f92c1ab</div>
    </td></tr>
  </table>
</div>`,
  },
  {
    id: "email-order-confirm",
    title: "Email Confirmación de Pedido E-commerce",
    category: "emails",
    description:
      "Recibo automático de compra online con lista de productos, dirección de entrega y total pagado.",
    tags: ["email", "transaccional", "ecommerce", "pedido", "compra"],
    previewHeight: 490,
    css: `
      .ec-bg { background: var(--surface); padding: 28px 16px; }
      .ec-card { max-width: 580px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 30px; }
      .ec-h1 { margin: 0 0 6px; font-size: 22px; }
      .ec-sub { font-size: 13.5px; color: var(--muted); margin-bottom: 20px; }
      .ec-tbl { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 18px; }
      .ec-tbl td { padding: 10px 0; border-bottom: 1px solid var(--border); font-variant-numeric: tabular-nums; }
      .ec-tot { display: flex; justify-content: space-between; font-size: 17px; font-weight: 800; padding: 10px 0 20px; font-variant-numeric: tabular-nums; }
      .ec-btn { display: inline-block; background: var(--accent); color: #fff; padding: 11px 22px; border-radius: 9px; text-decoration: none; font-weight: 700; font-size: 13.5px; }
    `,
    html: `<div class="ec-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="ec-card">
    <tr><td>
      <div style="font-size:12px;font-weight:700;color:var(--ok);margin-bottom:6px">PEDIDO CONFIRMADO</div>
      <h1 class="ec-h1">¡Gracias por tu compra, Valeria!</h1>
      <div class="ec-sub">Pedido #4029 · Prepararemos tu envío en las próximas 24 horas.</div>
      <table class="ec-tbl">
        <tr><td>Auriculares Noise-Cancel Pro × 1</td><td style="text-align:right">$49.90</td></tr>
        <tr><td>Estuche Compacto Tech × 1</td><td style="text-align:right">$19.90</td></tr>
        <tr><td style="color:var(--muted)">Envío estándar</td><td style="text-align:right">$6.00</td></tr>
      </table>
      <div class="ec-tot"><span>Total pagado</span><span>$75.80</span></div>
      <p style="font-size:12.5px;color:var(--muted);margin:0 0 18px"><strong style="color:var(--text)">Dirección:</strong> Av. Reforma 220, Piso 4 · Ciudad de México</p>
      <a href="#pedido" class="ec-btn">Ver detalle de mi pedido</a>
    </td></tr>
  </table>
</div>`,
  },
  {
    id: "email-shipping-tracking",
    title: "Email Envío en Camino y Rastreo",
    category: "emails",
    description:
      "Notificación logística con barra de progreso de 3 estados (Preparado → En tránsito → Entregado) y guía.",
    tags: ["email", "transaccional", "envio", "tracking", "ecommerce"],
    previewHeight: 420,
    css: `
      .et-bg { background: var(--surface); padding: 28px 16px; }
      .et-card { max-width: 560px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 30px; }
      .et-h1 { margin: 0 0 8px; font-size: 22px; }
      .et-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 20px 0; text-align: center; font-size: 11.5px; }
      .et-s { padding-top: 10px; border-top: 4px solid var(--surface-2); color: var(--muted); }
      .et-s.on { border-color: var(--accent); color: var(--text); font-weight: 700; }
      .et-code { background: var(--surface); border: 1px solid var(--border); border-radius: 9px; padding: 12px 14px; font-size: 13px; margin-bottom: 18px; }
      .et-btn { display: inline-block; background: var(--accent); color: #fff; padding: 11px 22px; border-radius: 9px; text-decoration: none; font-weight: 700; font-size: 13.5px; }
    `,
    html: `<div class="et-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="et-card">
    <tr><td>
      <h1 class="et-h1">Tu pedido ya está en camino</h1>
      <p style="margin:0;color:var(--muted);font-size:14px">Entrega estimada: <strong>Martes 30 de diciembre</strong>.</p>
      <div class="et-steps">
        <div class="et-s on">Empacado</div>
        <div class="et-s on">En tránsito</div>
        <div class="et-s">Entregado</div>
      </div>
      <div class="et-code">Paquetería: <strong>Express Global</strong> · Guía: <span style="font-family:monospace">EG-99384712</span></div>
      <a href="#rastrear" class="et-btn">Rastrear paquete</a>
    </td></tr>
  </table>
</div>`,
  },
  {
    id: "email-invoice-issued",
    title: "Email Factura Emitida / Pago Recibido",
    category: "emails",
    description:
      "Aviso contable automático ideal para SaaS o agencias con monto, vencimiento y botón de descarga PDF.",
    tags: ["email", "transaccional", "factura", "invoice", "pago"],
    previewHeight: 400,
    css: `
      .ei-bg { background: var(--surface); padding: 28px 16px; }
      .ei-card { max-width: 540px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 32px; }
      .ei-amt { font-size: 32px; font-weight: 800; font-variant-numeric: tabular-nums; margin: 10px 0 18px; }
      .ei-line { display: flex; justify-content: space-between; font-size: 13px; padding: 8px 0; border-bottom: 1px solid var(--border); }
      .ei-btn { display: inline-block; margin-top: 20px; background: var(--text); color: var(--bg); padding: 11px 20px; border-radius: 9px; text-decoration: none; font-weight: 700; font-size: 13.5px; }
    `,
    html: `<div class="ei-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="ei-card">
    <tr><td>
      <div style="font-size:12px;color:var(--muted)">Factura #FAC-2026-0148</div>
      <div class="ei-amt">$1,815.00</div>
      <div class="ei-line"><span style="color:var(--muted)">Fecha de emisión</span><strong>27 Dic 2026</strong></div>
      <div class="ei-line"><span style="color:var(--muted)">Vencimiento</span><strong>10 Ene 2027</strong></div>
      <div class="ei-line"><span style="color:var(--muted)">Concepto</span><strong>Servicios digitales Diciembre</strong></div>
      <a href="#pdf" class="ei-btn">Descargar factura (PDF)</a>
    </td></tr>
  </table>
</div>`,
  },
  {
    id: "email-payment-reminder",
    title: "Email Recordatorio de Pago / Vencimiento",
    category: "emails",
    description:
      "Correo cortés y directo para cobrar facturas próximas a vencer sin sonar agresivo.",
    tags: ["email", "transaccional", "cobranza", "recordatorio", "factura"],
    previewHeight: 380,
    css: `
      .ep-bg { background: var(--surface); padding: 28px 16px; }
      .ep-card { max-width: 540px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 32px; }
      .ep-h1 { margin: 0 0 10px; font-size: 21px; }
      .ep-p { margin: 0 0 18px; font-size: 14px; color: var(--muted); line-height: 1.6; }
      .ep-box { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; font-variant-numeric: tabular-nums; }
      .ep-btn { display: inline-block; background: var(--accent); color: #fff; padding: 11px 22px; border-radius: 9px; text-decoration: none; font-weight: 700; font-size: 13.5px; }
    `,
    html: `<div class="ep-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="ep-card">
    <tr><td>
      <h1 class="ep-h1">Recordatorio amable de pago</h1>
      <p class="ep-p">Hola equipo de Terra S.A., te recordamos que la factura <strong>#FAC-2026-0148</strong> vence en 3 días. Si ya realizaste el pago, por favor desestima este mensaje.</p>
      <div class="ep-box">
        <div><div style="font-size:12px;color:var(--muted)">Vence 10 Ene 2027</div><strong>FAC-2026-0148</strong></div>
        <strong style="font-size:20px">$1,815.00</strong>
      </div>
      <a href="#pagar" class="ep-btn">Ir al portal de pago</a>
    </td></tr>
  </table>
</div>`,
  },
  {
    id: "email-team-invite",
    title: "Email Invitación a Espacio de Trabajo",
    category: "emails",
    description:
      "Correo para invitar colaboradores a un proyecto SaaS con el rol asignado y botón de aceptación.",
    tags: ["email", "transaccional", "invitacion", "equipo", "saas"],
    previewHeight: 380,
    css: `
      .ev-bg { background: var(--surface); padding: 28px 16px; }
      .ev-card { max-width: 520px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 34px 30px; text-align: center; }
      .ev-av { width: 52px; height: 52px; border-radius: 50%; background: var(--accent); color: #fff; font-weight: 800; display: grid; place-items: center; margin: 0 auto 14px; font-size: 18px; }
      .ev-h1 { margin: 0 0 8px; font-size: 21px; }
      .ev-p { margin: 0 0 22px; font-size: 14px; color: var(--muted); line-height: 1.6; }
      .ev-btn { display: inline-block; background: var(--accent); color: #fff; padding: 12px 24px; border-radius: 9px; text-decoration: none; font-weight: 700; font-size: 14px; }
    `,
    html: `<div class="ev-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="ev-card">
    <tr><td>
      <div class="ev-av">CR</div>
      <h1 class="ev-h1">Camila te invitó a “Marketing Global”</h1>
      <p class="ev-p">Has sido invitado con el rol de <strong>Editor</strong> para colaborar en campañas, plantillas y entregas del equipo.</p>
      <a href="#aceptar" class="ev-btn">Aceptar invitación</a>
      <div style="margin-top:16px;font-size:12px;color:var(--muted)">El enlace expira en 7 días.</div>
    </td></tr>
  </table>
</div>`,
  },
  {
    id: "email-weekly-newsletter",
    title: "Email Newsletter Editorial Semanal",
    category: "emails",
    description:
      "Boletín estructurado de lectura cómoda con artículo principal, lista curada de enlaces y pie de baja.",
    tags: ["email", "newsletter", "boletin", "editorial", "marketing"],
    previewHeight: 500,
    css: `
      .en-bg { background: var(--surface); padding: 28px 16px; }
      .en-card { max-width: 580px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
      .en-hero { background: #14161e; color: #fff; padding: 28px 30px; }
      .en-hero h1 { margin: 6px 0 8px; font-size: 24px; letter-spacing: -0.02em; }
      .en-body { padding: 26px 30px; display: grid; gap: 16px; }
      .en-item { border-bottom: 1px solid var(--border); padding-bottom: 14px; }
      .en-item:last-child { border-bottom: 0; padding-bottom: 0; }
      .en-item strong { display: block; font-size: 15px; margin-bottom: 4px; }
      .en-item p { margin: 0; font-size: 13px; color: var(--muted); }
      .en-foot { padding: 16px 30px; background: var(--surface); font-size: 11.5px; color: var(--muted); text-align: center; }
    `,
    html: `<div class="en-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="en-card">
    <tr><td class="en-hero">
      <div style="font-size:11.5px;color:#ef5238;font-weight:700">EDICIÓN #42 · 27 DIC 2026</div>
      <h1>Lo mejor de diseño y frontend esta semana</h1>
      <p style="margin:0;font-size:13.5px;color:#a7adbc">5 minutos de lectura con plantillas, herramientas gratis y casos reales.</p>
    </td></tr>
    <tr><td class="en-body">
      <div class="en-item"><strong>01. Nuevas librerías CSS sin dependencias</strong><p>Cómo reducir el peso de tus landings sin perder elegancia visual.</p></div>
      <div class="en-item"><strong>02. Checklist de correos transaccionales</strong><p>Prácticas clave para que tus emails no terminen en spam.</p></div>
      <div class="en-item"><strong>03. Plantillas de cotización imprimibles</strong><p>Estructura clara de precios y firma para cerrar presupuestos en menos tiempo.</p></div>
    </td></tr>
    <tr><td class="en-foot">Recibes este boletín por tu suscripción · <a href="#baja" style="color:inherit">Cancelar suscripción</a></td></tr>
  </table>
</div>`,
  },
  {
    id: "email-abandoned-cart",
    title: "Email Carrito Abandonado con Cupón",
    category: "emails",
    description:
      "Correo de recuperación de ventas para e-commerce y dropshipping con código de descuento de 24 horas.",
    tags: ["email", "ecommerce", "carrito", "cupon", "dropshipping", "marketing"],
    previewHeight: 430,
    css: `
      .ea-bg { background: var(--surface); padding: 28px 16px; }
      .ea-card { max-width: 540px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 32px; text-align: center; }
      .ea-h1 { margin: 0 0 8px; font-size: 23px; }
      .ea-coupon { display: inline-block; margin: 16px 0; padding: 10px 22px; border: 1.5px dashed var(--accent); border-radius: 9px; font-family: monospace; font-size: 20px; font-weight: 800; color: var(--accent); letter-spacing: 0.12em; }
      .ea-btn { display: inline-block; background: var(--accent); color: #fff; padding: 12px 26px; border-radius: 9px; text-decoration: none; font-weight: 700; font-size: 14px; }
    `,
    html: `<div class="ea-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="ea-card">
    <tr><td>
      <h1 class="ea-h1">Guardamos tu carrito por ti</h1>
      <p style="margin:0;color:var(--muted);font-size:14px">Completa tu compra en las próximas 24 horas y llévate <strong>15% de descuento</strong> con este cupón:</p>
      <div class="ea-coupon">VUELVE15</div><br/>
      <a href="#carrito" class="ea-btn">Volver a mi carrito</a>
      <p style="margin:16px 0 0;font-size:12px;color:var(--muted)">Envío protegido y devolución de 30 días.</p>
    </td></tr>
  </table>
</div>`,
  },
  {
    id: "email-reengagement",
    title: "Email Reactivación / Novedades",
    category: "emails",
    description:
      "Mensaje amigable para recuperar usuarios inactivos mostrando 3 mejoras recientes del producto.",
    tags: ["email", "marketing", "reactivacion", "saas", "novedades"],
    previewHeight: 420,
    css: `
      .eg-bg { background: var(--surface); padding: 28px 16px; }
      .eg-card { max-width: 560px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 32px; }
      .eg-h1 { margin: 0 0 10px; font-size: 22px; }
      .eg-list { margin: 16px 0 22px; padding: 0; list-style: none; display: grid; gap: 10px; font-size: 13.5px; }
      .eg-list li { background: var(--surface); padding: 11px 14px; border-radius: 8px; }
      .eg-btn { display: inline-block; background: var(--text); color: var(--bg); padding: 11px 22px; border-radius: 9px; text-decoration: none; font-weight: 700; font-size: 13.5px; }
    `,
    html: `<div class="eg-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="eg-card">
    <tr><td>
      <h1 class="eg-h1">Esto cambió desde tu última visita</h1>
      <p style="margin:0;color:var(--muted);font-size:14px">Añadimos nuevas herramientas pensadas para ahorrarte horas cada semana:</p>
      <ul class="eg-list">
        <li><strong>Bloques HTML listos</strong> — Copiar y pegar para landings y tiendas.</li>
        <li><strong>Cotizaciones y facturas PDF</strong> — Listas para imprimir con un clic.</li>
        <li><strong>Plantillas de email</strong> — Compatibles con los principales clientes de correo.</li>
      </ul>
      <a href="#entrar" class="eg-btn">Explorar novedades</a>
    </td></tr>
  </table>
</div>`,
  },
  {
    id: "email-booking-confirm",
    title: "Email Confirmación de Cita / Webinar",
    category: "emails",
    description:
      "Confirmación clara de reunión o clase en vivo con fecha, hora, enlace de videollamada y recordatorio.",
    tags: ["email", "transaccional", "cita", "webinar", "calendario"],
    previewHeight: 410,
    css: `
      .eb-bg { background: var(--surface); padding: 28px 16px; }
      .eb-card { max-width: 540px; margin: 0 auto; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 30px; }
      .eb-box { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 16px; margin: 18px 0; font-size: 13.5px; display: grid; gap: 6px; }
      .eb-acts { display: flex; flex-wrap: wrap; gap: 10px; }
      .eb-pri { background: var(--accent); color: #fff; padding: 11px 20px; border-radius: 9px; text-decoration: none; font-weight: 700; font-size: 13.5px; }
      .eb-sec { border: 1px solid var(--border); color: var(--text); padding: 11px 18px; border-radius: 9px; text-decoration: none; font-weight: 600; font-size: 13.5px; }
    `,
    html: `<div class="eb-bg">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="eb-card">
    <tr><td>
      <div style="font-size:12px;font-weight:700;color:var(--ok);margin-bottom:4px">RESERVA CONFIRMADA</div>
      <h1 style="margin:0 0 8px;font-size:21px">Sesión de Consultoría Inicial</h1>
      <div class="eb-box">
        <div><strong>Fecha:</strong> Jueves 7 de enero, 2027</div>
        <div><strong>Hora:</strong> 16:00 – 16:45 (UTC-5)</div>
        <div><strong>Modalidad:</strong> Videollamada privada</div>
      </div>
      <div class="eb-acts">
        <a href="#reunion" class="eb-pri">Unirme a la sesión</a>
        <a href="#reprogramar" class="eb-sec">Reprogramar</a>
      </div>
    </td></tr>
  </table>
</div>`,
  },
];
