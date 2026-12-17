// El correo de invitación: datos correctos, imágenes alojadas y nada que Gmail elimine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { invitationHtml, invitationText, sendPage, FIRMA } from '../scripts/invitacion.js';

const site = 'https://sorianacion.com', code = 'SORIA-K7QMXR4T';

test('la invitación lleva código, enlaces, usos y la firma', () => {
  const html = invitationHtml({ site, code, uses: 5 }), text = invitationText({ site, code, uses: 5 });
  for (const out of [html, text]) {
    assert.ok(out.includes(code));
    assert.ok(out.includes(`${site}/jugar/?code=${code}`));
    assert.ok(out.includes(`${site}/encuesta/?code=${code}`));
    assert.ok(out.includes(`${site}/privacidad`));
    assert.match(out, /5 móviles/);
    assert.match(out, /mayores de 18/);
    assert.match(out, /foto jugando/);
    assert.ok(out.includes('@sorianaciongame') && out.includes('sorianacion.com, tendréis abiertas las próximas versiones'));
  }
  assert.ok(text.includes(FIRMA));
  assert.ok(html.includes(`alt="${FIRMA}"`), 'la firma tiene texto alternativo por si no cargan las imágenes');
});

test('el HTML es apto para correo: sin hojas de estilo, scripts ni fuentes web, imágenes que existen', () => {
  const html = invitationHtml({ site, code, uses: 5 });
  assert.doesNotMatch(html, /<style|<script|@font-face|fonts\.googleapis|<svg/i);
  const imgs = [...html.matchAll(/<img src="([^"]+)"/g)].map(m => m[1]);
  assert.ok(imgs.length >= 2);
  for (const src of imgs) {
    assert.ok(src.startsWith(site + '/email/'), src);
    assert.ok(existsSync(new URL('../public' + src.slice(site.length), import.meta.url)), 'falta ' + src);
  }
});

test('la página de envío escapa el correo y lleva a Gmail', () => {
  const page = sendPage({ site, code, uses: 5, email: 'ana@correo.com', gmailUrl: 'https://mail.google.com/mail/?to=ana%40correo.com' });
  assert.match(page, /Copiar y abrir Gmail/);
  assert.match(page, /ClipboardItem/);
  assert.ok(page.includes('https://mail.google.com/mail/?to=ana%40correo.com'));
});
