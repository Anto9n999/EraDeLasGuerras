// v0.25: era del Éter. Recurso éter, pozo, garaje, ornitópteros, coches blindados, submarinos (a bordo),
// fortalezas voladoras y santuarios a los que solo se llega volando. Uso: node scripts/eter.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('eter', 9521, APP);
const tecla = async (code, ms) => { await P.cmd('Input.dispatchKeyEvent', { type: 'keyDown', code, key: code.slice(-1).toLowerCase() }); await sleep(ms); await P.cmd('Input.dispatchKeyEvent', { type: 'keyUp', code, key: code.slice(-1).toLowerCase() }); };
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 0; d < 900; d += 3) for (let a = 0; a < 12; a++) { r.x = Math.round(x0 + Math.cos(a / 12 * 6.283) * d) + 0.5; r.y = Math.round(y0 + Math.sin(a / 12 * 6.283) * d) + 0.5; if (!e.motivoFundar()) return true; } return false; })()`);
  check('fundar', await P.ev(`window.era.fundar('Éterea')`));
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 90000, madera: 90000, piedra: 90000, hierro: 90000, carbon: 5000, cobre: 5000, laton: 5000, eter: 3000, oro: 90000 }); e.estado.ciudad.nivel = 3; e.estado.ciudad.radio = 23; e.estado.eco.poblacion = 60; e.estado.eco.era = 5; })()`);
  await sleep(1200);
  const poner = (t) => P.ev(`(() => { const e = window.era, c = e.estado.ciudad; for (let r = 3; r < 20; r++) for (let a = 0; a < 24; a++) { const x = Math.round(c.x + Math.cos(a / 24 * 6.283) * r) - 1, y = Math.round(c.y + Math.sin(a / 24 * 6.283) * r) - 1; if (!e.motivo('${t}', x, y)) { e.construir('${t}', x, y); const b = e.estado.eco.edificios.at(-1); b.obra = 0; return true; } } return false; })()`);
  for (const t of ['pozo_eter', 'garaje', 'hangar']) check(`construir ${t}`, await poner(t));
  await P.ev(`(() => { const e = window.era.estado.eco; e.edificios.push({ id: 901, tipo: 'puerto', x: window.era.estado.ciudad.x + 5, y: window.era.estado.ciudad.y - 6, nivel: 1, obra: 0, obraTotal: 10, factor: 1 }); })()`);
  for (const [ed, t] of [['garaje', 'coche_blindado'], ['hangar', 'ornitoptero'], ['hangar', 'fortaleza'], ['puerto', 'submarino']]) {
    await P.ev(`window.era.seleccionar(window.era.estado.eco.edificios.find(b => b.tipo === '${ed}').id)`);
    await sleep(350);
    check(`${ed}: entrena ${t}`, await P.click(`[data-test=entrenar-${t}]`));
  }
  await P.ev(`window.era.seleccionar(window.era.estado.eco.edificios.find(b => b.tipo === 'garaje').id)`);
  await sleep(300);
  await P.shot('x1-garaje.png');
  await P.ev(`window.era.seleccionar(null)`);
  await sleep(1500);
  check('era 5: se ve el éter', !(await P.ev(`document.getElementById('r-eter').parentElement.hidden`)));
  await P.ev(`window.era.combatir(140)`);
  const tipos = await P.ev(`[...new Set(window.era.estado.mil.unidades.filter(u => u.bando === 'rey').map(u => u.tipo))]`);
  check('salen coche, ornitóptero y fortaleza', ['coche_blindado', 'ornitoptero', 'fortaleza'].every((t) => tipos.includes(t)), tipos.join(','));
  check('el submarino espera a bordo', await P.ev(`(window.era.estado.mil.abordo ?? []).some(u => u.tipo === 'submarino')`));
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; for (const u of e.estado.mil.unidades) { u.x = c.x + 4 + Math.random() * 3; u.y = c.y + 4; } e.ver(c.x + 4, c.y + 3, 26); })()`);
  await sleep(800);
  await P.shot('x2-tropas.png');
  // santuario
  const z = await P.ev(`window.era.pvp.santuarios(1500).sort((a, b) => Math.hypot(a.x - window.era.estado.rey.x, a.y - window.era.estado.rey.y) - Math.hypot(b.x - window.era.estado.rey.x, b.y - window.era.estado.rey.y))[0]`);
  check('hay un santuario de éter cerca', !!z);
  const pie = await P.ev(`(() => { const e = window.era, M = e.M; for (let r = 3; r < 12; r++) for (let a = 0; a < 32; a++) { const x = ${z.x} + Math.cos(a / 32 * 6.283) * r, y = ${z.y} + Math.sin(a / 32 * 6.283) * r; if (M.VELOCIDAD[M.tipoEn(x, y)] > 0 || M.tipoEn(x, y) <= 3) return [Math.floor(x) + 0.5, Math.floor(y) + 0.5, M.tipoEn(x, y) <= 3]; } return null; })()`);
  check('se puede llegar (a pie o en barco) a menos de 12 casillas', !!pie);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey; e.estado.mil.unidades = e.estado.mil.unidades.filter(u => u.bando !== 'rey'); r.x = ${pie[0]}; r.y = ${pie[1]}; e.estado.mil.navegando = ${pie[2]}; e.ver(${z.x}, ${z.y}, 20, 'aerea'); })()`);
  await sleep(600);
  await P.shot('x3-santuario.png');
  await P.ev(`window.era.estado.eco.rec.eter = 100`);
  const eter0 = 100;
  await tecla('KeyE', 80);
  await sleep(300);
  check('sin voladores no se puede', (await P.ev(`window.era.estado.eco.rec.eter`)) < eter0 + 5);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey; e.entrenarYa('ornitoptero', 2); for (const u of e.estado.mil.unidades) if (u.tipo === 'ornitoptero') { u.x = r.x + 1; u.y = r.y; } })()`);
  await tecla('KeyE', 80);
  await sleep(300);
  check('con ornitópteros se recogen los cristales', (await P.ev(`window.era.estado.eco.rec.eter`)) >= eter0 + z.botin.eter - 1);
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
