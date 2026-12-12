// Prueba ONLINE (v0.6): cuentas, partida en la nube y mundo compartido con dos jugadores reales.
// Uso: node scripts/online.mjs [url]   (por defecto el servidor de desarrollo, puerto 5200)
// Crea dos cuentas <algo>@era-test.dev → borrarlas después con un token sbp_:
//   delete from auth.users where email like '%@era-test.dev';
import { browser, sleep, check, results } from './lib-navegador.mjs';

const APP = process.argv[2] ?? 'http://localhost:5200/';
const id = Date.now().toString(36);
const A = { email: `rey-a-${id}@era-test.dev`, clave: 'prueba-era-123', nombre: 'Ana' };
const Bj = { email: `rey-b-${id}@era-test.dev`, clave: 'prueba-era-123', nombre: 'Beto' };

async function abrir(P) {
  await P.go('');
  check(`${P.name}: carga`, !!(await P.waitFor(`window.era && window.era.listo()`, 90000)));
}
async function crearCuenta(P, j) {
  await P.ev(`document.querySelector('[data-test=crear-cuenta]').click()`);
  await sleep(300);
  await P.type('[data-test=cu-email]', j.email);
  await P.type('[data-test=cu-clave]', j.clave);
  await P.type('[data-test=cu-nombre]', j.nombre);
  await P.ev(`document.querySelector('[data-test=cu-ok]').click()`);
  // tras crear la cuenta la página se recarga sola
  await sleep(2500);
  const ok = await P.waitFor(`window.era && window.era.listo() && !!window.era.cuenta()`, 90000);
  const err = await P.ev(`(document.querySelector('[data-test=cu-error]')||{}).textContent || ''`).catch(() => '');
  check(`${P.name}: cuenta creada y sesión abierta`, !!ok, err);
}
/** Pone al Rey en tierra fundable cerca de (x, y). */
async function irA(P, x, y) {
  return P.ev(`(() => { const e = window.era; for (let r = 0; r < 400; r += 3) for (let a = 0; a < 12; a++) {
    const px = Math.round(${x} + Math.cos(a / 12 * 6.283) * r) + 0.5, py = Math.round(${y} + Math.sin(a / 12 * 6.283) * r) + 0.5;
    e.estado.rey.x = px; e.estado.rey.y = py; if (!e.motivoFundar()) return [px, py]; } return null; })()`);
}

const PA = await browser('online-a', 9431, APP);
const PB = await browser('online-b', 9432, APP);
try {
  // ---------- Jugador A: cuenta, ciudad, guardado en la nube ----------
  await abrir(PA);
  check('A: sin cuenta se ofrece Entrar / Crear cuenta', await PA.ev(`!!document.querySelector('[data-test=crear-cuenta]')`));
  await crearCuenta(PA, A);
  check('A: el nombre de Rey es el elegido', (await PA.ev(`window.era.cuenta().nombre`)) === 'Ana');
  await PA.ev(`window.era.jugar()`);
  const posA = await irA(PA, 930, 1000);
  check('A: sitio para fundar', !!posA, JSON.stringify(posA));
  check('A: funda su ciudad', await PA.ev(`window.era.fundar('Escamia')`));
  await PA.ev(`(() => { const e = window.era; e.estado.eco.rec.madera = 999; const c = e.estado.ciudad; for (const [dx, dy] of [[3, 1], [-5, 1], [3, -5]]) e.construir('casa', Math.floor(c.x) + dx, Math.floor(c.y) + dy); e.simular(20); })()`);
  check('A: guarda en la nube', await PA.ev(`window.era.guardarNube().then(() => true)`));
  await sleep(1000);
  await PA.shot('40-online-a.png');
  // recargar: la partida vuelve desde la nube (borramos la copia local para asegurarnos)
  await PA.ev(`(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('era-de-las-guerras.v1.')) localStorage.removeItem(k); return true; })()`);
  await abrir(PA);
  check('A: tras recargar sin copia local, la ciudad viene de la nube', (await PA.ev(`window.era.estado.ciudad && window.era.estado.ciudad.nombre`)) === 'Escamia');
  check('A: los edificios también', (await PA.ev(`window.era.estado.eco.edificios.length`)) >= 1);

  // ---------- Jugador B: ve la ciudad de A y no puede fundar encima ----------
  await abrir(PB);
  await crearCuenta(PB, Bj);
  await PB.ev(`window.era.refrescarVecinas()`);
  const vistas = await PB.ev(`window.era.vecinas().map(v => v.nombre + '|' + v.jugador + '|' + v.nivel + '|' + v.edificios.length)`);
  check('B: ve la ciudad de A con su nombre y nivel', vistas.some((v) => v.startsWith('Escamia|Ana|1')), vistas.join(', '));
  await PB.ev(`window.era.jugar()`);
  const cerca = await PB.ev(`(() => { const e = window.era, v = e.vecinas().find(v => v.nombre === 'Escamia'); let ultimo = null;
    // terreno llano a 15-55 casillas: así el único motivo para no fundar es la distancia
    for (let r = 15; r < 56; r += 4) for (let a = 0; a < 16; a++) {
      e.estado.rey.x = Math.round(v.x + Math.cos(a / 16 * 6.283) * r) + 0.5; e.estado.rey.y = Math.round(v.y + Math.sin(a / 16 * 6.283) * r) + 0.5;
      ultimo = e.motivoFundar(); if (/Demasiado cerca/.test(ultimo ?? '')) return ultimo; }
    return ultimo; })()`);
  check('B: no puede fundar cerca de Escamia', /Demasiado cerca de Escamia/.test(cerca ?? ''), cerca);
  check('B: el botón de fundar tampoco lo permite', !(await PB.ev(`window.era.fundar('Intrusa')`)));
  // el servidor también lo impide aunque se salte la comprobación del juego
  const srv = await PB.ev(`window.era.N.publicarCiudad({ nombre: 'Trampa', x: ${posA[0]} + 10, y: ${posA[1]}, nivel: 1, radio: 14, edificios: [] })`);
  check('servidor: rechaza una ciudad pegada a otra', !srv.ok && srv.cerca === 'Escamia', JSON.stringify(srv));
  // ver la ciudad de A en pantalla
  await PB.ev(`(() => { const v = window.era.vecinas().find(v => v.nombre === 'Escamia'); window.era.ver(v.x, v.y + 2, 20); })()`);
  await PB.waitFor(`window.era.stats.pendientes === 0`, 20000);
  await sleep(600);
  await PB.shot('41-online-b-ve-a.png');
  await PB.ev(`(() => { const v = window.era.vecinas().find(v => v.nombre === 'Escamia'); window.era.ver(v.x, v.y, 0.8); })()`);
  await PB.waitFor(`window.era.stats.pendientes === 0`, 20000);
  await sleep(400);
  await PB.shot('42-online-b-ve-a-lejos.png');
  const posB = await irA(PB, posA[0] + 120, posA[1]);
  check('B: funda lejos de A', !!posB && (await PB.ev(`window.era.fundar('Vaporia')`)));
  await PB.ev(`window.era.guardarNube()`);
  await PA.ev(`window.era.refrescarVecinas()`);
  check('A: ahora ve la ciudad de B', (await PA.ev(`window.era.vecinas().map(v => v.nombre)`)).includes('Vaporia'));
  const errores = [...PA.errors, ...PB.errors].filter((e) => !/favicon|Failed to load resource/.test(e));
  check('sin errores en consola', errores.length === 0, errores.slice(0, 3).join(' | '));
} finally {
  PA.close();
  PB.close();
}
console.log(results.every(Boolean) ? '\nTODO OK' : `\nFALLOS: ${results.filter((r) => !r).length}`);
console.log(`Cuentas de prueba creadas: ${A.email}, ${Bj.email}`);
process.exit(results.every(Boolean) ? 0 : 1);
