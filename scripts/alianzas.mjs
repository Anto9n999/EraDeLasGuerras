// Prueba ALIANZAS (v0.20b) contra la nube real con 2 cuentas (@era-test.dev, se borran al final).
// Uso: node scripts/alianzas.mjs [url]
import { execFileSync } from 'node:child_process';
import { browser, sleep, check, results } from './lib-navegador.mjs';

const APP = process.argv[2] ?? 'http://localhost:5200/';
const id = Date.now().toString(36);
const J = (n) => ({ email: `al-${n}-${id}@era-test.dev`, clave: 'prueba-era-123', nombre: n });
const A = J('Alba'), Bj = J('Bruno');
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

let PA, PB;
try {
  PA = await browser('al-a', 9461, APP); PB = await browser('al-b', 9462, APP);
  await entrar(PA, A, true); await entrar(PB, Bj, true);
  await fundar(PA, 6000, 6000, 'Albania');
  const pb = await fundar(PB, 6300, 6000, 'Brunovia');
  await sleep(1500);
  const uB = uidDe(Bj.nombre);
  const nombreAl = 'Escamas ' + id.slice(-4);

  // ---------- A funda la alianza desde la pestaña Alianza ----------
  await PA.ev(`document.querySelector('[data-test=reinos]').click()`);
  await PA.ev(`window.era.pvp.pestana('alianza')`);
  await sleep(1500);
  await PA.type('[data-test=al-nombre]', nombreAl);
  await PA.type('[data-test=al-tag]', 'ESC');
  await PA.ev(`document.querySelector('[data-test=al-crear]').click()`);
  await sleep(2500);
  let sA = await PA.ev(`window.era.pvp.alianza()`);
  const al = sA.alianzas.find((a) => a.nombre === nombreAl);
  check('A: funda la alianza y es líder', !!al && sA.miembros.some((m) => m.alianza === al.id && m.nombre === A.nombre && m.rango === 'lider'), JSON.stringify(sA.miembros.slice(-3)));

  // ---------- invita a B; B acepta ----------
  await PA.ev(`window.era.pvp.vecinas()`);
  await PA.ev(`window.era.N.invitarAlianza('${uB}')`);
  await sleep(800);
  let sB = await PB.ev(`window.era.pvp.alianza()`);
  check('B: recibe la invitación', sB.invitaciones.includes(al.id));
  await PB.ev(`document.querySelector('[data-test=reinos]').click()`);
  await PB.ev(`window.era.pvp.pestana('alianza')`);
  await sleep(1500);
  check('B: ve el botón Unirme', !!(await PB.ev(`!!document.querySelector('[data-test=al-unirse]')`)));
  await PB.ev(`document.querySelector('[data-test=al-unirse]').click()`);
  await sleep(2500);
  sB = await PB.ev(`window.era.pvp.alianza()`);
  check('B: ya es miembro', sB.miembros.some((m) => m.uid === uB && m.alianza === al.id));

  // ---------- chat ----------
  await PB.type('[data-test=al-chat]', 'Hola desde Brunovia');
  await PB.ev(`document.querySelector('[data-test=al-chat-enviar]').click()`);
  await sleep(1500);
  sA = await PA.ev(`window.era.pvp.alianza()`);
  check('A: lee el mensaje de B en el chat', sA.chat.some((c) => /Hola desde Brunovia/.test(c.texto)), JSON.stringify(sA.chat.slice(0, 3)));

  // ---------- rangos ----------
  await PA.ev(`window.era.N.rangoAlianza('${uB}', 'oficial')`);
  sB = await PB.ev(`window.era.pvp.alianza()`);
  check('B: ascendido a oficial', sB.miembros.some((m) => m.uid === uB && m.rango === 'oficial'));
  const rB = await PB.ev(`window.era.N.expulsarAlianza(${JSON.stringify(sA.miembros.find((m) => m.nombre === A.nombre)?.uid)})`);
  check('B (oficial) no puede expulsar al líder', !rB.ok, JSON.stringify(rB));

  // ---------- no pueden asaltarse ----------
  await PA.ev(`(() => { const r = window.era.estado.rey; r.x = ${pb[0]} + 3; r.y = ${pb[1]} + 2; })()`);
  sql(`update era_ciudades set fundada = now() - interval '1 hour' where jugador = '${Bj.nombre}'`);
  await PA.ev(`window.era.pvp.vecinas()`);
  const mot = await PA.ev(`window.era.pvp.motivo('${uB}')`) ?? '';
  check('A: la interfaz no deja asaltar a B (misma alianza)', /aliado|alianza/.test(mot), mot);
  const rAs = await PA.ev(`window.era.N.asaltar('${uB}', 500)`);
  check('servidor: rechaza el asalto (ERA_MISMA_ALIANZA)', !rAs.ok && /MISMA_ALIANZA/.test(rAs.error), JSON.stringify(rAs));
  await PA.ev(`window.era.pvp.pestana('alianza')`);
  await sleep(1500);
  await PA.shot('al-alianza.png');

  // ---------- B sale ----------
  await PB.ev(`window.era.N.salirAlianza()`);
  sA = await PA.ev(`window.era.pvp.alianza()`);
  check('B: sale de la alianza', !sA.miembros.some((m) => m.uid === uB));
  for (const P of [PA, PB]) check(`${P.name}: sin errores`, P.errors.length === 0, P.errors.join(' | '));
} finally {
  PA?.close(); PB?.close();
  try { sql(`delete from auth.users where email like 'al-%-${id}@era-test.dev'`); sql(`delete from era_alianzas where nombre like 'Escamas ${id.slice(-4)}'`); console.log('cuentas de prueba borradas'); } catch (e) { console.log('no se pudieron borrar', e.message); }
}
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
