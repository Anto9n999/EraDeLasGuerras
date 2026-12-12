// Prueba PASOS ESTRATÉGICOS (v0.20c) contra la nube real con 2 cuentas (@era-test.dev, se borran al final).
// A vence la guarnición de una fortaleza de paso y se la queda; B la cruza y paga peaje; B no puede quitársela en 10 min.
import { execFileSync } from 'node:child_process';
import { browser, sleep, check, results } from './lib-navegador.mjs';

const APP = process.argv[2] ?? 'http://localhost:5200/';
const id = Date.now().toString(36);
const J = (n) => ({ email: `pa-${n}-${id}@era-test.dev`, clave: 'prueba-era-123', nombre: n });
const A = J('Pedro'), Bj = J('Paula');
const sql = (q) => execFileSync(process.execPath, ['scripts/sql.mjs', '-e', q], { encoding: 'utf8' });

async function entrar(P, j, crear) {
  await P.go('');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`document.querySelector('[data-test=${crear ? 'crear-cuenta' : 'entrar'}]').click()`);
  await sleep(300);
  await P.type('[data-test=cu-email]', j.email);
  await P.type('[data-test=cu-clave]', j.clave);
  if (crear) await P.type('[data-test=cu-nombre]', j.nombre);
  await P.ev(`document.querySelector('[data-test=cu-ok]').click()`);
  await sleep(2500);
  check(`${j.nombre}: cuenta`, !!(await P.waitFor(`window.era && window.era.listo() && !!window.era.cuenta()`, 90000)));
  await P.ev(`window.era.jugar()`);
}
async function fundar(P, x, y, nombre) {
  const pos = await P.ev(`(() => { const e = window.era; for (let r = 0; r < 600; r += 3) for (let a = 0; a < 12; a++) {
    const px = Math.round(${x} + Math.cos(a / 12 * 6.283) * r) + 0.5, py = Math.round(${y} + Math.sin(a / 12 * 6.283) * r) + 0.5;
    e.estado.rey.x = px; e.estado.rey.y = py; if (!e.motivoFundar()) return [px, py]; } return null; })()`);
  check(`${nombre}: funda`, !!pos && await P.ev(`window.era.fundar('${nombre}')`));
  await P.ev(`Object.assign(window.era.estado.eco.rec, { comida: 2000, madera: 2000, piedra: 2000, hierro: 500, oro: 1000 })`);
  await P.ev(`window.era.guardarNube().then(() => true)`);
  return pos;
}

const uidDe = (nombre) => JSON.parse(sql(`select user_id from era_ciudades where jugador = '${nombre}'`).replace(/^\d+ /, ''))[0].user_id;

const pulsarE = async (P) => { await P.cmd('Input.dispatchKeyEvent', { type: 'keyDown', code: 'KeyE', key: 'e' }); await P.cmd('Input.dispatchKeyEvent', { type: 'keyUp', code: 'KeyE', key: 'e' }); };
const matarGuarnicion = (P, clave) => P.ev(`(() => { for (const u of window.era.estado.mil.unidades) if (u.campamento === '${clave}') u.vida = 0; return true; })()`);

let PA, PB;
try {
  PA = await browser('pa-a', 9471, APP); PB = await browser('pa-b', 9472, APP);
  await entrar(PA, A, true); await entrar(PB, Bj, true);
  await fundar(PA, 7000, 7000, 'Pedralia');
  await fundar(PB, 7300, 7000, 'Paulonia');
  await sleep(1500);
  const uA = uidDe(A.nombre);
  // el paso más cercano a la ciudad de A
  const pasos = await PA.ev(`window.era.pvp.pasosCerca(1500)`);
  check('hay pasos cerca', pasos.length > 0, String(pasos.length));
  const r = await PA.ev(`[window.era.estado.rey.x, window.era.estado.rey.y]`);
  const p = pasos.sort((a, b) => Math.hypot(a.x - r[0], a.y - r[1]) - Math.hypot(b.x - r[0], b.y - r[1]))[0];
  console.log('paso', p.clave, p.nombre, Math.round(p.x), Math.round(p.y));
  sql(`delete from era_pasos where clave = '${p.clave}'`);
  await PA.ev(`window.era.pvp.duenosPasos()`);

  // ---------- A llega: sale la guarnición; la vence y toma el paso ----------
  await PA.ev(`(() => { const r = window.era.estado.rey; r.x = ${p.x} + 6; r.y = ${p.y} + 2; })()`);
  await sleep(1500);
  const guardias = await PA.ev(`window.era.estado.mil.unidades.filter((u) => u.campamento === '${p.clave}').length`);
  check('A: aparece la guarnición del paso (12)', guardias === 12, String(guardias));
  await PA.ev(`window.era.ver(${p.x}, ${p.y}, 40, 'rey')`);
  await sleep(600);
  await PA.shot('pa1-guarnicion.png');
  await matarGuarnicion(PA, p.clave);
  await sleep(2500);
  const dueno = JSON.parse(sql(`select dueno, nombre from era_pasos where clave = '${p.clave}'`).replace(/^\d+ /, ''))[0];
  check('nube: A es el dueño del paso', dueno?.dueno === uA, JSON.stringify(dueno));
  await sleep(1500);
  check('A: ya no le sale guarnición en su paso', (await PA.ev(`window.era.estado.mil.unidades.filter((u) => u.campamento === '${p.clave}').length`)) === 0);
  await PA.shot('pa2-tomado.png');
  const oroA = await PA.ev(`window.era.estado.eco.rec.oro`);
  await sleep(3000);
  check('A: cobra renta del paso', (await PA.ev(`window.era.estado.eco.rec.oro`)) > oroA);

  // ---------- B cruza: paga peaje ----------
  await PB.ev(`window.era.pvp.duenosPasos()`);
  const oroB = await PB.ev(`window.era.estado.eco.rec.oro`);
  await PB.ev(`(() => { const r = window.era.estado.rey; r.x = ${p.x} + 2; r.y = ${p.y} + 2; })()`);
  await sleep(4000);
  const oroB2 = await PB.ev(`window.era.estado.eco.rec.oro`);
  check('B: paga 25 de oro de peaje', oroB2 <= oroB - 24, `${oroB} → ${oroB2}`);
  check('B: la guarnición no ataca a quien solo cruza', (await PB.ev(`window.era.estado.mil.unidades.filter((u) => u.campamento === '${p.clave}').length`)) === 0);
  await sleep(2000);
  check('B: el peaje no se cobra dos veces seguidas', (await PB.ev(`window.era.estado.eco.rec.oro`)) >= oroB2 - 1);
  const oroA2 = await PA.ev(`window.era.estado.eco.rec.oro`);
  await PA.ev(`window.era.pvp.buzon()`);
  await sleep(600);
  check('A: cobra el peaje por el buzón', (await PA.ev(`window.era.estado.eco.rec.oro`)) >= oroA2 + 24);

  // ---------- B asedia (E), vence la guarnición, pero el paso está protegido 10 min ----------
  await PB.ev(`(() => { const r = window.era.estado.rey; r.x = ${p.x} + 2; r.y = ${p.y} + 1; })()`);
  await pulsarE(PB);
  await sleep(1200);
  check('B: al asediar sale la guarnición', (await PB.ev(`window.era.estado.mil.unidades.filter((u) => u.campamento === '${p.clave}').length`)) > 0);
  await PB.ev(`window.era.ver(${p.x}, ${p.y}, 40, 'rey')`);
  await sleep(500);
  await PB.shot('pa3-asedio.png');
  await matarGuarnicion(PB, p.clave);
  await sleep(2500);
  const d2 = JSON.parse(sql(`select dueno from era_pasos where clave = '${p.clave}'`).replace(/^\d+ /, ''))[0];
  check('nube: sigue siendo de A (protegido 10 min)', d2?.dueno === uA);
  // pasados los 10 min, B sí puede
  sql(`update era_pasos set tomado = now() - interval '11 minutes' where clave = '${p.clave}'`);
  await PB.ev(`(() => { const m = window.era.estado.mil; delete m.arrasados['${p.clave}']; const r = window.era.estado.rey; r.x = ${p.x} + 2; r.y = ${p.y} + 1; m.rey.muerto = 0; })()`);
  await PB.ev(`window.era.pvp.duenosPasos()`);
  await pulsarE(PB);
  await sleep(1500);
  await matarGuarnicion(PB, p.clave);
  await sleep(2500);
  const d3 = JSON.parse(sql(`select dueno from era_pasos where clave = '${p.clave}'`).replace(/^\d+ /, ''))[0];
  check('nube: tras la tregua, B conquista el paso', d3?.dueno === uidDe(Bj.nombre));
  for (const P of [PA, PB]) check(`${P.name}: sin errores`, P.errors.length === 0, P.errors.join(' | '));
  sql(`delete from era_pasos where clave = '${p.clave}'`);
} finally {
  PA?.close(); PB?.close();
  try { sql(`delete from auth.users where email like 'pa-%-${id}@era-test.dev'`); console.log('cuentas de prueba borradas'); } catch (e) { console.log('no se pudieron borrar', e.message); }
}
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
