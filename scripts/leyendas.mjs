// v0.26b: jefes de mundo y ruinas. Ruina: salen los guardianes, al vencerlos reliquia. Dragón ancestral: aparece en su
// guarida, al vencerlo botín + Escama del dragón. Invasión de temporada. Uso: node scripts/leyendas.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('leyendas', 9541, APP);
const matar = (clave) => P.ev(`(() => { for (const u of window.era.estado.mil.unidades) if (u.campamento === '${clave}') u.vida = 0; return true; })()`);
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 0; d < 900; d += 3) for (let a = 0; a < 12; a++) { r.x = Math.round(x0 + Math.cos(a / 12 * 6.283) * d) + 0.5; r.y = Math.round(y0 + Math.sin(a / 12 * 6.283) * d) + 0.5; if (!e.motivoFundar()) return true; } return false; })()`);
  check('fundar', await P.ev(`window.era.fundar('Leyenda')`));
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 900, madera: 900, piedra: 900, hierro: 900, oro: 1000 }); e.estado.mil.rey.vida = 99999; })()`);
  const l = await P.ev(`window.era.pvp.leyendas(1600)`);
  const r0 = await P.ev(`[window.era.estado.rey.x, window.era.estado.rey.y]`);
  const ruina = l.ruinas.sort((a, b) => Math.hypot(a.x - r0[0], a.y - r0[1]) - Math.hypot(b.x - r0[0], b.y - r0[1]))[0];
  check('hay ruinas cerca', !!ruina);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey; r.x = ${ruina.x} + 5; r.y = ${ruina.y} + 1; e.ver(${ruina.x}, ${ruina.y}, 26, 'rey'); })()`);
  await sleep(1500);
  check('salen los guardianes de la ruina', (await P.ev(`window.era.estado.mil.unidades.filter(u => u.campamento === '${ruina.clave}').length`)) > 0);
  await P.shot('l1-ruina.png');
  await matar(ruina.clave);
  await sleep(1200);
  const rel = await P.ev(`window.era.estado.eco.reliquias ?? []`);
  check('al vencerlos: reliquia o plano', rel.length === 1 || (await P.ev(`(window.era.estado.eco.tec?.hechas ?? []).length`)) > 0, JSON.stringify(rel));
  const drag = l.jefes.filter((j) => j.jefe === 'dragon_ancestral')[0];
  if (drag) {
    await P.ev(`(() => { const e = window.era, r = e.estado.rey; r.x = ${drag.x} + 8; r.y = ${drag.y} + 2; e.ver(${drag.x}, ${drag.y}, 20, 'rey'); })()`);
    await sleep(1500);
    check('aparece el Dragón ancestral', await P.ev(`window.era.estado.mil.unidades.some(u => u.tipo === 'dragon_ancestral')`));
    await P.shot('l2-dragon.png');
    const oro0 = await P.ev(`window.era.estado.eco.rec.oro`);
    await matar(drag.clave);
    await sleep(1200);
    check('al vencerlo: botín y Escama del dragón', (await P.ev(`window.era.estado.eco.rec.oro`)) >= oro0 + 2900 && (await P.ev(`window.era.estado.eco.reliquias.includes('escama_dragon')`)));
  } else console.log('(no hay guarida de dragón en 1600 casillas: se salta)');
  const mar = l.jefes.filter((j) => j.jefe !== 'dragon_ancestral')[0];
  if (mar) {
    await P.ev(`(() => { const e = window.era, r = e.estado.rey; e.estado.mil.navegando = true; r.x = ${mar.x} + 7; r.y = ${mar.y}; e.ver(${mar.x}, ${mar.y}, 20, 'rey'); })()`);
    await sleep(1500);
    check("aparece el " + mar.jefe + " si vas en barco", await P.ev(`window.era.estado.mil.unidades.some(u => u.tipo === "${mar.jefe}")`));
    await P.shot('l3-marino.png');
    await P.ev(`(() => { window.era.estado.mil.navegando = false; })()`);
  }
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
