// El Rey en modo JRPG (v0.18): HACHA (X / clic derecho) para talar, ESPADA (Espacio / clic izquierdo hacia el ratón) para pelear.
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('espada', 9433, APP);
const tecla = async (code, key) => { await P.cmd('Input.dispatchKeyEvent', { type: 'keyDown', code, key }); await P.cmd('Input.dispatchKeyEvent', { type: 'keyUp', code, key }); };
const clic = async (x, y, button) => {
  await P.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await P.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button, buttons: button === 'left' ? 1 : 2, clickCount: 1 });
  await sleep(40);
  await P.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button, buttons: 0, clickCount: 1 });
};
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  const arbol = await P.ev(`(() => { const e = window.era, M = e.M, r = e.estado.rey; for (let d = 2; d < 300; d++) for (let i = -d; i <= d; i++) { const x = Math.floor(r.x) + i, y = Math.floor(r.y) + d; if (M.esArbolado(M.tipoEn(x, y)) && M.VELOCIDAD[M.tipoEn(x, y + 1)] > 0 && !M.esArbolado(M.tipoEn(x, y + 1))) { r.x = x + 0.5; r.y = y + 1.6; r.dir = 1; return [x, y]; } } return null; })()`);
  check('hay un árbol cerca', !!arbol);
  await P.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y, 40, 'rey')`);
  await P.waitFor(`window.era.stats.pendientes === 0`, 30000);
  await sleep(500);
  const madera0 = await P.ev(`window.era.estado.eco.rec.madera`);
  for (let i = 0; i < 3; i++) { await tecla('Space', ' '); await sleep(450); }
  check('la espada NO tala', !(await P.ev(`window.era.talado(${arbol[0]}, ${arbol[1]})`)));
  for (let i = 0; i < 3; i++) { await tecla('KeyX', 'x'); if (i === 0) { await sleep(60); await P.shot('k1-hacha.png'); } await sleep(450); }
  check('tres hachazos (X) talan el árbol', await P.ev(`window.era.talado(${arbol[0]}, ${arbol[1]})`));
  check('y dan madera', (await P.ev(`window.era.estado.eco.rec.madera`)) > madera0);
  check('sigue en modo Rey', (await P.ev(`window.era.estado.modo`)) === 'rey');
  // clic derecho sobre otro árbol cercano = hachazo hacia él
  const otro = await P.ev(`(() => { const e = window.era, M = e.M, r = e.estado.rey; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const x = Math.floor(r.x) + i, y = Math.floor(r.y - 0.4) + j; if (M.esArbolado(M.tipoEn(x, y)) && Math.hypot(x + 0.5 - r.x, y + 0.5 - r.y + 0.4) < 2.4) return [x, y]; } return null; })()`);
  if (otro) {
    const [px, py] = await P.ev(`window.era.enPantalla(${otro[0] + 0.5}, ${otro[1] + 0.5})`);
    for (let i = 0; i < 3; i++) { await clic(px, py, 'right'); await sleep(450); }
    check('clic derecho tala el árbol señalado', await P.ev(`window.era.talado(${otro[0]}, ${otro[1]})`));
  }
  // un saurio DETRÁS del Rey (mira a la derecha, el saurio a la izquierda): el clic izquierdo sobre él lo hiere
  await P.ev(`(() => { const e = window.era, r = e.estado.rey, m = e.estado.mil; r.dir = 2; m.rey.cd = 0; m.unidades.push({ id: 5000, tipo: 'saqueador', bando: 'horda', horda: true, x: r.x - 1.2, y: r.y + 0.3, vida: 36, cd: 9, flip: true, paso: 0, golpe: 0 }); })()`);
  const [sx, sy] = await P.ev(`(() => { const u = window.era.estado.mil.unidades.find(u => u.id === 5000); return window.era.enPantalla(u.x, u.y - 0.3); })()`);
  await clic(sx, sy, 'left');
  await sleep(60);
  await P.shot('k2-espada-raton.png');
  check('el clic izquierdo hiere al saurio hacia el ratón', (await P.ev(`window.era.estado.mil.unidades.find(u => u.id === 5000)?.vida ?? 0`)) < 36);
  check('el Rey se gira hacia el golpe', (await P.ev(`window.era.estado.rey.dir`)) === 3);
  check('arrastrar/clic no cambia la vista', (await P.ev(`window.era.estado.modo`)) === 'rey');
  await tecla('KeyV', 'v');
  check('la V sí cambia a vista aérea', (await P.ev(`window.era.estado.modo`)) === 'aerea');
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
