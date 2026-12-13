# Estado del proyecto

Documento compartido por los agentes (`.claude/agents/`). Cada agente lo lee al empezar y, al terminar, añade una línea al **Registro** y actualiza **Pendiente** si toca. El coordinador lo mantiene ordenado.

## Fase actual

Beta privada navideña: 50 personas (unas 10–12 mesas) por invitación manual vía TikTok, más lista de espera para la apertura. Objetivo: medir si gusta, si se repite y si se pagaría (ver «Decisiones»).

## Decisiones tomadas

- Juego: Oca de 40 casillas; toda casilla que mueve exige prueba; se castiga salirse del papel, no la risa; Provocador en las trampas.
- Personajes: 11 partidos sin género («cabeza de lista de…»), caretas neutras. La mesa asigna el partido opuesto con 5 preguntas.
- Plataforma: web primero (Cloudflare Worker + D1), tiendas solo si hay tracción. Sin cuentas: invitación por código, juego desbloqueado en el móvil.
- Monetización prevista (no construida): primera partida gratis y pago único de 5,99 € para seguir (3,99 € para la lista de espera). En la beta se medirá la intención de pago con un botón en «Revancha» sin cobrar.
- Marketing: orgánico (TikTok no admite anuncios políticos). Carruseles de marca y orgánicos, clips de partidas y vídeo de presentación.
- Marca: sistema de diseño «Soria Nación» en claude.ai (https://claude.ai/artifact/76xv32ZbamnqfYWG1YNLQb).

## Pendiente

- [x] Datos reales en `public/js/site-config.js`: cuenta de TikTok, correo de contacto y responsable.
- [x] Base de datos D1 (datos en la UE) creada y web publicada en https://soria-nacion.leo2231999.workers.dev.
- [ ] Mezclar la PR #1 en `main` cuando esté revisada.
- [ ] Botón de intención de pago en «Revancha» (producto + plataforma).
- [ ] Dominio propio (opcional para la beta).
- [ ] Revisión legal de la política de privacidad antes de abrir al público.
- [ ] Vídeo de presentación (lo graba el fundador; guion en `marketing/plan-tiktok.md`).
- [ ] Grabar partidas reales para clips.

## Registro

- 2026-12-13 · V2 del juego, cuestionario, partidos sin género, beta con invitaciones y lista de espera, identidad visual, carruseles y revisión de layouts (PR #1).
- 2026-12-14 · Datos reales de TikTok, contacto y responsable en `site-config.js` (landing, privacidad y juego los leen de ahí).
- 2026-12-14 · Web publicada en https://soria-nacion.leo2231999.workers.dev con D1 remota en la UE; enlaces de invitación corregidos en `scripts/admin.js`. Probadas en real la lista de espera, las invitaciones y los eventos (datos de prueba borrados).
