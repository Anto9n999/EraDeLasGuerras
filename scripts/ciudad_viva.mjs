// v1.0: plaza, templo, baños de vapor (felicidad) y pesquería (junto al agua). Uso: node scripts/ciudad_viva.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('ciudadviva', 9581, APP);
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  // fundar cerca del agua para la pesquería
  await P.ev(`(() => { const e = window.era, M = e.M, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 0; d < 1500; d += 3) for (let a = 0; a < 16; a++) { r.x = Math.round(x0 + Math.cos(a / 16 * 6.283) * d) + 0.5; r.y = Math.round(y0 + Math.sin(a / 16 * 6.283) * d) + 0.5; let agua = false; for (let k = 4; k < 12 && !agua; k++) agua = M.tipoEn(r.x + k, r.y) <= 2; if (agua && !e.motivoFundar()) return true; } return false; })()`);
  check('fundar junto al agua', await P.ev(`window.era.fundar('Ribera')`));
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 9000, madera: 9000, piedra: 9000, hierro: 9000, carbon: 900, cobre: 900, laton: 900, oro: 9000 }); e.estado.ciudad.nivel = 3; e.estado.ciudad.radio = 23; e.estado.eco.poblacion = 30; e.estado.eco.era = 3; })()`);
  const poner = (t) => P.ev(`(() => { const e = window.era, c = e.estado.ciudad; for (let r = 3; r < 22; r++) for (let a = 0; a < 32; a++) { const x = Math.round(c.x + Math.cos(a / 32 * 6.283) * r) - 1, y = Math.round(c.y + Math.sin(a / 32 * 6.283) * r) - 1; if (!e.motivo('${t}', x, y)) { e.construir('${t}', x, y); const b = e.estado.eco.edificios.at(-1); b.obra = 0; return true; } } return false; })()`);
  const f0 = await P.ev(`window.era.E.felicidad(window.era.estado.eco)`);
  for (const t of ['casa', 'casa', 'casa', 'granja', 'plaza', 'templo', 'banos']) check(`construir ${t}`, await poner(t));
  check('plaza + templo + baños suben la felicidad (+30)', (await P.ev(`window.era.E.felicidad(window.era.estado.eco)`)) >= f0 + 20, `${f0} → ${await P.ev(`window.era.E.felicidad(window.era.estado.eco)`)}`);
  check('pesquería tocando el agua', await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; for (let y = Math.floor(c.y - 22); y < c.y + 22; y++) for (let x = Math.floor(c.x - 22); x < c.x + 22; x++) if (!e.motivo('pesqueria', x, y)) { e.construir('pesqueria', x, y); e.estado.eco.edificios.at(-1).obra = 0; return true; } return false; })()`));
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.ver(c.x + 2, c.y, 20); })()`);
  await sleep(1200);
  await P.shot('c1-ciudad-viva.png');
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
