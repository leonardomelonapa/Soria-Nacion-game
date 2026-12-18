# Estado del proyecto

Documento compartido por los agentes (`.claude/agents/`). Cada agente lo lee al empezar y, al terminar, añade una línea al **Registro** y actualiza **Pendiente** si toca. El coordinador lo mantiene ordenado.

## Fase actual

Beta privada navideña: 50 personas (unas 10–12 mesas) por invitación manual (se pide en la web o por TikTok y se envía por correo), más lista de espera para la apertura. Objetivo: medir si gusta, si se repite y si se pagaría (ver «Decisiones»).

## Decisiones tomadas

- Juego: Oca de 40 casillas; toda casilla que mueve exige prueba; se castiga salirse del papel, no la risa (salvo tres trampas marcadas); Provocador en las trampas; gobierno en la 39 y Referéndum final en la 40.
- Personajes: 11 partidos sin género («cabeza de lista de…»), caretas neutras. La mesa asigna el partido opuesto con 5 preguntas.
- Plataforma: web primero (Cloudflare Worker + D1), tiendas solo si hay tracción. Sin cuentas: invitación por código, juego desbloqueado en el móvil.
- Monetización prevista (no construida): primera partida gratis y pago único de 5,99 € para seguir (3,99 € para la lista de espera). En la beta se mide la intención de pago en la encuesta del final.
- Marketing: orgánico (TikTok no admite anuncios políticos). Carruseles de marca y orgánicos, clips de partidas y vídeo de presentación.
- Marca: sistema de diseño «Soria Nación» en claude.ai (https://claude.ai/artifact/76xv32ZbamnqfYWG1YNLQb).

## Pendiente

- [x] Datos reales en `public/js/site-config.js`: cuenta de TikTok, correo de contacto y responsable.
- [x] Base de datos D1 (datos en la UE) creada y web publicada en https://sorianacion.com (la dirección antigua *.workers.dev sigue funcionando).
- [ ] Mezclar la PR #1 en `main` cuando esté revisada.
- [x] Intención de pago: se pregunta en la encuesta del final (sustituye al botón en «Revancha»).
- [x] Encuesta y petición de invitación por correo publicadas (migración 0002 aplicada).
- [x] Dominio propio: sorianacion.com, conectado el 16-12-2026.
- [ ] Correo propio (p. ej. hola@sorianacion.com) y envío automático de invitaciones.
- [ ] Revisión legal de la política de privacidad antes de abrir al público.
- [ ] Vídeo de presentación (lo graba el fundador; guion en `marketing/plan-tiktok.md`).
- [ ] Grabar partidas reales para clips.

## Registro

- 2026-12-13 · V2 del juego, cuestionario, partidos sin género, beta con invitaciones y lista de espera, identidad visual, carruseles y revisión de layouts (PR #1).
- 2026-12-14 · Datos reales de TikTok, contacto y responsable en `site-config.js` (landing, privacidad y juego los leen de ahí).
- 2026-12-14 · Web publicada en https://soria-nacion.leo2231999.workers.dev con D1 remota en la UE; enlaces de invitación corregidos en `scripts/admin.js`. Probadas en real la lista de espera, las invitaciones y los eventos (datos de prueba borrados).
- 2026-12-14 · Encuesta al terminar la partida, petición de invitación con correo, invitaciones por Gmail (`solicitudes`, `invitar`, `encuestas`) y privacidad actualizada. Las revanchas ya cuentan como partida nueva en `npm run beta`. Foto de perfil, banner, mosaico y cinco carruseles más. Probado en local.
- 2026-12-16 · Repaso de casillas con los textos del fundador: 17 casillas, 29 trampas y las pruebas de escaño. Mecánicas nuevas (repartir, contar, letra pequeña, efectos por rondas), final en dos pasos (39 y 40) y fuera el calabozo y la sobremesa como pozo. Simulado con 4 jugadores: 7,0 rondas (antes 7,4) y 24 tragos por persona (antes 9). Carruseles actualizados. Sin publicar.
- 2026-12-16 · Decisiones del fundador: textos de trampas tal como los escribió, sin tope de tragos por persona, tres trampas castigan la risa y la 21 se llama «La Sobremesa». Simulado: 7,1 rondas y unos 28 tragos por persona (4 jugadores). Sin publicar.
- 2026-12-16 · Flujo de invitación repasado: el correo lleva enlace al mini test (`/encuesta/?code=…`, funciona en cualquier móvil) y `npm run invitaciones` enseña quién ha jugado y a quién le falta el test. Publicado en la web junto con las casillas nuevas, la encuesta y la petición por correo.
- 2026-12-16 · Tres carruseles de despiece (`secretos`, `tablero`, `carta`), 21 PNG y textos en `marketing/plan-tiktok.md`. Sin publicar en redes.
- 2026-12-16 · El carné de Soria.ai pasa a decir «Carné sindical», sin siglas, en el juego y en `secretos-4`.
- 2026-12-16 · Dominio sorianacion.com conectado (www redirige con `wrangler.www.jsonc`); enlaces de invitación, test y TikTok actualizados. La dirección antigua sigue activa.
- 2026-12-16 · Lema nuevo («Ahora sí que empieza la fiesta de la democracia») en landing, portada del juego, banner y mosaico. Despieces interactivos de tres partidos y del tablero en la landing (`public/js/despiece.js`); tablero debajo de la invitación. Publicado.
- 2026-12-16 · Cuatro casillas de ejemplo en la landing, dentro de «Cómo se juega» (4, 6, 31 y 34). Texto de portada con la historia (2035, España ha petado). Publicado.
- 2026-12-16 · Arreglado el formulario de invitación: un dibujo con id «tt» pisaba el campo de TikTok y ninguna petición salía («Sin conexión»). Nuevo `test/ids.test.js` que lo vigila. Quitado el campo de TikTok del formulario. Publicado.
- 2026-12-16 · Landing: cada cabeza centrada en su círculo, en la portada y en «11 partidos», con encuadre cuadrado medido por personaje (`ENCUADRE` en `public/index.html`). Comprobado con capturas a 390 y 1440. Publicado.
- 2026-12-16 · Auditoría de seguridad y arreglos: límites de peticiones por IP, códigos de 8 caracteres, correos estrictos, encuestas y eventos solo con invitación válida, cabeceras de protección, fuentes propias (sin Google), privacidad ampliada, `npm run borrar`, `invitar` por número y `npm start` cerrado a este ordenador. Migración 0003 y `test/worker.test.js`. Publicado.
- 2026-12-18 · Aviso por correo al fundador en cada solicitud nueva de invitación (binding `AVISOS` de Cloudflare Email, solo a la dirección de `wrangler.jsonc`; no avisa si el correo ya estaba). Test en `test/worker.test.js`. Falta: activar Email Sending en sorianacion.com y verificar el Gmail de destino.
- 2026-12-18 · Invitación por correo en HTML con la marca (cabecera, código tipo papeleta, botón, «Cómo va», mini test y firma «Just for fun · hecho con amor»): `scripts/invitacion.js`, imágenes en `public/email/` (se regeneran con `bash marketing/email/exportar.sh`). `npm run invitar` abre una vista previa que copia el correo con su diseño y abre Gmail; se pega y se envía. Test en `test/invitacion.test.js`. Publicado.
- 2026-12-18 · Test del final: la pregunta de 5,99 € pasa a «¿Cuánto pagaríais por la versión completa?» (versión más variada y personalizable, 10 % para organizaciones de adicciones), cifra libre o «No lo sé», sin precios de referencia. Migración 0004 (`amount_cents`); `npm run encuestas` da media, mediana y tramos. Invitación: foto jugando + mención + enlace = próximas versiones abiertas. Publicado.
- 2026-12-18 · Revisión en vertical (390×844 y 360×640): la barra de abajo crece si su contenido no cabe (`fitBar`), así «Siguiente» ya no se corta en móviles pequeños con efectos activos; cara más pequeña en pantallas bajas. Publicado.
- 2026-12-18 · Auditoría como atacante: sin archivos internos expuestos, API sin lecturas (solo escribe y no revela si un correo existe), rechaza otras webs, inyección SQL y cuerpos enormes; límite de peticiones aproximado (pasan ~60% en ráfaga, aceptable: códigos de 25^8). Repo público sin datos de solicitantes. Riesgos abiertos: spam de solicitudes sin Turnstile (llenaría la bandeja de avisos), usuario «leo2231999» en la dirección *.workers.dev, acceso total vía cuentas de Cloudflare/Gmail/GitHub (2FA) y archivos en este PC.
- 2026-12-18 · Anti-bots activo en producción (Turnstile, widget «Soria Nación», secreto TURNSTILE_SECRET en el Worker). Probado: solicitudes sin verificar o con código falso se rechazan. Story de Instagram «Así llega tu invitación» en `marketing/stories/png/`.
- 2026-12-18 · Auditoría de diseño del juego con ejemplos visuales (captura actual frente a maqueta de la propuesta) en `docs/auditoria-diseno/index.html`: barra del turno en móvil, texto para leer en voz alta, cartas en la tele, botones elegidos y desactivados, cuestionario y reparto, tablero y dado, detalles. Sin cambios en el juego.
- 2026-12-18 · Cambios de la auditoría de diseño en el juego (rama `auditoria-diseno-juego`, sin publicar): barra del turno compacta sin menú, marcador ni «Ha bebido»; trampas con etiqueta «Actúa X · provoca Y»; botones de varias salidas con el mismo peso; «Volver» siempre a la izquierda; motivo visible bajo los botones desactivados; cuestionario en rejilla; reparto con cifras grandes; guion suave en las casillas; zoom por columnas enteras y dado más grande en vertical; misma cabecera en cartas y ventanas de casilla.
- 2026-12-18 · Móvil: en las cartas el dibujo ocupa el espacio libre (ya no queda hueco sobre los botones); en el tablero, las casillas con alguien parado ocultan el nombre y muestran las fichas más grandes. Rama `auditoria-diseno-juego`, sin publicar.
- 2026-12-18 · Espaciado común en cartas y ventanas: margen lateral `--gx` y tres huecos verticales `--s1/--s2/--s3`, fluidos según la pantalla (más aire en móviles altos, más justo en horizontal bajo); zonas seguras del móvil (`viewport-fit=cover`); reparto en la tele en columnas anchas, sin nombres cortados. Rama `auditoria-diseno-juego`, sin publicar.
- 2026-12-18 · Sistema de espaciado y anatomía de cards, modales y casillas en `docs/design-system/espaciado.md`: escala `--gx/--gy/--s0–--s3/--pad` con mínimos y topes, `--tap` 44/48 px, zonas seguras, tokens de casilla en em; inventario de 81 reglas por migrar (10 cards, 4 modales, 7 casillas, 60 resto). Solo se ha tocado el bloque de tokens; sin cambio visual. Rama `auditoria-diseno-juego`, sin publicar.
- 2026-12-18 · Espaciado aplicado a cards, ventanas, casillas, tablero y barra del turno según `docs/design-system/espaciado.md` (las 5 decisiones validadas); título de cabecera unificado con `--fs-h2`; en móviles pequeños el dibujo cede sitio al texto y dos salidas caben lado a lado. Pendiente: migrar el resto de pantallas. Rama `auditoria-diseno-juego`, sin publicar.
- 2026-12-18 · Espaciado migrado en todo el juego (portada, configuración, cuestionario, intro, presentación, dado, final, avisos e invitación): todos los huecos salen de los tokens; solo quedan las excepciones documentadas. Rama `auditoria-diseno-juego`, sin publicar.
- 2026-12-18 · Entorno de prueba: Worker `soria-nacion-staging` en https://soria-nacion-staging.leo2231999.workers.dev con su propia D1 (`soria-nacion-staging`), sin correo ni Turnstile; código de invitación propio, guardado solo en la D1 de pruebas (no en el repo; se consulta con `wrangler d1 execute soria-nacion-staging --remote --env staging`). Se publica con `npm run deploy:staging`. Desplegada ahí la rama `auditoria-diseno-juego`; producción sin tocar.
- 2026-12-18 · Repaso de cartas una a una (`docs/repaso-cartas.md`): en las trampas actúa siempre quien cae y provoca quien encabeza el partido; quien falla una prueba bebe como mínimo 3 (test nuevo); letra pequeña en La sobremesa y Hacienda; El maletín, Alianzas y Niños alfa con botones propios (eran juicios de la mesa, no salirse del papel); textos y botones alineados (Partygate, Anotop At, Yo nunca). En pruebas, sin publicar.
- 2026-12-18 · Dado con director (`engine.js`: `dieWeights`/`rollDie`): pocos jugadores tiran algo más bajo, menos casillas de salto y repartidas, se evita repetir casillas y el final llega reñido. Simulador `npm run simular` (2 jugadores: de 8,3 a 10,9 rondas; final con el segundo a ≤6 casillas: de 36–62 % a 76–91 %). Casilla 32: «Los JJOO de Madrid». En pruebas, sin publicar.
- 2026-12-18 · Publicado en producción (sorianacion.com) desde `auditoria-diseno-juego` (4aac2c0): diseño, espaciado, repaso de cartas, dado con director y cabeceras. Sin migraciones nuevas. PR #2 abierto hacia `v2-tablero-oca`.
