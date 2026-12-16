// Despieces: separa en piezas los dibujos reales de los partidos y el tablero.
// Lo usan la landing (public/index.html) y los carruseles (marketing/marca.js importa de aquí).
import { CHARACTERS } from './data/characters.js';
import { BOARD } from './data/board.js';

/** Los elementos de primer nivel de un dibujo SVG, en su orden de pintado. */
export const elementos = svg => { let d = 0, cur = ''; const out = [];
  for (const t of svg.match(/<[^>]+>|[^<]+/g)) {
    if (t.startsWith('</')) { d--; cur += t; if (!d) { out.push(cur); cur = ''; } }
    else if (t.startsWith('<')) { cur += t; if (!t.endsWith('/>')) d++; else if (!d) { out.push(cur); cur = ''; } }
    else if (d) cur += t;
  }
  return out; };

/** '0-2,5' -> [0, 1, 2, 5] */
export const indices = spec => String(spec).split(',').flatMap(p => { const [a, b = a] = p.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });

/* Piezas de cada partido, por número de elemento en characters.js.
   [elementos, centro x/y en el dibujo, x/y y escala una vez desmontado]. `eje`: pieza a la que la une la línea discontinua.
   `cx`: centro horizontal del dibujo montado. Entre todas tienen que cubrir el dibujo entero. */
export const DESPIECES = [
  { id: 'leo', cx: 232, remate: 'Predica mano dura. <b>Usa skincare coreano.</b>', oculta: 'Crema factor 50',
    piezas: {
      pies: ['0-7', 258, 297, 195, 478, 1, 'cuerpo'], cuerpo: ['8-17,21-27,33', 232, 230, 195, 322, 1, 'cabeza'],
      espejo: ['28-32', 320, 228, 62, 405, 1.5, 'cuerpo'], cabeza: ['34-124', 232, 113, 195, 130, 1.05], secreta: ['18-20', 250, 217, 375, 300, 3, 'cuerpo'] },
    notas: [['Calva pulida', 306, 14, 152, 262, 68], ['Espejo', 14, 470, 98, 62, 440]] },
  { id: 'ivan', cx: 226, remate: 'Taller de nuevas masculinidades. <b>Con el partido de anoche de fondo.</b>', oculta: 'Balón de fútbol',
    piezas: {
      pies: ['0,1,5-7', 232, 288, 205, 478, 1, 'cuerpo'], cuerpo: ['8-13,16-18', 232, 230, 205, 330, 1, 'cabeza'],
      copa: ['14,15', 140, 226, 52, 428, 1.35, 'cuerpo'], cabeza: ['19-29', 232, 106, 205, 135, 1.05], secreta: ['2-4', 296, 304, 375, 310, 2.5, 'cuerpo'] },
    notas: [['Gafas de escuchar', 234, 4, 222, 262, 122]] },
  { id: 'pablo', cx: 289, remate: 'Privatiza tus emociones. <b>Paga la cuota del sindicato.</b>', oculta: 'Carné sindical',
    piezas: {
      pies: ['0-3', 232, 284, 203, 478, 1, 'cuerpo'], cuerpo: ['4-6,9-16', 232, 221, 215, 345, 1, 'cabeza'],
      visor: ['18-22', 232, 71, 215, 62, 1.05, 'cabeza'], cabeza: ['17,23-27', 232, 113, 215, 190, 1], secreta: ['7,8', 257, 252, 375, 318, 3, 'cuerpo'],
      grafica: ['28-32', 387, 253, 72, 455, .95, 'pies'] },
    notas: [['Visor', 368, 18, 84, 286, 62], ['Programa', 8, 350, 126, 72, 402]] },
];

const T = 1.3; // escala del dibujo montado
const mover = (x, y, s, cx, cy) => 'translate(' + x + 'px,' + y + 'px) scale(' + s + ') translate(' + -cx + 'px,' + -cy + 'px)';
const nota = (t, x, y, w, tx, ty, rojo) => { const h = rojo ? 48 : 40, izq = tx < x, der = tx > x + w, ax = izq ? x : der ? x + w : Math.min(Math.max(tx, x + 14), x + w - 14), ay = izq || der ? y + h / 2 : ty < y ? y : y + h;
  const d = 'M' + ax + ' ' + ay + ' Q' + (izq || der ? (ax + tx) / 2 + ' ' + ay : ax + ' ' + (ay + ty) / 2) + ' ' + tx + ' ' + ty;
  return '<g class="nota' + (rojo ? ' roja' : '') + '"><path d="' + d + '" stroke="#F8F7F2" stroke-width="7"/><path d="' + d + '"/><circle cx="' + tx + '" cy="' + ty + '" r="5.5"/>' +
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9"/><text x="' + (x + w / 2) + '" y="' + (y + (rojo ? 33 : 28)) + '">' + t + '</text></g>'; };

/** Un partido que se monta y se desmonta con la clase `.suelto` de un contenedor. */
export const personaje = def => {
  const c = CHARACTERS.find(x => x.id === def.id), els = elementos(c.svg), de = [];
  for (const [k, p] of Object.entries(def.piezas)) for (const i of indices(p[0])) de[i] = k;
  let h = '', abierta = '';
  els.forEach((e, i) => { const k = de[i]; if (!k) throw new Error(def.id + ': el elemento ' + i + ' no está en ninguna pieza');
    if (k !== abierta) { const [, cx, cy, x, y, s] = def.piezas[k];
      h += (abierta ? '</g>' : '') + '<g class="pieza" style="--m:' + mover(+(230 + (cx - def.cx) * T).toFixed(1), +(285 + (cy - 170) * T).toFixed(1), T, cx, cy) + ';--d:' + mover(x, y, s, cx, cy) + '">'; abierta = k; }
    h += e; });
  const P = def.piezas, ejes = Object.values(P).filter(p => p[6]).map(p => 'M' + p[3] + ' ' + p[4] + ' L' + P[p[6]][3] + ' ' + P[p[6]][4]).join(' ');
  const [, , , sx, sy] = P.secreta;
  return '<svg viewBox="0 0 460 545" aria-hidden="true"><path class="ejes" d="' + ejes + '"/>' + h + '</g>' +
    def.notas.map(n => nota(...n)).join('') + nota(def.oculta, 236, 392, 221, sx, sy + 52, true) + '</svg>'; };

/** El tablero en isométrica: montado son las 40 casillas; suelto, tres capas por tipo. */
export const tablero = () => {
  const u = 33, K = Math.SQRT1_2, ox = 8 * u * K + 8, colores = ['leo', 'luna', 'pablo', 'ivan'].map(id => CHARACTERS.find(c => c.id === id).mid);
  const P = (x, y) => ((x - y) * K * u + ox).toFixed(1) + ' ' + ((x + y) * K * u / 2).toFixed(1);
  const losa = (x, y, w, h) => 'M' + P(x, y) + ' L' + P(x + w, y) + ' L' + P(x + w, y + h) + ' L' + P(x, y + h) + ' Z';
  const FONDO = { oca: '#EBCB80', start: '#9CCBA6', ref: '#F59A93', end: '#EBCB80', reto: '#F8F7F2' };
  const capa = (tipos, suelta) => { let h = '', t = 0; const cas = [];
    BOARD.forEach((b, i) => { const r = Math.floor(i / 5), q = r % 2 ? 4 - i % 5 : i % 5, y = 7 - r; const color = b.k === 'trap' ? colores[t++ % 4] : FONDO[b.k];
      if (tipos.includes(b.k)) cas.push([q + y, q, y, i + 1, color]); });
    cas.sort((a, b) => a[0] - b[0]).forEach(([, q, y, n, color]) => { const d = losa(q + .09, y + .09, .82, .82);
      h += '<path d="' + d + '" transform="translate(0 4)" fill="#161616"/><path d="' + d + '" fill="' + color + '"/><text transform="matrix(' + [K, K / 2, -K, K / 2].map(v => v.toFixed(3)).join(' ') + ' ' + P(q + .5, y + .5) + ')" y="7">' + n + '</text>'; });
    return '<g class="pieza" style="--m:translate(0px,160px);--d:translate(0px,' + suelta + 'px)"><path class="plano" d="' + losa(0, 0, 5, 8) + '"/>' + h + '</g>'; };
  const n = k => BOARD.filter(b => b.k === k).length;
  const rot = (y, t, sub, color) => '<g class="nota"><rect x="296" y="' + y + '" width="160" height="58" rx="9" style="fill:' + color + '"/><text x="376" y="' + (y + 25) + '">' + t + '</text><text class="sub" x="376" y="' + (y + 46) + '">' + sub + '</text></g>';
  return '<svg class="tablero" viewBox="0 0 460 490" aria-hidden="true">' + capa(['reto', 'start', 'ref', 'end'], 326) + capa(['trap'], 165) + capa(['oca'], 4) +
    rot(98, n('oca') + ' doradas', 'Casillas de Oca', '#EBD298') + rot(259, n('trap') + ' de color', 'Trampas de partido', '#A9D0CB') + rot(420, n('reto') + ' blancas', 'Retos de mesa', '#F8F7F2') + '</svg>'; };

/** Se desmonta solo al entrar en pantalla y se monta o desmonta al tocar. Con movimiento reducido sale ya desmontado. */
export const activar = botones => {
  const poner = (b, v) => { b.classList.toggle('suelto', v); b.setAttribute('aria-pressed', v); b.querySelector('.pista').textContent = v ? 'Toca para montar' : 'Toca para desmontar'; };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  const ver = quieto ? null : new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; ver.unobserve(e.target); setTimeout(() => { if (!e.target.dataset.tocado) poner(e.target, true); }, 450); }), { threshold: .6 });
  botones.forEach(b => { poner(b, quieto); ver?.observe(b);
    b.addEventListener('click', () => { b.dataset.tocado = 1; poner(b, !b.classList.contains('suelto')); }); });
};
