// Tablero de Soria Nación (40 casillas) con gramática de la Oca.
// Tipos (k):
//   start / ref / end  -> Salida, Referéndum, Coronación
//   oca                -> casillas clásicas de la Oca: se resuelven solas con `auto` (sin decisiones)
//   trap               -> trampa de personaje: el texto sale de traps.js y se asigna al empezar
//   reto               -> reto de mesa con botones `b` (o `roll` para par/impar)
// Efectos: ver applyEffects en js/engine.js.

export const SIZE = 40;   // Coronación
export const REF = 39;    // Referéndum: no se puede pasar de aquí tirando
export const JAIL = 32;   // Calabozo
export const POZO = 21;   // Sobremesa (pozo)
export const ESCANOS = [5, 10, 15, 20, 25, 30, 35];
export const TRAP_SQUARES = [3, 7, 9, 11, 14, 18, 19, 22, 24, 29, 33, 37];

export const PEN = { drink: 4, lbl: 'un vaso de penalti' };
export const HID = { drink: 3, lbl: 'un hidalgo' };
const ok = (l, e) => ({ l: l || 'Hecho', e: e || [] });

// Pruebas rápidas para las casillas de salto. La app elige una al azar cada vez.
// Si la mesa da la prueba por buena, saltas; si no, te quedas donde estás.
// (Simulado: con ~50 % de éxito, 4 jugadores juegan ~8 rondas. Saltar sin prueba dejaba ~5.)
export const PRUEBAS_ESCANO = [
  'Promesas: suelta tres promesas electorales de tu personaje en 10 segundos, sin repetir ni titubear.',
  'Eslogan: inventa en 10 segundos un eslogan de campaña que rime con «Soria». La mesa decide si vale.',
  'Trabalenguas: di «Anotop At» cinco veces seguidas, rápido y sin trabarte.',
  'Aplauso: tienes 10 segundos para arrancarle un aplauso a la mesa con un argumento de tu personaje.',
  'Imitación: imita a un político conocido. Si la mesa adivina quién es en 10 segundos, lo consigues.',
  'Insultos parlamentarios: dedica tres insultos al jugador que elijas sin decir ni una palabrota, en 10 segundos.',
  'Rueda de prensa: la mesa te hace una pregunta incómoda y respondes durante 10 segundos sin decir «sí» ni «no».',
  'Saludo oficial: inventa el saludo de tu partido (gesto y grito) y consigue que toda la mesa lo repita a la primera.',
];

// Escaño = la oca del juego: «de escaño a escaño y tiro porque me toca», pero solo si superas la prueba.
const escano = (n, next) => ({
  n, k: 'oca', s: 'Escaño', t: 'Escaño', prueba: PRUEBAS_ESCANO,
  x: next ? 'De escaño a escaño y tiro porque me toca… si superas la prueba. Si no, te quedas aquí.'
          : 'Último escaño: si superas la prueba, tiro porque me toca. Si no, te quedas aquí.',
  b: [ok(next ? 'Superada: salta a la ' + next + ' y tira' : 'Superada: tira otra vez', next ? [{ to: next }, { again: 1 }] : [{ again: 1 }]),
      ok('No la superó: se queda')],
});
const trap = n => ({ n, k: 'trap' });

export const BOARD = [
  { n: 1, k: 'start', s: 'Salida', t: 'Plaza Mayor de Soria',
    x: 'Arranca la campaña para independizar Soria de Valladolid. Brindis general mirando a los ojos al de enfrente y jurando odio eterno a Valladolid.',
    b: [ok('Brindis hecho', [{ drink: 1, who: 'all' }])] },

  { n: 2, k: 'reto', s: 'Anotop At', t: 'El Anotop At',
    x: 'Prueba de oratoria. La mesa elige una frase y la repites tres veces seguidas, rápido y sin trabarte: «Un vaso es un vaso y un plato es un plato», «Es el vecino el que elige al alcalde y es el alcalde el que quiere que sean los vecinos el alcalde» o «Anatomía de un farsante». Si te trabas, la mesa grita «¡Anotop At!» y bebes 2.',
    b: [ok('Lo clavó: avanza 1', [{ mv: 1 }]), ok('¡Anotop At!', [{ drink: 2 }])] },

  trap(3),

  { n: 4, k: 'reto', s: 'Me gusta la fruta', t: 'Me Gusta la Fruta',
    x: 'Sesión de control. Tienes 15 segundos para insultar a quien quieras usando solo nombres de frutas, con toda la mala leche. Si la mesa aplaude, quien recibió los insultos bebe 2. Si se te escapa un insulto de verdad, bebes tú 2.',
    b: [{ l: 'La mesa aplaudió', pick: [{ drink: 2 }], px: 1, pickT: '¿A quién insultaste?', e: [] }, ok('Se le escapó un insulto', [{ drink: 2 }]), ok('Ni fu ni fa')] },

  escano(5, 10),

  { n: 6, k: 'oca', s: 'El Falcon', t: 'El Falcon',
    x: 'Quieres coger el avión oficial para ir a un concierto. Tienes 15 segundos para justificar ante la prensa (la mesa) por qué el viaje era imprescindible. Si te lo compran, vuelas a la 12. Si no, te quedas en tierra.',
    b: [ok('Se lo compran: vuela a la 12', [{ to: 12 }]), ok('No cuela: se queda')] },

  trap(7),

  { n: 8, k: 'reto', s: 'La lechuga', t: 'La Lechuga de Liz Truss',
    x: 'Gobiernas lo que dura una lechuga. Reta a otro jugador a un duelo de miradas. Quien parpadee o aparte la vista primero dimite: bebe 3 y retrocede 1.',
    b: [{ l: 'Ya hay perdedor', pick: [{ drink: 3 }, { mv: -1 }], pickT: '¿Quién dimitió?', e: [] }] },

  trap(9),
  escano(10, 15),
  trap(11),

  { n: 12, k: 'reto', s: 'No dormiría tranquilo', t: 'No Dormiría Tranquilo',
    x: 'Juraste que con cierto socio no dormirías tranquilo. Dos días después, pacto. Elige al jugador que peor te caiga: abrazo solemne de diez segundos mirando a cámara y los dos bebéis 2.',
    b: [{ l: 'Abrazo hecho', pick: [{ drink: 2 }], px: 1, pickT: '¿Con quién pactas?', e: [{ drink: 2 }] }] },

  { n: 13, k: 'oca', s: 'Reflexión', t: 'Cinco Días de Reflexión',
    x: 'Te retiras cinco días a pensar si sigues o lo dejas. Pierdes el próximo turno.',
    auto: [{ skip: 1 }] },

  trap(14),
  escano(15, 20),

  { n: 16, k: 'oca', s: 'Encuesta del CIS', t: 'Encuesta del CIS',
    x: 'Cocina la encuesta: en 15 segundos convence a la mesa de que vas ganando por goleada. Si al menos la mitad levanta la mano, subes a la 28. Si no, te quedas donde estás.',
    b: [ok('La mitad o más le cree: sube a la 28', [{ to: 28 }]), ok('No cuela: se queda')] },

  { n: 17, k: 'reto', s: '¿Por qué no te callas?', t: '¿Por Qué No Te Callas?',
    x: 'Cumbre internacional. Señala a un jugador y suéltale «¿por qué no te callas?». No puede hablar hasta tu próximo turno. Cada vez que hable, bebe 1.',
    b: [{ l: 'Elegir a quién callar', pick: [], px: 1, pickT: '¿A quién mandas callar?', e: [{ note: '{picked} no puede hablar hasta el turno de {self}. Cada vez que hable, bebe 1' }] }] },

  trap(18),
  trap(19),
  escano(20, 25),

  { n: 21, k: 'oca', s: 'Sobremesa', t: 'La Sobremesa de la Moción',
    x: 'Mientras debaten tu moción de censura, tú te vas de sobremesa al restaurante y tu bolso ocupa el escaño. No sales hasta que otro jugador caiga aquí y te releve.',
    auto: [{ pozo: 1 }] },

  trap(22),

  { n: 23, k: 'reto', s: 'Yo nunca', t: 'Yo Nunca: Edición Parlamentaria',
    x: 'Di «yo nunca he…» con algo político o picante, de los que hacen mirar al suelo. Quien lo haya hecho bebe 2. Si nadie bebe, la mala pregunta la pagas tú: bebes 3.',
    b: [ok('Bebió media mesa o más: avanza 1', [{ mv: 1 }]), ok('Bebieron unos pocos'), ok('Nadie bebió', [{ drink: 3 }])] },

  trap(24),
  escano(25, 30),

  { n: 26, k: 'reto', s: 'Partygate', t: 'Partygate en Downing Street',
    x: 'Fiesta clandestina en pleno confinamiento. Todos dais un trago a escondidas, sin que te vea. Luego señalas a quien has pillado bebiendo: ese bebe otro.',
    b: [{ l: 'Pilló a alguien', pick: [{ drink: 1 }], px: 1, pickT: '¿A quién has pillado?', e: [{ drink: 1, who: 'others' }] },
        ok('No pilló a nadie: bebe 2', [{ drink: 1, who: 'others' }, { drink: 2 }])] },

  { n: 27, k: 'oca', s: 'Botón equivocado', t: 'Me He Equivocado de Botón',
    x: 'Votación telemática: pulsas el botón equivocado y salvas la ley de tus rivales. Tienes 15 segundos para explicar a la mesa que lo hiciste a propósito, sin admitir el error. Si cuela, te quedas. Si no, vuelves a la 18.',
    b: [ok('Coló: se queda'), ok('No coló: vuelve a la 18', [{ to: 18 }])] },

  { n: 28, k: 'oca', s: 'Encuesta del CIS', t: 'La Encuesta de Verdad',
    x: 'Llega el resultado real y no era para tanto. Desmiéntelo en 15 segundos con datos inventados y total seguridad. Si la mesa te cree, te quedas. Si no, bajas a la 16.',
    b: [ok('Le creen: se queda'), ok('No le creen: baja a la 16', [{ to: 16 }])] },

  trap(29),
  escano(30, 35),

  { n: 31, k: 'reto', s: 'Mitin fugaz', t: 'El Mitin Fugaz',
    x: 'Apareces en la plaza con media policía buscándote, das un mitin de un minuto y desapareces entre la gente. Tira el dado: si sale par, te esfumas y avanzas 2. Si sale impar, te pillan y vas al calabozo.',
    roll: { even: [{ mv: 2 }], odd: [{ jail: 1 }], evenT: 'Par: te esfumas', oddT: 'Impar: te pillan' } },

  { n: 32, k: 'oca', cls: 'jail', s: 'Calabozo', t: 'El Calabozo Vallisoletano',
    x: 'Te detienen. Para salir, en tu turno: dobles con dos dados o el vaso de penalti de un trago.',
    auto: [{ jail: 1 }] },

  trap(33),

  { n: 34, k: 'reto', s: 'Se comen los perros', t: 'Se Comen los Perros',
    x: 'Debate presidencial. Tienes 20 segundos para defender con total convicción que en Valladolid se comen los perros y los gatos. La mesa vota: si te cree, avanzas 2. Si no, bebes 3.',
    b: [ok('Le creen', [{ mv: 2 }]), ok('No le creen', [{ drink: 3 }])] },

  escano(35, null),

  { n: 36, k: 'oca', s: 'Moción de censura', t: 'Moción de Censura',
    x: 'Te presentan una moción de censura. Defiéndete con un discurso de 20 segundos y la mesa vota. Si te salvas, te quedas. Si no, «a casa, que ya es hora»: vuelves a la Salida.',
    b: [ok('Se salva: se queda'), { l: 'A casa: vuelve a la Salida', c: 'fraud', e: [{ to: 1 }] }] },

  trap(37),

  { n: 38, k: 'reto', s: 'El chándal', t: 'El Chándal del Comandante',
    x: 'Ponte una prenda deportiva (o la chaqueta de otro) y arranca un discurso eterno sobre la revolución soriana. No paras hasta que alguien consiga interrumpirte. Si alguien lo logra, avanza 1. Si aguantas un minuto entero, avanzas tú 2.',
    b: [{ l: 'Alguien le interrumpió', pick: [{ mv: 1 }], px: 1, pickT: '¿Quién le interrumpió?', e: [] }, ok('Aguantó el minuto', [{ mv: 2 }])] },

  { n: 39, k: 'ref', s: 'Referéndum', t: 'El Referéndum «Soria Lliure»',
    x: 'Discurso de victoria de 30 segundos sin salirte de tu personaje. Después la mesa vota a la de tres: pulgar arriba si te has mantenido en el papel, abajo si no.',
    b: [{ l: 'Mayoría de SÍ', c: 'gold', e: [{ win: 1 }] },
        { l: 'Mayoría de NO', c: 'fraud', e: [{ mv: -8 }, { drink: 3 }], t2: 'Tu independencia ha durado 8 segundos. Retrocedes 8 y bebes 3.' }] },

  { n: 40, k: 'end', s: 'Coronación', t: 'La Coronación de la República Soriana',
    x: '¡Victoria total! Tu partido toma el poder absoluto de Soria. Valladolid capitula.', b: [] },
];
