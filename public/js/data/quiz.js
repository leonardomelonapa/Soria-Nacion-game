// Cuestionario para que la mesa defina a cada jugador. 5 pantallas en total:
// en cada una aparecen todos los jugadores y la mesa marca una respuesta por persona.
// Cada respuesta suma un vector en 4 ejes:
//   E económico   (-1 izquierda ... +1 derecha)
//   T valores     (-1 progre ... +1 tradicional)
//   C estilo      (-1 pueblo/currante ... +1 pijo/urbanita)
//   S sentimental (-1 frío ... +1 emocional)
// Después la app asigna a cada jugador el personaje más cercano a su OPUESTO.

export const QUESTIONS = [
  { q: '¿A quién vota?', opts: [
    { l: 'Izquierda', v: { E: -1 } },
    { l: 'Centro', v: { E: 0 } },
    { l: 'Derecha', v: { E: 1 } },
    { l: 'Ni vota', v: { T: 0.3, C: -0.3 } },
  ] },
  { q: '¿Misa o festival?', opts: [
    { l: 'Misa', v: { T: 1 } },
    { l: 'Sofá', v: { S: -0.3 } },
    { l: 'Festival', v: { T: -1 } },
  ] },
  { q: '¿De dónde es, de espíritu?', opts: [
    { l: 'Pueblo', v: { C: -1 } },
    { l: 'Barrio', v: { C: -0.4, E: -0.2 } },
    { l: 'Urbanización', v: { C: 1, E: 0.3 } },
  ] },
  { q: '¿Llora con las películas?', opts: [
    { l: 'A mares', v: { S: 1 } },
    { l: 'A escondidas', v: { S: 0.2 } },
    { l: 'Jamás', v: { S: -1 } },
  ] },
  { q: '¿Qué haría con un millón?', opts: [
    { l: 'Repartirlo', v: { E: -1, S: 0.5 } },
    { l: 'Cripto', v: { E: 1, C: 0.5, S: -0.5 } },
    { l: 'Un búnker', v: { T: 0.5, C: -0.5, S: -0.5 } },
    { l: 'Un retiro espiritual', v: { C: 0.5, S: 1, T: -0.5 } },
  ] },
];

// Perfil de cada personaje en los mismos ejes.
export const PROFILES = {
  patch:   { E: -1,   T: -0.5, C: -0.3, S: 0.3 },
  ivan:    { E: -0.5, T: -1,   C: 0,    S: 1 },
  elisa:   { E: 1,    T: 0.5,  C: 1,    S: -0.3 },
  leo:     { E: 0.5,  T: 1,    C: -0.5, S: 0 },
  pablo:   { E: 1,    T: -0.3, C: 0.7,  S: -1 },
  marcos:  { E: -0.5, T: -1,   C: 0.3,  S: 0.7 },
  edu:     { E: 0.3,  T: 1,    C: 0,    S: 0.3 },
  fermin:  { E: 0.3,  T: 0.5,  C: -1,   S: -0.5 },
  luna:    { E: -0.3, T: -0.7, C: 1,    S: 1 },
  aurelio: { E: 0.5,  T: 0.3,  C: 0,    S: -1 },
  // Progresista pero fría con las personas: le toca a quien es tradicional, de pueblo y muy de su gente.
  animalista: { E: -0.2, T: -0.7, C: 0.3, S: -0.7 },
};
