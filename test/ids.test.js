// Los dibujos se incrustan en la página: si un id suyo coincide con uno del HTML, getElementById
// devuelve el dibujo y la página se rompe (pasó con el campo «tt» del formulario de invitación).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHARACTERS } from '../public/js/data/characters.js';
import { DESPIECES, personaje, tablero } from '../public/js/despiece.js';

const ids = s => [...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const dibujos = new Set(ids(CHARACTERS.map(c => c.svg).join('') + DESPIECES.map(personaje).join('') + tablero()));

for (const pagina of ['index.html', 'encuesta/index.html', 'jugar/index.html', 'privacidad.html']) {
  test('ningún dibujo pisa un id de ' + pagina, () => {
    const propios = ids(readFileSync(new URL('../public/' + pagina, import.meta.url), 'utf8'));
    assert.deepEqual(propios.filter(i => dibujos.has(i)), []);
    assert.equal(new Set(propios).size, propios.length, 'ids repetidos en el HTML');
  });
}
