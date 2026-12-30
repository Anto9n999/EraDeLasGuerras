// El establo de raptores por delante y por detrás en las seis eras. Uso: node scripts/establo3d.mjs [url] [puerto] [tipo]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9711), tipo = process.argv[4] ?? 'establo', P = await browser('establo' + puerto, puerto, APP, { gpu: true, tope: true, ancho: 1600, alto: 900 });
try {
  await P.go('?sinred&sinbautizo'); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2500); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); e.pvp.clima('despejado', 0.95); e.estado.mil.horda.proxima = 99999; })()`);
  await P.waitFor(`document.body.classList.contains('en3d')`, 25000);
  const c = await P.ev(`({ x: era.estado.ciudad.x, y: era.estado.ciudad.y })`), x = c.x + 34, y = c.y;
  const mira = async (n) => { await P.ev(`(() => { era.estado.rey.x = ${x}; era.estado.rey.y = ${y + 8}; era.ver(${x}, ${y}, 40, 'aerea'); for (const d of document.querySelectorAll('.dlg')) d.hidden = true; })()`); await sleep(1800); await P.shot(n); };
  await mira(`${tipo}-descubre.png`);
  for (let e = 1; e <= 6; e++) { await P.ev(`(() => { const l = era.vecinas(); l.length = 0; l.push({ uid: 'prueba', jugador: 'V', nombre: 'Ajena', x: ${x} + 40, y: ${y}, nivel: 5, radio: 70, era: ${e}, rot: 0, edificios: [0, 1, 2, 3].map((r) => ({ t: '${tipo}', n: 1, x: Math.floor(${x}) - 7 + r * 4, y: Math.floor(${y}) - 2 + (r % 2) * 1, r })) }); })()`); await mira(`${tipo}-era${e}.png`); }
  check('sin errores', !P.errors.length, P.errors.slice(0, 3).join(' | '));
} finally { P.close(); }
process.exit(results.every(Boolean) ? 0 : 1);
