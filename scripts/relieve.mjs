// Capturas del relieve por terrazas a distintos zooms alrededor del inicio.
// Uso: node scripts/relieve.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';

const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('relieve', 9412, APP);
try {
  await P.go('?sinred');
  const t0 = Date.now();
  check('carga el mundo', !!(await P.waitFor(`window.era && window.era.listo()`, 90000)));
  console.log(`carga: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await P.ev(`window.era.jugar()`);
  const esperar = async () => { await P.waitFor(`window.era.stats.pendientes === 0`, 60000); await sleep(400); };
  await esperar();
  await P.shot('r01-rey.png');
  const [ix, iy] = await P.ev(`[window.era.estado.rey.x, window.era.estado.rey.y]`);
  // buscar una escalera cerca para enseñarla
  const esc = await P.ev(`(() => { const M = window.era.M; for (let r = 1; r < 200; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (Math.max(Math.abs(x), Math.abs(y)) !== r) continue; const X = Math.floor(${ix}) + x, Y = Math.floor(${iy}) + y; if (M.tipoEn(X, Y) === M.T.ESCALERA) return [X, Y]; } return null; })()`);
  const vistas = [
    ['r02-mundo', 8192, 8192, 0.06],
    ['r03-continente', ix, iy, 0.5],
    ['r04-region', ix, iy, 3],
    ['r05-comarca', ix, iy, 7],
    ['r06-detalle', ix, iy, 24],
  ];
  if (esc) vistas.push(['r07-escalera', esc[0] + 0.5, esc[1] + 0.5, 40], ['r08-escalera-lejos', esc[0], esc[1], 16]);
  for (const [n, x, y, s] of vistas) {
    await P.ev(`window.era.ver(${x}, ${y}, ${s})`);
    await esperar();
    await P.shot(`${n}.png`);
  }
} finally {
  P.close();
}
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
