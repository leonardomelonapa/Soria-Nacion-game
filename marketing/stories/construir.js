// Monta las stories: inserta el correo real (con código de ejemplo) y el avatar en la plantilla.
// Uso: node marketing/stories/construir.js  → marketing/stories/build/invitacion.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { invitationHtml } from '../../scripts/invitacion.js';
import { CHARACTERS } from '../../public/js/data/characters.js';

const dir = new URL('./', import.meta.url);
mkdirSync(new URL('build/', dir), { recursive: true });
const c = CHARACTERS[0];
const avatar = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="118 0 232 206"><rect x="118" width="232" height="206" fill="${c.bg}"/>${c.svg}</svg>`);
const page = readFileSync(new URL('invitacion.html', dir), 'utf8')
  .replace('<!--CORREO-->', invitationHtml({ site: 'https://sorianacion.com', code: 'SORIA-XXXXXXXX', uses: 5 }))
  .replace('src="AVATAR"', `src="${avatar}"`);
writeFileSync(new URL('build/invitacion.html', dir), page);
console.log('marketing/stories/build/invitacion.html');
