import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../public/js/engine.js';
import { BOARD, SIZE, REF, JAIL, POZO, ESCANOS, TRAP_SQUARES } from '../public/js/data/board.js';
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
  assert.equal(BOARD[JAIL - 1].auto[0].jail, 1);
  assert.equal(BOARD[POZO - 1].auto[0].pozo, 1);
});

test('cada casilla jugable tiene botones, tirada o resolución automática', () => {
  BOARD.filter(sq => !['trap', 'end'].includes(sq.k)).forEach(sq => {
    assert.ok(sq.auto || sq.roll || (sq.b && sq.b.length), 'casilla ' + sq.n);
    assert.ok(sq.t && sq.x, 'casilla ' + sq.n + ' sin título o texto');
  });
});

test('cada personaje tiene al menos 3 trampas con castigo y Provocador', () => {
  CHARACTERS.forEach(c => {
    const pool = TRAPS[c.id];
    assert.ok(pool && pool.length >= 3, c.id);
    pool.forEach(tp => { assert.ok(tp.pen.length > 0); assert.match(tp.x, /Provocador/, c.id + ': ' + tp.s); });
  });
});

test('ningún texto castiga la risa: se castiga salirse del papel', () => {
  const texts = [...BOARD.map(sq => sq.x || ''), ...Object.values(TRAPS).flat().map(tp => tp.x)];
  texts.forEach(t => assert.doesNotMatch(t, /si (te ríes|se te escapa la risa|te da la risa)/i, t));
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
  assert.deepEqual(jumps.map(sq => sq.n), [5, 6, 10, 15, 16, 20, 25, 27, 28, 30, 36]);
  jumps.forEach(sq => assert.ok(sq.b.some(b => !(b.e || []).some(e => e.to)), 'casilla ' + sq.n + ' necesita salida sin salto'));
});

test('Falcon y CIS: si superas la prueba saltas, sin activar la casilla destino', () => {
  const st = game(); const p = st.players[0]; p.pos = 6;
  let ctx = E.applyEffects(st, BOARD[5].b[0].e); assert.equal(p.pos, 12); assert.equal(ctx.again, false); assert.equal(ctx.resolve, null);
  p.pos = 16; E.applyEffects(st, BOARD[15].b[0].e); assert.equal(p.pos, 28);
  E.applyEffects(st, BOARD[27].b[1].e); assert.equal(p.pos, 16);
});

test('no se puede pasar del Referéndum', () => {
  assert.equal(E.stepsAllowed(37, 6), 2);
  assert.equal(E.stepsAllowed(REF, 3), 0);
  const st = game(); st.players[0].pos = 38; E.applyEffects(st, [{ mv: 5 }]);
  assert.equal(st.players[0].pos, REF);
});

test('calabozo: entras con jail y sales al moverte', () => {
  const st = game(); const p = st.players[0];
  E.applyEffects(st, [{ jail: 1 }]);
  assert.equal(p.pos, JAIL); assert.equal(p.jail, true);
  E.applyEffects(st, [{ mv: 2 }]);
  assert.equal(p.jail, false);
});

test('pozo: te quedas hasta que otro cae y te releva', () => {
  const st = game(); const [a, b, c] = st.players;
  E.applyEffects(st, [{ pozo: 1 }]);
  assert.equal(a.pozo, true);
  E.nextTurn(st); assert.equal(E.current(st), b);
  E.nextTurn(st); assert.equal(E.current(st), c);
  E.nextTurn(st); assert.equal(E.current(st), b, 'se salta al que está en el pozo');
  E.applyEffects(st, [{ pozo: 1 }]);
  assert.equal(a.pozo, false); assert.equal(b.pozo, true);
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

test('trampa propia: actúas tú y provoca el siguiente; ajena: actúa el dueño y provocas tú', () => {
  const st = game(['patch', 'elisa', 'leo']);
  const own = TRAP_SQUARES.find(n => st.traps[n].char === 'patch');
  let r = E.trapRoles(st, own);
  assert.equal(r.actor, st.players[0]); assert.equal(r.provoker, st.players[1]); assert.equal(r.own, true);
  const other = TRAP_SQUARES.find(n => st.traps[n].char === 'leo');
  r = E.trapRoles(st, other);
  assert.equal(r.actor, st.players[2]); assert.equal(r.provoker, st.players[0]); assert.equal(r.own, false);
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

test('ganar el Referéndum lleva a la Coronación', () => {
  const st = game(); st.players[0].pos = REF;
  const ctx = E.applyEffects(st, BOARD[REF - 1].b[0].e);
  assert.equal(ctx.win, st.players[0]); assert.equal(st.players[0].pos, SIZE);
});
