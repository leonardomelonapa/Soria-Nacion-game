# Soria Nación

Juego de beber tipo Oca sobre política española. Tus amigos te ponen al frente del partido que es **justo lo contrario de ti**, y toda la partida juegas como su cabeza de lista. Reírse está permitido; salirse del papel, no.

Se juega en un solo móvil o en la tele, pasándolo de mano en mano. De 2 a 10 jugadores, unos 30–45 minutos con 4.

## Probarlo en local

Hace falta Node 18 o superior.

```
npm start        # http://localhost:8080 (o PORT=8137 npm start si el puerto está ocupado)
npm test         # tests del motor y de los datos
```

Abrir `index.html` con doble clic no funciona: el juego usa módulos ES y necesita un servidor.

## Estructura

| Ruta | Qué hay |
|---|---|
| `js/data/board.js` | Las 40 casillas (Oca, retos de mesa, Referéndum) y constantes del tablero |
| `js/data/traps.js` | Reserva de trampas por personaje (3 por cabeza) |
| `js/data/characters.js` | Los 11 partidos (arquetipos) y sus caretas |
| `js/data/intro.js` | Diapositivas de introducción |
| `js/data/quiz.js` | Las 5 preguntas de la mesa y el perfil de cada partido |
| `js/engine.js` | Reglas puras, sin DOM: efectos, turnos, pozo, cárcel, reparto de trampas |
| `js/app.js` | Interfaz: pantallas, cámara del tablero y botones |
| `test/engine.test.js` | Tests (`npm test`) |
| `test/e2e/autoplay.html` | Juega partidas solas en el navegador para detectar errores |
| `docs/momentos-virales.md` | Momentos usados y reserva para próximas temporadas |

Para cambiar textos solo hace falta tocar `js/data/`.
