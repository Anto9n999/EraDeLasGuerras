// Prueba TEMPORADAS y LOGROS (v0.28) contra la nube real con 1 cuenta (@era-test.dev, se borra al final).
import { execFileSync } from 'node:child_process';
import { browser, sleep, check, results } from './lib-navegador.mjs';

const APP = process.argv[2] ?? 'http://localhost:5200/';
const id = Date.now().toString(36);
const J = (n) => ({ email: `te-${n}-${id}@era-test.dev`, clave: 'prueba-era-123', nombre: n });
const A = J('Tomasa'), Bj = J('Teo');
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


let PA;
try {
  PA = await browser('te-a', 9561, APP);
  await entrar(PA, A, true);
  await fundar(PA, 8000, 7000, 'Tomasia');
  await sleep(1000);
  const t = await PA.ev(`window.era.pvp.temporada()`);
  check('suma puntos de temporada (jefe = 300)', t.puntos >= 300, JSON.stringify(t));
  await sleep(2500);
  const fila = JSON.parse(sql(`select puntos, temporada from era_temporada where nombre = '${A.nombre}'`).replace(/^\d+ /, ''))[0];
  check('nube: se guardan los puntos', fila && fila.puntos >= 300, JSON.stringify(fila));
  await PA.ev(`document.querySelector('[data-test=reinos]').click()`);
  await PA.ev(`window.era.pvp.pestana('temporada')`);
  await sleep(2500);
  check('la pestaña Temporada te muestra en la clasificación', /Tomasa/.test(await PA.ev(`document.getElementById('reinos-temporada').textContent`)));
  await PA.shot('t1-temporada.png');
  await PA.ev(`document.getElementById('b-cerrar-reinos').click()`);
  await PA.ev(`(() => { const e = window.era; e.estado.logros.hordas = 1; })()`);
  await sleep(2500);
  check('logro «Primera sangre» con premio', await PA.ev(`window.era.estado.logros.hechos.includes('primera_horda')`));
  check(`${PA.name}: sin errores`, PA.errors.length === 0, PA.errors.join(' | '));
} finally {
  PA?.close();
  try { sql(`delete from auth.users where email like 'te-%-${id}@era-test.dev'`); console.log('cuenta de prueba borrada'); } catch (e) { console.log('no se pudo borrar', e.message); }
}
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
