# Estilo Apple para la web app — diseño

Fecha: 2026-12-03 · Versión objetivo: 0.11.0

## Intención

Bruno quiere probar en esta app el lenguaje visual de Apple que ya usa en otro proyecto, con la guía de la skill `emil:apple-design` (WWDC *Designing Fluid Interfaces* y afines). La app es de uso propio, pero también es replicable (plantilla) y es pieza de portafolio, así que el resultado tiene que verse pulido en celular **y** en laptop.

Se exploraron tres direcciones en un lienzo de bocetos (https://claude.ai/artifact/2EzYzrjghJptoFmMzUgZUU). Bruno eligió la recomendada: **A (oscuro agrupado) con la barra de navegación de C (cápsula de cristal flotante + botón + aparte)**, y delegó el resto de decisiones.

## Objetivos

- Toda la web app (las 9 vistas, los modales y el aviso) adopta el sistema visual nuevo; nada queda con el estilo viejo.
- La navegación es una cápsula translúcida flotante, en celular abajo y en laptop arriba al centro.
- Se siente "iOS": listas agrupadas, títulos grandes, tipografía del sistema con tracking por tamaño, respuesta al presionar y una hoja inferior que se puede arrastrar para cerrar.
- Respeta `prefers-reduced-motion`, `prefers-reduced-transparency` y `prefers-contrast`.

## No objetivos

- Tema claro (dirección B) o un selector de tema.
- Funciones nuevas, cambios de datos, de servidor o de esquema.
- Cambiar los emojis de categorías o ámbitos: los define cada usuario en su hoja.
- El bot de Telegram.

## Anti-objetivos (fracaso aunque funcione)

- Que algo se sienta más lento: animación en cambios de pestaña, filtros o cambio de mes, o esperas antes de responder a un toque.
- Texto poco legible sobre el cristal.
- Romper el uso en laptop o en pantallas medianas (cuadrícula de Inicio a 6 y 2 columnas).
- Agregar dependencias o librerías: todo sigue en HTML/CSS/JS plano de Apps Script.

## Restricciones

- La app es un HtmlService de Apps Script servido dentro de un iframe de Google: `backdrop-filter`, Pointer Events, Web Animations API y `env(safe-area-inset-*)` funcionan; no hay bundler.
- El estilo vive en [src/web/estilos.html](../../../src/web/estilos.html) con variables CSS; el marcado de cada vista se arma en JS con clases ya existentes (`.tarjeta`, `.item`, `.fila-barra`, `.fila-pago`, `.segmento`, `.chip`, `.boton`, `.franja`…). Se reestiliza sobre esas clases y se cambia marcado solo donde hace falta.
- La app de las copias de otros usuarios se actualiza con `npm run deploy`; el cambio es solo visual, sin migración.

## Enfoques considerados

| | Qué es | Trade-off |
|---|---|---|
| **A · Oscuro agrupado** | Negro puro, celdas agrupadas iOS, título grande, + en la barra superior | Cambio menor para quien ya usa la app; conserva el modo oscuro |
| B · Claro tipo Salud | Fondo claro, mosaico 2×2, anillos de presupuesto | Salto grande; obliga a rehacer los gráficos y los colores de todo |
| C · Cristal flotante | Cifra protagonista, barras diarias, cápsula de navegación flotante | Muy moderno, pero cambia la jerarquía de Inicio y pide datos (gasto por día) que hoy no están en la vista |

**Elegido:** A + la navegación de C. Se queda con la estructura actual de Inicio (menos riesgo) y toma de C lo más reconocible de iOS actual.

Navegación en laptop, opciones: cápsula arriba al centro (**elegida**, coherente con el celular, como iPadOS), barra superior actual reestilizada (menos "Apple") o barra lateral tipo Mac (obliga a rehacer el ancho del tablero).

## Decisiones

### 1. Tokens

| Token | Antes | Ahora | Uso |
|---|---|---|---|
| `--fondo` | `#0b0b10` | `#000000` | Fondo de la app |
| `--superficie` | `#17171f` | `#1C1C1E` | Celdas, tarjetas, hoja |
| `--superficie-2` | `#1f1f29` | `#2C2C2E` | Campos, segmento, botón secundario, filas dentro de la hoja |
| `--borde` | `#23232e` | `#38383A` | Separadores (sin borde alrededor de las tarjetas) |
| `--texto` | `#f2f2f7` | `#FFFFFF` | |
| `--texto-2` | `#8b8b99` | `#98989F` | Secundario (≥ 4.5:1 sobre `#1C1C1E`) |
| `--primario` | `#7c5cff` | `#7C5CFF` (se mantiene) | Acento: pestaña activa, botón +, enlaces, foco |
| `--positivo` | `#3ddc97` | `#30D158` | |
| `--alerta` | `#ffb347` | `#FF9F0A` | |
| `--negativo` | `#ff6b6b` | `#FF453A` | |
| `--info` | `#4cc9f0` | `#64D2FF` | |

Radios: celdas y tarjetas 14px, controles 10px, cápsulas 99px. Las tarjetas pierden el borde y el degradado de `.area-resumen`; la separación la da el contraste negro/gris.

Texto sobre `--primario` (botón +, pestaña activa en relleno): blanco; el violeta solo como color de texto cuando pasa 4.5:1 sobre el fondo, si no se usa un violeta más claro (`#A48BFF`) para enlaces.

### 2. Tipografía

Fuente del sistema (`-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", sans-serif`); se quita "Inter". Escala, con tracking negativo en lo grande y 0 en el cuerpo:

| Rol | Tamaño / peso / tracking / interlineado |
|---|---|
| Título grande de vista (h1) | 34px · 700 · −0.025em · 1.1 |
| Cifra principal (`.cifra`) | 44px · 700 · −0.035em · 1.05 (celular 40px) |
| Título de sección (h2) | 22px · 700 · −0.02em |
| KPI | 22px · 600 · −0.015em |
| Cuerpo | celular 17px, laptop 15px · 400 · 0 · 1.4 |
| Secundario | 13–15px |
| Etiqueta de pestaña | 10px · 500 |

Las cifras siguen con `tabular-nums`. Los textos en mayúsculas pequeñas (`.fila-barra.cabeza`) quedan como están.

### 3. Estructura de pantalla y navegación

**Celular (≤ 720px):**
- Se quita la barra superior con la marca. Cada vista abre con su título grande (Inicio: "Hola, <nombre>" si ya existe, si no el nombre de la vista); el selector de mes queda en la fila de arriba del título, con flechas ‹ › en color acento.
- Abajo, fija: una **cápsula de cristal** (`backdrop-filter: blur(28px) saturate(180%)`, fondo semitransparente, borde de 0.5px claro, sombra) con 4 pestañas — Inicio, Movimientos, Presupuestos, Cuentas — con iconos SVG de línea (no emoji) y etiqueta; la activa con una cápsula interna resaltada. A su derecha, un **círculo + de 64px** en `--primario` (reemplaza `#fab`).
- **Ajustes** pasa a un botón circular de icono arriba a la derecha de cada vista.
- Un degradado al pie (de transparente a `--fondo`) detrás de la cápsula, para que el contenido no choque con ella ("scroll edge").
- Respeta `env(safe-area-inset-bottom)`.

**Laptop (> 720px):**
- Arriba, fija y centrada: la misma cápsula con 5 pestañas (Ajustes incluida, sin botón aparte) y el círculo + a su derecha. La marca "Finanzas" a la izquierda, en texto, sin emoji.
- El contenido mantiene `max-width: 1180px` y la cuadrícula actual de Inicio (6 columnas, 2 en ≤ 1000px).

`body.sin-instalar` sigue ocultando toda la navegación.

### 4. Componentes

- **Listas agrupadas:** `.item` deja de ser una tarjeta suelta con borde: los ítems de un mismo día van dentro de un contenedor redondeado `--superficie`, separados por una línea de 0.5px que empieza después del icono (separador insetado). El encabezado de día (`.dia`) queda fuera del grupo, como encabezado de sección.
- **Icono de categoría:** el emoji dentro de un cuadrado de 30px con radio 8px y fondo del color de la categoría al ~25% de opacidad. Lo mismo para cuentas (emoji por tipo) y el 🔁 de recurrentes.
- **Tarjetas** (`.tarjeta`): `--superficie`, sin borde, radio 14px, padding 16px.
- **Franja "por revisar"** (`.franja`): celda agrupada con un cuadrado naranja con campana, texto "N movimientos por revisar" y chevron.
- **Filas de presupuesto y pagos:** se mantienen las columnas actuales (regla de DESIGN.md: el monto junto a su etiqueta); barras de 6px con radio completo; separadores `--borde`.
- **Segmento** (`.segmento`): estilo control segmentado iOS: fondo `--superficie-2`, la opción activa en `#636366` con sombra suave.
- **Botones:** `.boton.primario` pasa a `--primario` con texto blanco (hoy es verde); el verde queda para montos positivos. Secundario `--superficie-2`; peligro igual que hoy con los rojos nuevos.
- **Campos** (`.entrada`): fondo `--superficie-2`, sin borde, radio 10px, alto mínimo 44px; foco con anillo `--primario`.
- **Chips:** fondo `--superficie-2`, activo con fondo `--primario` al 25% y texto blanco.
- **Gráficos** (dona, tendencia, barras): se mantienen; solo toman los colores nuevos de los tokens. La paleta de categorías no cambia (es de los usuarios).
- **Aviso** (`#aviso`): cápsula de cristal centrada sobre la barra de navegación.

### 5. Hoja (modal)

- **Celular:** hoja inferior con radio 14px arriba, un asa de 36×5px y fondo `--superficie`. Al abrirse, el fondo se atenúa (`rgba(0,0,0,.4)`) y `main` retrocede (`scale(.94)`, radio en sus esquinas), como las hojas de iOS.
  - Entra desde abajo con un muelle (amortiguación ~1.0, respuesta 0.35s) y sale por el mismo camino.
  - Se puede **arrastrar desde el asa o la cabecera**: sigue al dedo 1:1 (Pointer Events + `setPointerCapture`, respetando dónde se agarró); hacia arriba resiste (rubber-band); al soltar se proyecta el impulso (`v/1000 · 0.998/(1−0.998)`) y decide cerrar o volver; la animación de salida hereda la velocidad del dedo.
  - Se puede agarrar a medio camino: toda animación parte del valor en pantalla.
  - Los botones de cada formulario quedan donde están hoy (`.acciones` al final); no se mueven a la cabecera.
- **Laptop:** modal centrado; aparece con escala .96→1 y opacidad, sin rebote; el fondo se atenúa sin retroceder.
- Cerrar con toque en el fondo y con Escape, como hoy.

### 6. Movimiento y respuesta

- `:active` en botones, celdas clicables, pestañas y chips: `scale(.97)` en 100ms ease-out, desde el primer toque. Quitar el resaltado azul del toque (`-webkit-tap-highlight-color: transparent`) y la selección de texto en botones.
- Sin animación al cambiar de pestaña, de mes o de filtro (acciones frecuentes).
- El aviso entra subiendo 8px + opacidad (200ms) y sale igual.
- `prefers-reduced-motion: reduce`: la hoja y el modal aparecen con un fundido de 200ms, sin desplazamiento ni escala; `main` no retrocede; el arrastre para cerrar sigue funcionando pero el cierre es un fundido.
- `prefers-reduced-transparency: reduce`: cápsula, aviso y degradado al pie se vuelven sólidos (`--superficie`), sin blur.
- `prefers-contrast: more`: separadores y bordes de cápsula más visibles (`#8E8E93`), texto secundario `#C7C7CC`.

### 7. Documentación y versión

- Reescribir [DESIGN.md](../../../DESIGN.md) con el sistema nuevo (tokens, tipografía, navegación, hoja, movimiento, reglas que se mantienen).
- Actualizar las capturas de `docs/img/` (dashboard-laptop, dashboard-movil, movimientos-movil, presupuestos-movil) con `npm run ui`.
- CHANGELOG 0.11.0 ("Cambiado: nuevo estilo visual…"), `package.json` y `src/core/version.js` a 0.11.0.

## Qué queda a criterio de quien implemente

- El muelle: función propia pequeña (rAF) o Web Animations API con una curva `linear()` que aproxime el muelle; lo importante es poder interrumpirlo y heredar la velocidad.
- Los trazados SVG exactos de los iconos de pestaña (los del lienzo sirven de referencia).
- Ajustes finos de espaciado por vista, siempre en múltiplos de 4px.
- Cómo se reparte el JS nuevo (hoja arrastrable) entre `cliente.html` y un archivo nuevo, si conviene.

## Cómo se verifica

- `npm test` y `npm run lint` siguen pasando.
- Revisión visual con `npm run ui` en 390px, 768px y 1280px de ancho, de las 9 vistas con datos demo, abriendo al menos un modal por vista.
- En un iPhone real: la hoja sigue al dedo, se cierra lanzándola y la cápsula se ve sobre el contenido al hacer scroll.
