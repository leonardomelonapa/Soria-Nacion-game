// Reserva de trampas por personaje. Al empezar la partida, la app reparte las
// 12 casillas trampa entre los personajes que juegan y elige textos de aquí.
// Regla: reírse está permitido. Lo que se castiga es SALIRSE DEL PAPEL
// (hablar como tú, defender lo contrario a tu personaje o abandonar el reto).
// Excepción decidida por el fundador: las trampas con `risa: 1` sí castigan la risa.
// Actúa siempre quien cae, con el papel de ese partido. Provoca quien lo encabeza (en tu propia trampa, el siguiente).
// El Provocador intenta sacarte del personaje, aunque el texto no siempre lo mencione.
// Regla del fundador: quien falla una prueba nunca se va sin consecuencias: como mínimo 3 tragos (un hidalgo).
//
// Campos:
//   pen = castigo para quien actúa si se sale del papel (la app pone los dos botones de siempre)
//   b   = botones propios, en lugar de `pen`. Sus efectos van a quien actúa; `who: 'prov'` es el Provocador.
//         pick = elegir a alguien, deal = repartir tragos, count = contar aciertos o fallos.
//   x2  = letra pequeña: la app no la enseña hasta que ha terminado el reto.
import { PEN, HID } from './board.js';

const ok = (l, e) => ({ l, e: e || [] });
/** Se salió del papel: cuenta como fraude y el Provocador avanza 1. */
const out = (l, e) => ({ l, c: 'fraud', out: 1, e });
const manda = (l, e) => ({ l, pick: [].concat(e), pickT: '¿A quién se los manda?', px: 1 });

export const TRAPS = {
  patch: [
    { s: 'El iPhone', t: 'A Ver el iPhone, Comunista',
      x: 'El Provocador dice que no puedes tener un iPhone. Si todos en la partida tenéis uno, te salvas y el Provocador bebe 5 tragos. Si alguien no tiene iPhone, te jodiste: 3 tragos por cada persona que no tenga.',
      b: [ok('Todos tienen iPhone', [{ drink: 5, who: 'prov' }]), { l: 'Falta alguno', count: { q: '¿Cuántas personas no tienen?', min: 1, max: 9, drink: 3 } }] },
    { s: 'Carlismo', t: 'Carlismo',
      x: 'A todo el mundo le gusta Carl, el de Los Simpson, pero a ti no. Y eso es racismo: bebe 5 tragos. Y si el de tu derecha se sabe el lema del carlismo, puedes mandar un hidalgo a otra persona.',
      x2: 'El lema: «Dios, Patria, Fueros, Rey».',
      b: [{ ...manda('Se lo sabía', HID), e: [{ drink: 5 }] }, ok('Ni idea', [{ drink: 5 }])] },
    { s: 'Expropiación', t: 'Exprópiese el Bar',
      x: 'Anuncia la colectivización del bar donde estáis: las cañas pasan a ser del pueblo. El Provocador, como dueño, te pide que pagues la ronda. Si pagas, defiendes la propiedad privada o dices «hombre, visto así…», hidalgo.', pen: [HID] },
  ],
  ivan: [
    { s: 'Micromachismos', t: 'El Taller de Micromachismos',
      x: 'Tienes 30 segundos para sermonear al Provocador, usando la «e» de compañere, por su postura opresora al sentarse. Si se te escapa un «bro», un «tío» o le das la razón, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Privilegios', t: 'Llorando por Mis Privilegios',
      x: 'Llora en público durante 20 segundos por tus privilegios masculinos. Mientras, el Provocador te habla del partido de anoche. Si entras al trapo con el fútbol, hidalgo.', pen: [HID] },
    { s: 'Barbacoa', t: 'La Barbacoa Heteropatriarcal', risa: 1,
      x: 'Barbacoa de colegas. Escandalízate por la masculinidad tóxica de cada uno de los miembros de la mesa. Si te entra la risa es porque solo quieres ligar con la excusa. Y eso está feo: bebe 10 tragos. Si no, manda 5 a cualquier machote.',
      b: [manda('Aguantó: manda 5', { drink: 5 }), out('Se rio: bebe 10', [{ drink: 10 }])] },
  ],
  elisa: [
    { s: 'Las manos', t: 'La Prueba de las Manos',
      x: 'En un evento del colegio mayor te piden que muestres las manos para una foto. Lo que no saben es que tienes callos de trabajar en verano. Enseña las manos. ¿Son las de alguien que ha cogido la pala? Si no es así, mandas 5 tragos a quien ha dudado de ti. Si se nota que has trabajado, bebes 5 por impostor.',
      b: [{ ...manda('Ni un callo: manda 5', { drink: 5 }), pickT: '¿Quién ha dudado?' }, ok('Ahí hay callo: bebe 5', [{ drink: 5 }])] },
    { s: 'El IBEX', t: 'Siete del IBEX',
      x: 'Llevas fardando toda la campaña de que, si ganas, las empresas van a ir por las nubes contigo a la cabeza. Pero alguien de prensa te pregunta por 7 empresas del IBEX 35. Mandas 2 tragos por cada una que te sepas, pero bébete 3 por cada una que te equivoques o te falte para llegar a las 7.',
      b: [{ l: 'Contar aciertos', count: { q: '¿Cuántas se sabía?', min: 0, max: 7, miss: 3, deal: 2 } }] },
    { s: 'Un café', t: '¿Cuánto Cuesta un Café?',
      x: 'El Provocador te pregunta a toda velocidad el precio de cinco cosas normales: un café, el autobús, una barra de pan… Contesta siempre con cifras de otro planeta y sin pestañear. Si dices un precio realista o dudas, hidalgo y retrocedes 2.', pen: [HID, { mv: -2 }] },
  ],
  leo: [
    { s: 'El mitin', t: 'La Manifestación Ultranacionalista',
      x: '¡Arriba Soria! Ponte en pie y da un mitin exigiendo la pureza soriana absoluta. Mientras, el Provocador te hace fotos con la peor cara posible. Si paras para posar o pides ver la foto, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Mano dura', t: 'La Cacería Callejera',
      x: 'Exige mano dura, golpea la mesa con una botella vacía y grita consignas con cara de psicópata. El Provocador te pide que le expliques la Agenda 2030 con calma. Si te ablandas o le das un argumento sensato, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Las paguitas', t: 'Las Paguitas',
      x: 'Explícale al de tu derecha las 5 paguitas a la gente de fuera que quieres que dejen de dar. Deben ser surrealistas y sin sentido: «a la gente de Salamanca le pagan la gelatina si nació un día par». Si no se ríe, bebes 5 tragos. Si se ríe, bebe 5 tragos.',
      b: [{ l: 'Se rio: bebe 5', pick: [{ drink: 5 }], px: 1, pickT: '¿Quién está a su derecha?' }, ok('No se rio', [{ drink: 5 }])] },
    { s: 'La calva', t: 'La Calva',
      x: 'Alguien de la mesa te pregunta si te rapas o el peinado es así, de pelo pobre. El grupo decidirá si tu futuro es calvo, te afeites o no. Los calvos son un colectivo oprimido: si deciden que sí, manda 4 tragos, que bastante tienes. Si tienes pelazo, bebe 4 tragos.',
      b: [manda('Futuro calvo: manda 4', { drink: 4 }), ok('Pelazo: bebe 4', [{ drink: 4 }])] },
  ],
  pablo: [
    { s: 'Privatización', t: 'La Privatización Algorítmica', risa: 1,
      x: 'Haz un pitch caminando por la sala para sustituir a los médicos de Soria por una IA de pago. El Provocador te cuenta que su abuela está en lista de espera. Si muestras empatía o defiendes lo público, vaso de penalti. Si te ríes mientras lo dices, también.', pen: [PEN] },
    { s: 'Plan Premium', t: 'Suscripción Premium',
      x: 'Todo en ti es de pago. Durante 2 rondas, el Provocador te pide favores normales: la hora, una servilleta, un poco de atención. Cobra cada cosa con su plan: «la empatía va en el Pro, 19,99 al mes». Si haces algo gratis, bebes 4.',
      b: [ok('Empieza la suscripción', [{ note: '{self} cobra por todo. Si hace algo gratis, bebe 4', rounds: 2, caught: { l: 'Lo hizo gratis', e: [{ drink: 4 }] } }])] },
    { s: 'Centros de datos', t: 'Soria Llena de Centros de Datos',
      x: 'Como tú, genie de las mates. Demuestra que en tu cabeza el algoritmo no ha ocupado todo el espacio. Cada persona del grupo, en orden, va a decir 3 números y tienes que recordarlos todos en orden. Por cada uno que falles bebes 2 tragos, y como mínimo un hidalgo. Si los aciertas todos, mandas un hidalgo.',
      b: [manda('Todos bien: manda un hidalgo', HID), { l: 'Falló alguno', count: { q: '¿Cuántos falló?', min: 1, max: 30, drink: 2, atLeast: 3 } }] },
  ],
  marcos: [
    { s: 'E E E', t: 'Le Fieste de le E',
      x: 'Durante tres rondes ves e tener que habler con le «e». Si no lo haces, bebes 4 tragos cada vez que te pillen.',
      b: [ok('Empieze le fieste', [{ note: '{self} solo puede hablar con la «e». Si falla, bebe 4', rounds: 3, caught: { l: 'Le han pillado', e: [{ drink: 4 }] } }])] },
    { s: 'Oporto', t: 'Mi Cuerpo, Mis Reglas',
      x: 'Alguien ha dicho que hay que apoyar el aborto, pero tú has escuchado que hay que apoyar al Oporto. Y allí que fuiste. ¿De qué tres maneras volverías de Oporto sin oprimir a nadie de camino? Si nos convences, mandas un hidalgo. Si no, hidalgo para ti.',
      b: [manda('Convence: manda un hidalgo', HID), ok('No convence: bebe un hidalgo', [HID])] },
    { s: 'La funa', t: 'La Funa',
      x: '¿Quién del grupo se las tira de aliade para ligar? Señalad todos a la de tres. Quien salga señalado bebe un vaso.',
      b: [{ l: 'Ya hay funa', pick: [{ drink: 4, lbl: 'un vaso' }], pickT: '¿A quién ha señalado la mesa?' }] },
  ],
  edu: [
    { s: 'El maletín', t: 'El Registro del Maletín',
      x: 'La policía abre tu equipaje y saca un arnés de cuero, fustas y un plug. Santíguate y jura que es un soporte lumbar. Debes explicar a qué te dedicas para no dejar ningún tipo de duda que pueda poner en juego tu reputación en la iglesia. Si no queda ninguna, avanzas 1. Si queda alguna, bebes 4.',
      b: [ok('No queda ninguna duda: avanza 1', [{ mv: 1 }]), ok('Queda alguna duda: bebe 4', [{ drink: 4 }])] },
    { s: 'La flor', t: 'La Flor', risa: 1,
      x: 'Cuentas cómo fue la primera vez que hiciste el amor: «aquellos recuerdos tras la boda, en un prado con flores y soleado…». Tienes que dar detalles dejando ver tu inocencia. Si te ríes, bebes 4 tragos.', pen: [{ drink: 4 }] },
    { s: 'Esa boca', t: 'Esa Boca, por Dios',
      x: 'Demasiada blasfemia. No puedes decir una palabrota en 3 turnos. Bebes 3 tragos cada vez que digas una, y el de tu derecha también.',
      b: [{ l: 'Empieza la penitencia', pick: [], px: 1, pickT: '¿Quién está a la derecha de quien actúa?', e: [{ note: 'Si {self} dice una palabrota, bebe 3, y {picked} también', rounds: 3, caught: { l: 'Ha blasfemado', e: [{ drink: 3 }, { drink: 3, who: 'picked' }] } }] }] },
  ],
  fermin: [
    { s: 'La gran guerra', t: 'La Gran Guerra',
      x: 'Por fin el momento que estabas deseando. Debes ALTERARTE MUCHO Y QUE TODO EL MUNDO SE ENTERE DE QUE YA ESTÁN AQUÍ. ¿Quién? No lo sabemos. Tienes que decir la lista de los 10 enemigos que vienen a por nosotros en 3, 2, 1… Si dudas, pierdes la credibilidad y bebes 4 tragos.', pen: [{ drink: 4 }] },
    { s: 'Apagón', t: 'El Gran Apagón de Soria',
      x: 'Se va la luz en toda la provincia y por fin llega tu momento. Linterna del móvil en la frente: reparte 5 tragos de racionamiento explicando por qué cada uno merece sobrevivir.',
      b: [{ l: 'Repartir 5 tragos', c: 'gold', deal: { n: 5, min: 1 } }] },
    { s: 'Alianzas', t: 'Alianzas para el Colapso',
      x: 'Explica de manera detallada con qué 4 grupos nos vamos a unir para salir adelante cuando llegue el gran colapso, y por qué: «los enanos consumen menos porque requieren menos energía y son gente muy fuerte…». Si todo el grupo lo aprueba, avanzas 1. Si no, bebes 4 tragos.',
      b: [ok('Toda la mesa lo aprueba: avanza 1', [{ mv: 1 }]), ok('Alguien no lo aprueba: bebe 4', [{ drink: 4 }])] },
  ],
  luna: [
    { s: 'Cacao', t: 'La Ceremonia del Cacao en la Laguna Negra',
      x: 'Guía a la mesa en una meditación de un minuto con voz susurrante, dando gracias a la Pachamama soriana. Al terminar, cobra 90 euros por cabeza. El Provocador te pregunta si aceptas Bizum.',
      x2: 'Si has perdido la voz zen en algún momento, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Ovejas premium', t: 'Ovejas Premium',
      x: 'El Parlamento pregunta cómo puedes facturar dos millones de euros al año vendiendo mantas de lana a 400 euros la manta. Explica por qué son tan caras. ¿Convence? Si sí, manda 4. Si no, bebe 4.',
      b: [manda('Convence: manda 4', { drink: 4 }), ok('No convence: bebe 4', [{ drink: 4 }])] },
    { s: 'Cata de agua', t: 'Cata de Agua Ancestral',
      x: 'Haz una cata de agua del grifo como si fuera un elixir milenario: color, energía, notas de pinar y precio por sorbo. El Provocador la ha visto salir del grifo y lo va contando. ¡No te pueden pillar!',
      x2: 'Si lo has reconocido o has perdido la paz interior, bebes 3 y retrocedes 1.', pen: [{ drink: 3 }, { mv: -1 }] },
  ],
  aurelio: [
    { s: 'Rutina alfa', t: 'Tu Rutina de Alfa',
      x: 'Tienes que contar tu rutina de alfa diaria.',
      x2: 'Bebes 2 tragos por cada término de tiempo que hayas usado («por la mañana», «después»…), y como mínimo un hidalgo.',
      b: [{ l: 'Contar deslices', count: { q: '¿Cuántos términos de tiempo?', min: 0, max: 20, drink: 2, atLeast: 3, more: 1 } }] },
    { s: 'Niños alfa', t: 'Volver a Ser Alfas',
      x: '¿Qué cinco medidas tomarías para que los niños del futuro vuelvan a ser alfas si llegas al poder? El Provocador hace de ultra rapado y aplaude todo lo que suene a mano dura. Consigue que rechace al menos una propuesta por pasarte de rosca. Si te las aplaude todas, vaso de penalti.',
      b: [ok('Rechazó alguna: avanza 1', [{ mv: 1 }]), ok('Aplaudió todas: vaso de penalti', [PEN])] },
    { s: 'Cumplidos', t: 'La Ronda de Cumplidos',
      x: 'Empezando por el Provocador, cada jugador te dice mirándote a los ojos algo bonito y sincero de ti. Tú solo puedes responder cosas que diría el fucking Alejandro Magno (o Jordi Wild). Si das las gracias o devuelves un cumplido, vaso de penalti.', pen: [PEN] },
  ],
  animalista: [
    { s: 'Sin carne', t: 'Mi Vida Sin Carne',
      x: 'Tienes que explicar por qué te sientes mucho mejor desde que dejaste de comer carne, para concienciar a la población.',
      x2: 'Bebes 2 tragos por cada verdura que hayas mencionado, o por cada vez que hayas dicho «verdura», y como mínimo un hidalgo.',
      b: [{ l: 'Contar verduras', count: { q: '¿Cuántas verduras?', min: 0, max: 20, drink: 2, atLeast: 3, more: 1 } }] },
    { s: 'Los furros', t: 'El Incidente de la Fiesta de Furros',
      x: 'La prensa te pilló en una fiesta de furros y ha sido escándalo mundial. Debes explicar qué hacías en aquella velada para no perder a tus votantes y tu familia. Si es convincente, mandas 5 tragos al candidato que crees que dio el chivatazo en la fiesta. Si no, bebes a cuatro patas, digo, cuatro tragos.',
      b: [manda('Convence: manda 5', { drink: 5 }), ok('No convence: bebe 4', [{ drink: 4 }])] },
    { s: 'Candidatos', t: 'Tus Candidatos',
      x: '¿Cuáles serán los candidatos del partido animalista? Desde la cabeza del partido te recomiendan elegir perfiles conocidos, como Bojack Horseman, Dumbo… Elige 5 personajes conocidos y explica por qué son los elegidos. La mesa votará. Si no los aceptan, bebes 4 tragos. Si los aceptan, los mandas.',
      b: [manda('Aceptados: manda 4', { drink: 4 }), ok('Rechazados: bebe 4', [{ drink: 4 }])] },
  ],
};

export const TRAP_POOL_SIZES = Object.fromEntries(Object.entries(TRAPS).map(([k, v]) => [k, v.length]));
