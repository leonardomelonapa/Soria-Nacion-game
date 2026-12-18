// Tablero de Soria Nación (40 casillas) con gramática de la Oca.
// Tipos (k):
//   start / ref / end  -> Salida, Forma tu Gobierno, Referéndum final
//   oca                -> casillas clásicas de la Oca, con prueba si te mueven a otra
//   trap               -> trampa de personaje: el texto sale de traps.js y se asigna al empezar
//   reto               -> reto de mesa con botones `b` (o `roll` para par/impar)
// Botones: { l: texto, e: efectos directos } y, si hace falta, pasos que la app pregunta en este orden:
//   count = contar aciertos o fallos, pick = elegir a alguien (px: sin contarte a ti), deal = repartir tragos.
// Efectos: ver applyEffects en js/engine.js.

export const SIZE = 40;   // Referéndum final: aquí acaba la partida
export const REF = 39;    // Forma tu Gobierno: parada obligatoria, no se pasa de aquí tirando
export const ESCANOS = [5, 10, 15, 20, 25, 30, 35];
export const TRAP_SQUARES = [3, 7, 9, 11, 14, 18, 19, 22, 24, 29, 33, 37];

export const PEN = { drink: 4, lbl: 'un vaso de penalti' };
export const HID = { drink: 3, lbl: 'un hidalgo' };
const ok = (l, e) => ({ l: l || 'Hecho', e: e || [] });

// Pruebas rápidas para las casillas de salto. La app elige una al azar cada vez.
// Si la mesa da la prueba por buena, saltas; si no, te quedas donde estás.
// Duración y equilibrio: `npm run simular` (dado con director frente a dado normal; ver engine.js).
export const PRUEBAS_ESCANO = [
  'Papeleta: arruga una servilleta y encéstala en un vaso desde un paso de distancia. Dos intentos.',
  'Minuto de oro: cierra los ojos y di «¡tiempo!» cuando creas que han pasado diez segundos. Alguien cronometra. Vale fallar por uno.',
  'Mitin mudo: explica una promesa electoral solo con gestos. Si la mesa la adivina en 20 segundos, lo consigues.',
  'Valladolid al revés: deletrea «Valladolid» de atrás adelante en 15 segundos, sin fallos.',
  'A la pata coja: di cinco partidos del juego sin apoyar el otro pie ni repetir.',
  'Pacto telepático: elige pareja. A la de tres decís a la vez «izquierda», «centro» o «derecha». Dos intentos para coincidir.',
  'Cara de escrutinio: elige en secreto indignación, orgullo o resaca y ponla en la cara, sin hablar. Si la mayoría la adivina a la primera, vale.',
  'Reparto de ministerios: da a cada jugador un ministerio inventado que le venga clavado. Tres segundos por persona.',
  'Doble de campaña: imita a alguien de la mesa sin decir quién es. Si lo adivinan en 10 segundos, lo consigues.',
  'Eslogan: inventa en 10 segundos un eslogan de campaña que rime con «Soria». «Gloria», «historia» y «memoria» no valen.',
  'Rueda de prensa: la mesa te hace tres preguntas incómodas seguidas y respondes a todas sin decir «sí», «no» ni «bueno».',
];

// Escaño = la oca del juego: «de escaño a escaño y tiro porque me toca», pero solo si superas la prueba.
const escano = (n, next) => ({
  n, k: 'oca', s: 'Escaño', t: 'Escaño', prueba: PRUEBAS_ESCANO,
  x: next ? 'De escaño a escaño y tiro porque me toca… si superas la prueba. Si no, te quedas aquí y bebes un hidalgo.'
          : 'Último escaño: si superas la prueba, tiro porque me toca. Si no, te quedas aquí y bebes un hidalgo.',
  b: [ok(next ? 'Superada: salta a la ' + next + ' y tira' : 'Superada: tira otra vez', next ? [{ to: next }, { again: 1 }] : [{ again: 1 }]),
      ok('No la superó: se queda y bebe un hidalgo', [HID])],
});
const trap = n => ({ n, k: 'trap' });

export const BOARD = [
  { n: 1, k: 'start', s: 'Salida', t: 'Plaza Mayor de Soria',
    x: 'Arranca la campaña para independizar Soria de Valladolid. Brindis general mirando a los ojos al de enfrente y jurando odio eterno a Valladolid.',
    b: [ok('Brindis hecho', [{ drink: 1, who: 'all' }])] },

  { n: 2, k: 'reto', s: 'Anotop At', t: 'El Anotop At',
    x: 'La mesa elige una frase y la repites tres veces seguidas, rápido y sin trabarte: «Un vaso es un vaso y un plato es un plato», «Es el vecino el que elige al alcalde y es el alcalde el que quiere que sean los vecinos el alcalde» o «Anatomía de un farsante». Si lo clavas, avanzas 1. Si te trabas, «¡Anotop At!»: bebes 3.',
    b: [ok('Lo clavó: avanza 1', [{ mv: 1 }]), ok('¡Anotop At!: bebe 3', [{ drink: 3 }])] },

  trap(3),

  { n: 4, k: 'reto', s: 'Manda huevos', t: '¡Manda Huevos!',
    x: 'Micrófono abierto y tú sin saberlo. Susurra a alguien lo que de verdad piensas de otra persona de la mesa. Quien te ha oído decide: o lo filtra en voz alta, la mesa grita «¡manda huevos!» y bebes tú 3, o guarda el secreto y se bebe los 3 en tu lugar.',
    b: [ok('Lo ha filtrado', [{ drink: 3 }]), { l: 'Guarda el secreto', pick: [{ drink: 3 }], px: 1, pickT: '¿Quién guarda el secreto?' }] },

  escano(5, 10),

  { n: 6, k: 'oca', s: 'El Falcon', t: 'El Falcon',
    x: 'Quieres coger el avión oficial para ir a un concierto. Tienes 15 segundos para justificar ante la prensa (la mesa) por qué el viaje era imprescindible. Si te lo compran, vuelas a la 12. Si no, te quedas en tierra y bebes un hidalgo.',
    b: [ok('Se lo compran: vuela a la 12', [{ to: 12 }]), ok('No cuela: se queda y bebe un hidalgo', [HID])] },

  trap(7),

  { n: 8, k: 'reto', s: 'Puertas giratorias', t: 'Puertas Giratorias',
    x: 'Sospechamos que quien va en cabeza quiere llegar al poder para acabar de alto cargo en una gran empresa a cambio de favores. Durante diez minutos, beberá cada vez que beba quien va en último lugar. Y tú bebes 2 ahora mismo, que también hay sospechas sobre ti.',
    b: [ok('Que se abra la investigación', [{ drink: 2 }, { note: '{first} bebe 1 cada vez que beba {last}', mins: 10, caught: { l: 'Ha bebido', e: [{ drink: 1, who: 'first' }] } }])] },

  trap(9),
  escano(10, 15),
  trap(11),

  { n: 12, k: 'reto', s: 'No dormiría tranquilo', t: 'No Dormiría Tranquilo',
    x: 'Señala a alguien y explica en una frase por qué jamás pactarías con esa persona. Acto seguido, abrazo solemne de diez segundos mientras le susurras qué ministerio le das. Al separaros, lo anuncia en voz alta como si fuera un honor. Bebéis 2 cada uno.',
    b: [{ l: 'Pacto anunciado', pick: [{ drink: 2 }], px: 1, pickT: '¿Con quién pactas?', e: [{ drink: 2 }] }] },

  { n: 13, k: 'oca', s: 'Reflexión', t: 'Cinco Días de Reflexión',
    x: 'Te tomas cinco días para pensar si merece la pena. Explica qué es lo más loco que has hecho por amor. Si la mesa no lo aprueba, bebes 4 tragos. Si lo aprueba, te jodes, porque por algo estás reflexionando.',
    b: [ok('Aprobado: te jodes'), ok('No es para tanto: bebe 4', [{ drink: 4 }])] },

  trap(14),
  escano(15, 20),

  { n: 16, k: 'oca', s: 'Encuesta del CIS', t: 'Encuesta del CIS',
    x: 'Haz una pregunta indiscreta para responder a mano alzada, por ejemplo: «¿quién ha cotilleado a su ex este mes?». Antes de que voten, di en voz alta cuántas manos se van a levantar. Si clavas el número, subes a la 28. Si no, te quedas y bebes un hidalgo.',
    b: [ok('Clavó el número: sube a la 28', [{ to: 28 }]), ok('Falló: se queda y bebe un hidalgo', [HID])] },

  { n: 17, k: 'reto', s: '¿Por qué no te callas?', t: '¿Por Qué No Te Callas?',
    x: 'Cumbre internacional. Señala a un jugador y suéltale «¿por qué no te callas?». No puede hablar hasta tu próximo turno. Cada vez que hable, bebe 3.',
    b: [{ l: 'Elegir a quién callar', pick: [], px: 1, pickT: '¿A quién mandas callar?', e: [{ note: '{picked} no puede hablar hasta el turno de {self}. Cada vez que hable, bebe 3' }] }] },

  trap(18),
  trap(19),
  escano(20, 25),

  { n: 21, k: 'reto', s: 'La sobremesa', t: 'La Sobremesa',
    x: 'Te tocaba beber y no estabas: seguías de sobremesa. Ahora, por hacerte de rogar, bebes 4 tragos.',
    x2: 'Y la primera persona que te haya mirado mientras se leía la carta bebe otros 4, por complicidad.',
    b: [{ l: 'Señalar cómplice', pick: [{ drink: 4 }], px: 1, pickT: '¿Quién miró primero?', e: [{ drink: 4 }] }] },

  trap(22),

  { n: 23, k: 'reto', s: 'Yo nunca', t: 'Yo Nunca: Comisión de Investigación',
    x: 'Sospechas de alguien. Clávale la mirada y di un «yo nunca he…» pensado para que tenga que beber. Todo el que lo haya hecho bebe 2. Si bebe media mesa o más, avanzas 1. Si no bebe nadie, la comisión se archiva y la pagas tú: bebes 3.',
    b: [ok('Bebió media mesa o más: avanza 1', [{ mv: 1 }]), ok('Bebieron unos pocos'), ok('Nadie bebió', [{ drink: 3 }])] },

  trap(24),
  escano(25, 30),

  { n: 26, k: 'reto', s: 'Partygate', t: 'Partygate',
    x: 'Cierra los ojos y cuenta hasta diez. La mesa elige en silencio a una persona, que da un trago. Abre los ojos: todos juran que aquello era una reunión de trabajo. Señala a quien ha bebido. Si aciertas, bebe 2 más. Si fallas, bebes tú 3.',
    b: [{ l: 'Acertó: el culpable bebe 2', pick: [{ drink: 2 }], px: 1, pickT: '¿Quién había bebido?' }, ok('Falló: bebe 3', [{ drink: 3 }])] },

  { n: 27, k: 'oca', s: 'Botón equivocado', t: 'Me He Equivocado de Botón',
    x: 'Hoy votas siempre lo contrario de lo que quieres. La mesa te hace cinco preguntas de sí o no a toda velocidad («¿tienes ombligo?», «¿te cae bien Carlos?») y debes responder siempre mentira. Si dices una verdad o te lo piensas, vuelves a la 18 y bebes un hidalgo.',
    b: [ok('Mintió en todas: se queda'), ok('Dijo una verdad: vuelve a la 18 y bebe un hidalgo', [{ to: 18 }, HID])] },

  { n: 28, k: 'reto', s: 'Cárcel por amar', t: 'Cárcel por Amar',
    x: '¿A quién le dijiste «te quiero» por última vez? Bueno, tampoco nos importa. Bébete un vaso, porque en este país está prohibido amar.',
    b: [ok('Condena cumplida', [{ drink: 4, lbl: 'un vaso' }])] },

  trap(29),
  escano(30, 35),

  { n: 31, k: 'reto', s: '8 segundos', t: 'La República de los 8 Segundos',
    x: 'Tienes 8 segundos para terminarte lo que te quede en el vaso y gritar «¡In, inda, independència!». Si no te da tiempo, pasas una ronda entera con los brazos como si llevaras esposas.',
    b: [ok('Independencia lograda', [{ drink: 3, lbl: 'lo que quedaba en el vaso' }]),
        ok('No le dio tiempo', [{ drink: 3, lbl: 'lo que quedaba en el vaso' }, { note: '{self} lleva los brazos esposados hasta su próximo turno' }])] },

  { n: 32, k: 'reto', s: 'Los JJOO', t: 'Los JJOO de Madrid',
    x: 'Y dale, que no te cansas de intentarlo. A la de tres, señalad a quien creáis que más veces va a intentar ligar esta noche sin conseguirlo. Esa persona bebe 5 para soltarse (aún más, si es posible) y reparte otros 5.',
    b: [{ l: 'Ya hay candidatura', pick: [{ drink: 5 }], pickT: '¿A quién ha señalado la mesa?', deal: { n: 5, min: 1 } }] },

  trap(33),

  { n: 34, k: 'reto', s: 'Se comen los perros', t: 'Se Comen los Perros',
    x: 'Debate presidencial. La persona de tu izquierda termina la frase: «En Valladolid se comen…». Cuanto más absurdo, mejor. Tienes 20 segundos para demostrarlo con datos, testigos y mucha indignación. Si la mesa te cree, avanzas 2. Si no, bebes 3.',
    b: [ok('Le creen', [{ mv: 2 }]), ok('No le creen', [{ drink: 3 }])] },

  escano(35, null),

  { n: 36, k: 'oca', s: 'Moción de censura', t: 'Moción de Censura',
    x: 'Cada jugador te reprocha algo disparatado que nunca has hecho y tú te justificas de la manera más surrealista posible. Después vota la mesa. Si te salvas, te quedas. Si no, retrocedes 5 casillas y bebes 3.',
    b: [ok('Se salva: se queda'), { l: 'Censura: retrocede 5 y bebe 3', c: 'fraud', e: [{ mv: -5 }, { drink: 3 }] }] },

  trap(37),

  { n: 38, k: 'reto', s: 'Hacienda', t: 'El Chivatazo de Hacienda',
    x: 'Hacienda ha filtrado a la prensa que tus ingresos no cuadran con lo declarado. Explica de dónde sale el dinero.',
    x2: 'Si tus fuentes de ingresos eran cosas normales, no cuadra: bebes 5. Si la mesa cree que cuadran, mandas 5.',
    b: [{ l: 'Cuadra: manda 5', pick: [{ drink: 5 }], px: 1, pickT: '¿A quién mandas los 5 tragos?' }, ok('No cuadra: bebe 5', [{ drink: 5 }])] },

  // Parada obligatoria: aquí se forma gobierno y en el siguiente turno se pasa a la 40.
  { n: 39, k: 'ref', s: 'Gobierno', t: 'Forma tu Gobierno',
    x: 'Has ganado las elecciones. Elige vicepresidencia y repartid entre los dos 15 tragos, como mínimo entre 2 personas. Si llegas a tu próximo turno, te juegas el Referéndum final.',
    b: [{ l: 'Formar gobierno', c: 'gold', pick: [], px: 1, pickT: '¿Quién será tu vicepresidencia?', e: [{ gov: 1 }], deal: { n: 15, min: 2 } }] },

  { n: 40, k: 'end', s: 'Referéndum', t: 'El Referéndum Final «Soria Lliure»',
    x: 'Tras una gran campaña, el Congreso decide. ¿Merece apoyo la independencia que lidera quien ha ganado las elecciones? ¿Ha sido su campaña lo bastante buena? Vota la mesa, a la de tres. Si sale adelante, la presidencia se merece un chupito. Si no, os debe una ronda de chupitos esta noche.',
    b: [{ l: 'Sale adelante', c: 'gold', e: [{ drink: 3, lbl: 'un chupito' }, { win: 1 }] },
        { l: 'La mesa la tumba', c: 'fraud', e: [{ win: 'no' }] }] },
];
