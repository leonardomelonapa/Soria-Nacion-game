// Verificación anti-bots de Cloudflare (Turnstile) para los formularios que guardan correos.
// Sin clave en site-config.js (turnstileSitekey vacío) no carga nada y los formularios funcionan igual.
import { SITE } from './site-config.js';

let loading;
const load = () => loading ||= new Promise((ok, ko) => {
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  s.async = true; s.onload = ok; s.onerror = ko;
  document.head.appendChild(s);
});

/**
 * Pinta la verificación dentro de `el` para la acción dada (invitacion | novedades).
 * Devuelve { enabled, token(), reset() }. Cada código vale una sola vez: llama a reset() tras cada envío.
 */
export async function mountTurnstile(el, action) {
  const off = { enabled: false, token: () => undefined, reset() {} };
  if (!SITE.turnstileSitekey || !el) return off;
  try { await load(); } catch { return { ...off, enabled: true }; } // sin el script, el servidor rechazará: lo decimos al enviar
  let tok;
  const id = window.turnstile.render(el, {
    sitekey: SITE.turnstileSitekey, action, language: 'es', theme: 'light',
    callback: t => { tok = t; }, 'expired-callback': () => { tok = undefined; }, 'error-callback': () => { tok = undefined; },
  });
  return { enabled: true, token: () => tok, reset: () => { tok = undefined; window.turnstile.reset(id); } };
}

export const WAIT_MSG = 'Un segundo: estamos comprobando que no eres un robot. Vuelve a pulsar en un momento.';
