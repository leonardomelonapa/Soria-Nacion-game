// Piezas de marca compartidas por los carruseles y el perfil de redes.
import { CHARACTERS } from '/js/data/characters.js';

export const by = id => CHARACTERS.find(x => x.id === id);
const uri = svg => 'data:image/svg+xml,' + encodeURIComponent(svg);

/** Careta redonda de un partido, como src de <img>. */
export const careta = id => { const p = by(id);
  return uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="108 -10 252 226"><defs><clipPath id="c"><ellipse cx="234" cy="103" rx="120" ry="107"/></clipPath></defs><ellipse cx="234" cy="103" rx="120" ry="107" fill="' + p.bg + '"/><g clip-path="url(#c)">' + p.svg + '</g><ellipse cx="234" cy="103" rx="120" ry="107" fill="none" stroke="#161616" stroke-width="6"/></svg>'); };

/** Mascota neutral: una urna con mala cara. No es de ningún partido. */
export const urna = () => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" stroke="#161616" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">
  <g transform="rotate(-9 200 90)"><path d="M132 28 L270 22 L275 150 L135 152 Z" fill="#F8F7F2"/><path d="M160 60 L244 56 M162 86 L222 83" fill="none" stroke-width="8"/><path d="M228 92 L240 106 L262 74" fill="none" stroke="#EF4B45" stroke-width="10"/></g>
  <path d="M62 134 Q200 124 340 133 L350 176 Q200 184 51 177 Z" fill="#D9A93E"/><path d="M122 152 Q200 147 282 152" fill="none" stroke-width="15"/>
  <path d="M66 178 Q200 186 335 177 L324 366 Q200 378 78 367 Z" fill="#FFFFFF"/>
  <path d="M112 212 L170 232 M290 208 L232 231" fill="none" stroke-width="14"/>
  <circle cx="150" cy="254" r="21" fill="#fff"/><circle cx="253" cy="253" r="21" fill="#fff"/><circle cx="155" cy="257" r="6" fill="#161616"/><circle cx="248" cy="256" r="6" fill="#161616"/>
  <path d="M140 300 Q200 292 264 299 L261 339 Q200 346 143 340 Z" fill="#fff"/><path d="M142 320 Q200 315 262 319 M171 298 L172 342 M202 296 L202 343 M233 297 L232 342" fill="none" stroke-width="7"/></svg>`);

/* ---------- Despieces ---------- */

/** Los elementos de primer nivel del dibujo de un partido, en su orden de pintado. */
const elementos = id => { let d = 0, cur = ''; const out = [];
  for (const t of by(id).svg.match(/<[^>]+>|[^<]+/g)) {
    if (t.startsWith('</')) { d--; cur += t; if (!d) { out.push(cur); cur = ''; } }
    else if (t.startsWith('<')) { cur += t; if (!t.endsWith('/>')) d++; else if (!d) { out.push(cur); cur = ''; } }
    else if (d) cur += t;
  }
  return out; };

/** Recorta piezas de un personaje por número de elemento. 'a-b' es un rango. Devuelve { src, w, h } en unidades del dibujo. */
export const trozo = (id, spec) => {
  const els = elementos(id);
  const idx = String(spec).split(',').flatMap(p => { const [a, b = a] = p.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
  const inner = idx.map(i => { if (!els[i]) throw new Error(id + ': no existe el elemento ' + i); return els[i]; }).join('');
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 460 330'); s.style.cssText = 'position:absolute;left:0;top:0;width:460px;height:330px;visibility:hidden';
  s.innerHTML = '<g>' + inner + '</g>'; document.body.append(s);
  const b = s.firstChild.getBBox(), p = 7; s.remove();
  const w = b.width + 2 * p, h = b.height + 2 * p;
  return { w, h, src: uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [b.x - p, b.y - p, w, h].join(' ') + '">' + inner + '</svg>') };
};

/** Garabato de cera: sirve de fondo y de máscara para colorear casillas. */
const cera = (w, h, filas, grosor, color) => { let d = ''; const paso = h / filas;
  for (let i = 0; i <= filas; i++) { const y = i * paso, m = k => w * (.03 + .07 * Math.abs(Math.sin(i * 12.9 + k))); const a = i % 2 ? w - m(1) : m(2), b = i % 2 ? m(3) : w - m(4);
    d += (i ? ' L' : 'M') + a.toFixed(1) + ' ' + y.toFixed(1) + ' Q' + (w / 2).toFixed(1) + ' ' + (y + paso * .9 * Math.sin(i * 7)).toFixed(1) + ' ' + b.toFixed(1) + ' ' + (y + paso * .8).toFixed(1); }
  return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + grosor + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
export const mascaraCera = () => 'url("' + uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" preserveAspectRatio="none">' + cera(200, 200, 11, 19, '#000') + '</svg>') + '")';

/** Dibujo de partido sobre garabato, como en las cartas del juego. */
export const escena = id => { const p = by(id); return uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 330"><g transform="translate(40 50)" opacity=".75">' + cera(380, 260, 9, 20, p.mid) + '</g>' + p.svg + '</svg>'); };
