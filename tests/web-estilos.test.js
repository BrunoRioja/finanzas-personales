const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const { leerWeb, WEB } = require('./web');

test('estilos: tokens del estilo Apple oscuro', () => {
  const css = leerWeb('estilos');
  const tokens = {
    fondo: '#000000', superficie: '#1C1C1E', 'superficie-2': '#2C2C2E', borde: '#38383A', texto: '#FFFFFF',
    'texto-2': '#98989F', primario: '#7C5CFF', positivo: '#30D158', alerta: '#FF9F0A', negativo: '#FF453A', info: '#64D2FF',
  };
  for (const [k, v] of Object.entries(tokens)) assert.match(css, new RegExp('--' + k + ':\\s*' + v + '\\b', 'i'), '--' + k);
});

test('estilos: ningún archivo web conserva colores ni fuente del estilo viejo', () => {
  // Superficies viejas y los rgba de los acentos viejos (la paleta de categorías vive en los datos).
  const viejos = ['#0b0b10', '#17171f', '#1f1f29', '#23232e', '#8b8b99', 'rgba(255, 179, 71', 'rgba(61, 220, 151', 'rgba(255, 107, 107', '"Inter"'];
  for (const archivo of fs.readdirSync(WEB).filter(f => f.endsWith('.html'))) {
    const texto = leerWeb(archivo.replace(/\.html$/, ''));
    for (const v of viejos) assert.ok(!texto.includes(v), archivo + ' contiene ' + v);
  }
});

test('estilos: respeta reducir movimiento, reducir transparencia y más contraste', () => {
  const css = leerWeb('estilos');
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /prefers-reduced-transparency:\s*reduce/);
  assert.match(css, /prefers-contrast:\s*more/);
  assert.match(css, /-webkit-tap-highlight-color:\s*transparent/);
});
