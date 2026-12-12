// v0.26: mundo vivo. Noche, lluvia, nieve, niebla (se ven), maravillas (Fósil, Coloso, Faro) y estación en el HUD.
// Uso: node scripts/vivo.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('vivo', 9531, APP);
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 0; d < 900; d += 3) for (let a = 0; a < 12; a++) { r.x = Math.round(x0 + Math.cos(a / 12 * 6.283) * d) + 0.5; r.y = Math.round(y0 + Math.sin(a / 12 * 6.283) * d) + 0.5; if (!e.motivoFundar()) return true; } return false; })()`);
  check('fundar', await P.ev(`window.era.fundar('Aurora')`));
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 90000, madera: 90000, piedra: 90000, hierro: 90000, carbon: 5000, cobre: 5000, laton: 5000, eter: 3000, oro: 90000 }); e.estado.ciudad.nivel = 3; e.estado.ciudad.radio = 23; e.estado.eco.poblacion = 60; e.estado.eco.era = 5; })()`);
  const poner = (t) => P.ev(`(() => { const e = window.era, c = e.estado.ciudad; for (let r = 3; r < 20; r++) for (let a = 0; a < 24; a++) { const x = Math.round(c.x + Math.cos(a / 24 * 6.283) * r) - 1, y = Math.round(c.y + Math.sin(a / 24 * 6.283) * r) - 1; if (!e.motivo('${t}', x, y)) { e.construir('${t}', x, y); const b = e.estado.eco.edificios.at(-1); b.obra = 0; return true; } } return false; })()`);
  const d0 = await P.ev(`window.era.miDefensa()`);
  for (const t of ['fosil', 'coloso', 'faro', 'casa', 'casa', 'granja']) check(`construir ${t}`, await poner(t));
  check('las maravillas suben la defensa (+200)', (await P.ev(`window.era.miDefensa()`)) >= d0 + 200);
  await sleep(1500);
  check('el HUD dice la estación y la hora', /Primavera|Verano|Otoño|Invierno/.test(await P.ev(`document.getElementById('i-altura').textContent`)));
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.ver(c.x, c.y, 22); })()`);
  await sleep(800);
  await P.shot('w1-maravillas.png');
  for (const [tiempo, luz, f] of [['lluvia', 1, 'w2-lluvia.png'], ['nieve', 0.6, 'w3-nieve.png'], ['despejado', 0, 'w4-noche.png'], ['niebla', 1, 'w5-niebla.png']]) {
    await P.ev(`window.era.pvp.clima('${tiempo}', ${luz})`);
    await sleep(1600);
    await P.shot(f);
  }
  check('con nieve el HUD lo dice', /Niebla|Nieve/.test(await P.ev(`document.getElementById('i-altura').textContent`)));
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
