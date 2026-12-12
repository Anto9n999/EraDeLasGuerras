// Administrador: código, trucos y «resetear el mapa» (mundo nuevo y vuelta al original).
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const CODIGO = process.env.CODIGO_ADMIN ?? '';
const P = await browser('trucos', 9436, APP);
const cargar = async () => { await P.waitFor(`window.era && window.era.listo()`, 90000); await P.ev(`window.era.jugar()`); await P.ev(`window.confirm = () => true`); };
try {
  await P.go('?sinred');
  await cargar();
  check('sin código no es admin', !(await P.ev(`window.era.esAdmin()`)));
  check('un código falso no vale', !(await P.ev(`window.era.probarCodigoAdmin('hola')`)));
  check('el código bueno activa el modo admin', await P.ev(`window.era.probarCodigoAdmin(${JSON.stringify(CODIGO)})`));
  check('fundar', await P.ev(`window.era.fundar('Truquera')`));
  await P.ev(`window.era.abrirTrucos()`);
  await sleep(300);
  await P.ev(`document.querySelector('[data-test=t-recursos]').click()`);
  await P.ev(`document.querySelector('[data-test=t-era]').click()`);
  await P.ev(`document.querySelector('[data-test=t-libre]').click()`);
  await sleep(300);
  await P.shot('t1-trucos.png');
  check('+10.000 y era 2', await P.ev(`window.era.estado.eco.rec.oro > 9000 && window.era.estado.eco.era === 2`));
  const s0 = await P.ev(`window.era.M.SEMILLA`), i0 = await P.ev(`window.era.M.inicio().join()`);
  await P.ev(`window.era.truco('nuevo-mundo')`);
  await sleep(2000);
  await cargar();
  const s1 = await P.ev(`window.era.M.SEMILLA`), i1 = await P.ev(`window.era.M.inicio().join()`);
  check('mundo nuevo: otra semilla y otro mapa, partida a cero', s1 !== s0 && i1 !== i0 && !(await P.ev(`!!window.era.estado.ciudad`)), `${s0} → ${s1}`);
  await P.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y, 0.12)`);
  await P.waitFor(`window.era.stats.pendientes === 0`, 30000);
  await sleep(500);
  await P.shot('t2-mundo-nuevo.png');
  await P.ev(`window.era.truco('mundo-original')`);
  await sleep(2000);
  await cargar();
  check('de vuelta al mundo original', (await P.ev(`window.era.M.SEMILLA`)) === 20261212);
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
