# Soria Nación: notas para Claude

Juego web estático (HTML + módulos ES, sin build ni dependencias). Se publica tal cual.

## Reglas de diseño (no romperlas sin hablarlo)
- **Presupuesto de reglas:** 1 regla de oro (reírse vale, salirse del papel no) + 3 tipos de casilla (Oca dorada, trampa de color, reto blanco). Nada que la mesa tenga que recordar.
- Toda casilla se resuelve **en el mismo turno**. Máximo **un** efecto persistente a la vez (`note`).
- Las casillas de Oca (`k:'oca'`) se resuelven solas con `auto`, sin botones.
- Las trampas castigan **salirse del papel**, nunca la risa. Siempre nombran al **Provocador**. Hay un test que lo vigila.
- Momentos políticos: se nombra el momento, no a la persona. Nada de tragedias, acusaciones sexuales, terrorismo ni burlas a la vida privada. Equilibrio entre partidos.
- Duración objetivo: 30–45 min con 4 jugadores. Antes de cambiar saltos o tiradas extra, simula (ver historial: los escaños con salto dejaban la partida en 5 rondas).

## Flujo
- `npm test` tras cualquier cambio en `js/engine.js` o `js/data/`.
- Prueba de humo en navegador: `npm start` y abrir `test/e2e/autoplay.html?players=4&games=3` (o Chrome headless con `--dump-dom`; ver cabecera del archivo). Para capturas de móvil usa `&w=390&h=844`: Chrome sin ventana no baja de ~500 px de ancho.
- Para diseñar casillas nuevas usa la skill `disenar-casillas`.
