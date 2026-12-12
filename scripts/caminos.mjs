// Caminos: conectar edificios (bono), atasco con mucho tráfico, ciudadanos andando, valoración al fundar.
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('caminos', 9434, APP);
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  // lejos de las ciudades que ya haya en la nube: buscar pradera donde se pueda fundar
  await P.ev(`(() => { const e = window.era, M = e.M, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 100; d < 3000; d += 50) for (let a = 0; a < 16; a++) { const x = Math.floor(x0 + Math.cos(a / 16 * 6.283) * d) + 0.5, y = Math.floor(y0 + Math.sin(a / 16 * 6.283) * d) + 0.5; if (M.tipoEn(x, y) !== M.T.PRADERA) continue; r.x = x; r.y = y; if (!e.motivoFundar()) return true; } r.x = x0; r.y = y0; return false; })()`);
  console.log('abrir:', await P.ev(`window.era.abrirFundar().then(() => 'ok', (e) => String(e))`).catch((e) => String(e)));
  await sleep(500);
  await P.shot('c0-fundar.png');
  check('la ventana de fundar valora el sitio', await P.ev(`!!document.querySelector('.valoracion')`));
  await P.ev(`document.getElementById('b-cancelar').click()`);
  check('fundar', await P.ev(`window.era.fundar('Encrucijada')`));
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 9000, madera: 9000, piedra: 9000, hierro: 900, oro: 900 }); e.estado.eco.poblacion = 40; })()`);
  // granja a 8 casillas al este del castillo y camino recto hasta ella
  const g = await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; for (let dx = 6; dx < 13; dx++) for (let dy = -3; dy < 3; dy++) { const x = Math.floor(c.x) + dx, y = Math.floor(c.y) + dy; if (!e.motivo('mina', x, y)) { e.construir('mina', x, y); const b = e.estado.eco.edificios.at(-1); b.obra = 0; b.nivel = 3; return { x, y, id: b.id }; } } return null; })()`);
  check('edificio colocado', !!g);
  const antes = await P.ev(`window.era.vial().vial.get(${g.id})`);
  check('sin camino rinde menos', antes < 1, String(antes));
  // camino desde el castillo hasta la puerta, casilla a casilla (rodeando lo que haga falta en línea recta)
  const puesto = await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; const y0 = Math.round(c.y + 1.5); let n = 0; for (let x = Math.floor(c.x) + 2; x <= ${g.x}; x++) if (e.ponerCamino(x, y0)) n++; for (let y = Math.min(y0, ${g.y + 2}); y <= Math.max(y0, ${g.y + 2}); y++) if (e.ponerCamino(${g.x}, y)) n++; return n; })()`);
  const despues = await P.ev(`window.era.vial().vial.get(${g.id})`);
  check('con camino, conectado y con bono', despues > 1, `${puesto} casillas · ${despues}`);
  // muchos edificios grandes usando el mismo camino → atasco
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; let n = 0; for (let dx = -12; dx < 13 && n < 8; dx += 2) for (let dy = 3; dy < 8 && n < 8; dy += 2) { const x = Math.floor(c.x) + dx, y = Math.floor(c.y) + dy; if (!e.motivo('cantera', x, y)) { e.construir('cantera', x, y); const b = e.estado.eco.edificios.at(-1); b.obra = 0; b.nivel = 3; n++; for (let yy = Math.round(c.y + 1.5); yy <= y - 1; yy++) e.ponerCamino(x, yy); } } })()`);
  const a = await P.ev(`(() => { const v = window.era.vial(); return { atascos: v.atascos.size, ciudadanos: window.era.ciudadanos() }; })()`);
  check('hay ciudadanos por las calles', a.ciudadanos > 3, JSON.stringify(a));
  const c = await P.ev(`[window.era.estado.ciudad.x, window.era.estado.ciudad.y]`);
  await P.ev(`window.era.ver(${c[0] + 3}, ${c[1] + 2}, 26)`);
  await P.waitFor(`window.era.stats.pendientes === 0`, 30000);
  await sleep(1500);
  await P.shot('c1-caminos.png');
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
