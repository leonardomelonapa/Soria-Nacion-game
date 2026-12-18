// Motor de reglas de Soria Nación. Sin DOM: todo opera sobre un objeto `state`
// { players:[], cur:0, notes:[], traps:{} } y se puede testear con `node --test`.
import { SIZE, REF, TRAP_SQUARES } from './data/board.js';

export const clampPos = n => Math.max(1, Math.min(REF, n));
export const plural = (n, s, p) => n + ' ' + (n === 1 ? s : p);

export function shuffle(a, rand = Math.random) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** list: [{name, char}] en orden de turno. */
export function createPlayers(list) {
  return list.map((x, i) => ({ id: 'p' + i, char: x.char, name: x.name, pos: 1, gov: false, skip: 0, tragos: 0, fraudes: 0 }));
}

/**
 * Reparte las casillas trampa entre los personajes que juegan.
 * Devuelve { [nCasilla]: { char, idx } }, donde idx es el texto de la reserva del personaje.
 * Intenta que un personaje no tenga dos trampas seguidas.
 */
export function assignTraps(chars, poolSizes, rand = Math.random) {
  if (!chars.length) return {};
  const order = shuffle(chars, rand);
  const seq = TRAP_SQUARES.map((_, i) => order[i % order.length]);
  let best = seq, bestBad = Infinity;
  for (let t = 0; t < 60 && bestBad > 0; t++) {
    const s = shuffle(seq, rand);
    const bad = s.reduce((acc, c, i) => acc + (i > 0 && s[i - 1] === c ? 1 : 0), 0);
    if (bad < bestBad) { best = s; bestBad = bad; }
  }
  const offset = {}; const out = {};
  chars.forEach(c => { offset[c] = Math.floor(rand() * Math.max(1, poolSizes[c] || 1)); });
  TRAP_SQUARES.forEach((n, i) => {
    const c = best[i]; const size = Math.max(1, poolSizes[c] || 1);
    out[n] = { char: c, idx: offset[c] % size };
    offset[c]++;
  });
  return out;
}

const AXES = ['E', 'T', 'C', 'S'];

/** Suma las respuestas de un jugador (índices de opción por pregunta) en un perfil de 4 ejes, acotado a [-1, 1]. */
export function profileFromAnswers(questions, answers) {
  const v = { E: 0, T: 0, C: 0, S: 0 };
  questions.forEach((q, i) => { const o = q.opts[answers[i]]; if (o) AXES.forEach(a => { v[a] += o.v[a] || 0; }); });
  AXES.forEach(a => { v[a] = Math.max(-1, Math.min(1, v[a])); });
  return v;
}

/**
 * Asigna a cada jugador el personaje más parecido a su opuesto, sin repetir.
 * Reparto voraz por el mejor emparejamiento global (de sobra para 10 jugadores).
 * profiles: perfiles de jugador en orden; charProfiles: { id: perfil }. Devuelve ids en el mismo orden.
 */
export function assignOpposites(profiles, charProfiles) {
  const dist = (p, c) => AXES.reduce((s, a) => s + ((-(p[a] || 0)) - (c[a] || 0)) ** 2, 0);
  const pairs = [];
  profiles.forEach((p, i) => Object.entries(charProfiles).forEach(([id, c]) => pairs.push({ i, id, d: dist(p, c) })));
  pairs.sort((a, b) => a.d - b.d);
  const out = new Array(profiles.length).fill(null); const used = new Set();
  for (const x of pairs) if (out[x.i] === null && !used.has(x.id)) { out[x.i] = x.id; used.add(x.id); }
  return out;
}

export const current = st => st.players[st.cur];

export function targets(st, who, self, picked) {
  const all = st.players;
  if (!who || who === 'self') return [self];
  if (who === 'all') return all;
  if (who === 'others') return all.filter(p => p !== self);
  if (who === 'picked') return picked ? [picked] : [];
  if (who.startsWith('p:')) { const p = all.find(q => q.id === who.slice(2)); return p ? [p] : []; }
  return [];
}

const nameList = (st, tg) => (tg.length === st.players.length && tg.length > 2 ? 'Todos' : tg.map(p => p.name).join(', '));

/** Si te echan de la casilla del gobierno, lo pierdes: tendrás que formarlo otra vez. */
export function normalize(st) {
  st.players.forEach(p => { if (p.pos < REF) p.gov = false; });
}

/** Quién va en cabeza y quién va en último lugar (siempre dos personas distintas). */
export function firstLast(st) {
  const s = st.players.slice().sort((a, b) => b.pos - a.pos);
  return { first: s[0], last: s[s.length - 1] };
}

/** Efectos de un botón `count` con k aciertos o fallos. Devuelve { e, deal }. */
export function countEffects(c, k) {
  let n = (c.drink || 0) * k + (c.miss || 0) * (c.max - k);
  // Quien falla nunca se va de vacío: `atLeast` es el mínimo de tragos en cuanto hay un fallo.
  if (n && c.atLeast) n = Math.max(n, c.atLeast);
  return { e: n ? [{ drink: n }] : [], deal: (c.deal || 0) * k };
}

/**
 * Aplica una lista de efectos. Efectos:
 * mv (avanza/retrocede), to (salta sin activar la casilla destino), go (salta y activa),
 * skip, gov (ha formado gobierno), drink (+lbl), fraud, again, win (1, o 'no' si la mesa tumba la independencia), swap,
 * note (efecto activo hasta el próximo turno de su dueño; `rounds` = rondas, `mins` = minutos,
 * `caught` = { l, e }: botón para cuando le pillan; admite {self}, {picked}, {first} y {last}).
 * Devuelve ctx = { lines, again, win, resolve, from }.
 */
export function applyEffects(st, effs, picked) {
  const self = current(st);
  const ctx = { lines: [], again: false, win: null, resolve: null, from: self.pos };
  for (const e of effs) {
    const tg = targets(st, e.who || 'self', self, picked);
    if (!tg.length) continue;
    const who = nameList(st, tg); const many = tg.length > 1;
    if (e.mv) {
      tg.forEach(p => {
        const np = clampPos(p.pos + e.mv); const d = np - p.pos; p.pos = np;
        ctx.lines.push(p.name + (d >= 0 ? ' avanza ' : ' retrocede ') + plural(Math.abs(d), 'casilla', 'casillas') + (d === 0 ? ' (no puede moverse más)' : ''));
      });
    }
    if (e.to) tg.forEach(p => { p.pos = clampPos(e.to); ctx.lines.push(p.name + ' pasa a la casilla ' + p.pos); });
    if (e.go) tg.forEach(p => { p.pos = clampPos(e.go); ctx.resolve = p; ctx.lines.push(p.name + ' salta a la casilla ' + p.pos); });
    if (e.skip) { tg.forEach(p => { p.skip += e.skip; }); ctx.lines.push(who + ' pierde ' + (e.skip === 1 ? 'el próximo turno' : plural(e.skip, 'turno', 'turnos'))); }
    if (e.gov) { tg.forEach(p => { p.gov = true; }); ctx.lines.push(who + ' forma gobierno' + (picked ? ' con ' + picked.name + ' en la vicepresidencia' : '')); }
    if (e.drink) { tg.forEach(p => { p.tragos += e.drink; }); ctx.lines.push(who + (many ? ' beben ' : ' bebe ') + (e.lbl ? e.lbl + ' (' + plural(e.drink, 'trago', 'tragos') + ')' : plural(e.drink, 'trago', 'tragos'))); }
    if (e.fraud) { tg.forEach(p => { p.fraudes += 1; }); ctx.lines.push('Fuera del papel: ' + who); }
    if (e.again) { ctx.again = true; ctx.lines.push(self.name + ' vuelve a tirar'); }
    if (e.win) {
      self.pos = SIZE; ctx.win = self; st.libre = e.win !== 'no';
      ctx.lines.push(st.libre ? self.name + ' gana el Referéndum. ¡Soria es libre!' : 'La mesa tumba la independencia. ' + self.name + ' gana las elecciones, pero os debe una ronda de chupitos');
    }
    if (e.swap) {
      const ahead = st.players.filter(p => p !== self && p.pos > self.pos).sort((a, b) => a.pos - b.pos)[0];
      if (ahead) { const t = self.pos; self.pos = ahead.pos; ahead.pos = t; ctx.lines.push(self.name + ' intercambia su ficha con ' + ahead.name); }
      else ctx.lines.push('No hay nadie por delante: ' + self.name + ' se queda donde está');
    }
    if (e.note) {
      const owner = tg[0]; const ref = { self: owner, picked, ...firstLast(st) };
      const note = { txt: e.note.replace(/\{(\w+)\}/g, (_, k) => (ref[k] ? ref[k].name : '?')), owner: owner.id };
      const txt = note.txt;
      if (e.rounds) note.rounds = e.rounds;
      if (e.mins) note.until = Date.now() + e.mins * 60000;
      if (e.caught) note.caught = { l: e.caught.l, e: e.caught.e.filter(x => ref[x.who || 'self']).map(x => ({ ...x, who: 'p:' + ref[x.who || 'self'].id })) };
      st.notes = [note]; // solo un efecto activo a la vez
      ctx.lines.push('Efecto activo: ' + txt);
    }
  }
  normalize(st);
  return ctx;
}

/** Pasos reales hasta el tope: hay que parar en REF a formar gobierno. */
export const stepsAllowed = (pos, steps) => Math.max(0, Math.min(steps, REF - pos));

/**
 * Pasa al siguiente jugador que pueda tirar. Los que pierden turno consumen uno;
 * los efectos activos caducan. Devuelve los avisos generados.
 */
export function nextTurn(st) {
  const msgs = []; const n = st.players.length;
  for (let guard = 0; guard < n * 4; guard++) {
    st.cur = (st.cur + 1) % n; const p = current(st);
    if (p.skip > 0) { p.skip--; msgs.push(p.name + ' pierde su turno'); continue; }
    break;
  }
  const me = current(st);
  st.notes = st.notes.filter(x => {
    if (x.until) return Date.now() < x.until;
    if (x.owner !== me.id) return true;
    x.rounds = (x.rounds || 1) - 1; return x.rounds > 0;
  });
  return msgs;
}

/**
 * Quién actúa y quién provoca en una trampa.
 * Siempre actúa quien cae: cada uno se juega su turno.
 * En la trampa de otro partido provoca su dueño; en la tuya, el siguiente en el turno.
 */
export function trapRoles(st, n) {
  const tr = st.traps[n]; if (!tr) return null;
  const lander = current(st);
  const owner = st.players.find(p => p.char === tr.char) || lander;
  if (owner === lander) {
    const prov = st.players[(st.cur + 1) % st.players.length];
    return { char: tr.char, idx: tr.idx, actor: lander, provoker: prov === lander ? null : prov, own: true };
  }
  return { char: tr.char, idx: tr.idx, actor: lander, provoker: owner, own: false };
}
