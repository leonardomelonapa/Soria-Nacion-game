---
name: disenar-casillas
description: Diseñar, reescribir o auditar casillas, trampas y retos de Soria Nación (js/data/board.js y js/data/traps.js). Úsala al crear contenido nuevo, preparar una temporada de momentos virales o revisar el tono y el equilibrio de tragos.
---

# Diseñar casillas de Soria Nación

## Tipos de casilla
- **Oca** (`k:'oca'`, dorada): regla clásica de la Oca con disfraz político. Si te mueve a otra casilla, exige una prueba rápida (10–20 s, la mesa juzga); si no mueve, puede resolverse sola con `auto`. Las pruebas de escaño están en `PRUEBAS_ESCANO`.
- **Trampa** (`traps.js`; `pen` para el castigo normal, `b` para botones propios, `x2` para la letra pequeña): reto de actuación para un personaje concreto. Actúa ese personaje; el **Provocador** intenta sacarle del papel.
- **Reto** (`k:'reto'`, blanca): juega toda la mesa. Máximo 3 botones.

## Checklist de cada casilla
1. ¿Se entiende leyéndola una vez en voz alta? Máximo ~60 palabras.
2. ¿Se resuelve en este turno? Nada de reglas que duren varias rondas (salvo un único `note`).
3. Trampas: el castigo es por **salirse del papel** (hablar como tu Yo Real, defender lo contrario, abandonar el reto). Nunca «si te ríes».
4. Trampas: la app nombra siempre al Provocador. Si el texto lo menciona, di qué hace para tentar al personaje.
5. ¿Hay algo físico o verbal que hacer (gesto, discurso, objeto)? Es lo que se graba y se comparte.
6. Momento político: se nombra el momento, no a la persona. Sin tragedias, acusaciones sexuales, terrorismo ni vida privada.
7. Equilibrio: castigos habituales 2–4 tragos. Hidalgo = 3, vaso de penalti = 4. Movimientos ±1 a ±3.
8. Equilibrio político: alterna de qué lado cae la broma.

## Formato
Mira los ejemplos de `js/data/board.js` y `js/data/traps.js`. Efectos disponibles en `applyEffects` (`js/engine.js`).

## Antes de terminar
`npm test` (comprueba posiciones, textos y que la risa solo se castigue en las trampas con `risa: 1`).
