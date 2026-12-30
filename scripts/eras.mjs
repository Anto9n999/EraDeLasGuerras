// Recorre las 5 eras: biblioteca, avanzar, construir lo nuevo, entrenar tropas nuevas y una horda de la era del Éter.
// Uso: node scripts/eras.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('eras', 9431, APP);
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  const esperar = async () => { await P.waitFor(`window.era.stats.pendientes === 0`, 30000); await sleep(300); };
  await P.ev(`(() => { const e = window.era, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 0; d < 900; d += 3) for (let a = 0; a < 12; a++) { r.x = Math.round(x0 + Math.cos(a / 12 * 6.283) * d) + 0.5; r.y = Math.round(y0 + Math.sin(a / 12 * 6.283) * d) + 0.5; if (!e.motivoFundar()) return true; } return false; })()`);
  check('fundar', await P.ev(`window.era.fundar('Engranaje')`));
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 90000, madera: 90000, piedra: 90000, hierro: 90000, oro: 90000 }); e.estado.ciudad.nivel = 3; e.estado.ciudad.radio = 23; e.estado.eco.poblacion = 60; })()`);
  // colocar edificios en una rejilla alrededor del castillo, donde se pueda
  const poner = (t) => P.ev(`(() => { const e = window.era, c = e.estado.ciudad; for (let r = 3; r < 20; r++) for (let a = 0; a < 24; a++) { const x = Math.round(c.x + Math.cos(a / 24 * 6.283) * r) - 1, y = Math.round(c.y + Math.sin(a / 24 * 6.283) * r) - 1; if (!e.motivo('${t}', x, y)) { e.construir('${t}', x, y); const b = e.estado.eco.edificios.at(-1); b.obra = 0; return true; } } return false; })()`);
  check('biblioteca', await poner('biblioteca'));
  const plan = [['herreria'], ['forja', 'canon'], ['fabrica', 'banco'], ['hangar', 'reloj']];
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.E.SERVICIOS_ERA.flat().forEach((tipo, i) => e.estado.eco.edificios.push({ id: e.estado.eco.sigId++, tipo, x: Math.floor(c.x) + 60 + (i % 5) * 7, y: Math.floor(c.y) + 60 + Math.floor(i / 5) * 7, nivel: 1, obra: 0, obraTotal: 1, factor: 1 })); })()`); // v0.99.514: los servicios de cada era
  for (let i = 0; i < 4; i++) {
    check(`avanzar a la era ${i + 2}`, await P.ev(`window.era.avanzarEra()`), await P.ev(`window.era.E.motivoNoEra(window.era.estado.eco, window.era.estado.ciudad) ?? ''`));
    for (const t of plan[i]) check(`construir ${t}`, await poner(t));
  }
  // ver la biblioteca y el hangar
  const b = await P.ev(`window.era.estado.eco.edificios.find(b => b.tipo === 'biblioteca').id`);
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.ver(c.x, c.y, 22); e.seleccionar(${b}); })()`);
  await esperar();
  await sleep(500);
  await P.shot('e1-biblioteca.png');
  const h = await P.ev(`window.era.estado.eco.edificios.find(b => b.tipo === 'hangar').id`);
  await P.ev(`window.era.seleccionar(${h})`);
  await sleep(500);
  check('el hangar entrena dirigibles', await P.click('[data-test=entrenar-dirigible]'));
  await P.shot('e2-hangar.png');
  await P.ev(`window.era.seleccionar(null)`);
  // tropas de todas las eras + horda del Éter
  await P.ev(`(() => { const e = window.era; for (const t of ['espadachin','ballestero','mosquetero','automata','fusilero','tanque','dirigible','dragon']) e.entrenarYa(t, 2); e.estado.mil.orden = 'defender'; e.horda(); })()`);
  await P.ev(`window.era.combatir(6)`);
  const tipos = await P.ev(`[...new Set(window.era.estado.mil.unidades.filter(u => u.horda).map(u => u.tipo))]`);
  check('la horda del Éter trae enemigos nuevos', tipos.some((t) => ['bruto', 'chaman', 'varano', 'wyvern'].includes(t)), tipos.join(', '));
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.ver(c.x, c.y + 4, 22); })()`);
  await esperar();
  await sleep(800);
  await P.shot('e3-batalla-eter.png');
  await P.ev(`window.era.combatir(60)`);
  check('el ejército del Éter rechaza la horda', await P.ev(`!window.era.estado.mil.unidades.some(u => u.horda)`));
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.ver(c.x, c.y, 18); })()`);
  await esperar();
  await sleep(500);
  await P.shot('e4-ciudad-eter.png');
  await P.ev(`(() => { window.era.colocar('reloj'); })()`);
  await P.ev(`document.querySelector('[data-test=construir]').click()`);
  await sleep(500);
  await P.shot('e5-menu.png');
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
