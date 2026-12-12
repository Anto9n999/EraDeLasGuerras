// Prueba COMERCIO y TRATADOS (v0.20) contra la nube real con 3 cuentas (@era-test.dev, se borran al final):
// A manda una caravana a B; C la asalta por el camino (E) y se lleva la mitad; llega y B cobra el resto por el buzón.
// A y B firman NO AGRESIÓN (A ya no puede asaltar a B); B ofrece TRIBUTO a A y, pasadas 2 h, A cobra.
// Uso: node scripts/comercio.mjs [url]
import { execFileSync } from 'node:child_process';
import { browser, sleep, check, results } from './lib-navegador.mjs';

const APP = process.argv[2] ?? 'http://localhost:5200/';
const id = Date.now().toString(36);
const J = (n) => ({ email: `com-${n}-${id}@era-test.dev`, clave: 'prueba-era-123', nombre: n });
const A = J('Abel'), Bj = J('Berta'), Cj = J('Caco');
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

let PA, PB, PC;
try {
  PA = await browser('com-a', 9451, APP); PB = await browser('com-b', 9452, APP); PC = await browser('com-c', 9453, APP);
  await entrar(PA, A, true); await entrar(PB, Bj, true); await entrar(PC, Cj, true);
  const pa = await fundar(PA, 5000, 5000, 'Abelia');
  const pb = await fundar(PB, 5400, 5000, 'Bertania');
  await fundar(PC, 5200, 5300, 'Caconia');
  await sleep(1500);
  const uB = uidDe(Bj.nombre), uA = uidDe(A.nombre);

  // ---------- caravana A → B ----------
  const mad0 = await PA.ev(`window.era.estado.eco.rec.madera`);
  await PA.ev(`window.era.pvp.vecinas()`);
  await PA.ev(`window.era.pvp.enviar('${uB}', 'madera', 600)`);
  check('A: la caravana se lleva la madera', (await PA.ev(`window.era.estado.eco.rec.madera`)) <= mad0 - 600);
  const car = (await PC.ev(`window.era.pvp.caravanas()`)).find((k) => k.deNombre === A.nombre);
  check('C: ve la caravana de A por el mapa', !!car, JSON.stringify(car));
  // C se pone donde va a pasar la caravana ahora mismo y pulsa E
  await PC.ev(`(() => { const k = window.era.estado && ${JSON.stringify(car)}; const t = Math.max(0, Math.min(1, (Date.now() - k.salida) / (k.llegada - k.salida))); const r = window.era.estado.rey; r.x = k.x0 + (k.x1 - k.x0) * t + 0.5; r.y = k.y0 + (k.y1 - k.y0) * t; })()`);
  check('C: puede asaltarla', (await PC.ev(`window.era.pvp.asaltable()`)) === car.id);
  await PC.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y, 32, 'rey')`);
  await sleep(800);
  await PC.shot('q1-caravana.png');
  const madC0 = await PC.ev(`window.era.estado.eco.rec.madera`);
  await PC.cmd('Input.dispatchKeyEvent', { type: 'keyDown', code: 'KeyE', key: 'e' });
  await PC.cmd('Input.dispatchKeyEvent', { type: 'keyUp', code: 'KeyE', key: 'e' });
  await sleep(2500);
  check('C: se lleva la mitad (300 madera)', (await PC.ev(`window.era.estado.eco.rec.madera`)) >= madC0 + 299, String(await PC.ev(`window.era.estado.eco.rec.madera`)));
  // la caravana llega (adelantamos su llegada) y B cobra el resto
  sql(`update era_caravanas set llegada = now() - interval '1 second' where id = ${car.id}`);
  await PB.ev(`window.era.pvp.caravanas()`);
  const madB0 = await PB.ev(`window.era.estado.eco.rec.madera`);
  await PB.ev(`window.era.pvp.buzon()`);
  await sleep(500);
  check('B: le llega el resto de la caravana (300)', (await PB.ev(`window.era.estado.eco.rec.madera`)) >= madB0 + 299);

  // ---------- no agresión A ↔ B ----------
  await PA.ev(`window.era.pvp.proponer('${uB}', 'no-agresion', 0, 'oro')`);
  await sleep(800);
  const tB = await PB.ev(`window.era.pvp.tratados()`);
  const prop = tB.find((t) => t.tipo === 'no-agresion');
  check('B: recibe la propuesta de no agresión', !!prop && prop.estado === 'propuesto');
  await PB.ev(`window.era.pvp.responder(${prop.id}, true)`);
  await PA.ev(`window.era.pvp.tratados()`);
  await PA.ev(`(() => { const r = window.era.estado.rey; r.x = ${pb[0]} + 3; r.y = ${pb[1]} + 2; })()`);
  sql(`update era_ciudades set fundada = now() - interval '1 hour' where jugador = '${Bj.nombre}'`);
  await PA.ev(`window.era.pvp.vecinas()`);
  check('A: con no agresión no puede asaltar a B', /aliado/.test(await PA.ev(`window.era.pvp.motivo('${uB}')`) ?? ''));

  // ---------- tributo B → A (10 oro por hora) ----------
  await PB.ev(`window.era.pvp.proponer('${uA}', 'tributo-yo', 10, 'oro')`);
  await sleep(800);
  const tA = (await PA.ev(`window.era.pvp.tratados()`)).find((t) => t.tipo === 'tributo');
  check('A: recibe el tributo propuesto', !!tA);
  await PA.ev(`window.era.pvp.responder(${tA.id}, true)`);
  sql(`update era_tratados set ultimo_pago = now() - interval '2 hours 5 minutes' where id = ${tA.id}`);
  const oroB0 = await PB.ev(`window.era.estado.eco.rec.oro`);
  await PB.ev(`window.era.pvp.tratados()`);
  check('B: paga 2 h de tributo (20 oro)', (await PB.ev(`window.era.estado.eco.rec.oro`)) <= oroB0 - 19);
  const oroA0 = await PA.ev(`window.era.estado.eco.rec.oro`);
  await PA.ev(`window.era.pvp.buzon()`);
  check('A: cobra el tributo', (await PA.ev(`window.era.estado.eco.rec.oro`)) >= oroA0 + 19);
  await PA.ev(`document.querySelector('[data-test=reinos]').click()`);
  await PA.ev(`window.era.pvp.pestana('tratados')`);
  await sleep(1200);
  await PA.shot('q2-tratados.png');
  for (const P of [PA, PB, PC]) check(`${P.name}: sin errores`, P.errors.length === 0, P.errors.join(' | '));
} finally {
  PA?.close(); PB?.close(); PC?.close();
  try { sql(`delete from auth.users where email like 'com-%-${id}@era-test.dev'`); console.log('cuentas de prueba borradas'); } catch (e) { console.log('no se pudieron borrar', e.message); }
}
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
