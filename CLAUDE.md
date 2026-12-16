# Soria Nación: notas para Claude

Juego web estático (HTML + módulos ES, sin build ni dependencias) servido por un Worker de Cloudflare (`wrangler.jsonc`): `public/` se publica tal cual y `worker/index.js` atiende `/api/*` (peticiones de invitación, códigos, eventos de partida sin nombres, encuesta final) con D1. Beta privada por invitación: ver README.

## Reglas de diseño (no romperlas sin hablarlo)
- **Presupuesto de reglas:** 1 regla de oro (reírse vale, salirse del papel no) + 3 tipos de casilla (Oca dorada, trampa de color, reto blanco). Nada que la mesa tenga que recordar.
- Toda casilla se resuelve **en el mismo turno**. Máximo **un** efecto persistente a la vez (`note`): puede durar varias rondas (`rounds`) o minutos (`mins`), y la app lo recuerda con un botón para cuando pillan a alguien (`caught`). Si una carta reparte o multiplica tragos, usa `deal`/`count` para que la app los apunte (sin tope por persona, decisión del fundador).
- **Toda casilla que te lleva a otra casilla exige una prueba** (botones «superada / no superada»). Hacia delante: si no la superas, te quedas. Hacia atrás: la prueba sirve para librarte. Solo pueden resolverse solas con `auto` las casillas sin salto (ahora no hay ninguna). Hay un test que lo vigila.
- Las trampas castigan **salirse del papel**, nunca la risa, salvo las marcadas con `risa: 1` (máximo 3, decisión del fundador). Hay un test que lo vigila. La app nombra siempre al **Provocador**; el texto puede hablar también de «el de tu derecha» o «alguien de prensa».
- **Sin género:** los personajes son **partidos** («Ana, cabeza de lista de Soria Primero») y los dibujos son caretas sin rasgos de género (ni labios pintados, ni melenas, ni pendientes, ni barba). Los textos se dirigen a quien juega sin adjetivos con género («con asco», no «asqueado»).
- Momentos políticos: se nombra el momento, no a la persona. Nada de tragedias, acusaciones sexuales, terrorismo ni burlas a la vida privada. Equilibrio entre partidos.
- **Final:** en la 39 se para siempre y se forma gobierno; en el turno siguiente, Referéndum final en la 40. La partida acaba tanto si la mesa vota sí como si vota no.
- Duración objetivo: 30–45 min con 4 jugadores (~7–8 rondas). Antes de cambiar saltos o tiradas extra, simula: los escaños con salto libre dejaban la partida en 5 rondas; con prueba (~50 % de éxito) quedan unas 7 (simulado el 16-12-2026).

## Equipo de agentes
- `.claude/agents/`: **coordinador** (revisa y prioriza), **producto** (juego, UX/UI), **plataforma** (Worker, D1, invitaciones, landing, despliegue) y **marketing** (redes, carruseles, go-to-market).
- Estado compartido en `docs/estado.md`: léelo al empezar y añade una línea al Registro al terminar.

## Flujo
- `npm test` tras cualquier cambio en `public/js/engine.js` o `public/js/data/`.
- `npm run dev` para probar la API y la base de datos en local. El juego nunca envía nombres de jugadores al servidor.
- Prueba de humo en navegador: `npm start` y abrir `test/e2e/autoplay.html?players=4&games=3` (usa `/jugar/?dev=1`, que en localhost se salta la invitación) (o Chrome headless con `--dump-dom`; ver cabecera del archivo). Para capturas de móvil usa `&w=390&h=844`: Chrome sin ventana no baja de ~500 px de ancho.
- Para diseñar casillas nuevas usa la skill `disenar-casillas`.
