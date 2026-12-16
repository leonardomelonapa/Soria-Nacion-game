# Plan de contenido para TikTok (beta navideña)

Identidad visual completa: artifact «Soria Nación» (sistema de diseño) en claude.ai.
Plantilla y exportación de carruseles: `marketing/carruseles/` (`bash marketing/carruseles/exportar.sh`).

## Tres tipos de pieza

| Tipo | Para qué | Cuánto |
|---|---|---|
| **Tu vídeo de presentación** | Poner cara al proyecto y explicar la beta | 1 fijado en el perfil |
| **Carrusel de marca** | Explicar el juego en 6 diapositivas con capturas reales | 1–2 por semana |
| **Carrusel orgánico** | Conversación y etiquetas («Etiqueta a quien…») | 2 por semana |
| **Clips de partidas** | La prueba de que es divertido (lo más importante) | En cuanto juguéis |

Ritmo: 3–4 publicaciones por semana. Toda pieza termina igual: «Beta privada, 50 plazas. Pídenos invitación por mensaje directo y te la mandamos al correo».

## Cómo se invita

Cuando alguien escriba por mensaje directo, responde:

> ¡Genial! Deja aquí tu correo y te mando la invitación: https://soria-nacion.leo2231999.workers.dev/?utm_source=tiktok#invitacion (solo +18)

Así la invitación sale por correo y tienes permiso para escribirle. No hace falta pedir el correo por el chat. El enlace en la biografía de TikTok suele exigir 1.000 seguidores o una cuenta de empresa; hasta entonces, usa el mensaje directo.

## Perfil (en `marketing/perfil/png/`)

- `foto-perfil.png`: la urna enfadada, neutral entre partidos. 1080 × 1080, pensada para el recorte en círculo.
- `banner.png`: 3000 × 1000 (3:1). TikTok no publica medidas oficiales de banner y la opción no aparece en todas las cuentas. Sirve también para otras redes.
- `mosaico-1` a `mosaico-3`: tres imágenes que forman un cartel en la cuadrícula del perfil. Publica primero la 3, luego la 2 y por último la 1, seguidas. Cada publicación nueva las desplaza: fíjalas arriba si quieres conservarlas.

## Carruseles ya hechos (PNG 1080 × 1920 en `marketing/carruseles/png/`)

1. **«Hemos hecho un juego para destrozar amistades»** (`como-1` a `como-6`): gancho, 4 pasos con capturas reales del juego (la mesa decide, el partido opuesto, la Oca, el Provocador) y cierre con la beta.
2. **«¿Qué partido encabezaría tu amigo?»** (`etiqueta-1` a `etiqueta-6`): portada con 9 caretas, 4 diapositivas «Etiqueta a quien…» y cierre. Pensado para que la gente etiquete.
3. **«5 pruebas que van a acabar con tu grupo de amigos»** (`casillas-1` a `casillas-7`). Texto: «La 4 parece fácil hasta que tu amigo te dice algo bonito de verdad. ¿Con quién NO jugarías? #juegosdebeber #planesconamigos»
4. **«Hemos metido el Anotop At en un juego de beber»** (`momentos-1` a `momentos-7`). Texto: «¿Qué momento político falta en el tablero? Los mejores comentarios se estudian en comisión. #politica #humor #anotopat»
5. **«Cómo hacer que tu amigo se salga del papel»** (`provocador-1` a `provocador-6`). Texto: «Reírse vale. Salirse del papel, no. Etiqueta a quien no aguantaría ni un minuto. #juegosdebeber #humor»
6. **«Dime cómo eres y te digo qué partido te toca»** (`opuesto-1` a `opuesto-6`). Texto: «Comenta tus cinco respuestas y te decimos qué partido encabezas: voto, misa o festival, pueblo o urbanización, si lloras con las pelis y qué harías con un millón. #test #humor». Ojo: hay que contestar a la gente; usa el juego para calcularlo.
7. **«Los 5 partidos que se sientan en tu cena de Navidad»** (`navidad-1` a `navidad-7`). Texto: «¿Quién falta en esta mesa? Etiqueta con cariño. #navidad #cenadenavidad #familia». Publícalo antes del 24 de diciembre.

8. **«Hemos desmontado 6 partidos. Todos esconden algo»** (`secretos-1` a `secretos-7`): despiece de los personajes con su pieza oculta. Texto: «¿Cuál te ha dolido más? Y tú, ¿qué escondes? Etiqueta a quien va de una cosa y lleva otra en la mochila. #humor #politica #juegosdemesa»
9. **«Hemos desmontado el tablero que independiza Soria»** (`tablero-1` a `tablero-7`): despiece de las 40 casillas por tipos, la ficha y la recta final. Texto: «40 casillas y ni una para descansar. ¿En cuál caería tu grupo? #juegosdemesa #soria #humor»
10. **«Seis piezas para que alguien se salga del papel»** (`carta-1` a `carta-7`): despiece de una carta trampa real, la de la Ceremonia del Cacao. Texto: «La pieza 5 no se enseña hasta que el reto ha terminado. Etiqueta a quien perdería la voz zen en diez segundos. #juegosdemesa #planesconamigos #humor»

Orden propuesto: navidad, secretos, opuesto, tablero, momentos, carta, provocador, casillas. Los tres despieces van separados para que no parezcan el mismo carrusel. `secretos` va el primero de ellos porque se entiende sin conocer el juego; `carta` va justo antes de `provocador`, que explica el mismo papel con más ejemplos.

Si cambian `board.js`, `traps.js` o los dibujos de `characters.js`, vuelve a exportar los despieces y revísalos: los números de casilla, las cantidades y el texto de la carta salen de ahí, pero las etiquetas y los pies están escritos a mano.

## Ideas para los siguientes

- **Notas del móvil (orgánico puro)**: capturas de notas tipo «Cosas que ha dicho Carlos siendo cabeza de lista de Soria Slow», con la marca solo en la última.
- **«Nos tocó…»**: foto real de cada amigo con su careta de partido sujeta delante de la cara (imprimid las caretas del sistema de diseño).
- **Momentos virales**: repetir el formato de `momentos` cuando haya un meme político nuevo.

## Guion de tu vídeo de presentación (30–45 s)

Grábalo en vertical, con buena luz y la cara cerca. Si puedes, con el juego abierto en el móvil y amigos de fondo.

1. **Gancho (0–3 s).** «He hecho un juego de beber en el que tus amigos te convierten en el político que más odias.»
2. **Quién eres (3–8 s).** «Soy [nombre], de [ciudad], y llevo meses montando esto con mi grupo de amigos.»
3. **Cómo funciona (8–25 s).** «Tus amigos responden cinco preguntas sobre ti y la app te pone al frente del partido que menos te pega: Soria Primero, Primero los Perros, Soria.ai… Es una Oca de 40 casillas con el Falcon, la moción de censura y el Anotop At. Y la regla es una: puedes reírte, pero no salirte del papel.»
4. **Prueba (25–35 s).** Corte de 3–5 segundos de una partida real: alguien intentando aguantar el papel mientras el Provocador le revienta.
5. **Llamada (35–45 s).** «Abrimos una beta privada para 50 personas estas Navidades. Escríbeme por privado y te mando la invitación al correo. Solo mayores de 18.»

Texto en pantalla: «Beta privada · 50 plazas». Fija el vídeo en el perfil.

## Normas rápidas

- Formato 1080 × 1920. Libres: 150 px arriba, 420 px abajo, 140 px a la derecha.
- Nombra el momento, no a la persona. Nada de tragedias ni vida privada.
- Sin género al etiquetar: «A quien…», no «Al que…».
- Que se vea la actuación y la risa, no a gente bebiendo mucho. «Solo +18 · Bebe con cabeza» en el cierre.
