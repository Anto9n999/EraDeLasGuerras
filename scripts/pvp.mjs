// Prueba PvP COMPLETO (v0.19) contra la nube real: B funda y se va; A asalta su ciudad SIN CONEXIÓN desde la pestaña
// «Todos los reinos»; informe en el buzón de los dos; B vuelve y paga las pérdidas una sola vez; mensaje; clasificación.
// Uso: node scripts/pvp.mjs [url]. Crea dos cuentas @era-test.dev y las borra al acabar (token sbp_).
import { execFileSync } from 'node:child_process';
import { browser, sleep, check, results } from './lib-navegador.mjs';

const APP = process.argv[2] ?? 'http://localhost:5200/';
const id = Date.now().toString(36);
const A = { email: `pvp-a-${id}@era-test.dev`, clave: 'prueba-era-123', nombre: 'Atila' };
const Bj = { email: `pvp-b-${id}@era-test.dev`, clave: 'prueba-era-123', nombre: 'Blasa' };
const sql = (q) => execFileSync(process.execPath, ['scripts/sql.mjs', '-e', q], { encoding: 'utf8' });

async function abrir(P) { await P.go(''); await P.waitFor(`window.era && window.era.listo()`, 90000); }
async function cuenta(P, j, modo) {
  await P.ev(`document.querySelector('[data-test=${modo === 'crear' ? 'crear-cuenta' : 'entrar'}]').click()`);
  await sleep(300);
  await P.type('[data-test=cu-email]', j.email);
  await P.type('[data-test=cu-clave]', j.clave);
  if (modo === 'crear') await P.type('[data-test=cu-nombre]', j.nombre);
  await P.ev(`document.querySelector('[data-test=cu-ok]').click()`);
  await sleep(2500);
  check(`${P.name}: cuenta (${modo})`, !!(await P.waitFor(`window.era && window.era.listo() && !!window.era.cuenta()`, 90000)));
}
async function irA(P, x, y) {
  return P.ev(`(() => { const e = window.era; for (let r = 0; r < 600; r += 3) for (let a = 0; a < 12; a++) {
    const px = Math.round(${x} + Math.cos(a / 12 * 6.283) * r) + 0.5, py = Math.round(${y} + Math.sin(a / 12 * 6.283) * r) + 0.5;
    e.estado.rey.x = px; e.estado.rey.y = py; if (!e.motivoFundar()) return [px, py]; } return null; })()`);
}
let PA = null, PB = null;
try {
  // ---------- B funda, guarda mucha riqueza y se desconecta ----------
  PB = await browser('pvp-b', 9441, APP);
  await abrir(PB);
  await cuenta(PB, Bj, 'crear');
  await PB.ev(`window.era.jugar()`);
  const posB = await irA(PB, 3000, 3000);
  check('B: sitio para fundar', !!posB);
  check('B: funda', await PB.ev(`window.era.fundar('Villablasa')`));
  await PB.ev(`Object.assign(window.era.estado.eco.rec, { comida: 1000, madera: 1000, piedra: 1000, hierro: 400, oro: 800 })`);
  await PB.ev(`window.era.guardarNube().then(() => true)`);
  await sleep(1500);
  const recB0 = await PB.ev(`({ ...window.era.estado.eco.rec })`);
  PB.close(); PB = null;
  // su ciudad es «vieja» (sin protección de novato) y su defensa baja
  sql(`update era_ciudades set fundada = now() - interval '1 hour', defensa = 5 where jugador = '${Bj.nombre}'`);

  // ---------- A asalta sin que B esté conectado ----------
  PA = await browser('pvp-a', 9442, APP);
  await abrir(PA);
  await cuenta(PA, A, 'crear');
  await PA.ev(`window.era.jugar()`);
  const posA = await irA(PA, posB[0] + 90, posB[1]);
  check('A: funda', !!posA && await PA.ev(`window.era.fundar('Atilania')`));
  await PA.ev(`window.era.guardarNube().then(() => true)`);
  await sleep(1200);
  const vec = await PA.ev(`window.era.pvp.vecinas().then((l) => l.map((c) => ({ uid: c.uid, j: c.jugador, x: c.x, y: c.y, riqueza: c.riqueza, puntos: c.puntos })))`);
  const vb = vec.find((c) => c.j === Bj.nombre);
  check('A: ve la ciudad de B con su riqueza publicada', !!vb && (vb.riqueza?.madera ?? 0) >= 900, JSON.stringify(vb));
  await PA.waitFor(`!/conectado/.test(window.era.pvp.motivo('${vb.uid}') ?? '')`, 30000);
  const mLejos = await PA.ev(`window.era.pvp.motivo('${vb.uid}')`);
  check('A: lejos, no puede asaltar', /Acércate/.test(mLejos), mLejos);
  await PA.ev(`(() => { const r = window.era.estado.rey; r.x = ${vb.x} + 3; r.y = ${vb.y} + 2; })()`);
  const mCerca = await PA.ev(`window.era.pvp.motivo('${vb.uid}')`);
  check('A: dentro de su territorio sí', mCerca === null, mCerca);
  const rec0 = await PA.ev(`({ ...window.era.estado.eco.rec })`);
  await PA.ev(`document.querySelector('[data-test=reinos]').click()`);
  await PA.ev(`document.querySelector('[data-test=pest-mundo]').click()`);
  await sleep(1500);
  await PA.shot('p1-mundo.png');
  await PA.ev(`document.querySelector('[data-test=mundo-asaltar]:not([disabled])').click()`);
  await sleep(4000);

  const rec1 = await PA.ev(`({ ...window.era.estado.eco.rec })`);
  check('A: el servidor resuelve el asalto y paga el botín (defensa 5)', rec1.madera > rec0.madera, JSON.stringify([rec0, rec1]));
  const cartasA = await PA.ev(`window.era.pvp.buzon().then((l) => l.map((c) => c.tipo + ':' + c.titulo))`);
  check('A: informe de batalla en su buzón', cartasA.some((t) => t.startsWith('asalto:')), JSON.stringify(cartasA));
  check('A: ya no puede repetir (tregua/espera)', !!(await PA.ev(`window.era.pvp.vecinas().then(() => window.era.pvp.motivo('${vb.uid}'))`)));
  await PA.ev(`window.era.pvp.pestana('mundo')`);
  await sleep(500);
  await PA.ev(`(() => { const i = document.querySelector('[data-msg="${vb.uid}"]'); i.value = 'Volveré, Blasa'; document.querySelector('[data-test=mundo-mensaje][data-uid="${vb.uid}"]').click(); })()`);
  await sleep(1500);
  await PA.ev(`window.era.pvp.pestana('ranking')`);
  await sleep(1500);
  await PA.shot('p2-clasificacion.png');
  check('A: clasificación con los dos reinos', await PA.ev(`document.querySelectorAll('table.clasif tr').length >= 3`));
  check('A: sin errores', PA.errors.length === 0, PA.errors.join(' | '));
  PA.close(); PA = null;

  // ---------- B vuelve: paga las pérdidas UNA vez y lee el buzón ----------
  PB = await browser('pvp-b2', 9443, APP);
  await abrir(PB);
  await cuenta(PB, Bj, 'entrar');
  await PB.ev(`window.era.jugar()`);
  const cartas = await PB.ev(`window.era.pvp.buzon().then((l) => l.map((c) => c.tipo))`);
  await sleep(800);
  const recB1 = await PB.ev(`({ ...window.era.estado.eco.rec })`);
  check('B: informe de defensa y mensaje en el buzón', cartas.includes('defensa') && cartas.includes('mensaje'), JSON.stringify(cartas));
  check('B: ha perdido recursos por el saqueo', recB1.madera < recB0.madera, JSON.stringify([recB0, recB1]));
  await PB.ev(`window.era.pvp.buzon()`);
  await sleep(500);
  const recB2 = await PB.ev(`({ ...window.era.estado.eco.rec })`);
  check('B: las pérdidas se cobran una sola vez', recB2.madera >= recB1.madera - 1, JSON.stringify([recB1, recB2]));
  await PB.ev(`document.querySelector('[data-test=reinos]').click()`);
  await PB.ev(`window.era.pvp.pestana('buzon')`);
  await sleep(1500);
  await PB.shot('p3-buzon.png');
  check('B: sin errores', PB.errors.length === 0, PB.errors.join(' | '));
} finally {
  PA?.close(); PB?.close();
  try { sql(`delete from auth.users where email like 'pvp-%-${id}@era-test.dev'`); console.log('cuentas de prueba borradas'); } catch (e) { console.log('no se pudieron borrar las cuentas', e.message); }
}
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
