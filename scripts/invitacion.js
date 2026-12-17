// Correo de invitación a la beta: versión HTML con la marca y versión de texto.
// Pensado para correo: tablas, estilos en línea y solo fuentes de sistema (Gmail no carga fuentes propias).
// Las imágenes viven en public/email/ y se sirven desde la web (cabecera.png y firma.png, PNG porque
// Gmail no muestra SVG). Se regeneran con: bash marketing/email/exportar.sh
import { SITE } from '../public/js/site-config.js';

const C = { paper: '#E3E3DC', sheet: '#F8F7F2', ink: '#161616', ink2: '#4A4A44', pur: '#B98AD6', purl: '#EADDF4', ochre: '#D9A93E', note: '#F4E48E' };
const FONT = "Arial, 'Helvetica Neue', Helvetica, sans-serif";
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

export const SUBJECT = 'Tu invitación a Soria Nación 🗳️';
export const FIRMA = 'Just for fun · hecho con amor';
const host = site => site.replace(/^https?:\/\//, '');
/** Recompensa por compartir: foto jugando + mención + enlace = próximas versiones abiertas. */
export const shareOffer = site => `Si subís una foto jugando a redes, nos mencionáis (${SITE.tiktok}) y ponéis el enlace a ${host(site)}, tendréis abiertas las próximas versiones.`;

/** Enlaces de una invitación. */
export const links = (site, code) => ({ play: `${site}/jugar/?code=${code}`, test: `${site}/encuesta/?code=${code}`, privacy: `${site}/privacidad` });

/** Versión de texto (respaldo y para pegar donde no haya HTML). */
export function invitationText({ site, code, uses }) {
  const l = links(site, code);
  return `¡Hola!

Ya tienes invitación a la beta privada de Soria Nación, el juego en el que tu mesa te pone al frente del partido que menos te pega.

Entra aquí: ${l.play}
Tu código: ${code} (sirve para ${uses} móviles de tu mesa)

Reúne a tu gente (de 2 a 10, unos 45 minutos) y jugad con un solo móvil.

¿Ya habéis jugado? Contadnos qué tal en este mini test de un minuto (la app también os lo enseña al acabar):
${l.test}

¿Una foto para redes? ${shareOffer(site)}

Solo para mayores de 18. Bebed con cabeza.

${FIRMA}
${SITE.responsable}
Soria Nación · TikTok ${SITE.tiktok}

Te escribo porque pediste invitación. Si quieres que borre tus datos, responde a este correo. Privacidad: ${l.privacy}`;
}

const step = (n, title, text) => `
<tr><td style="padding:0 0 14px 0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed;"><tr>
    <td width="54" valign="top" style="width:54px;min-width:54px;padding:2px 0 0 0;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="34" height="34" align="center" valign="middle" style="width:34px;height:34px;padding:0;border:3px solid ${C.ink};border-radius:50%;background:${C.ochre};font:700 17px/1 ${FONT};color:${C.ink};text-align:center;vertical-align:middle;mso-line-height-rule:exactly;">${n}</td>
      </tr></table>
    </td>
    <td valign="top" style="font:16px/1.45 ${FONT};color:${C.ink};"><b>${title}</b><br>${text}</td>
  </tr></table>
</td></tr>`;

/** Versión HTML con la marca. */
export function invitationHtml({ site, code, uses }) {
  const l = links(site, code);
  const img = `${site}/email`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.paper};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:${C.sheet};border:3px solid ${C.ink};border-radius:16px;">
  <tr><td style="padding:0;">
    <img src="${img}/cabecera.png" width="594" alt="Soria Nación · Ahora sí que empieza la fiesta de la democracia" style="display:block;width:100%;max-width:594px;height:auto;border:0;border-radius:13px 13px 0 0;">
  </td></tr>
  <tr><td style="padding:28px 32px 8px 32px;font:16px/1.5 ${FONT};color:${C.ink};">
    <div style="font:700 12px ${FONT};letter-spacing:2px;text-transform:uppercase;color:${C.ink2};">Beta privada · Tienes invitación</div>
    <h1 style="margin:8px 0 12px 0;font:900 28px/1.1 ${FONT};color:${C.ink};text-transform:uppercase;">¡Hola! Tu mesa ya puede votar</h1>
    <p style="margin:0 0 22px 0;">Ya tienes invitación a la beta privada de <b>Soria Nación</b>, el juego de beber en el que tus amigos te ponen al frente del partido que menos te pega.</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.purl};border:3px dashed ${C.ink};border-radius:14px;">
      <tr><td align="center" style="padding:16px 12px;">
        <div style="font:700 12px ${FONT};letter-spacing:2px;text-transform:uppercase;color:${C.ink2};">Tu código</div>
        <div style="margin:6px 0;font:700 26px 'Courier New', Courier, monospace;letter-spacing:2px;white-space:nowrap;color:${C.ink};">${esc(code)}</div>
        <div style="font:14px ${FONT};color:${C.ink2};">Sirve para ${uses} móviles de tu mesa</div>
      </td></tr>
    </table>

    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:22px auto 8px auto;">
      <tr><td align="center" style="background:${C.pur};border:3px solid ${C.ink};border-radius:12px;">
        <a href="${l.play}" style="display:inline-block;padding:14px 30px;font:700 18px ${FONT};color:${C.ink};text-decoration:none;">Entrar a jugar &rarr;</a>
      </td></tr>
    </table>
    <p style="margin:0 0 26px 0;text-align:center;font:13px ${FONT};color:${C.ink2};">o abre este enlace: <a href="${l.play}" style="color:${C.ink2};">${l.play}</a></p>

    <div style="font:900 18px ${FONT};text-transform:uppercase;margin:0 0 14px 0;">Cómo va</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      ${step(1, 'Reunid a la mesa', 'De 2 a 10 personas, un solo móvil y unos 45 minutos.')}
      ${step(2, 'La mesa decide', 'Cinco preguntas sobre cada uno y os toca el partido que menos os pega.')}
      ${step(3, 'Reírse vale, salirse del papel no', 'El Provocador intentará que habléis como vosotros mismos.')}
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:10px 0 22px 0;background:${C.note};border:3px solid ${C.ink};border-radius:12px;">
      <tr><td style="padding:14px 18px;font:15px/1.45 ${FONT};color:${C.ink};">
        <b>¿Ya habéis jugado?</b> Contadnos qué tal en un minuto (la app también os lo enseña al acabar):
        <a href="${l.test}" style="color:${C.ink};font-weight:700;">hacer el mini test</a>.
      </td></tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px 0;background:${C.purl};border:3px solid ${C.ink};border-radius:12px;">
      <tr><td style="padding:14px 18px;font:15px/1.45 ${FONT};color:${C.ink};">
        <b>📸 ¿Una foto para redes?</b> ${esc(shareOffer(site))}
      </td></tr>
    </table>

    <p style="margin:0 0 6px 0;font:14px ${FONT};color:${C.ink2};">Solo para mayores de 18. Bebed con cabeza.</p>
  </td></tr>
  <tr><td style="padding:8px 32px 26px 32px;border-top:3px dashed ${C.ink};">
    <img src="${img}/firma.png" width="300" alt="${FIRMA}" style="display:block;width:300px;max-width:100%;height:auto;border:0;margin:14px 0 6px 0;">
    <div style="font:14px/1.5 ${FONT};color:${C.ink};"><b>${esc(SITE.responsable)}</b><br>Soria Nación · TikTok <a href="${esc(SITE.tiktokUrl)}" style="color:${C.ink};">${esc(SITE.tiktok)}</a></div>
  </td></tr>
</table>
<p style="max-width:600px;margin:14px auto 0 auto;font:12px/1.5 ${FONT};color:${C.ink2};text-align:center;">Te escribo porque pediste invitación en sorianacion.com. Si quieres que borre tus datos, responde a este correo.
<a href="${l.privacy}" style="color:${C.ink2};">Privacidad</a></p>
</td></tr>
</table>`;
}

/**
 * Página local para enviar la invitación desde Gmail: enseña el correo tal cual, lo copia con su diseño
 * y abre Gmail con el destinatario y el asunto puestos. Solo hay que pegar (Ctrl+V) y enviar.
 */
export function sendPage({ site, code, uses, email, gmailUrl }) {
  const html = invitationHtml({ site, code, uses });
  const text = invitationText({ site, code, uses });
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Invitación para ${esc(email)}</title>
<style>
  body{margin:0;background:${C.paper};font:16px/1.4 ${FONT};color:${C.ink}}
  .bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:12px max(16px,3vw);background:${C.ink};color:${C.sheet}}
  .bar b{font-size:17px}.bar span{flex:1 1 260px;font-size:14px;opacity:.9}
  button{font:700 16px ${FONT};min-height:46px;padding:8px 18px;border:3px solid ${C.ink};border-radius:12px;background:${C.pur};color:${C.ink};cursor:pointer}
  button.sec{background:${C.sheet}}
  #ok{display:none;padding:12px max(16px,3vw);background:${C.note};font-weight:700}
</style></head><body>
<div class="bar"><b>Invitación para ${esc(email)}</b><span>1) Copia la invitación. 2) En Gmail, haz clic en el cuerpo del mensaje y pega (Ctrl+V). 3) Envía.</span>
<button id="go">Copiar y abrir Gmail</button><button class="sec" id="copy">Solo copiar</button></div>
<div id="ok">Copiada con su diseño. En Gmail, haz clic en el cuerpo del mensaje y pulsa Ctrl+V (Cmd+V en Mac).</div>
<div id="mail">${html}</div>
<script>
const HTML = ${JSON.stringify(html)}, TEXT = ${JSON.stringify(text)}, GMAIL = ${JSON.stringify(gmailUrl)};
async function copy() {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([HTML], { type: 'text/html' }), 'text/plain': new Blob([TEXT], { type: 'text/plain' }) })]);
  } catch {
    // Respaldo: seleccionar el correo pintado y copiarlo como texto con formato.
    const r = document.createRange(); r.selectNodeContents(document.getElementById('mail'));
    const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); s.removeAllRanges();
  }
  document.getElementById('ok').style.display = 'block';
}
document.getElementById('copy').onclick = copy;
document.getElementById('go').onclick = async () => { await copy(); window.open(GMAIL, '_blank'); };
</script></body></html>`;
}
