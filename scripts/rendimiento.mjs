// v1.0: medida de rendimiento. Tiempo por fotograma (media y peor 5 %) en varias vistas, con ciudad y ejército.
// Uso: node scripts/rendimiento.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('rendimiento', 9571, APP);
const medir = () => P.ev(`new Promise((ok) => { const t = []; let a = performance.now(); const f = (n) => { t.push(n - a); a = n; if (t.length < 180) requestAnimationFrame(f); else { t.sort((x, y) => x - y); ok({ media: +(t.reduce((s, v) => s + v, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1) }); } }; requestAnimationFrame(f); })`);
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 0; d < 900; d += 3) for (let a = 0; a < 12; a++) { r.x = Math.round(x0 + Math.cos(a / 12 * 6.283) * d) + 0.5; r.y = Math.round(y0 + Math.sin(a / 12 * 6.283) * d) + 0.5; if (!e.motivoFundar()) return true; } return false; })()`);
  await P.ev(`window.era.fundar('Prisa')`);
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 90000, madera: 90000, piedra: 90000, hierro: 90000, oro: 90000 }); e.estado.ciudad.nivel = 3; e.estado.ciudad.radio = 23; e.estado.eco.poblacion = 60; e.estado.eco.era = 5; e.entrenarYa('espadachin', 30); e.entrenarYa('dragon', 5); })()`);
  const poner = (t) => P.ev(`(() => { const e = window.era, c = e.estado.ciudad; for (let r = 3; r < 20; r++) for (let a = 0; a < 24; a++) { const x = Math.round(c.x + Math.cos(a / 24 * 6.283) * r) - 1, y = Math.round(c.y + Math.sin(a / 24 * 6.283) * r) - 1; if (!e.motivo('${t}', x, y)) { e.construir('${t}', x, y); const b = e.estado.eco.edificios.at(-1); b.obra = 0; return true; } } return false; })()`);
  for (let i = 0; i < 25; i++) await poner(['casa', 'granja', 'aserradero', 'cantera', 'torre'][i % 5]);
  await P.ev(`window.era.horda()`);
  await P.ev(`window.era.combatir(5)`);
  for (const [nombre, s, clima] of [['ciudad de cerca', 28, ''], ['comarca', 6, ''], ['región', 1.5, ''], ['mundo', 0.3, ''], ['ciudad con tormenta', 28, 'tormenta']]) {
    await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.ver(c.x, c.y, ${s}); e.pvp.clima(${clima ? `'${clima}', 0.3` : 'undefined, undefined'}); })()`);
    await sleep(1500);
    const m = await medir();
    console.log(`${nombre.padEnd(22)} media ${m.media} ms · peor 5 % ${m.p95} ms`);
    check(`${nombre}: media < 34 ms (30 fps)`, m.media < 34, JSON.stringify(m));
  }
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
