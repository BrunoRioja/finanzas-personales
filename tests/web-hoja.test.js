const test = require('node:test');
const assert = require('node:assert');
const { scriptDe } = require('./web');

const h = scriptDe('hoja', { window: { matchMedia: () => ({ matches: false }) }, requestAnimationFrame() {}, cancelAnimationFrame() {} });

test('hoja: proyectar sigue la desaceleración del scroll de iOS', () => {
  assert.ok(Math.abs(h.proyectar(1000) - 499) < 1e-9);
  assert.strictEqual(h.proyectar(0), 0);
  assert.ok(Math.abs(h.proyectar(-500) + 249.5) < 1e-9);
});

test('hoja: rubberband resiste cada vez más y nunca pasa la dimensión', () => {
  assert.ok(Math.abs(h.rubberband(100, 800) - 51.4619883) < 1e-6);
  assert.strictEqual(h.rubberband(0, 800), 0);
  assert.ok(h.rubberband(10000, 800) < 800);
});

test('hoja: decidirCierre usa el punto proyectado, no el de soltar', () => {
  assert.strictEqual(h.decidirCierre(100, 1000, 600), true); // lanzada hacia abajo
  assert.strictEqual(h.decidirCierre(100, -500, 600), false); // lanzada hacia arriba
  assert.strictEqual(h.decidirCierre(350, 0, 600), true); // soltada pasada la mitad
  assert.strictEqual(h.decidirCierre(200, 0, 600), false);
});

test('hoja: pasoResorte críticamente amortiguado llega en un segundo sin pasarse', () => {
  let e = { x: 0, v: 0 };
  let max = 0;
  for (let i = 0; i < 60; i++) { e = h.pasoResorte(e, 600, 1 / 60); max = Math.max(max, e.x); }
  assert.ok(Math.abs(e.x - 600) < 1, 'llega: ' + e.x);
  assert.ok(max <= 600.5, 'no rebota: ' + max);
});

test('hoja: pasoResorte hereda la velocidad del dedo', () => {
  const quieto = h.pasoResorte({ x: 0, v: 0 }, 600, 1 / 60);
  const lanzado = h.pasoResorte({ x: 0, v: 3000 }, 600, 1 / 60);
  assert.ok(lanzado.x > quieto.x);
});

test('hoja: velocidadAlSoltar ignora un arrastre viejo si el dedo se quedó quieto', () => {
  const muestras = [{ y: 100, t: 1000 }, { y: 200, t: 1100 }]; // 1000 px/s
  assert.ok(Math.abs(h.velocidadAlSoltar(muestras, 1110) - 1000) < 1e-9);
  assert.strictEqual(h.velocidadAlSoltar(muestras, 2100), 0); // soltó un segundo después
  assert.strictEqual(h.velocidadAlSoltar([{ y: 5, t: 10 }], 12), 0);
});
