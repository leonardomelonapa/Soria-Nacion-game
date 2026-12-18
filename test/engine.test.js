import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../public/js/engine.js';
import { BOARD, SIZE, REF, ESCANOS, TRAP_SQUARES } from '../public/js/data/board.js';
import { TRAPS, TRAP_POOL_SIZES } from '../public/js/data/traps.js';
import { CHARACTERS } from '../public/js/data/characters.js';
import { QUESTIONS, PROFILES } from '../public/js/data/quiz.js';

const seq = vals => { let i = 0; return () => vals[i++ % vals.length]; };
const game = (chars = ['patch', 'elisa', 'leo']) => {
  const players = E.createPlayers(chars.map((c, i) => ({ name: 'J' + i, char: c })));
  return { players, cur: 0, notes: [], traps: E.assignTraps(chars, TRAP_POOL_SIZES, seq([0.1, 0.7, 0.4, 0.9, 0.2])) };
};

test('el tablero tiene 40 casillas numeradas en orden', () => {
  assert.equal(BOARD.length, SIZE);
  BOARD.forEach((sq, i) => assert.equal(sq.n, i + 1));
  assert.equal(BOARD[REF - 1].k, 'ref');
  assert.equal(BOARD[SIZE - 1].k, 'end');
});

test('las casillas trampa y los escaños están donde dice la configuración', () => {
  TRAP_SQUARES.forEach(n => assert.equal(BOARD[n - 1].k, 'trap', 'casilla ' + n));
  ESCANOS.forEach(n => assert.equal(BOARD[n - 1].s, 'Escaño', 'casilla ' + n));
});

test('cada casilla jugable tiene botones, tirada o resolución automática', () => {
  BOARD.filter(sq => sq.k !== 'trap').forEach(sq => {
    assert.ok(sq.auto || sq.roll || (sq.b && sq.b.length), 'casilla ' + sq.n);
    assert.ok(sq.t && sq.x, 'casilla ' + sq.n + ' sin título o texto');
  });
});

test('cada personaje tiene al menos 3 trampas con castigo o botones propios', () => {
  CHARACTERS.forEach(c => {
    const pool = TRAPS[c.id];
    assert.ok(pool && pool.length >= 3, c.id);
    pool.forEach(tp => { assert.ok(tp.pen?.length || tp.b?.length, c.id + ': ' + tp.s); assert.ok(!(tp.pen && tp.b), 'pen o b, no los dos'); });
  });
});

test('la risa solo se castiga en las trampas marcadas con `risa`', () => {
  const re = /si (te ríes|se te escapa la risa|te da la risa|te entra la risa)/i;
  BOARD.forEach(sq => assert.doesNotMatch(sq.x || '', re));
  const traps = Object.values(TRAPS).flat();
  traps.forEach(tp => { if (!tp.risa) assert.doesNotMatch(tp.x, re, tp.s); });
  assert.ok(traps.filter(tp => tp.risa).length <= 3, 'la excepción no puede convertirse en la norma');
});

test('las 12 trampas se reparten entre los personajes que juegan, sin dejar huecos', () => {
  for (const chars of [['patch', 'elisa'], ['patch', 'elisa', 'leo', 'edu'], CHARACTERS.map(c => c.id)]) {
    const tr = E.assignTraps(chars, TRAP_POOL_SIZES);
    assert.deepEqual(Object.keys(tr).map(Number).sort((a, b) => a - b), TRAP_SQUARES);
    const counts = {}; Object.values(tr).forEach(x => { counts[x.char] = (counts[x.char] || 0) + 1; assert.ok(TRAPS[x.char][x.idx]); });
    const vals = Object.values(counts);
    assert.ok(Math.max(...vals) - Math.min(...vals) <= 1, 'reparto equilibrado: ' + JSON.stringify(counts));
    chars.forEach(c => assert.ok(counts[c] >= 1, c + ' sin trampa'));
  }
});

test('con 4 jugadores, cada uno recibe 3 textos de trampa distintos', () => {
  const tr = E.assignTraps(['patch', 'elisa', 'leo', 'edu'], TRAP_POOL_SIZES);
  const by = {}; Object.values(tr).forEach(x => { (by[x.char] ||= new Set()).add(x.idx); });
  Object.values(by).forEach(s => assert.equal(s.size, 3));
});

test('escaño: con la prueba superada salta al siguiente y tira; si no, se queda', () => {
  const st = game(); const p = st.players[0]; p.pos = 5;
  const [ok, ko] = BOARD[4].b;
  let ctx = E.applyEffects(st, ko.e); assert.equal(p.pos, 5); assert.equal(ctx.again, false);
  ctx = E.applyEffects(st, ok.e); assert.equal(p.pos, 10); assert.equal(ctx.again, true); assert.equal(ctx.resolve, null);
  assert.ok(BOARD[4].prueba.length >= 6, 'hay variedad de pruebas');
});

test('toda casilla que mueve a otra casilla exige prueba (nada se resuelve solo con un salto)', () => {
  BOARD.filter(sq => sq.auto).forEach(sq => assert.ok(!sq.auto.some(e => e.to || e.go), 'casilla ' + sq.n + ' salta sin prueba'));
  const jumps = BOARD.filter(sq => (sq.b || []).some(b => (b.e || []).some(e => e.to)));
  assert.deepEqual(jumps.map(sq => sq.n), [5, 6, 10, 15, 16, 20, 25, 27, 30]);
  jumps.forEach(sq => assert.ok(sq.b.some(b => !(b.e || []).some(e => e.to)), 'casilla ' + sq.n + ' necesita salida sin salto'));
});

test('Falcon y CIS: si superas la prueba saltas, sin activar la casilla destino', () => {
  const st = game(); const p = st.players[0]; p.pos = 6;
  let ctx = E.applyEffects(st, BOARD[5].b[0].e); assert.equal(p.pos, 12); assert.equal(ctx.again, false); assert.equal(ctx.resolve, null);
  p.pos = 16; E.applyEffects(st, BOARD[15].b[0].e); assert.equal(p.pos, 28);
  p.pos = 27; E.applyEffects(st, BOARD[26].b[1].e); assert.equal(p.pos, 18);
});

test('no se puede pasar del Referéndum', () => {
  assert.equal(E.stepsAllowed(37, 6), 2);
  assert.equal(E.stepsAllowed(REF, 3), 0);
  const st = game(); st.players[0].pos = 38; E.applyEffects(st, [{ mv: 5 }]);
  assert.equal(st.players[0].pos, REF);
});

test('gobierno: se pierde si te echan de la 39', () => {
  const st = game(); const p = st.players[0]; p.pos = REF;
  E.applyEffects(st, [{ gov: 1 }], st.players[1]); assert.equal(p.gov, true);
  E.applyEffects(st, [{ mv: -2 }]); assert.equal(p.gov, false);
});

test('contar aciertos: suma lo que se bebe y lo que se reparte', () => {
  const ibex = TRAPS.elisa.find(t => t.s === 'El IBEX').b[0].count;
  assert.deepEqual(E.countEffects(ibex, 5), { e: [{ drink: 6 }], deal: 10 });
  assert.deepEqual(E.countEffects(ibex, 7), { e: [], deal: 14 });
  assert.equal(E.countEffects(ibex, 0).e[0].drink, 21);
});

test('efecto por rondas: dura las rondas indicadas y el botón «pillado» apunta a su dueño', () => {
  const st = game(); const [a, b] = st.players;
  E.applyEffects(st, [{ who: 'p:' + b.id, note: '{self} y {picked}', rounds: 2, caught: { l: 'x', e: [{ drink: 3 }, { drink: 3, who: 'picked' }] } }], a);
  assert.equal(st.notes[0].txt, 'J1 y J0');
  E.applyEffects(st, st.notes[0].caught.e); assert.equal(a.tragos, 3); assert.equal(b.tragos, 3);
  E.nextTurn(st); assert.equal(st.notes.length, 1);                                        // turno 1 de b
  E.nextTurn(st); E.nextTurn(st); E.nextTurn(st); assert.equal(st.notes.length, 0);         // turno 2 de b
});

test('puertas giratorias: apunta a quien va en cabeza y dura diez minutos', () => {
  const st = game(); st.players[2].pos = 20; st.players[1].pos = 4; st.players[0].pos = 8;
  E.applyEffects(st, BOARD[7].b[0].e);
  assert.match(st.notes[0].txt, /J2 bebe 1 cada vez que beba J1/);
  E.applyEffects(st, st.notes[0].caught.e); assert.equal(st.players[2].tragos, 1);
  for (let i = 0; i < 9; i++) E.nextTurn(st);
  assert.equal(st.notes.length, 1); st.notes[0].until = Date.now() - 1;
  E.nextTurn(st); assert.equal(st.notes.length, 0);
});

test('perder turno se consume una sola vez', () => {
  const st = game(); st.players[1].skip = 1;
  const msgs = E.nextTurn(st);
  assert.equal(E.current(st), st.players[2]);
  assert.match(msgs[0], /pierde su turno/);
  assert.equal(st.players[1].skip, 0);
});

test('solo hay un efecto activo a la vez y caduca en el turno de su dueño', () => {
  const st = game();
  E.applyEffects(st, [{ note: 'uno' }]); E.applyEffects(st, [{ note: 'dos' }]);
  assert.equal(st.notes.length, 1); assert.equal(st.notes[0].txt, 'dos');
  E.nextTurn(st); E.nextTurn(st); E.nextTurn(st);
  assert.equal(st.notes.length, 0);
});

test('trampa: siempre actúa quien cae; en la propia provoca el siguiente y en la ajena el dueño', () => {
  const st = game(['patch', 'elisa', 'leo']);
  const own = TRAP_SQUARES.find(n => st.traps[n].char === 'patch');
  let r = E.trapRoles(st, own);
  assert.equal(r.actor, st.players[0]); assert.equal(r.provoker, st.players[1]); assert.equal(r.own, true);
  const other = TRAP_SQUARES.find(n => st.traps[n].char === 'leo');
  r = E.trapRoles(st, other);
  assert.equal(r.actor, st.players[0]); assert.equal(r.provoker, st.players[2]); assert.equal(r.own, false);
});

test('cuestionario: a quien la mesa ve de izquierdas, festivalero y llorón le toca un candidato de derechas y frío', () => {
  const izq = E.profileFromAnswers(QUESTIONS, [0, 2, 1, 0, 0]); // izquierda, festival, barrio, a mares, repartir
  const der = E.profileFromAnswers(QUESTIONS, [2, 0, 2, 2, 1]); // derecha, misa, urbanización, jamás, cripto
  const [a, b] = E.assignOpposites([izq, der], PROFILES);
  assert.ok(['elisa', 'pablo', 'aurelio', 'leo'].includes(a), 'izquierdista recibe ' + a);
  assert.ok(['ivan', 'marcos', 'luna', 'patch'].includes(b), 'derechista recibe ' + b);
});

test('cuestionario: nunca repite personaje y todos los perfiles tienen ejes válidos', () => {
  const ids = CHARACTERS.map(c => c.id);
  assert.deepEqual(Object.keys(PROFILES).sort(), [...ids].sort());
  const same = Array.from({ length: 10 }, () => E.profileFromAnswers(QUESTIONS, [1, 1, 1, 1, 0]));
  const out = E.assignOpposites(same, PROFILES);
  assert.equal(new Set(out).size, 10);
  QUESTIONS.forEach(q => q.opts.forEach(o => Object.keys(o.v).forEach(k => assert.ok(['E', 'T', 'C', 'S'].includes(k)))));
});

test('Referéndum final: la partida acaba tanto si la mesa dice que sí como si dice que no', () => {
  for (const [i, libre] of [[0, true], [1, false]]) {
    const st = game(); st.players[0].pos = SIZE;
    const ctx = E.applyEffects(st, BOARD[SIZE - 1].b[i].e);
    assert.equal(ctx.win, st.players[0]); assert.equal(st.libre, libre);
  }
});

test('textos cortos: se leen de un tirón en voz alta', () => {
  [...BOARD, ...Object.values(TRAPS).flat()].forEach(c => { if (c.x) assert.ok(c.x.split(/\s+/).length <= 66, c.s + ': ' + c.x.split(/\s+/).length + ' palabras'); });
});

test('quien falla nunca se va de vacío: todo castigo propio es de 3 tragos o más', () => {
  // Tragos que no castigan un fallo (brindis, sospecha, pacto): son la única excepción.
  const libres = new Set(['Salida', 'Puertas giratorias', 'No dormiría tranquilo']);
  const cards = [...BOARD, ...Object.values(TRAPS).flat()].filter(c => !libres.has(c.s));
  const own = e => (e || []).filter(x => x.drink && !x.who);
  cards.forEach(c => {
    if (c.pen) assert.ok(own(c.pen).reduce((a, x) => a + x.drink, 0) >= 3, c.s + ': castigo de menos de 3');
    (c.b || []).forEach(b => {
      own(b.e).forEach(x => assert.ok(x.drink >= 3, c.s + ' / ' + b.l + ': ' + x.drink + ' tragos'));
      if (b.count && b.count.drink) assert.ok(b.count.drink >= 3 || b.count.atLeast >= 3, c.s + ' / ' + b.l + ': el conteo no llega a 3');
    });
  });
});

test('conteos con mínimo: un solo fallo ya son 3 tragos', () => {
  assert.deepEqual(E.countEffects({ drink: 2, atLeast: 3, max: 20 }, 1).e, [{ drink: 3 }]);
  assert.deepEqual(E.countEffects({ drink: 2, atLeast: 3, max: 20 }, 4).e, [{ drink: 8 }]);
  assert.deepEqual(E.countEffects({ drink: 2, atLeast: 3, max: 20 }, 0).e, []);
});

test('dado con director: ninguna cara es imposible y las tendencias van en su sitio', () => {
  const mean = w => w.reduce((a, x, i) => a + x * (i + 1), 0) / w.reduce((a, x) => a + x, 0);
  const st2 = game(['patch', 'elisa']), st6 = game(['patch', 'elisa', 'leo', 'ivan', 'pablo', 'marcos']);
  st2.players.forEach(p => { p.pos = 20; }); st6.players.forEach(p => { p.pos = 20; });
  E.dieWeights(st2, st2.players[0]).forEach(x => assert.ok(x > 0));
  assert.ok(mean(E.dieWeights(st2, st2.players[0])) < mean(E.dieWeights(st6, st6.players[0])), 'con pocos jugadores, tiradas más bajas');
  const st = game(['patch', 'elisa', 'leo']); st.players[0].pos = 30; st.players[1].pos = 18; st.players[2].pos = 17;
  assert.ok(mean(E.dieWeights(st, st.players[0])) < mean(E.dieWeights(st, st.players[2])), 'el líder frena y el último acelera');
  const b = game(['patch', 'elisa', 'leo']); b.players.forEach(p => { p.pos = 4; });   // con un 1 caería en el escaño 5
  const fresh = E.dieWeights(b, b.players[0])[0]; b.players[0].boosts = 2;
  assert.ok(E.dieWeights(b, b.players[0])[0] < fresh, 'menos saltos para quien ya ha saltado');
  const r = game(['patch', 'elisa', 'leo']); r.players.forEach(p => { p.pos = 10; }); const before = E.dieWeights(r, r.players[0])[2];
  r.players[1].seen = [13];
  assert.ok(E.dieWeights(r, r.players[0])[2] < before, 'se evita caer donde ya cayó otro');
});
