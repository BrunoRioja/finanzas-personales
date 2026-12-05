# Sistema visual — Estilo Apple oscuro

Negro puro, celdas agrupadas como en iOS, la fuente del sistema y una navegación en cápsula de cristal que flota sobre el contenido. El violeta es el acento de las acciones; el verde, el de lo positivo. Los números mandan: cifras tabulares y tracking apretado en lo grande.

Diseño y decisiones: [docs/superpowers/specs/2026-12-03-estilo-apple-design.md](docs/superpowers/specs/2026-12-03-estilo-apple-design.md).

## Tokens

| Token | Valor | Uso |
|---|---|---|
| `--fondo` | `#000000` | Fondo de la app |
| `--superficie` | `#1C1C1E` | Celdas, tarjetas, hoja, modal |
| `--superficie-2` | `#2C2C2E` | Campos, segmento, chips, botón secundario |
| `--borde` | `#38383A` | Separadores (las tarjetas no llevan borde) |
| `--texto` | `#FFFFFF` | Texto principal |
| `--texto-2` | `#98989F` | Etiquetas, texto secundario |
| `--primario` | `#7C5CFF` | Acento: pestaña activa, botón +, Guardar, foco |
| `--enlace` | `#A48BFF` | Enlaces de texto (el violeta no llega a 4.5:1 sobre negro) |
| `--positivo` | `#30D158` | Ingresos, ahorro |
| `--alerta` | `#FF9F0A` | Cerca del límite, por revisar, banner demo |
| `--negativo` | `#FF453A` | Excedido, deudas, errores |
| `--info` | `#64D2FF` | Serie adicional en gráficos |
| `--cristal` | `rgba(40, 40, 52, .62)` | Cápsula de navegación y aviso, con `backdrop-filter: blur(28px) saturate(180%)` |
| `--separador-cristal` | `rgba(255, 255, 255, .18)` | Borde de 0.5px del cristal |

Radios: celdas y tarjetas 14px, controles 10px, cápsulas 99px. Tintes de un token: `color-mix(in srgb, var(--token) N%, transparent)`. Paleta de categorías (la eligen los usuarios): `#3ddc97 #ffb347 #7c5cff #4cc9f0 #ff6b6b #f72585 #b5e48c #ffd166`.

## Tipografía

Fuente del sistema (`-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", sans-serif`). El tracking depende del tamaño: negativo en lo grande, 0 en el cuerpo.

| Rol | Tamaño · peso · tracking |
|---|---|
| Título de vista (h1) | 34px · 700 · −0.025em · interlineado 1.1 |
| Cifra principal (`.cifra`) | 44px (40px en celular) · 700 · −0.035em |
| Título de sección (h2, `.titulo-modal`) | 22px · 700 · −0.02em |
| KPI | 22px · 600 · −0.015em |
| Cuerpo | 17px en celular, 15px en laptop · interlineado 1.4 |
| Secundario | 13px |

## Navegación

- **Celular (≤ 720px):** cápsula de cristal fija abajo con 4 pestañas (Inicio, Movim., Presup., Cuentas) y el botón + en un círculo aparte. Ajustes es un botón redondo arriba a la derecha. Cada vista abre con su título grande; el selector de mes va encima del título. Un degradado al pie separa el contenido de la cápsula.
- **Laptop:** la misma cápsula, arriba al centro, con las 5 pestañas (icono + texto) y el +. La marca "Finanzas" a la izquierda (se oculta por debajo de 1000px, donde las pestañas pasan a icono sobre texto).
- Iconos de línea SVG (`ICONOS` en `cliente.html`), nunca emojis, en la navegación.

## Componentes

- **Listas agrupadas** (`.grupo`): los ítems de un día van en un bloque redondeado; el separador fino empieza después del icono. El encabezado del día queda fuera.
- **Icono de categoría:** su emoji sobre un cuadrado de 30px con el color de la categoría al 25% (`fondoIcono`).
- **Franja "por revisar":** celda con campana sobre cuadrado naranja, "N movimientos por revisar" y chevron.
- **Segmento:** control segmentado de iOS (opción activa `#636366` con sombra suave).
- **Botones:** primario violeta con texto blanco; secundario `--superficie-2`; peligro en rojo tenue. Alto mínimo 44px.
- **Aviso:** cápsula de cristal que sube 8px al aparecer.

## Hoja y modal

- **Celular:** los formularios son una hoja inferior con asa. Al abrir, el fondo se atenúa y la página retrocede (`scale(.94)`). La hoja entra con un muelle (respuesta 0.35 s, sin rebote), se arrastra 1:1 desde el asa o el título (rubber-band hacia arriba), y al soltar se proyecta el impulso para decidir si se cierra. Se puede agarrar a medio camino. Física en `src/web/hoja.html`.
- **Laptop:** modal centrado que aparece con escala .96 → 1 y opacidad.
- Se cierra tocando el fondo, con Escape o arrastrando hacia abajo.

## Movimiento y accesibilidad

- Al presionar, botones y celdas se encogen a `scale(.97)` en 100 ms desde el primer toque.
- Sin animación al cambiar de pestaña, de mes ni de filtro.
- `prefers-reduced-motion`: fundidos en lugar de desplazamientos; la página no retrocede.
- `prefers-reduced-transparency`: cápsula y aviso sólidos, sin degradado al pie.
- `prefers-contrast: more`: separadores `#8E8E93`, texto secundario `#C7C7CC`.

## Reglas

- Montos con `font-variant-numeric: tabular-nums` (clase `.num`); deudas y negativos en `--negativo` con signo `−`.
- Filas compactas `nombre · barra · monto · %` (`.fila-barra`): el monto siempre junto a su etiqueta, nunca separado por espacio vacío.
- Sin `alert`/`confirm`: las acciones destructivas piden un segundo toque.
