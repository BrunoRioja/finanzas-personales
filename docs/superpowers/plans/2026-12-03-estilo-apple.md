# Estilo Apple · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pasar toda la web app al estilo Apple elegido (dirección A + cápsula de navegación de C), con hoja inferior arrastrable, sin tocar datos ni servidor.

**Architecture:** El estilo vive en `src/web/estilos.html` (variables CSS); se reemplazan los tokens y se reestilizan las clases existentes. La navegación se rehace en `Index.html` con iconos SVG que pinta `cliente.html`. La física de la hoja (proyección, rubber-band, muelle) va en un include nuevo `src/web/hoja.html` con funciones puras probadas en Node; el cableado de gestos usa Pointer Events y `requestAnimationFrame`.

**Tech Stack:** Google Apps Script HtmlService, HTML/CSS/JS plano (sin librerías), `node --test`, ESLint, Chrome sin cabeza vía `tests/ui/ver.js`.

**Spec:** [docs/superpowers/specs/2026-12-03-estilo-apple-design.md](../specs/2026-12-03-estilo-apple-design.md)

## Global Constraints

- Sin dependencias nuevas ni bundler; todo el JS de cliente dentro de `<script>` en archivos `.html` incluidos con `incluir_('web/<nombre>')`.
- Tokens: `--fondo #000000`, `--superficie #1C1C1E`, `--superficie-2 #2C2C2E`, `--borde #38383A`, `--texto #FFFFFF`, `--texto-2 #98989F`, `--primario #7C5CFF`, `--positivo #30D158`, `--alerta #FF9F0A`, `--negativo #FF453A`, `--info #64D2FF`. Radios: tarjetas/celdas 14px, controles 10px, cápsulas 99px.
- Fuente: `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", sans-serif` (sin "Inter").
- Breakpoints existentes: celular `max-width: 720px`, mediano `max-width: 1000px`.
- La paleta de categorías y los emojis de categorías/ámbitos no cambian.
- No animar cambios de pestaña, de mes ni de filtro.
- Todo texto visible en español; cifras con `tabular-nums` (`.num`).
- Trabajar en la rama `estilo-apple`. Commits con prefijo convencional en español y la línea `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Revisión visual: `node tests/ui/ver.js "<js>" vista <captura.png> <ancho>` (ancho 390 → Chrome usa ventana de 500px y angosta el body; las media queries de celular aplican igual).

## Review Focus

1. **Modal reabierto mientras se cierra** (guardar un movimiento abre otro modal, o "Dividir" desde el formulario): el contenido nuevo debe quedar visible; la animación de salida vieja no puede borrarlo. → prueba en Task 4.
2. **Formulario largo dentro de la hoja**: hacer scroll dentro del formulario no debe arrastrar la hoja; solo el asa y la cabecera arrastran. → prueba en Task 4.
3. **Laptop angosta (721–1000px)**: marca + cápsula de 5 pestañas + botón + caben sin scroll horizontal. → prueba en Task 2.
4. **Sin instalar (asistente)**: no se ven cápsula, botón + ni botón Ajustes. → prueba en Task 2.
5. **Nombre largo en "Hola, <nombre>"** en celular: el título se parte en líneas y no se monta sobre el botón Ajustes ni el selector de mes. → prueba en Task 2.

---

### Task 1: Tokens, tipografía y componentes base

**Files:**
- Modify: `src/web/estilos.html` (`:root`, base, Tarjetas, Listas, Formularios, Por revisar, aviso, media queries)
- Create: `tests/web.js` (ayudante para leer archivos de `src/web`)
- Create: `tests/web-estilos.test.js`

**Interfaces:**
- Produces: `tests/web.js` exporta `leerWeb(nombre: string): string` (texto de `src/web/<nombre>.html`) y `scriptDe(nombre: string, globales?: object): object` (ejecuta los `<script>` del archivo en un `vm` con `globales` y devuelve el contexto). Las Tasks 2–4 lo usan.
- Produces: variables CSS de Global Constraints, y además `--cristal: rgba(40, 40, 52, 0.62)` y `--separador-cristal: rgba(255, 255, 255, 0.18)` (las usan Task 2 y Task 4).

- [ ] **Step 1: Crear la rama**

Run: `git checkout -b estilo-apple`

- [ ] **Step 2: Escribir las pruebas que fallan** en `tests/web-estilos.test.js`

```js
const { leerWeb } = require('./web');
test('tokens nuevos', () => {
  const css = leerWeb('estilos');
  for (const [k, v] of Object.entries({ fondo: '#000000', superficie: '#1C1C1E', 'superficie-2': '#2C2C2E', borde: '#38383A',
    texto: '#FFFFFF', 'texto-2': '#98989F', primario: '#7C5CFF', positivo: '#30D158', alerta: '#FF9F0A', negativo: '#FF453A', info: '#64D2FF' }))
    assert.match(css, new RegExp('--' + k + ':\\s*' + v + '\\b', 'i'));
});
test('sin colores del estilo viejo en src/web', () => {
  // superficies viejas y los rgba de los acentos viejos (salvo la paleta de categorías, que vive en los datos)
  const viejos = ['#0b0b10', '#17171f', '#1f1f29', '#23232e', '#8b8b99', 'rgba(255, 179, 71', 'rgba(61, 220, 151', 'rgba(255, 107, 107', 'Inter'];
  for (const archivo of fs.readdirSync(WEB).filter(f => f.endsWith('.html')))
    for (const v of viejos) assert.ok(!leerWeb(archivo.replace('.html', '')).includes(v), archivo + ' contiene ' + v);
});
test('accesibilidad de movimiento, transparencia y contraste', () => {
  const css = leerWeb('estilos');
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /prefers-reduced-transparency:\s*reduce/);
  assert.match(css, /prefers-contrast:\s*more/);
  assert.match(css, /-webkit-tap-highlight-color:\s*transparent/);
});
```

- [ ] **Step 3: Correr y ver que falla**

Run: `node --test tests/web-estilos.test.js`
Expected: FAIL (`--fondo` no es `#000000`; módulo `./web` no existe).

- [ ] **Step 4: Crear `tests/web.js`** con `leerWeb` y `scriptDe` (extrae el contenido de cada `<script>…</script>` del archivo y lo corre con `vm.runInContext` en un contexto creado desde `globales`).

- [ ] **Step 5: Reestilizar `estilos.html`** según la spec §1, §2, §4 y §6:
  - Tokens nuevos; los rgba de acentos pasan a `color-mix(in srgb, var(--<token>) N%, transparent)` con el mismo porcentaje que tenían.
  - Tipografía: escala de la spec §2 (h1 34/700/−0.025em/1.1; `.cifra` 44px −0.035em, 40px en celular; h2 y `.titulo-modal` 22/700/−0.02em; `.kpi` 22/600/−0.015em; cuerpo 17px en celular y 15px en laptop, interlineado 1.4).
  - `.tarjeta` sin borde, radio 14px; `.area-resumen` sin degradado.
  - `.boton.primario` fondo `--primario`, texto `#FFFFFF`; `.entrada` fondo `--superficie-2`, sin borde, `min-height: 44px`; foco `outline: 2px solid var(--primario)`.
  - `.segmento` fondo `--superficie-2`, `button.activo` fondo `#636366` con `box-shadow: 0 3px 8px rgba(0,0,0,.25)`.
  - `.chip.activo` fondo `color-mix(in srgb, var(--primario) 25%, transparent)`, sin borde de color.
  - `.franja`: celda `--superficie` sin borde (el marcado nuevo llega en Task 3).
  - `#aviso`: cápsula de cristal (`background: var(--cristal)`, `backdrop-filter: blur(28px) saturate(180%)`, borde 0.5px `--separador-cristal`, radio 99px); entra con `translateY(8px)`→0 y opacidad en 200ms (animación con `@keyframes` en `#aviso:not([hidden])`).
  - Presión: `button, .item, .fila-prestamo, .abrir-fijo, .chip, .pestana { transition: transform 100ms ease-out }` y `:active { transform: scale(.97) }`; `-webkit-tap-highlight-color: transparent` en `html`; `user-select: none` en `button`.
  - `prefers-reduced-motion: reduce`: sin `transform` en `:active` ni en el aviso. `prefers-reduced-transparency: reduce`: `#aviso` (y en Task 2 la cápsula) con fondo `--superficie` y `backdrop-filter: none`. `prefers-contrast: more`: `--borde: #8E8E93; --texto-2: #C7C7CC; --separador-cristal: #8E8E93`.

- [ ] **Step 6: Correr las pruebas y el lint**

Run: `npm test && npm run lint`
Expected: todo PASS, sin errores de lint.

- [ ] **Step 7: Revisión visual**

Run: `node tests/ui/ver.js "" vista c:/tmp/t1-inicio-390.png 390` y `node tests/ui/ver.js "" vista c:/tmp/t1-inicio-1280.png 1280`
Expected: `"error": null`; en la captura, fondo negro, tarjetas `#1C1C1E` sin borde, cifra grande con tracking apretado.

- [ ] **Step 8: Commit**

```bash
git add src/web/estilos.html tests/web.js tests/web-estilos.test.js docs/superpowers/specs/2026-12-03-estilo-apple-design.md docs/superpowers/plans/2026-12-03-estilo-apple.md
git commit -m "feat(web): tokens, tipografía y componentes base al estilo Apple"
```

---

### Task 2: Navegación en cápsula, botón + y Ajustes

**Files:**
- Modify: `src/web/Index.html` (header `.barra`, `nav.barra-movil`, `#fab`)
- Modify: `src/web/cliente.html` (`iniciar`, nuevo `ICONOS` y `pintarIconos`)
- Modify: `src/web/estilos.html` (Navegación, `.cabecera`, `.mes`, media query celular)
- Create: `tests/web-navegacion.test.js`

**Interfaces:**
- Consumes: `leerWeb`, `scriptDe` (Task 1); `--cristal`, `--separador-cristal`.
- Produces: `ICONOS: { inicio, movimientos, presupuestos, cuentas, ajustes, mas, campana, chevron }` — cada valor un string `<svg …>` de 24×24, trazo `currentColor`, `stroke-width 2`, `aria-hidden="true"`. `pintarIconos(raiz?: Element): void` reemplaza el contenido de cada `[data-icono="<clave>"]` por `ICONOS[clave]`. Task 3 usa `ICONOS.campana` y `ICONOS.chevron`.
- Produces: el botón + tiene la clase `boton-mas` (ya no existe `#fab`); hay uno en `.barra` y otro en `.barra-movil`. El botón Ajustes de celular es `#boton-ajustes` con `data-vista="ajustes"`.

- [ ] **Step 1: Escribir las pruebas que fallan** en `tests/web-navegacion.test.js`

```js
test('la navegación no usa emojis y tiene iconos SVG', () => {
  const html = leerWeb('Index');
  assert.ok(!/\p{Extended_Pictographic}/u.test(html.match(/<header[\s\S]*?<\/nav>\s*<button[^>]*boton-mas[\s\S]*?<\/button>/)?.[0] || html));
  for (const v of ['inicio', 'movimientos', 'presupuestos', 'cuentas', 'ajustes']) assert.match(html, new RegExp('data-icono="' + v + '"'));
  assert.ok(!html.includes('id="fab"'));
  assert.equal((html.match(/class="[^"]*boton-mas/g) || []).length, 2);
});
test('la cápsula de celular tiene 4 pestañas y Ajustes va aparte', () => {
  const movil = leerWeb('Index').match(/<nav class="barra-movil[\s\S]*?<\/nav>/)[0];
  assert.equal((movil.match(/data-vista=/g) || []).length, 4);
  assert.ok(!movil.includes('data-vista="ajustes"'));
  assert.match(leerWeb('Index'), /id="boton-ajustes"[^>]*data-vista="ajustes"|data-vista="ajustes"[^>]*id="boton-ajustes"/);
});
test('ICONOS y pintarIconos', () => {
  const ctx = scriptDe('cliente', { document: { addEventListener() {} } });
  for (const k of ['inicio', 'movimientos', 'presupuestos', 'cuentas', 'ajustes', 'mas', 'campana', 'chevron'])
    assert.match(ctx.ICONOS[k], /^<svg[^>]*aria-hidden="true"/);
  const el = { dataset: { icono: 'mas' }, innerHTML: '' };
  ctx.pintarIconos({ querySelectorAll: () => [el] });
  assert.equal(el.innerHTML, ctx.ICONOS.mas);
});
test('sin instalar se esconde toda la navegación', () => {
  const css = leerWeb('estilos');
  for (const sel of ['.capsula', '.boton-mas', '#boton-ajustes']) assert.match(css, new RegExp('body\\.sin-instalar[^{]*' + sel.replace('.', '\\.')));
});
```

- [ ] **Step 2: Correr y ver que falla**

Run: `node --test tests/web-navegacion.test.js`
Expected: FAIL (hay `id="fab"`, emojis en la barra, no existe `ICONOS`).

- [ ] **Step 3: Rehacer `Index.html`**
  - `header.barra`: `<span class="marca">Finanzas</span>`, `<nav class="capsula">` con 5 `button.pestana[data-vista]`, cada uno `<span data-icono="<vista>"></span><span>Etiqueta</span>`, y `<button class="boton-mas" aria-label="Nuevo movimiento" data-icono="mas"></button>`.
  - `nav.barra-movil`: contiene `<nav class="capsula">` con 4 pestañas (sin Ajustes) y su `button.boton-mas`. Etiquetas cortas en celular: "Inicio", "Movim.", "Presup.", "Cuentas".
  - `<button id="boton-ajustes" class="pestana" data-vista="ajustes" aria-label="Ajustes"><span data-icono="ajustes"></span></button>` justo antes de `<main>`.
  - Un `<div class="borde-pie" aria-hidden="true"></div>` (degradado al pie).
  - Quitar `#fab`.

- [ ] **Step 4: En `cliente.html`** agregar `ICONOS` (trazados de referencia: los del lienzo de bocetos — barras para inicio, lista para movimientos, diana para presupuestos, tarjeta para cuentas, deslizadores para ajustes, cruz para mas, campana, chevron derecho) y `pintarIconos(raiz = document)`. En `iniciar`: llamar `pintarIconos()` primero; reemplazar el uso de `#fab` por `document.querySelectorAll('.boton-mas')` (onclick → `abrirFormMovimiento()`, `hidden = !est.instalado`).

- [ ] **Step 5: Estilos de navegación en `estilos.html`**
  - `.capsula`: `display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr)`, alto 64px, padding 6px, radio 32px, `background: var(--cristal)`, `backdrop-filter: blur(28px) saturate(180%)`, borde 0.5px `--separador-cristal`, `box-shadow: 0 10px 30px rgba(0,0,0,.45)`. `.capsula .pestana`: columna icono (22px) + etiqueta 10px/500, color `--texto-2`; `.activo`: color `#FFFFFF`, fondo `rgba(255,255,255,.12)`, radio 26px.
  - `.boton-mas`: círculo 64px, fondo `--primario`, icono blanco 26px, misma sombra y borde 0.5px.
  - Laptop: `.barra` fija arriba, sin borde inferior ni fondo; marca a la izquierda, cápsula + botón + centrados (`justify-content: center` con la marca en posición absoluta a la izquierda). Ancho de cápsula `min(560px, 100% - 240px)`. `main` con `padding-top` suficiente para no quedar bajo la cápsula. `#boton-ajustes` y `.barra-movil` ocultos.
  - Celular: `.barra` oculta; `.barra-movil` fija abajo con `left/right: 16px`, `bottom: calc(12px + env(safe-area-inset-bottom))`, `display: flex; gap: 12px`; `#boton-ajustes` en `position: absolute; top: 12px; right: 16px`, círculo 44px fondo `--superficie`. `.borde-pie` fijo abajo, 150px, `linear-gradient(to bottom, transparent, color-mix(in srgb, var(--fondo) 92%, transparent) 70%)`, `pointer-events: none`; oculto en laptop.
  - `.cabecera` en celular: `display: grid; grid-template-columns: minmax(0, 1fr) auto; padding-top: 44px`, `.mes` en la fila 1 (`grid-row: 1; justify-self: start`; flechas sin fondo, color `--primario`, 44×44), `h1` en la fila 2 (`overflow-wrap: anywhere`), botones de la cabecera en la fila 2 columna 2. La fila 1 deja 60px libres a la derecha para `#boton-ajustes`.
  - `body.sin-instalar .capsula, body.sin-instalar .boton-mas, body.sin-instalar #boton-ajustes, body.sin-instalar .borde-pie { display: none !important; }`.
  - Añadir `.capsula` a las reglas de `prefers-reduced-transparency` (fondo `--superficie`, sin blur) y `.borde-pie` oculto ahí.

- [ ] **Step 6: Correr pruebas y lint**

Run: `npm test && npm run lint`
Expected: PASS.

- [ ] **Step 7: Revisión visual y casos de Review Focus 3–5**

Run:
- `node tests/ui/ver.js "" vista c:/tmp/t2-390.png 390` → cápsula flotante abajo con + a su derecha, Ajustes arriba a la derecha.
- `node tests/ui/ver.js "" vista c:/tmp/t2-1280.png 1280` → cápsula arriba al centro con 5 pestañas.
- `node tests/ui/ver.js "setTimeout(function(){ if (document.documentElement.scrollWidth > innerWidth) throw new Error('desborda ' + document.documentElement.scrollWidth) }, 800)" vista c:/tmp/t2-760.png 760` → `"error": null`.
- `node tests/ui/ver.js "estado.catalogos.config.nombre='Ana Lucía Fernández de la Torre'; mostrar('inicio')" vista c:/tmp/t2-nombre.png 390` → el título se parte en varias líneas y no se monta sobre Ajustes ni el mes.
- `node tests/ui/ver.js "document.body.classList.add('sin-instalar'); mostrar('asistente')" vista c:/tmp/t2-asistente.png 390` → sin cápsula, sin +, sin Ajustes.
Expected: lo descrito en cada línea, `"error": null`.

- [ ] **Step 8: Commit**

```bash
git add src/web/Index.html src/web/cliente.html src/web/estilos.html tests/web-navegacion.test.js
git commit -m "feat(web): navegación en cápsula de cristal y botón + aparte"
```

---

### Task 3: Listas agrupadas, iconos de categoría y franja "por revisar"

**Files:**
- Modify: `src/web/cliente.html` (nueva `fondoIcono`)
- Modify: `src/web/vista-movimientos.html` (`pintarLista`, `itemMovimiento`)
- Modify: `src/web/vista-cuentas.html`, `src/web/vista-asistente.html`, `src/web/vista-revisar.html` (envolver ítems en `.grupo`; icono con fondo)
- Modify: `src/web/vista-inicio.html:10` (franja)
- Modify: `src/web/estilos.html` (`.grupo`, `.item`, `.icono`, `.franja`, `.dia`)
- Test: `tests/web-navegacion.test.js` (agregar casos)

**Interfaces:**
- Consumes: `ICONOS.campana`, `ICONOS.chevron` (Task 2).
- Produces: `fondoIcono(color: string): string` en `cliente.html` → `'background-color:' + color + '40'` si `color` es `#rrggbb`; `''` en cualquier otro caso. Clase `.grupo` = contenedor de celdas agrupadas.

- [ ] **Step 1: Escribir las pruebas que fallan** (al final de `tests/web-navegacion.test.js`)

```js
test('fondoIcono', () => {
  const { fondoIcono } = scriptDe('cliente', { document: { addEventListener() {} } });
  assert.equal(fondoIcono('#3ddc97'), 'background-color:#3ddc9740');
  assert.equal(fondoIcono('#3DDC97'), 'background-color:#3DDC9740');
  for (const malo of ['', undefined, 'red', '#fff', '#3ddc97"><script>']) assert.equal(fondoIcono(malo), '');
});
test('Movimientos agrupa los ítems de cada día', () => {
  assert.match(leerWeb('vista-movimientos'), /class="grupo"/);
});
```

- [ ] **Step 2: Correr y ver que falla**

Run: `node --test tests/web-navegacion.test.js`
Expected: FAIL (`fondoIcono` no existe).

- [ ] **Step 3: Implementar `fondoIcono`** en `cliente.html` (validar con `/^#[0-9a-f]{6}$/i`).

- [ ] **Step 4: Marcado**
  - `pintarLista`: cada día = `<div class="dia">…</div><div class="grupo">` + sus ítems + `</div>`.
  - `itemMovimiento`: `<div class="icono" style="' + fondoIcono(c.color) + '">` para gasto/ingreso; transferencias sin fondo de color.
  - Cuentas, asistente (lista de cuentas) y revisar: los `.item` contiguos dentro de un `.grupo`.
  - Inicio: la franja pasa a `<button type="button" class="franja" id="ir-revisar"><span class="icono-franja" data-icono="campana"></span><span class="texto-franja"><b>N</b> movimientos por revisar</span><span class="chevron" data-icono="chevron"></span></button>` (singular "movimiento" cuando N = 1) y luego `pintarIconos(cont)`.

- [ ] **Step 5: Estilos**
  - `.grupo`: fondo `--superficie`, radio 14px, `overflow: hidden`, margen inferior 6px.
  - `.grupo .item`: sin fondo propio, sin borde, sin radio, sin margen; `min-height: 56px`; padding `0 16px`; la línea separadora es un `border-bottom: 0.5px solid var(--borde)` en `.item .cuerpo`'s contenedor que empieza después del icono (separador insetado), y se quita en el último ítem.
  - `.item .icono`: 30×30, radio 8px, fondo por defecto `--superficie-2`.
  - `.dia`: encabezado de sección fuera del grupo, 13px, `--texto-2`, padding `0 4px`.
  - `.franja`: celda `--superficie` radio 14px, `min-height: 52px`, gap 12px; `.icono-franja` cuadrado 30px radio 8px fondo `--alerta` icono negro 18px; `.chevron` 16px color `--texto-2`.

- [ ] **Step 6: Correr pruebas y lint**

Run: `npm test && npm run lint`
Expected: PASS.

- [ ] **Step 7: Revisión visual**

Run: `node tests/ui/ver.js "mostrar('movimientos')" vista c:/tmp/t3-mov.png 390`, `node tests/ui/ver.js "mostrar('cuentas')" vista c:/tmp/t3-ctas.png 390`, `node tests/ui/ver.js "mostrar('revisar')" vista c:/tmp/t3-rev.png 390`, `node tests/ui/ver.js "" vista c:/tmp/t3-inicio.png 390`
Expected: `"error": null`; bloques redondeados por día con separadores insetados; emojis sobre cuadrado con el color suave de su categoría; franja con campana naranja.

- [ ] **Step 8: Commit**

```bash
git add src/web tests/web-navegacion.test.js
git commit -m "feat(web): listas agrupadas e iconos de categoría con color"
```

---

### Task 4: Hoja inferior arrastrable y modal de laptop

**Files:**
- Create: `src/web/hoja.html` (funciones puras + `activarHoja`)
- Modify: `src/web/Index.html` (incluir `web/hoja` después de `web/cliente`)
- Modify: `src/web/cliente.html` (`abrirModal`, `cerrarModal`, Escape)
- Modify: `src/web/estilos.html` (`#modal`, `.modal-caja`, `.asa`, `body.hoja-abierta main`)
- Create: `tests/web-hoja.test.js`

**Interfaces:**
- Consumes: `scriptDe` (Task 1).
- Produces (en `hoja.html`):
  - `proyectar(velocidad: number /* px/s */, deceleracion = 0.998): number` → `(velocidad / 1000) * deceleracion / (1 - deceleracion)`.
  - `rubberband(exceso: number, dimension: number, constante = 0.55): number` → `(exceso * dimension * constante) / (dimension + constante * Math.abs(exceso))`.
  - `decidirCierre(desplazamiento: number, velocidad: number, alto: number): boolean` → `desplazamiento + proyectar(velocidad) > alto / 2`.
  - `pasoResorte(e: {x: number, v: number}, objetivo: number, dt: number, respuesta = 0.35, amortiguacion = 1): {x: number, v: number}` — masa 1, `k = (2π/respuesta)²`, `c = 4π·amortiguacion/respuesta`, Euler semi-implícito (`v += (-k·(x−objetivo) − c·v)·dt; x += v·dt`).
  - `activarHoja(caja: HTMLElement, alCerrar: () => void): { cerrar(): void }` — cablea el arrastre en `.asa` y `.titulo-modal`, anima la entrada y la salida con `pasoResorte` en `requestAnimationFrame`, partiendo siempre del valor en pantalla; con `prefers-reduced-motion` usa un fundido de 200ms.
- Cambia: `abrirModal(html)` devuelve la misma `.modal-caja` que hoy (las vistas no cambian); `cerrarModal()` anima y luego limpia **solo si no se abrió otro modal entretanto** (token o contador de apertura).

- [ ] **Step 1: Escribir las pruebas que fallan** en `tests/web-hoja.test.js`

```js
const h = scriptDe('hoja', { window: { matchMedia: () => ({ matches: false }) }, requestAnimationFrame() {} });
test('proyectar', () => {
  assert.ok(Math.abs(h.proyectar(1000) - 499) < 1e-9);
  assert.equal(h.proyectar(0), 0);
  assert.ok(Math.abs(h.proyectar(-500) + 249.5) < 1e-9);
});
test('rubberband', () => {
  assert.ok(Math.abs(h.rubberband(100, 800) - 51.4619883) < 1e-6);
  assert.equal(h.rubberband(0, 800), 0);
  assert.ok(h.rubberband(10000, 800) < 800);
});
test('decidirCierre', () => {
  assert.equal(h.decidirCierre(100, 1000, 600), true);   // lanzada hacia abajo
  assert.equal(h.decidirCierre(100, -500, 600), false);  // lanzada hacia arriba
  assert.equal(h.decidirCierre(350, 0, 600), true);      // soltada pasada la mitad
  assert.equal(h.decidirCierre(200, 0, 600), false);
});
test('pasoResorte críticamente amortiguado llega sin pasarse', () => {
  let e = { x: 0, v: 0 }; let max = 0;
  for (let i = 0; i < 60; i++) { e = h.pasoResorte(e, 600, 1 / 60); max = Math.max(max, e.x); }
  assert.ok(Math.abs(e.x - 600) < 1, 'llega en 1 s');
  assert.ok(max <= 600.5, 'no rebota');
});
test('pasoResorte hereda la velocidad inicial', () => {
  const quieto = h.pasoResorte({ x: 0, v: 0 }, 600, 1 / 60);
  const lanzado = h.pasoResorte({ x: 0, v: 3000 }, 600, 1 / 60);
  assert.ok(lanzado.x > quieto.x);
});
```

- [ ] **Step 2: Correr y ver que falla**

Run: `node --test tests/web-hoja.test.js`
Expected: FAIL (no existe `src/web/hoja.html`).

- [ ] **Step 3: Implementar las funciones puras** en `src/web/hoja.html` y correr la prueba hasta PASS.

- [ ] **Step 4: Implementar `activarHoja` y el cableado**
  - Celular (`matchMedia('(max-width: 720px)')`): `.modal-caja` recibe `<div class="asa" aria-hidden="true"></div>` al inicio. `pointerdown` solo en `.asa` y `.titulo-modal` (no en el resto, para que el scroll interno no arrastre — Review Focus 2) → `setPointerCapture`, guarda el desplazamiento de agarre e historial de las últimas 5 posiciones con tiempo. `pointermove`: `translateY` = desplazamiento si ≥ 0, `−rubberband(−d, alto)` si < 0. `pointerup`: velocidad de las últimas muestras; `decidirCierre` → animar a `alto` (y `alCerrar`) o a 0, con `pasoResorte` y esa velocidad inicial.
  - Abrir: `body.classList.add('hoja-abierta')`; animar de `alto` a 0 con `respuesta 0.35`, `amortiguacion 1`. La animación de un toque de arrastre la interrumpe (cancelar el rAF y seguir desde el `translateY` actual).
  - Laptop: sin asa ni arrastre; entrada con escala .96→1 y opacidad 0→1 en 200ms (`@keyframes` en CSS); salida inversa.
  - `cerrarModal()`: quita `hoja-abierta`, pide a la hoja que salga y al terminar limpia `#modal` solo si el token de apertura sigue siendo el mismo (Review Focus 1). Escape cierra (`keydown` en `document` mientras `#modal` está visible).
  - CSS: `body.hoja-abierta main { transform: scale(.94); border-radius: 14px; transition: transform 350ms cubic-bezier(.2,.8,.2,1) }` solo en celular y sin reduced-motion; `.modal-fondo` `rgba(0,0,0,.4)`; `.modal-caja` en celular radio `14px 14px 0 0`, fondo `--superficie`; `.asa` 36×5px radio 3px `#5A5A5F` centrada, `touch-action: none` en `.asa` y `.titulo-modal`; los campos dentro de la hoja usan `--superficie-2`.

- [ ] **Step 5: Correr pruebas y lint**

Run: `npm test && npm run lint`
Expected: PASS.

- [ ] **Step 6: Review Focus 1 en el navegador**

Run: `node tests/ui/ver.js "abrirModal('<p>uno</p>'); cerrarModal(); abrirModal('<p>dos</p>')" modal c:/tmp/t4-reabrir.png 390`
Expected: `"visible": true`, `"texto"` contiene `dos`, `"error": null`.

- [ ] **Step 7: Revisión visual**

Run: `node tests/ui/ver.js "abrirFormMovimiento()" modal c:/tmp/t4-hoja-390.png 390` y `node tests/ui/ver.js "abrirFormMovimiento()" modal c:/tmp/t4-modal-1280.png 1280`
Expected: en celular, hoja con asa, fondo atenuado y `main` retrocedido; en laptop, modal centrado. `"error": null`.

- [ ] **Step 8: Commit**

```bash
git add src/web/hoja.html src/web/Index.html src/web/cliente.html src/web/estilos.html tests/web-hoja.test.js
git commit -m "feat(web): hoja inferior arrastrable con muelle e impulso"
```

---

### Task 5: Repaso de todas las vistas, documentación y versión 0.11.0

**Files:**
- Modify: cualquier `src/web/vista-*.html` donde la revisión visual muestre restos del estilo viejo (estilos inline, emojis decorativos en títulos de modal que choquen con el nuevo estilo se dejan: son contenido)
- Modify: `DESIGN.md`, `CHANGELOG.md`, `package.json`, `src/core/version.js`
- Modify: `docs/img/dashboard-laptop.png`, `docs/img/dashboard-movil.png`, `docs/img/movimientos-movil.png`, `docs/img/presupuestos-movil.png`

**Interfaces:**
- Consumes: todo lo anterior.

- [ ] **Step 1: Recorrer las 9 vistas a 390, 760 y 1280**

Run (para cada `v` de `inicio movimientos presupuestos revisar cuentas ajustes telegram asistente` y `abrirDividir` desde un movimiento dividido del stub): `node tests/ui/ver.js "mostrar('<v>')" vista c:/tmp/t5-<v>-<ancho>.png <ancho>`
Expected: `"error": null` en todas; ninguna superficie con el gris azulado viejo, ningún borde alrededor de tarjetas, nada cortado ni con scroll horizontal. Corregir lo que aparezca en los archivos de la vista.

- [ ] **Step 2: Reescribir `DESIGN.md`** como "Sistema visual — Estilo Apple oscuro": tabla de tokens de Global Constraints, escala tipográfica (spec §2), navegación (spec §3), componentes (spec §4), hoja (spec §5), movimiento y accesibilidad (spec §6). Conservar las reglas vigentes: `tabular-nums`, filas `nombre · barra · monto · %`, sin `alert`/`confirm`.

- [ ] **Step 3: Versión y changelog**
  - `package.json` y `src/core/version.js` → `0.11.0`.
  - `CHANGELOG.md`: sección `## [0.11.0] — <fecha del commit>` con "### Cambiado": nuevo estilo visual inspirado en iOS (negro puro y celdas agrupadas, fuente del sistema, navegación en cápsula de cristal con el botón + aparte, Ajustes como botón arriba en celular, listas de movimientos agrupadas por día con el color de cada categoría, formularios en hoja inferior que se cierra arrastrando, Guardar en violeta) y respeto de "reducir movimiento", "reducir transparencia" y "aumentar contraste".

- [ ] **Step 4: Capturas de `docs/img/`**

Run: `ALTO=1400 node tests/ui/ver.js "" vista docs/img/dashboard-laptop.png 1280`, `node tests/ui/ver.js "" vista docs/img/dashboard-movil.png 500`, `node tests/ui/ver.js "mostrar('movimientos')" vista docs/img/movimientos-movil.png 500`, `node tests/ui/ver.js "mostrar('presupuestos')" vista docs/img/presupuestos-movil.png 500`
Expected: cuatro PNG nuevos con el estilo nuevo.

- [ ] **Step 5: Pruebas completas**

Run: `npm test && npm run lint`
Expected: PASS (incluida la prueba que exige que `version.js` coincida con `package.json`).

- [ ] **Step 6: Commit**

```bash
git add src/web DESIGN.md CHANGELOG.md package.json src/core/version.js docs/img
git commit -m "docs: sistema visual estilo Apple y versión 0.11.0"
```

- [ ] **Step 7: Prueba en iPhone real (Bruno)**

Tras `npm run deploy`: la hoja sigue al dedo desde el asa, se cierra lanzándola, el scroll dentro del formulario no la arrastra, la cápsula se ve sobre el contenido al hacer scroll.
