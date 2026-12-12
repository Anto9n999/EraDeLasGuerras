// v0.22: el mar. Puerto, embarcar con tropas caminando hacia el agua, piratas en alta mar, tesoro de isla, desembarcar.
// Uso: node scripts/mar.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('mar', 9491, APP);
const tecla = async (code, ms) => { await P.cmd('Input.dispatchKeyEvent', { type: 'keyDown', code, key: code.slice(-1).toLowerCase() }); await sleep(ms); await P.cmd('Input.dispatchKeyEvent', { type: 'keyUp', code, key: code.slice(-1).toLowerCase() }); };
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 0; d < 900; d += 3) for (let a = 0; a < 12; a++) { r.x = Math.round(x0 + Math.cos(a / 12 * 6.283) * d) + 0.5; r.y = Math.round(y0 + Math.sin(a / 12 * 6.283) * d) + 0.5; if (!e.motivoFundar()) return true; } return false; })()`);
  check('fundar', await P.ev(`window.era.fundar('Marea')`));
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 9000, madera: 9000, piedra: 9000, hierro: 9000, oro: 9000 }); e.estado.eco.poblacion = 40; e.estado.eco.era = 2; })()`);
  check('sin puerto: no se puede construir sin Astilleros', !(await P.ev(`window.era.E.desbloqueado(window.era.estado.eco, 'puerto', 3)`)));
  await P.ev(`(() => { const e = window.era.estado.eco; e.tec = { hechas: ['cartografia', 'astilleros', 'brujula'], actual: null }; e.edificios.push({ id: 900, tipo: 'puerto', x: window.era.estado.ciudad.x + 4, y: window.era.estado.ciudad.y + 4, nivel: 1, obra: 0, obraTotal: 10, factor: 1 }); })()`);
  // una orilla: tierra con mar abierto al este
  const orilla = await P.ev(`(() => { const e = window.era, M = e.M, r = e.estado.rey; for (let d = 10; d < 2500; d += 9) for (let a = 0; a < 24; a++) { const x0 = Math.floor(r.x + Math.cos(a / 24 * 6.283) * d), y = Math.floor(r.y + Math.sin(a / 24 * 6.283) * d); if (!(M.VELOCIDAD[M.tipoEn(x0, y)] > 0)) continue; for (let k = 1; k < 80; k++) { const x = x0 + k; const t = M.tipoEn(x, y); if (t <= 1) { const ok = M.VELOCIDAD[M.tipoEn(x - 1, y)] > 0 && M.tipoEn(x - 1, y) !== 3 && [0, 2, 4, 8, 14].every((q) => M.tipoEn(x + q, y) <= 1); if (ok) return [x - 0.5, y + 0.5]; break; } if (!(M.VELOCIDAD[t] > 0)) break; } } return null; })()`);
  check('hay una orilla con mar abierto', !!orilla, JSON.stringify(orilla));
  await P.ev(`(() => { const e = window.era, r = e.estado.rey; r.x = ${orilla[0]}; r.y = ${orilla[1]}; e.entrenarYa('lancero', 4); for (const u of e.estado.mil.unidades) { u.x = r.x - 2; u.y = r.y; } e.ver(r.x, r.y, 24, 'rey'); })()`);
  await sleep(500);
  await tecla('KeyD', 1200);
  check('al caminar hacia el agua, embarca', await P.ev(`!!window.era.estado.mil.navegando`));
  check('las 4 tropas suben a bordo', (await P.ev(`window.era.estado.mil.abordo.length`)) === 4);
  await tecla('KeyD', 1500);
  await sleep(300);
  await P.shot('m1-barco.png');
  // alta mar y piratas
  const alta = await P.ev(`(() => { const e = window.era, M = e.M, r = e.estado.rey; for (let d = 0; d < 400; d += 4) { const x = r.x + d; let ok = true; for (let k = -12; k <= 12 && ok; k += 3) for (let j = -12; j <= 12 && ok; j += 3) ok = M.tipoEn(x + k, r.y + j) <= 1; if (ok) return [x, r.y]; } return null; })()`);
  check('hay alta mar cerca', !!alta);
  await P.ev(`(() => { const r = window.era.estado.rey; r.x = ${alta?.[0]}; r.y = ${alta?.[1]}; window.era.pvp.mar.piratasYa(); })()`);
  await sleep(600);
  check('aparecen barcos piratas', (await P.ev(`window.era.estado.mil.unidades.filter(u => u.tipo === 'pirata').length`)) >= 2);
  await P.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y, 24, 'rey')`);
  await sleep(1500);
  await P.shot('m2-piratas.png');
  const oro0 = await P.ev(`window.era.estado.eco.rec.oro`);
  await P.ev(`(() => { window.era.estado.mil.rey.vida = 9999; })()`);
  await P.ev(`window.era.combatir(40)`);
  check('el barco hunde a los piratas y da botín', (await P.ev(`window.era.estado.mil.unidades.filter(u => u.tipo === 'pirata').length`)) === 0 && (await P.ev(`window.era.estado.eco.rec.oro`)) > oro0 + 100);
  // tesoro de isla
  const t = await P.ev(`window.era.pvp.mar.tesoros(1500).sort((a, b) => Math.hypot(a.x - window.era.estado.rey.x, a.y - window.era.estado.rey.y) - Math.hypot(b.x - window.era.estado.rey.x, b.y - window.era.estado.rey.y))[0]`);
  check('hay un tesoro de isla cerca', !!t);
  const oro1 = await P.ev(`window.era.estado.eco.rec.oro`);
  await P.ev(`(() => { const e = window.era; e.estado.mil.navegando = false; const r = e.estado.rey; r.x = ${t.x} + 1.5; r.y = ${t.y}; e.ver(r.x, r.y, 24, 'rey'); })()`);
  await sleep(300);
  await P.shot('m3-tesoro.png');
  await tecla('KeyA', 300);
  await sleep(400);
  check('recoge el tesoro', (await P.ev(`window.era.estado.eco.rec.oro`)) >= oro1 + t.botin.oro - 1, `${oro1} → ${await P.ev(`window.era.estado.eco.rec.oro`)}`);
  // desembarcar con las tropas: volver a la orilla en barco
  await P.ev(`(() => { const e = window.era, r = e.estado.rey; e.estado.mil.navegando = true; r.x = ${orilla[0]} + 3; r.y = ${orilla[1]}; })()`);
  await tecla('KeyA', 1200);
  check('al tocar tierra desembarca', !(await P.ev(`window.era.estado.mil.navegando`)));
  check('las tropas bajan con él', (await P.ev(`window.era.estado.mil.unidades.filter(u => u.bando === 'rey' && u.tipo === 'lancero').length`)) === 4);
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
