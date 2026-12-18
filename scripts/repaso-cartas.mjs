// Genera docs/repaso-cartas.md desde los datos vigentes. Uso: npm run repaso
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const root = process.argv[2] || '.';
const imp = p => import(pathToFileURL(root + '/' + p).href);
const { BOARD, PRUEBAS_ESCANO } = await imp('public/js/data/board.js');
const { TRAPS } = await imp('public/js/data/traps.js');
const { CHARACTERS } = await imp('public/js/data/characters.js');

const CAMBIOS = {
  'Escaño': 'Fallar la prueba ya no sale gratis: te quedas y bebes un hidalgo.',
  'Anotop At': 'Trabarse pasa de 2 a 3 tragos; el premio (avanzar 1) ya sale en el texto.',
  'El Falcon': 'Si no cuela, además de quedarte bebes un hidalgo.',
  'Encuesta del CIS': 'Si fallas el número, además de quedarte bebes un hidalgo.',
  '¿Por qué no te callas?': 'Cada vez que hable quien está callado, 3 tragos en vez de 1.',
  'La sobremesa': 'Lo de «la primera persona que te haya mirado» pasa a letra pequeña: leído en voz alta, nadie te miraba.',
  'Yo nunca': 'El premio (si bebe media mesa, avanzas 1) ya sale en el texto.',
  'Partygate': 'Texto y botón no coincidían (el texto decía 1 trago y el botón 2): ahora dicen 2. Fallar pasa de 2 a 3.',
  'Botón equivocado': 'Decir una verdad: vuelves a la 18 y además bebes un hidalgo.',
  'Hacienda': 'El giro («si tus ingresos son normales, no cuadra») pasa a letra pequeña: si se lee antes, nadie da fuentes normales.',
  'Centros de datos': 'Fallar un número daba 2 tragos: ahora como mínimo un hidalgo.',
  'Oporto': 'Medio vaso (2 tragos) pasa a un hidalgo, para quien convence y para quien no.',
  'La funa': 'Errata: «un vaso de trago» → «un vaso».',
  'El maletín': 'Era un juicio de la mesa con botones de «salirse del papel» (contaba fraude y hacía avanzar al Provocador): ahora tiene sus botones. Si no queda duda, avanzas 1.',
  'Alianzas': 'Igual que El maletín: es una aprobación de la mesa, no salirse del papel. Si todos lo aprueban, avanzas 1.',
  'Niños alfa': 'Dependía de «el calvo», que no siempre juega. Ahora juzga el Provocador haciendo de ultra rapado; botones propios.',
  'Rutina alfa': 'Un desliz daba 2 tragos: ahora como mínimo un hidalgo.',
  'Sin carne': 'Una verdura daba 2 tragos: ahora como mínimo un hidalgo.',
};

const fx = e => (e || []).map(x =>
  x.drink ? (x.who === 'prov' ? 'el Provocador bebe ' : x.who === 'all' ? 'todos beben ' : x.who === 'picked' ? 'la persona elegida bebe ' : 'bebe ') + (x.lbl || x.drink) :
  x.mv ? (x.mv > 0 ? 'avanza ' + x.mv : 'retrocede ' + -x.mv) : x.to ? 'va a la ' + x.to : x.again ? 'tira otra vez' :
  x.note ? 'efecto: «' + x.note + '»' + (x.rounds ? ' (' + x.rounds + ' rondas)' : x.mins ? ' (' + x.mins + ' min)' : '') : x.gov ? 'forma gobierno' : x.win ? (x.win === 'no' ? 'pierde el referéndum' : 'gana') : '').filter(Boolean).join(', ');
const btn = b => {
  const parts = [fx(b.e)];
  if (b.pick) parts.push('elige a alguien' + (b.pick.length ? ' que ' + fx(b.pick).replace(/^bebe/, 'bebe') : ''));
  if (b.count) parts.push('cuenta: ' + (b.count.drink ? b.count.drink + ' tragos por cada uno' : '') + (b.count.miss ? b.count.miss + ' por cada fallo' : '') + (b.count.deal ? ', reparte ' + b.count.deal + ' por acierto' : '') + (b.count.atLeast ? ', mínimo ' + b.count.atLeast : ''));
  if (b.deal) parts.push('reparte ' + b.deal.n + ' tragos');
  if (b.out) parts.push('cuenta como salirse del papel: el Provocador avanza 1');
  return '«' + b.l + '» → ' + (parts.filter(Boolean).join('; ') || 'sin efecto (es el desenlace bueno)');
};

let md = `# Repaso de cartas, una a una\n\n`;
md += `Generado desde \`public/js/data/\` el 2026-12-18. Criterios:\n\n`;
md += `1. **Voz alta:** la carta se lee en voz alta y la ve toda la mesa. Lo que estropea el reto si se sabe antes va en *letra pequeña* (\`x2\`), que la app enseña al terminar.\n`;
md += `2. **Quién actúa:** siempre quien cae. En la trampa de otro partido provoca quien lo encabeza; en la tuya, el siguiente jugador.\n`;
md += `3. **Castigo:** quien falla una prueba nunca se va sin consecuencias: como mínimo 3 tragos (un hidalgo). Lo vigila un test.\n`;
md += `4. **Coherencia:** el texto, los botones y el castigo dicen lo mismo.\n\n`;
md += `Las cartas marcadas con ✏️ han cambiado; el resto se ha revisado y se queda como estaba.\n\n`;

md += `## Tablero\n\n`;
const seen = new Set();
BOARD.forEach(q => {
  if (q.k === 'trap') return;
  const key = q.s; if (q.s === 'Escaño') { if (seen.has('Escaño')) return; seen.add('Escaño'); }
  const ch = CAMBIOS[key];
  md += `### ${ch ? '✏️ ' : ''}${q.s === 'Escaño' ? 'Escaños (5, 10, 15, 20, 25, 30, 35)' : q.n + '. ' + q.t}\n\n`;
  md += `- **Se lee:** ${q.x}\n`;
  if (q.x2) md += `- **Letra pequeña:** ${q.x2}\n`;
  if (q.prueba) md += `- **Prueba:** una al azar de ${q.prueba.length} (ver al final).\n`;
  (q.b || []).forEach(b => md += `- ${btn(b)}\n`);
  if (ch) md += `- **Cambio:** ${ch}\n`;
  md += `\n`;
});

md += `## Trampas de partido\n\nEn todas actúa quien cae. Si la carta no trae botones propios, la app pone «Aguantó el papel» (avanza 1) y «Se salió del papel» (castigo, cuenta como fraude y el Provocador avanza 1).\n\n`;
CHARACTERS.forEach(c => {
  md += `### ${c.name}\n\n`;
  TRAPS[c.id].forEach(t => {
    const ch = CAMBIOS[t.s];
    md += `#### ${ch ? '✏️ ' : ''}${t.t}${t.risa ? ' (castiga la risa)' : ''}\n\n- **Se lee:** ${t.x}\n`;
    if (t.x2) md += `- **Letra pequeña:** ${t.x2}\n`;
    if (t.pen) md += `- «Aguantó el papel» → avanza 1\n- «Se salió del papel» → ${fx(t.pen)}; el Provocador avanza 1\n`;
    (t.b || []).forEach(b => md += `- ${btn(b)}\n`);
    if (ch) md += `- **Cambio:** ${ch}\n`;
    md += `\n`;
  });
});
md += `## Pruebas de escaño\n\nSi la mesa no da la prueba por buena: te quedas y bebes un hidalgo.\n\n` + PRUEBAS_ESCANO.map(p => '- ' + p).join('\n') + '\n';
writeFileSync(root + '/docs/repaso-cartas.md', md);
console.log('ok', md.split('\n').length, 'líneas');
