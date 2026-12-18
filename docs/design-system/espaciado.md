# Espaciado y anatomía de las cards

Sistema de espaciado del juego (`public/css/styles.css`, bloque `#sn` del principio). Una sola regla de fondo: **ningún hueco se escribe en px ni con `calc(… var(--u))` dentro de un componente; se usa un token**. Si falta un token, se añade aquí y en el bloque, no en la pantalla.

## 1. Escala

Los tokens salen de dos unidades fluidas: `--gx` (margen lateral) y `--gy` (unidad vertical). Todos tienen mínimo y máximo, así que nada se cierra en un móvil pequeño ni se dispara en la tele.

| Token | Para qué | Fórmula | Mín. | Máx. |
|---|---|---|---|---|
| `--gx` | Margen lateral: del borde de la card o pantalla al contenido. Hueco entre columnas grandes (dibujo / texto). | horizontal: `3.4 × --w` · vertical: `5 × --w` | 18 (vert. 16) | 72 (vert. 28) |
| `--gy` | Unidad vertical. No se usa directa: se usa `--s2`. | horizontal: `2.4 × --u` · vertical: `2 × --h` · corto: 10 | 10 | 28 |
| `--s0` | Dentro de un grupo: etiqueta ↔ título, icono ↔ texto, renglones de una lista. | `0.3 × --gy` | 4 | 8 |
| `--s1` | Entre hermanos de un mismo grupo: botones de una fila, opciones, fichas de una rejilla de números, renglones de `.lines`. | `0.6 × --gy` | 8 | 16 |
| `--s2` | Entre componentes: picks, tiles, párrafos de la card, relleno de cabecera y de la fila de acciones. | `--gy` | 10 | 28 |
| `--s3` | Entre bloques: relleno del cuerpo, cabecera ↔ contenido, borde inferior de la fila de acciones. | `1.4 × --gy` · corto: 14 | 14 | 40 |
| `--pad` | Relleno interno de un componente con borde (pick, tile, qrow). | `0.7 × --gy` | 10 | 20 |
| `--tap` / `--tap-main` | Altura mínima de cualquier cosa tocable / del botón principal. | fijo | 44 / 48 | — |
| `--safe-t/r/b/l` | Zonas seguras (notch, barra de inicio). Ya las consume `#sn-app`: **no sumarlas otra vez** dentro. | `env(safe-area-inset-*)` | 0 | — |
| `--cell-pad` / `--cell-gap` | Relleno y hueco dentro de una casilla. En `em`: crecen con la casilla y con el zoom. | `.3em` / `.15em` | — | — |
| `--board-gap` / `--board-pad` | Hueco entre casillas / borde del tablero (px del plano del tablero, antes del zoom). | 6 / 8 | — | — |

Valores reales en las pantallas objetivo (px, redondeados):

| Pantalla | Contexto | `--gx` | `--s0` | `--s1` | `--s2` | `--s3` | `--pad` |
|---|---|---|---|---|---|---|---|
| 360×640 | vertical | 18 | 4 | 8 | 13 | 18 | 10 |
| 390×844 | vertical | 20 | 5 | 10 | 17 | 24 | 12 |
| 430×932 | vertical | 22 | 6 | 11 | 19 | 26 | 13 |
| 844×390 | horizontal corto | 29 | 4 | 8 | 10 | 14 | 10 |
| 1440×900 | portátil | 49 | 5 | 10 | 16 | 22 | 11 |
| 1920×1080 | tele | 65 | 6 | 13 | 21 | 30 | 15 |

Contextos: vertical = `#sn.is-portrait` (alto > ancho × 1,1); corto = `#sn.is-short` (alto ≤ 420); horizontal y tele = base.

## 2. Mínimos obligatorios

1. **Margen al borde de pantalla**: `--gx` (≥ 16 px en vertical, ≥ 18 px en horizontal) **más** la zona segura, que ya pone `#sn-app`. Ningún texto ni botón más cerca. En vertical arriba/abajo: `--s3` en modales (`.ov`), la cabecera y la fila de acciones en las cards.
2. **Hueco entre componentes hermanos**: `--s2` (≥ 10 px). Entre piezas de un mismo grupo (botones, opciones): `--s1` (≥ 8 px). Por debajo de 8 px solo dentro de un grupo (`--s0`, ≥ 4 px) o dentro de una casilla.
3. **Relleno interno de un componente con borde**: `--pad` (≥ 10 px) en los dos ejes. Las piezas de texto (botón, etiqueta `.banner`, pie `.cap`, nota `.nt`) llevan relleno en `em`, que escala con su letra: está permitido.
4. **Separación entre botones**: `--s1` (≥ 8 px), en horizontal y entre filas.
5. **Área táctil**: `--tap` (44 px) para todo lo tocable; `--tap-main` (48 px) para el botón principal de cada pantalla. Se cumple con `min-height`, nunca encogiendo el relleno.
6. **Zonas seguras**: `viewport-fit=cover` + `#sn-app` con `env(safe-area-inset-*)`. Lo que esté posicionado contra el borde (toast, barra) se coloca dentro de `#sn-app`, nunca contra `#sn`.
7. **Excepción permitida**: los márgenes que dejan sitio a una sombra dura (p. ej. `.art` `margin:0 6px 7px 0`, `.pbody` `padding:2px 6px 6px 2px`). Se comentan en el CSS.

## 3. Anatomía

Las tres piezas comparten estructura: **cabecera / cuerpo / acciones**, con los mismos tokens. Si una no tiene alguna parte, la que queda conserva sus huecos.

### Card (`shell()` → `.sc-card`)

```
┌ .hdr ─────────────── padding: --s2 --gx · gap: --s2 · fondo --sheet · ola abajo (.wb)
│ (.no)  .ht → .eyebrow  ↕ --s0  h2
├ .main ────────────── padding: --s3 --gx
│ horizontal: .art │ --gx │ .txt         vertical: .art ↕ --s3 .txt
│ .txt: párrafos, .banner, .lines separados por --s2 (renglones de .lines: --s1)
├ .acts ────────────── padding: --s2 --gx --s3 · gap: --s1 · fondo --paper2 · ola arriba (.wave)
│ .why (fila entera)
│ [secundario]  [alternativa] [alternativa]  [principal]
└
```

- El relleno del cuerpo lo pone siempre `.main`, también en `.noart`. Hoy `.noart` lo deja a 0 y cada contenido (`.picks`) se lo pone; al migrar, pasarlo a `.main.noart` para que cualquier contenido nuevo herede el margen.
- Hueco visible cabecera → contenido: `--s3` (lo marca la ola).

### Modal (`.ov` > `.card`)

```
.ov ─────────────────── padding: --s3 --gx (el modal nunca toca el borde)
┌ .card ─ ancho min(980px, 100%) · alto máx. 100 %
│ .hdr   padding: --s2 --gx · gap: --s2 · (.no) .ht → .eyebrow ↕ --s0 h2   (igual que la card)
│ .sheet padding: --s1 --gx --s3 · gap: --s1 (secciones h3: --s2 por encima)
│ .acts  igual que la card, mismas reglas de botones
└
```

- La cabecera del modal no lleva ola, así que su cuerpo arranca a `--s1`: hueco visible ≈ `--s2 + --s1`, que equivale a `--s3`.
- `.picks` dentro de un modal lleva el mismo relleno que en una card.

### Casilla (`.cell`)

```
┌ .st ─ padding: --cell-pad --cell-pad 0 · gap: --cell-gap
│ .num                .avs (caras con trampa, hueco --cell-gap)
├ .lab ─ padding: 0 --cell-pad · centrado, máx. 3 renglones
├ .toks ─ gap: --cell-gap · fichas de quien está en la casilla
└
```

- Con alguien parado (`.occ`) desaparece `.lab` y las fichas ocupan el cuerpo; los huecos no cambian.
- Tablero: `gap: --board-gap`, `padding: --board-pad`. En la vista general cada casilla mide ≥ 44 px de ancho en pantalla.

## 4. Fila de acciones

- **Orden** (izquierda → derecha): secundario `.ink` (Volver, Atrás, Cancelar, Saltar) siempre a la izquierda; después las alternativas; el principal al final, a la derecha.
- **Peso**: como mucho **un** principal por fila (`.gold`, o `.fraud` si es castigo). Las alternativas de un mismo desenlace (`.out`: «Superada» / «No la superó») tienen el mismo peso y ancho, de favorable a desfavorable. El secundario va a su tamaño natural, sin sombra.
- **Un solo botón**: en vertical ocupa todo el ancho (al alcance del pulgar); en horizontal y tele, a la derecha, con ancho mínimo `min(100%, 340px)`.
- **Máximo tres botones**. Si hay más opciones, son contenido (`.picks`), no acciones.
- **`.why`**: una sola frase, encima de los botones, ocupando la fila entera, en `--ink2`. Solo aparece si hay un botón desactivado y dice qué falta («Elige quién se ha salido»). Sin iconos, sin colores de alerta, sin contadores añadidos. El botón desactivado se queda en su sitio.
- Card y modal usan **las mismas reglas** (hoy están duplicadas y difieren: ver inventario).

## 5. Inventario de reglas que no cumplen

> **Estado (2026-12-18):** migradas cards, modales, casillas y tablero, y la barra del turno. Decisiones validadas por el usuario: barra a `--gx`; tablero a 12 px del borde (`--board-pad`) como excepción; cuerpo del modal desde `--s1`; el margen de las cards sin dibujo lo pone `.main.noart` (`.picks` ya no tiene margen propio); eyebrow–título a `--s0`; título de cards y ventanas con el mismo tamaño (`--fs-h2`). Después se migró también todo el «Resto» (portada, configuración, cuestionario, intro, presentación, dado, final, avisos, invitación y alturas de botón con `--tap`/`--tap-main`). Solo quedan valores fijos en las excepciones: `.rmark` (alineación óptica), `.sc-present .pbody`, `.sc-card .art` y `.picks` (hueco para sombras y foco).

Líneas de `public/css/styles.css` en la rama `auditoria-diseno-juego` (tras añadir los tokens). Prioridad: cards → modales → casillas → resto.

### Cards (10)

| Línea | Regla | Hoy | Cambiar por |
|---|---|---|---|
| 237 | `.sc-card .ht` | `gap:calc(.3 * var(--u))` | `gap:var(--s0)` |
| 239 | `.sc-card .main` | `gap:calc(var(--gx) * .9)` | `gap:var(--gx)` |
| 240 | `.sc-card .main.noart` | `padding:0` | `padding:var(--s3) var(--gx)` y quitar el relleno de `.picks` (271) dentro de `.main` |
| 249 | `.sc-card .alt` | `padding-top:calc(1.2 * var(--u))` | `padding-top:var(--s2)` |
| 250 | `.lines` | `gap:calc(1.1 * var(--u))` | `gap:var(--s1)` |
| 256 | `.sc-card .drow` | `gap:12px` | `gap:var(--s1)` |
| 272 | `.pick` | `gap:10px; padding:8px 10px` (8 < mínimo) | `gap:var(--s1); padding:var(--pad)` |
| 277 | `.pick .gr` | `gap:8px` | `gap:var(--s1)` |
| 334 | `.ctl` | `gap:6px` | `gap:var(--s1)` |
| 335 | `.ctl .btn` | `min-height:44px; min-width:44px` | `var(--tap)` |

### Modales (4)

| Línea | Regla | Hoy | Cambiar por |
|---|---|---|---|
| 327–328 | `.card .acts .btn` | `flex:1 1 160px`, sin las reglas de botón único | Unir con 260–264: `:is(.sc-card,.card) .acts …` |
| 329 | `.card .hdr .ht` | `gap:2px` (≠ card) | `gap:var(--s0)` (misma regla que 237) |
| 331 | `.sheet h3` | `margin-top:.4em` | `margin-top:var(--s1)` (sección = `--s1` + `--s1` ≈ `--s2`) |
| 333 | `.sheet ul` | `gap:4px` | `gap:var(--s0)` |

### Casillas y tablero (7)

| Línea | Regla | Hoy | Cambiar por |
|---|---|---|---|
| 121 | `#sn-cam` | `left:4px; top:4px` | dejar a 0 y que el margen lo ponga solo `--board-pad` |
| 122 | `.board` | `gap:6px; padding:8px` | `var(--board-gap)` / `var(--board-pad)` |
| 127 | `.cell .st` | `gap:2px; padding:.2em .4em 0` | `gap:var(--cell-gap); padding:var(--cell-pad) var(--cell-pad) 0` |
| 129 | `.cell .avs` | `gap:2px` | `var(--cell-gap)` |
| 131 | `.cell .lab` | `padding:0 .3em` | `padding:0 var(--cell-pad)` |
| 133 | `.cell .toks` | `gap:1px; padding:1px 1px 2px` | `gap:var(--cell-gap); padding:0 var(--cell-gap) var(--cell-gap)` |
| 139 | `.cell.occ .toks` | `gap:2px` | `var(--cell-gap)` |

### Resto (60)

- **Barra del turno** (4): 157 `.bar .r1` `gap:8px 14px; padding:6px 12px` → `gap:var(--s1) var(--s2); padding:var(--s0) var(--gx)`; 158 `.bar .who` y 160 `.bar .go` `gap:10px` → `--s1`; 165 `.bar .nts` `gap:8px; padding:6px 12px 4px` → `gap:var(--s1); padding:var(--s0) var(--gx)`. Hoy la barra arranca a 12 px del borde y las cards a `--gx`: no alinean. (164 `.bar .cta` `min-height` 46 px < `--tap-main`.)
- **Botones** (2): 53 `.btn` `min-height:48px` → `var(--tap-main)`; 61 `.btn.sm` `44px` → `var(--tap)`.
- **Cuestionario** (5): 359 `.qrows` `16px` → `--s2`; 360 `.qrow` `gap:8px 14px; padding:10px 12px` → `gap:var(--s1) var(--s2); padding:var(--pad)`; 365 `.qrow .opts` `8px` → `--s1`; 368 `.qrow .opts .btn` `44px` → `--tap`; 370 `#sn.is-portrait .qrow` `6px` → `--s1`.
- **Configuración y revelación** (8): 101, 104, 105, 107, 108, 117, 356, 384 (`10px 20px`, `10px … 22px`, `12px 18px`, `22px 18px`, `8px 10px`, `44px`, `14px`, `14px`) → `--s2` entre bloques, `--s1` dentro, `--pad` en `.tile`, `--s3` abajo del scroll.
- **Portada** (12): 75, 76, 79, 80, 81, 82, 86, 89, 93, 96, 97, 98 → `.title` con `padding:var(--s2) var(--gx) var(--s3)`; huecos `--s1`/`--s2`/`--gx`.
- **Intro, presentación y dado** (16): 180, 181, 184, 185, 186, 188, 191, 195, 196, 198, 203, 204 (`2px 6px 6px 2px` es sombra: excepción), 213, 214, 217, 219 → filas `--s2`, columnas `--gx`, navegación `--s1`, botones `--tap-main`.
- **Variantes en vertical** (6): 289, 291, 292, 297, 312, 316 (`calc(… var(--h))`, `10px`, `6px 0`) → los mismos tokens; el contexto ya lo resuelve el bloque `#sn.is-portrait`.
- **Final** (3): 337 `.win` `padding:… max(18px,calc(4.4 * var(--w)))` → `var(--gy) var(--gx)`; 338, 342 → `--s2`/`--s1`.
- **Avisos** (2): 170 `.splash`, 347 `.toast` `top:14px` → `top:var(--s2)`.
- **Invitación** (2): 376 `16px` → `--s2`; 379 `margin-top:22px` → `--s3`.

## 6. Fuera de este documento

- Tipografía: mismo criterio (h1/h2/h3 y cifras por tokens). Hoy `.sc-card h2` (238) y `.card .hdr h2` (324) tienen tamaños distintos para la misma cabecera; se unifica en el documento de tipografía.
- `.sw input` (73) mide 30 px, pero el área táctil es la etiqueta `.sw` entera: cumple si la etiqueta mide ≥ 44 px.
