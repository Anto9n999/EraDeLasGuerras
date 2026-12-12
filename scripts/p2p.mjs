// Prueba del mundo en tiempo real con 3 navegadores en una sala de pruebas (no la de los jugadores).
// Uso: node scripts/p2p.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';

const APP = process.argv[2] ?? 'http://localhost:5200/';
const sala = 'prueba-' + Math.random().toString(36).slice(2, 8);
const nav = [];
try {
  for (let i = 0; i < 3; i++) {
    const P = await browser('p2p' + i, 9420 + i, APP);
    nav.push(P);
    await P.go(`?sala=${sala}`);
    await P.waitFor(`window.era && window.era.listo()`, 90000);
    await P.ev(`window.era.jugar()`);
    await sleep(i === 0 ? 4000 : 1500); // que el primero coja la sala
  }
  const [A, B, C] = nav;
  check('el primero es anfitrión', !!(await A.waitFor(`window.era.red.estado === 'anfitrion'`, 30000)));
  check('los otros entran como clientes', !!(await B.waitFor(`window.era.red.estado === 'cliente'`, 30000)) && !!(await C.waitFor(`window.era.red.estado === 'cliente'`, 30000)));
  check('todos ven a los otros dos', !!(await A.waitFor(`window.era.red.lista().length === 2`, 20000)) && !!(await B.waitFor(`window.era.red.lista().length === 2`, 20000)) && !!(await C.waitFor(`window.era.red.lista().length === 2`, 20000)));
  // A se mueve y B lo ve
  const idA = await A.ev(`window.era.red.miId`);
  await A.ev(`(() => { const r = window.era.estado.rey; r.x += 6; })()`);
  const xa = await A.ev(`window.era.estado.rey.x`);
  check('la posición viaja de un rey a otro', !!(await B.waitFor(`(() => { const o = window.era.red.lista().find(o => o.id === ${JSON.stringify(idA)}); return o && Math.abs(o.x - ${xa}) < 0.01; })()`, 10000)));
  // mensaje de B a todos
  await B.ev(`window.era.red.enviar({ texto: 'hola desde B' })`);
  check('los mensajes llegan', !!(await C.waitFor(`[...document.querySelectorAll('#aviso .toast')].some(t => t.textContent.includes('hola desde B'))`, 10000)));
  await B.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y, 32, 'rey')`);
  await B.ev(`(() => { const e = window.era, o = e.red.lista()[0]; e.estado.rey.x = o.x + 2; e.estado.rey.y = o.y; })()`);
  await sleep(1500);
  await B.shot('p2p-1-otros-reyes.png');
  // ---- diplomacia: alianza, guerra y asalto entre A y B ----
  const uidA = await A.ev(`window.era.red.lista().length && (() => { const e = window.era; return localStorage.getItem('era-de-las-guerras.v1.id'); })()`);
  const idB = await B.ev(`window.era.red.miId`);
  const uidB = await B.ev(`localStorage.getItem('era-de-las-guerras.v1.id')`);
  // B propone alianza a A; A acepta
  await B.ev(`(() => { const e = window.era; e.abrirReinos(); })()`);
  await sleep(600);
  await B.ev(`document.querySelector('[data-dip="proponer-alianza"][data-id="${idA}"]').click()`);
  check('llega la propuesta de alianza', !!(await A.waitFor(`!document.getElementById('dlg-propuesta').hidden`, 10000)));
  await A.shot('p2p-2-propuesta.png');
  await A.ev(`document.querySelector('[data-test=prop-si]').click()`);
  check('aliados los dos', !!(await B.waitFor(`window.era.estado.dip.rel['${uidA}'] === 'alianza'`, 10000)) && (await A.ev(`window.era.estado.dip.rel['${uidB}']`)) === 'alianza');
  // A declara la guerra a B
  await A.ev(`window.era.abrirReinos()`);
  await sleep(600);
  await A.ev(`document.querySelector('[data-dip="romper-alianza"][data-id="${idB}"]').click()`);
  await sleep(800);
  await A.ev(`document.querySelector('[data-dip="declarar-guerra"][data-id="${idB}"]').click()`);
  check('guerra declarada en los dos lados', !!(await B.waitFor(`window.era.estado.dip.rel['${uidA}'] === 'guerra'`, 10000)));
  // B funda lejos, sin protección y con recursos; A va con un ejército grande
  await B.ev(`(() => { const e = window.era, r = e.estado.rey; r.x += 120; })()`);
  await B.ev(`window.era.fundar('Bastión')`);
  await B.ev(`(() => { const e = window.era; e.estado.dip.fundada = 0; Object.assign(e.estado.eco.rec, { comida: 1000, madera: 1000, piedra: 1000, hierro: 200, oro: 600 }); })()`);
  await sleep(1500);
  await A.ev(`(() => { const e = window.era, o = e.red.lista().find(o => o.id === '${idB}'); const r = e.estado.rey; r.x = o.ciudad.x + 3; r.y = o.ciudad.y + 3; for (let i = 0; i < 30; i++) e.estado.mil.unidades.push({ id: 9000 + i, tipo: 'jinete', bando: 'rey', x: r.x, y: r.y + 1, vida: 80, cd: 0, flip: false, paso: 0, golpe: 0 }); })()`);
  await sleep(1000);
  const antesB = await B.ev(`Math.round(window.era.estado.eco.rec.oro)`), antesA = await A.ev(`Math.round(window.era.estado.eco.rec.oro)`);
  await A.ev(`window.era.abrirReinos()`);
  await sleep(800);
  await A.shot('p2p-3-reinos.png');
  check('se puede asaltar', await A.ev(`(() => { const b = document.querySelector('[data-dip="asaltar"][data-id="${idB}"]'); return !!b && !b.disabled; })()`), await A.ev(`document.querySelector('.reino-fila .motivo')?.textContent ?? ''`));
  await A.ev(`document.querySelector('[data-dip="asaltar"][data-id="${idB}"]').click()`);
  const robado = await A.waitFor(`Math.round(window.era.estado.eco.rec.oro) > ${antesA}`, 10000);
  const despuesB = await B.ev(`Math.round(window.era.estado.eco.rec.oro)`);
  check('el asalto roba recursos (y solo recursos)', !!robado && despuesB < antesB && (await B.ev(`!!window.era.estado.ciudad`)), `oro B ${antesB} → ${despuesB}`);
  check('no se puede repetir enseguida', !!(await A.ev(`(() => { window.era.abrirReinos(); return true; })()`)) && (await A.waitFor(`!!document.querySelector('[data-dip="asaltar"][data-id="${idB}"]')?.disabled`, 5000)) !== null);
  await A.ev(`document.getElementById('b-cerrar-reinos').click()`);
  // se va el anfitrión: lo releva el siguiente más veterano
  A.close();
  nav[0] = null;
  const relevo = await B.waitFor(`window.era.red.estado === 'anfitrion' || window.era.red.estado === 'cliente'`, 5000);
  const ok = await (async () => {
    const t0 = Date.now();
    while (Date.now() - t0 < 90000) {
      const eb = await B.ev(`window.era.red.estado`), ec = await C.ev(`window.era.red.estado`);
      const nb = await B.ev(`window.era.red.lista().length`), nc = await C.ev(`window.era.red.lista().length`);
      if (((eb === 'anfitrion' && ec === 'cliente') || (ec === 'anfitrion' && eb === 'cliente')) && nb === 1 && nc === 1) return `${eb}/${ec} en ${((Date.now() - t0) / 1000).toFixed(0)} s`;
      await sleep(1000);
    }
    console.log('estado final:', await B.ev(`window.era.red.estado`), await C.ev(`window.era.red.estado`), await B.ev(`window.era.red.lista().length`), await C.ev(`window.era.red.lista().length`));
    return null;
  })();
  check('si se va el anfitrión, otro lo releva y siguen juntos', !!ok, ok ?? 'sin relevo');
  void relevo;
  check('sin errores en consola', nav.every((P) => !P || P.errors.length === 0), nav.filter(Boolean).flatMap((P) => P.errors).join(' | '));
} finally {
  for (const P of nav) P?.close();
}
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
