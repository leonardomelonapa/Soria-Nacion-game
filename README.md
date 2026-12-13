# Soria Nación

Juego de beber tipo Oca sobre política española. Tus amigos te ponen al frente del partido que es **justo lo contrario de ti**, y toda la partida juegas como su cabeza de lista. Reírse está permitido; salirse del papel, no.

Se juega en un solo móvil o en la tele, pasándolo de mano en mano. De 2 a 10 jugadores, unos 30–45 minutos con 4.

## Probarlo en local

Hace falta Node 18 o superior y Wrangler (`npm i -g wrangler`).

```
npm run dev      # web + API + base de datos local en http://localhost:8787
npm start        # solo archivos estáticos (rápido; el juego con ?dev=1 se salta la invitación)
npm test         # tests del motor y de los datos
```

## Beta privada

- La web pública (`/`) es la landing con la **lista de espera**.
- El juego (`/jugar/`) pide un **código de invitación** y confirmar +18. Una invitación vale para una mesa (5 móviles por defecto).
- Cuando alguien te pida acceso por TikTok:

```
npm run invitar -- @usuario          # crea el código y te da el mensaje listo para pegar
npm run invitaciones                 # quién ha entrado y cuántos usos lleva cada código
npm run revocar -- SORIA-XXXX        # anula un código
npm run lista-espera                 # cuenta los apuntados y exporta un CSV (exports/, fuera de git)
npm run beta                         # partidas empezadas/terminadas, duración y mesas que repiten
```

Añade `--local` a cualquiera de ellos para usar la base de datos de `npm run dev`.
Los datos públicos (cuenta de TikTok, correo de contacto, responsable) están en `public/js/site-config.js`.

## Publicar

```
wrangler login                        # una vez
npm run deploy                        # aplica las migraciones de la base de datos y publica
```

## Estructura

| Ruta | Qué hay |
|---|---|
| `public/js/data/board.js` | Las 40 casillas (Oca, retos de mesa, Referéndum) y constantes del tablero |
| `public/js/data/traps.js` | Reserva de trampas por personaje (3 por cabeza) |
| `public/js/data/characters.js` | Los 11 partidos (arquetipos) y sus caretas |
| `public/js/data/intro.js` | Diapositivas de introducción |
| `public/js/data/quiz.js` | Las 5 preguntas de la mesa y el perfil de cada partido |
| `public/index.html` | Landing con lista de espera |
| `public/jugar/index.html` | El juego |
| `public/js/site-config.js` | Cuenta de TikTok, contacto y responsable |
| `worker/index.js` | API: lista de espera, invitaciones y eventos anónimos |
| `migrations/` | Tablas de la base de datos D1 |
| `scripts/admin.js` | Comandos de la beta (invitar, lista de espera…) |
| `public/js/engine.js` | Reglas puras, sin DOM: efectos, turnos, pozo, cárcel, reparto de trampas |
| `public/js/app.js` | Interfaz: pantallas, cámara del tablero y botones |
| `test/engine.test.js` | Tests (`npm test`) |
| `test/e2e/autoplay.html` | Juega partidas solas en el navegador para detectar errores |
| `docs/momentos-virales.md` | Momentos usados y reserva para próximas temporadas |

Para cambiar textos del juego solo hace falta tocar `public/js/data/`.
