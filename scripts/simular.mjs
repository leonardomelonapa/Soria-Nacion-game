// Simulador de partidas: compara el dado normal con el dado con director.
// Uso: node scripts/simular.mjs [partidas por caso, 4000 por defecto]
// Cada reto se resuelve al azar entre sus botones (≈ 50 % de éxito); solo cuenta el movimiento.
import * as E from '../public/js/engine.js';
import { BOARD, REF, SIZE, TRAP_SQUARES } from '../public/js/data/board.js';

const GAMES = +process.argv[2] || 4000;
let seed = 12345;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pickOne = a => a[Math.floor(rand() * a.length)];

function play(nPlayers, fair) {
  const st = { players: E.createPlayers(Array.from({ length: nPlayers }, (_, i) => ({ name: 'J' + i, char: 'c' + i }))), cur: 0, notes: [], traps: {} };
  TRAP_SQUARES.forEach((n, i) => { st.traps[n] = { char: 'c' + (i % nPlayers), idx: 0 }; });
  let turns = 0, lands = 0, boosts = 0, repeatOwn = 0, repeatAny = 0, gapAtGov = null, leadChangesLate = 0, leader = null;
  const seenAll = new Set();
  for (let guard = 0; guard < 4000; guard++) {
    const p = E.current(st);
    if (p.pos >= REF && p.gov) {                       // Referéndum final: se acaba la partida
      return { rounds: turns / nPlayers, lands, boosts, repeatOwn, repeatAny, gapAtGov, leadChangesLate,
        perPlayerBoosts: st.players.map(q => q.boosts || 0) };
    }
    let again = true;
    while (again) {
      again = false; turns++;
      const before = p.pos;
      const f = E.rollDie(st, p, rand, fair);
      p.pos += E.stepsAllowed(p.pos, f);
      const n = p.pos; lands++;
      if ((p.seen || []).includes(n)) repeatOwn++;
      if (seenAll.has(n)) repeatAny++;
      seenAll.add(n); E.markLanded(p, n);
      if (E.BOOST.has(n)) boosts++;
      const sq = BOARD[n - 1];
      if (n === REF) {
        p.gov = true;
        const others = st.players.filter(q => q !== p).map(q => q.pos);
        if (gapAtGov === null) gapAtGov = REF - Math.max(...others);
        break;
      }
      if (sq.k === 'trap') {
        const r = E.trapRoles(st, n);
        if (rand() < .5) r.actor.pos = E.clampPos(r.actor.pos + 1);
        else if (r.provoker) r.provoker.pos = E.clampPos(r.provoker.pos + 1);
      } else if (sq.b) {
        const b = pickOne(sq.b);
        for (const e of b.e || []) {
          if (e.who) continue;
          if (e.mv) p.pos = E.clampPos(p.pos + e.mv);
          if (e.to) p.pos = E.clampPos(e.to);
          if (e.again) again = true;
        }
      }
      if (p.pos === REF && before !== REF) p.gov = false;
    }
    // ¿cambia el líder en la recta final (alguien pasa de la 30)?
    const top = st.players.slice().sort((a, b) => b.pos - a.pos)[0];
    if (top.pos >= 30 && leader && top !== leader) leadChangesLate++;
    leader = top;
    E.nextTurn(st);
  }
  return null;
}

const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const pct = (a, f) => (100 * a.filter(f).length / a.length).toFixed(0) + ' %';
console.log('Partidas por caso: ' + GAMES + '\n');
console.log('jug  dado      rondas  saltos/jug  alguien ≥3 saltos  repite propia  repite ajena  hueco al formar gob.  final reñido (≤6)  cambios de líder al final');
for (const n of [2, 3, 4, 5, 6, 8]) {
  for (const fair of [true, false]) {
    const rs = Array.from({ length: GAMES }, () => play(n, fair)).filter(Boolean);
    const row = [
      String(n).padEnd(4), (fair ? 'normal' : 'director').padEnd(9),
      avg(rs.map(r => r.rounds)).toFixed(1).padStart(6),
      avg(rs.map(r => r.boosts / n)).toFixed(2).padStart(11),
      pct(rs, r => Math.max(...r.perPlayerBoosts) >= 3).padStart(17),
      (100 * avg(rs.map(r => r.repeatOwn / r.lands))).toFixed(1).padStart(12) + ' %',
      (100 * avg(rs.map(r => r.repeatAny / r.lands))).toFixed(0).padStart(11) + ' %',
      avg(rs.map(r => r.gapAtGov)).toFixed(1).padStart(20),
      pct(rs, r => r.gapAtGov <= 6).padStart(18),
      avg(rs.map(r => r.leadChangesLate)).toFixed(2).padStart(26),
    ];
    console.log(row.join('  '));
  }
}
