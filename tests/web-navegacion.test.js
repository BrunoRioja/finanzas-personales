const test = require('node:test');
const assert = require('node:assert');
const { leerWeb, scriptDe } = require('./web');

const cliente = () => scriptDe('cliente', { document: { addEventListener() {} } });

test('navegación: sin emojis, con iconos SVG y dos botones +', () => {
  const html = leerWeb('Index');
  const barras = html.match(/<header class="barra"[\s\S]*?<\/header>/)[0] + html.match(/<nav class="barra-movil[^"]*"[\s\S]*?<\/nav>\s*<button[^>]*boton-mas[^>]*><\/button>/)[0];
  assert.ok(!/\p{Extended_Pictographic}/u.test(barras), 'la navegación tiene emojis');
  for (const v of ['inicio', 'movimientos', 'presupuestos', 'cuentas', 'ajustes']) assert.match(html, new RegExp('data-icono="' + v + '"'));
  assert.ok(!html.includes('id="fab"'));
  assert.equal((html.match(/class="boton-mas"/g) || []).length, 2);
});

test('navegación: la cápsula de celular tiene 4 pestañas y Ajustes va aparte', () => {
  const html = leerWeb('Index');
  const movil = html.match(/<nav class="barra-movil[^"]*"[\s\S]*?<\/nav>/)[0];
  assert.equal((movil.match(/data-vista=/g) || []).length, 4);
  assert.ok(!movil.includes('data-vista="ajustes"'));
  assert.match(html, /<button id="boton-ajustes"[^>]*data-vista="ajustes"/);
});

test('navegación: ICONOS son SVG decorativos y pintarIconos los coloca', () => {
  const c = cliente();
  for (const k of ['inicio', 'movimientos', 'presupuestos', 'cuentas', 'ajustes', 'mas', 'campana', 'chevron'])
    assert.match(c.ICONOS[k], /^<svg[^>]*aria-hidden="true"/, k);
  const el = { dataset: { icono: 'mas' }, innerHTML: '' };
  c.pintarIconos({ querySelectorAll: () => [el] });
  assert.equal(el.innerHTML, c.ICONOS.mas);
});

test('navegación: sin instalar se esconde toda la navegación', () => {
  const css = leerWeb('estilos');
  for (const sel of ['\\.capsula', '\\.boton-mas', '#boton-ajustes', '\\.borde-pie'])
    assert.match(css, new RegExp('body\\.sin-instalar ' + sel + '[ ,{]'), sel);
});

test('listas: fondoIcono tiñe con el color de la categoría y rechaza lo que no es #rrggbb', () => {
  const { fondoIcono } = cliente();
  assert.equal(fondoIcono('#3ddc97'), 'background-color:#3ddc9740');
  assert.equal(fondoIcono('#3DDC97'), 'background-color:#3DDC9740');
  for (const malo of ['', undefined, 'red', '#fff', '#3ddc97"><script>']) assert.equal(fondoIcono(malo), '');
});

test('listas: Movimientos agrupa los ítems de cada día', () => {
  assert.match(leerWeb('vista-movimientos'), /class="grupo"/);
});
