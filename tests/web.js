// Ayudantes para probar los archivos de src/web (HTML con <script> del navegador).
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const WEB = path.join(__dirname, '..', 'src', 'web');

function leerWeb(nombre) {
  return fs.readFileSync(path.join(WEB, nombre + '.html'), 'utf8');
}

// Corre los <script> del archivo en un contexto aislado con `globales` y devuelve un objeto
// para leer lo que declara: funciones y también const/let de primer nivel (que no quedan
// como propiedades del contexto, por eso se leen con un eval dentro del mismo script).
function scriptDe(nombre, globales) {
  const codigo = [...leerWeb(nombre).matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
  const ctx = vm.createContext(Object.assign({ console, Math, Date, JSON }, globales));
  vm.runInContext(codigo + '\n;globalThis.__leer = function (n) { return eval(n); };', ctx);
  return new Proxy({}, { get: (_, n) => (n in ctx && n !== '__leer' ? ctx[n] : ctx.__leer(n)) });
}

module.exports = { WEB, leerWeb, scriptDe };
