// v0.23: era del Vapor. Recursos carbón/cobre/latón, minas, latonería, taller, torre tesla, tropas nuevas,
// contaminación/felicidad y edificios antiguos modernizados. Uso: node scripts/vapor.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('vapor', 9501, APP);
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 0; d < 900; d += 3) for (let a = 0; a < 12; a++) { r.x = Math.round(x0 + Math.cos(a / 12 * 6.283) * d) + 0.5; r.y = Math.round(y0 + Math.sin(a / 12 * 6.283) * d) + 0.5; if (!e.motivoFundar()) return true; } return false; })()`);
  check('fundar', await P.ev(`window.era.fundar('Caldera')`));
  await sleep(1500);
  check('era 1: no se ven carbón/cobre/latón', await P.ev(`document.getElementById('r-carbon').parentElement.hidden`));
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 90000, madera: 90000, piedra: 90000, hierro: 90000, carbon: 5000, cobre: 5000, laton: 5000, oro: 90000 }); e.estado.ciudad.nivel = 3; e.estado.ciudad.radio = 23; e.estado.eco.poblacion = 60; e.estado.eco.era = 3; })()`);
  const poner = (t) => P.ev(`(() => { const e = window.era, c = e.estado.ciudad; for (let r = 3; r < 20; r++) for (let a = 0; a < 24; a++) { const x = Math.round(c.x + Math.cos(a / 24 * 6.283) * r) - 1, y = Math.round(c.y + Math.sin(a / 24 * 6.283) * r) - 1; if (!e.motivo('${t}', x, y)) { e.construir('${t}', x, y); const b = e.estado.eco.edificios.at(-1); b.obra = 0; return true; } } return false; })()`);
  for (const t of ['casa', 'casa', 'granja', 'cuartel', 'criadero', 'mina_carbon', 'mina_cobre', 'latoneria', 'taller', 'tesla', 'tesla', 'forja']) check(`construir ${t}`, await poner(t));
  await sleep(1200);
  check('era 3: se ven carbón/cobre/latón', !(await P.ev(`document.getElementById('r-carbon').parentElement.hidden`)));
  check('hay contaminación y felicidad', (await P.ev(`window.era.E.contaminacion(window.era.estado.eco)`)) > 0 && /felicidad/.test(await P.ev(`document.getElementById('t-pob').textContent`)));
  const ta = await P.ev(`window.era.estado.eco.edificios.find(b => b.tipo === 'taller').id`);
  await P.ev(`window.era.seleccionar(${ta})`);
  await sleep(400);
  check('el taller construye catapultas', await P.click('[data-test=entrenar-catapulta]'));
  await P.shot('v1-taller.png');
  const cu = await P.ev(`window.era.estado.eco.edificios.find(b => b.tipo === 'cuartel').id`);
  await P.ev(`window.era.seleccionar(${cu})`);
  await sleep(400);
  check('el cuartel entrena granaderos', await P.click('[data-test=entrenar-granadero]'));
  check('y anquilosaurios (con criadero)', await P.click('[data-test=entrenar-anquilosaurio]'));
  await P.ev(`window.era.seleccionar(null)`);
  await P.ev(`window.era.combatir(70)`);
  const tipos = await P.ev(`[...new Set(window.era.estado.mil.unidades.filter(u => u.bando === 'rey').map(u => u.tipo))]`);
  check('salen las tres tropas nuevas', ['catapulta', 'granadero', 'anquilosaurio'].every((t) => tipos.includes(t)), tipos.join(','));
  // horda contra las torres tesla
  await P.ev(`(() => { const e = window.era; e.estado.mil.orden = 'defender'; e.horda(); })()`);
  await P.ev(`window.era.combatir(8)`);
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.ver(c.x, c.y + 2, 20); })()`);
  let rayo = false;
  for (let i = 0; i < 90 && !rayo; i++) { await P.ev(`window.era.combatir(0.1)`); rayo = await P.ev(`window.era.estado.mil.proyectiles.some(p => p.rayo)`); }
  check('la torre tesla lanza rayos', rayo);
  await sleep(150);
  await P.shot('v2-tesla.png');
  await P.ev(`window.era.combatir(60)`);
  check('la horda es rechazada', await P.ev(`!window.era.estado.mil.unidades.some(u => u.horda)`));
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.ver(c.x, c.y, 22); })()`);
  await sleep(1200);
  await P.shot('v3-ciudad.png');
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
