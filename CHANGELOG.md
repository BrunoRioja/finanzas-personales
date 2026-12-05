# Cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); versiones con [SemVer](https://semver.org/lang/es/).

## [0.11.0] — 2026-12-03

### Cambiado
- Nuevo estilo visual inspirado en iOS: fondo negro, celdas agrupadas, la fuente del sistema con títulos grandes y cifras más legibles.
- Navegación en una cápsula de cristal flotante con iconos de línea y el botón + aparte: abajo en el celular, arriba al centro en la laptop. En el celular, Ajustes pasa a un botón arriba a la derecha.
- Movimientos se agrupa por día en bloques, y cada categoría muestra su emoji sobre su color.
- En el celular, los formularios se abren como una hoja inferior que se puede arrastrar y lanzar hacia abajo para cerrarla; Escape también cierra.
- El botón Guardar pasa a violeta; el verde queda para los montos positivos.
- La app respeta "reducir movimiento", "reducir transparencia" y "aumentar contraste" del sistema.

## [0.10.0] — 2026-10-25

### Agregado
- Lectura de correos de **Sip**: consumos con la tarjeta de crédito, pagos a comercios desde la app y transferencias entre tus cuentas (tarjeta de débito → AhorraMás).
- Lectura de correos de **Scotiabank**: constancias de transferencia a otro banco y por Plin, como gasto de la cuenta de origen (si el destino era una cuenta tuya, se corrige en Por revisar).
- Yape: pagos de servicio ("Tu servicio fue yapeado con éxito").
- "Sip" en la lista de bancos de las cuentas.

### Cambiado
- Los avisos que no traen número de cuenta (los de la app de Sip) se asignan a la única cuenta activa de ese banco y tipo; si hay dos o más, quedan en Por revisar.

## [0.9.0] — 2026-10-17

### Agregado
- Préstamos a familia y amigos. Las categorías ganan un rol ("Es préstamo" y "Es devolución / reembolso", en Ajustes): lo que se registra ahí no cuenta como gasto ni como ingreso, aunque sí mueve el saldo de tus cuentas. Los gastos, la tasa de ahorro, la tendencia y los presupuestos ya no se inflan al prestar ni al recibir la devolución.
- Presupuestos → Préstamos: quién te debe, cuánto falta y la fecha prometida; abonos parciales, "Ya me pagó todo", préstamos a mano e historial de pagados. El Inicio muestra la tarjeta "Te deben" (hasta 3 personas, sumando lo que debe cada una).
- Bot: al categorizar un yapeo como préstamo pregunta para cuándo te lo devuelven; `/prestamos`; recordatorio un día antes y el mismo día.
- Reembolsos de gastos compartidos: al categorizar un ingreso como reembolso, el selector "¿De qué es este reembolso?" lo aplica a un préstamo (abono) o lo resta de una categoría de gasto (gasto con monto negativo).
- Bot: botón "✏️ Descripción" y responder a un mensaje para cambiar la descripción de un movimiento. Si hay descripción propia, se muestra como título y el comercio debajo.
- Guía [docs/adaptar-con-claude.md](docs/adaptar-con-claude.md): cómo pedirle a tu Claude que adapte tu copia al correo de tu banco, con un texto para copiar y pegar.
- Ajustes → Acerca de: cuando hay una versión nueva, avisa que el lector de un banco adaptado se pierde al actualizar y enlaza la guía.
- Datos demo con préstamos y un reembolso de cena.

### Cambiado
- Esquema 6 (migración automática): hojas nuevas Prestamos y Abonos y columna `rol` en Categorias. "Reembolsos" recibe el rol de reembolso, una categoría "Préstamo(s)" el de préstamo (o se crea "Préstamos 🤝"); si estaban desactivadas, se reactivan. Una instalación nueva queda igual. Lo registrado antes en esas categorías deja de contar como gasto o ingreso.
- Quitarle el rol a una categoría (o desactivarla) no borra los préstamos ni abonos ya registrados: solo se quitan al borrar el movimiento o cambiarle la categoría.
- Las reglas "Recordar" hacia una categoría con rol quedan en pausa: el movimiento pasa por Por revisar para elegir la fecha o el "¿de qué?".
- Las barras de presupuesto ya no bajan de 0 cuando una categoría solo tiene reembolsos.
- Importar una hoja anterior trae también los préstamos y abonos, y aplica los roles si la hoja es de una versión previa.

## [0.8.0] — 2026-10-14

### Agregado
- Ámbitos de gasto (Personal, Diversión, Familia, Trabajo): un segundo dato del gasto, aparte de la categoría, para separar por ejemplo un taxi a una fiesta de uno al trabajo. Si no eliges ninguno, el gasto queda en Personal.
- Se eligen en Por revisar, al registrar o editar, en cada parte de un gasto dividido y en el bot (botones tras categorizar, o escribiendo `taxi 15 diversión`).
- Inicio: gasto por ámbito con el detalle por categoría. Movimientos: filtro por ámbito y etiqueta en la lista.
- Ajustes → Ámbitos: renombrar, agregar o desactivar (Personal es fijo).

### Cambiado
- Inicio rediseñado. Arriba, el gasto del mes con el gasto por día, la proyección a fin de mes (contra lo que cerró el mes anterior) y la barra de días transcurridos; en meses cerrados, la variación contra el mes anterior. Ingresos, ahorro y tasa van como dato secundario.
- Saldos con el total neto, al lado del resumen. Presupuesto y próximos pagos, lado a lado.
- Categorías, ámbitos y comercios en una sola tarjeta "¿En qué se fue?" con pestañas (recuerda la última elegida). Desde un ámbito se puede ir a sus movimientos.
- La tendencia resalta el mes elegido y marca el gasto promedio de los meses anteriores.
- En el celular, los bloques van de lo más urgente (resumen, pagos, presupuesto) a lo histórico; sin huecos en pantallas anchas ni medianas.

## [0.7.2] — 2026-10-14

### Corregido
- Por revisar: tocar una categoría ya no guarda al instante; la marca y se guarda con el botón **Guardar** (al lado de Dividir), que muestra "Guardando…". Así se puede desmarcar "Recordar la categoría" antes de guardar.

## [0.7.1] — 2026-10-14

### Corregido
- Presupuestos: guardar un presupuesto o un pago fijo ya no recarga toda la pestaña ni te devuelve arriba; redibuja con la respuesta del servidor (la espera baja a la mitad).

## [0.7.0] — 2026-10-14

### Agregado
- Plantilla "Hacer una copia": instalación sin programar en 4 pasos, con el menú **💸 Finanzas** en la hoja para publicar y abrir la app.
- Ajustes → Acerca de: versión instalada y botón "Buscar actualizaciones" (consulta GitHub solo al tocarlo).
- Importar datos de una hoja anterior desde el asistente (para actualizar a una copia nueva).
- Guías: instalación por plantilla, bot de Telegram sin clasp y cómo actualizar.
- `npm run setup:plantilla` / `npm run deploy:plantilla` para mantener la plantilla.

### Permisos
- Nuevo permiso `script.container.ui` (mostrar el menú y sus ventanas en la hoja). Si instalaste con clasp: después de `npm run deploy`, ejecuta una vez `autorizarPermisos` en el editor, acepta y vuelve a ejecutar `npm run deploy`.

### Cambiado
- README renovado: qué hace, cómo funciona (diagrama), decisiones técnicas, calidad y capturas nuevas.

## [0.6.0] — 2026-10-14

### Agregado
- Próximos pagos: bloque en el Inicio con los pagos de los próximos 30 días y lo que falta pagar.
- Pagos fijos (recurrentes) en la pestaña Presupuestos: solo se recuerdan, no crean movimientos.
- Lectura del correo "Estado de Cuenta de tu Tarjeta VISA" del BCP: total, mínimo y último día de pago en S/ y $, con aviso por Telegram al llegar.
- Estado de la tarjeta por moneda: pagado, mínimo cubierto, pendiente o vencido.
- Recordatorio por Telegram a las 8:00, 3 días antes y el mismo día, y comando `/pagos`.
- Esquema v4: hojas `Recurrentes` y `EstadosCuenta` (migración automática).
- Pagos fijos y un estado de cuenta en los datos de demo.

## [0.5.0] — 2026-10-13

### Agregado
- Pestaña Presupuestos: un monto mensual por categoría de gasto, con el gasto del mes pasado y el promedio de 3 meses como referencia, y "Usar lo del mes pasado".
- Bloque "Presupuesto del mes" en el Inicio: gastado vs presupuesto, color de alerta, marca de ritmo, total y gasto sin presupuesto.
- Avisos por Telegram al cruzar el 80 % y el 100 % de una categoría (una vez por umbral y por mes).
- `/mes` muestra las categorías en alerta o pasadas.
- Presupuestos en los datos de demo.

### Cambiado
- Esquema de la hoja v3 (migración automática): hoja nueva `Presupuestos`.
- La v0.4 (Gemini) queda en pausa hasta decidirla con el uso real.

## [0.3.0] — 2026-10-13

### Agregado
- Bot de Telegram (modo B): avisa las compras nuevas por revisar con las 3 categorías más probables, "Otra…" y "¿Recordar?"; agrupa los avisos cuando llegan más de 5.
- Gastos escritos en el chat (`taxi 12 yape`, `almuerzo 25.50 efectivo comida`, `+ sueldo 3500`) con [Deshacer] y [Cambiar categoría].
- Comandos `/hoy`, `/mes`, `/deshacer` y `/ayuda`.
- Resumen diario a la hora elegida (por defecto 21:00), solo los días con movimientos.
- Aviso por el bot si falla la lectura automática de correos (máximo uno por hora).
- Sección Telegram en Ajustes: conectar con el token, vincular el chat con un código, hora del resumen, cuenta predeterminada, mensaje de prueba y desconectar.
- Receptor del webhook (`npm run deploy:receptor`).

### Cambiado
- La app pide un permiso nuevo para conectarse a Telegram (`script.external_request`): ejecuta una vez `autorizarPermisos` en el editor de la app y vuelve a desplegar.

## [0.2.0] — 2026-10-13

### Agregado
- Lectura automática de correos del BCP y Yape con trigger configurable (5, 15, 30, 60 minutos o manual) e importación desde una fecha.
- Bandeja "Por revisar" con categorías frecuentes, reglas comercio → categoría que se aplican solas y correos no leídos.
- Dividir un movimiento entre varias categorías.
- Cuentas con varios números (cuenta y tarjeta) y cuenta de Yape.
- Etiqueta `Finanzas/Procesado` en Gmail (desactivable).
- Guía para agregar un banco.
- Horario de lectura automática (por defecto de 7:00 a 24:00); "Revisar ahora" e "Importar" funcionan a cualquier hora.
- Avance y resultado visibles al importar, con continuación automática tanda por tanda.
- "Volver a leer los sin cuenta y los no leídos": tras corregir los números de las cuentas o una mejora de los lectores.

### Cambiado
- Esquema de la hoja v2 (migración automática): `ultimos4` pasa a `numeros`, nueva columna `yape` y hoja `Pendientes`.
- Eliminar un movimiento borra también sus divisiones.

## [0.1.0] — 2026-10-13

### Agregado
- Asistente de instalación: nombre, tipo de cambio, cuentas y categorías.
- Registro manual de gastos, ingresos y transferencias en soles y dólares.
- Dashboard: indicadores del mes, gasto por categoría, tendencia de 6 meses, saldos por cuenta y top de comercios.
- Gestión de cuentas, categorías y ajustes.
- Modo demo con datos ficticios en una hoja aparte.
- Pruebas en Node con Sheets simulado, ESLint y CI en GitHub Actions.
