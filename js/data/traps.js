// Reserva de trampas por personaje. Al empezar la partida, la app reparte las
// 12 casillas trampa entre los personajes que juegan y elige textos de aquí.
// Regla: reírse está permitido. Lo que se castiga es SALIRSE DEL PAPEL
// (hablar como tú, defender lo contrario a tu personaje o abandonar el reto).
// El Provocador (lo nombra la app) intenta sacarte del personaje.
// pen = castigo para quien actúa si se sale del papel.
import { PEN, HID } from './board.js';

export const TRAPS = {
  patch: [
    { s: 'El chalet', t: 'El Chalet con Piscina',
      x: 'El Provocador te enseña tu chalet con piscina y jardín (imaginario). Tienes 20 segundos para defender que no es casta, sino «una vivienda digna con jardín colectivizable». Si admites que es un casoplón, vaso de penalti.', pen: [PEN] },
    { s: 'Carlismo', t: 'Homenaje al Carlismo Tradicional',
      x: 'Los carlistas sacan las boinas delante de ti. Grita con asco que eso es fascismo feudal mientras el Provocador canta «Dios, Patria y Rey». Si te unes al canto o le das la razón, vaso de penalti.', pen: [PEN] },
    { s: 'Expropiación', t: 'Exprópiese el Bar',
      x: 'Anuncia la colectivización del bar donde estáis: las cañas pasan a ser del pueblo. El Provocador, como dueño, te pide que pagues la ronda. Si pagas, defiendes la propiedad privada o dices «hombre, visto así…», hidalgo.', pen: [HID] },
  ],
  ivan: [
    { s: 'Micromachismos', t: 'El Taller de Micromachismos',
      x: 'Tienes 30 segundos para sermonear al Provocador, usando la «e» de compañere, por su postura opresora al sentarse. Si se te escapa un «bro», un «tío» o le das la razón, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Privilegios', t: 'Llorando por Mis Privilegios',
      x: 'Llora en público durante 20 segundos por tus privilegios masculinos. Mientras, el Provocador te habla del partido de anoche. Si entras al trapo con el fútbol, hidalgo.', pen: [HID] },
    { s: 'Barbacoa', t: 'La Barbacoa Heteropatriarcal',
      x: 'Barbacoa de colegas. Escandalízate por la masculinidad tóxica de la parrilla mientras el Provocador te ofrece un chorizo imaginario. Si te lo comes con gusto o sueltas un «qué buena pinta», bebes 3 y retrocedes 1.', pen: [{ drink: 3 }, { mv: -1 }] },
  ],
  elisa: [
    { s: 'Casino Amistad', t: 'La Gala del Casino Amistad',
      x: 'Papa en la boca, meñique arriba: propón privatizar el monte Valonsadero soltando tres «o sea, súper fuerte». El Provocador te pregunta de qué barrio eres. Si te sale la vena de barrio, retrocedes 2 y bebes 3.', pen: [{ mv: -2 }, { drink: 3 }] },
    { s: 'IBEX en ICADE', t: 'Reunión con el IBEX en ICADE',
      x: 'Exige que los jornaleros del torrezno tributen al 70 % y las grandes empresas al 0 %. El Provocador te recuerda lo que cuesta el alquiler. Si defiendes a la clase trabajadora, retrocedes 3 y bebes 3.', pen: [{ mv: -3 }, { drink: 3 }] },
    { s: 'Sindicato', t: 'Sindicalismo contra Élite',
      x: 'El Provocador hace de sindicalista y exige quemar los bancos. Tú le respondes durante 30 segundos que los pobres deberían trabajar 14 horas y dar las gracias. Si le das la razón en algo, hidalgo y retrocedes 2.', pen: [HID, { mv: -2 }] },
  ],
  leo: [
    { s: 'Manifestación', t: 'La Manifestación Ultranacionalista',
      x: '¡Arriba Soria! Ponte en pie y da un mitin exigiendo la pureza soriana absoluta. Mientras, el Provocador te hace fotos con la peor cara posible. Si paras para posar o pides ver la foto, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Mano dura', t: 'La Cacería Callejera',
      x: 'Exige mano dura, golpea la mesa con una botella vacía y grita consignas con cara de psicópata. El Provocador te pide que le expliques la Agenda 2030 con calma. Si te ablandas o le das un argumento sensato, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Braveheart', t: 'El Braveheart del Duero',
      x: 'Arenga épica de 15 segundos: Soria contra Valladolid, con la cara pintada imaginaria. El Provocador te interrumpe preguntando si en Valladolid se tapea bien. Si reconoces algo bueno de Valladolid, vaso de penalti.', pen: [PEN] },
    { s: 'La calva', t: 'Rutina de Calva Coreana',
      x: 'El Provocador te pregunta, con muchísimo interés, cómo consigues esa calva tan brillante. Explica que es pura disciplina militar y no diez pasos de skincare coreano. Si le recomiendas un producto o le pides su crema, bebes 4.', pen: [{ drink: 4 }] },
  ],
  pablo: [
    { s: 'Privatización', t: 'La Privatización Algorítmica',
      x: 'Haz un pitch caminando por la sala para sustituir a los médicos de Soria por una IA de pago. El Provocador te cuenta que su abuela está en lista de espera. Si muestras empatía o defiendes lo público, vaso de penalti.', pen: [PEN] },
    { s: 'Vigilancia', t: 'El Contrato de Vigilancia Masiva',
      x: 'Te ofrecen mil millones por poner cámaras en cada casa de Soria. Acepta frotándote las manos y explica por qué la privacidad es de perdedores. El Provocador te pide tu contraseña. Si te entra la moral, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Metaverso', t: 'Todos al Metaverso',
      x: 'Defiende que el ser humano da asco y que el futuro es vivir en el Metaverso con gafas de realidad virtual. El Provocador te ofrece un torrezno de verdad. Si lo prefieres al Metaverso, bebes 3 y retrocedes 1.', pen: [{ drink: 3 }, { mv: -1 }] },
  ],
  marcos: [
    { s: 'Guardia Foral', t: 'El Desfile de la Guardia Foral',
      x: 'Exige que los soldados desfilen con purpurina porque hay exceso de testosterona. El Provocador tararea un himno. Si te cuadras o te emocionas con la bandera, bebes 3 y retrocedes 2.', pen: [{ drink: 3 }, { mv: -2 }] },
    { s: 'Sorie', t: 'Bienvenides a Sorie',
      x: 'Celebra llorando de emoción que Soria cambie su nombre a «Sorie». El Provocador te pide tu opinión sincera. Si dices «esto es una gilipollez» o algo parecido, vaso de penalti.', pen: [PEN] },
    { s: 'Todes', t: 'El Lenguaje Inclusivo Obligatorio',
      x: 'Cuéntale al Provocador tu fin de semana durante 30 segundos con todo en «e»: «le amigue, todes, nosotres». Si se te escapa una sola «o» o «a» de género, bebes 3.', pen: [{ drink: 3 }] },
  ],
  edu: [
    { s: 'El maletín', t: 'El Registro del Maletín',
      x: 'La policía abre tu equipaje y saca un arnés de cuero y unas fustas. Santíguate y jura que es un soporte lumbar. El Provocador te pregunta cómo se ajusta. Si demuestras saber usarlo, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Tinder', t: 'Tinder Soriano',
      x: 'El Provocador te lee la proposición más sucia que se le ocurra. Contesta únicamente: «Mi cuerpo es un templo del Señor». Si le sigues el rollo, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Recórcholis', t: '¡Recórcholis!',
      x: 'El Provocador te reta a soltar tres palabrotas. Tú respondes con «¡cáspita!», «¡recórcholis!» y un padrenuestro abreviado. Si sueltas una sola palabrota de verdad, vaso de penalti.', pen: [PEN] },
  ],
  fermin: [
    { s: 'Simulacro', t: 'El Simulacro Nuclear de Golmayo',
      x: 'Suena la alarma antiaérea. Tienes 30 segundos para convertir la mesa en un búnker y explicar el protocolo: quién vigila, quién raciona las latas y a quién os coméis primero. El Provocador dice que no pasa nada. Si le crees o te relajas, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Apagón', t: 'El Gran Apagón de Soria',
      x: 'Se va la luz en toda la provincia y por fin llega tu momento. Linterna del móvil en la frente: reparte 5 tragos de racionamiento explicando por qué cada uno merece sobrevivir. Si el Provocador te convence de que vuelve la luz, vaso de penalti.', pen: [PEN] },
    { s: 'Fabada', t: 'La Lata de Fabada como Moneda',
      x: 'Declara la lata de fabada moneda oficial de Soria e intenta comprarle algo al Provocador pagando con latas imaginarias. Si acabas aceptando pagar con dinero de verdad, bebes 3.', pen: [{ drink: 3 }] },
  ],
  luna: [
    { s: 'Cacao', t: 'La Ceremonia del Cacao en la Laguna Negra',
      x: 'Guía a la mesa en una meditación de un minuto con voz susurrante, dando gracias a la Pachamama soriana. Al terminar, cobra 90 euros por cabeza. El Provocador te pregunta si aceptas Bizum. Si pierdes la voz zen, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Mercado eco', t: 'El Mercado Ecológico',
      x: 'Vende al Provocador una servilleta usada como «paño artesanal de lino soriano, de proximidad». Precio de salida: 300 euros y 30 segundos. Si bajas de 300, vaso de penalti.', pen: [PEN] },
    { s: 'Kombucha', t: 'Soria, Santuario Slow',
      x: 'Explica al Provocador por qué hay que cambiar los torreznos por kombucha y los bares por retiros de silencio. Él te ofrece una caña. Si la aceptas con alegría, bebes 3 y retrocedes 1.', pen: [{ drink: 3 }, { mv: -1 }] },
  ],
  aurelio: [
    { s: 'Ducha fría', t: 'La Ducha Fría de las 4:30',
      x: 'Explica tu rutina de alto rendimiento: madrugón a las 4:30, ducha helada y cero emociones. Mientras, el Provocador te cuenta el final de película más triste que conozca. Si se te nota la emoción, bebes 4.', pen: [{ drink: 4 }] },
    { s: 'Cita a ciegas', t: 'La Cita a Ciegas en la Dehesa',
      x: 'El Provocador te ha invitado a una cita y te pregunta qué sientes. Contesta solo con frases de Marco Aurelio, o con lo que tú creas que dijo. Si te ablandas o dices «yo también», vaso de penalti.', pen: [PEN] },
    { s: 'Cumplidos', t: 'La Ronda de Cumplidos',
      x: 'Empezando por el Provocador, cada jugador te dice mirándote a los ojos algo bonito y sincero de ti. Tú solo puedes responder «Irrelevante. Memento mori.» Si das las gracias, devuelves un cumplido o se te escapa un «ay, qué mono», vaso de penalti.', pen: [PEN] },
  ],
};

TRAPS.animalista = [
  { s: 'Ley Anti-Caza', t: 'La Ley Anti-Caza',
    x: 'Da un discurso lleno de emoción exigiendo fundir todas las escopetas de Soria y dar DNI a los jabalíes. El Provocador te enseña sus fotos de caza imaginarias. Si se te escapa un «hombre, el jabalí en salsa…», vaso de penalti.', pen: [PEN] },
  { s: 'El incendio', t: 'El Incendio del Edificio',
    x: 'Arde un edificio: dentro hay una abuela y un hámster. El Provocador te pregunta a quién salvas. Tienes 20 segundos para defender el rescate del hámster. Si dudas o hablas de la abuela con cariño, vaso de penalti.', pen: [PEN] },
  { s: 'El torrezno', t: 'El Funeral del Torrezno',
    x: 'El Provocador te describe un torrezno de Soria recién hecho, crujiente y humeante. Tú exiges para el cerdo un funeral de Estado con minuto de silencio. Si se te hace la boca agua o dices «uno no hace daño», bebes 4.', pen: [{ drink: 4 }] },
];

export const TRAP_POOL_SIZES = Object.fromEntries(Object.entries(TRAPS).map(([k, v]) => [k, v.length]));
