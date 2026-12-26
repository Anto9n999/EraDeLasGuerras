// Las ciudades de otros jugadores en 3D: planta un vecino de mentira (sin red) y comprueba que sus edificios salen como modelos, de cerca y de lejos.
// Uso: node scripts/vecinos3d.mjs [url] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9655), P = await browser('vecinos' + puerto, puerto, APP, { gpu: true, tope: true, ancho: 1600, alto: 900 });
const cerrar = () => P.ev(`(() => { for (const d of document.querySelectorAll('.dlg')) d.hidden = true; document.getElementById('carta-his')?.remove(); })()`);
const t0 = Date.now(), paso = (s) => console.log(((Date.now() - t0) / 1000).toFixed(1) + ' s  ' + s);
try {
  await P.go('?sinred&sinbautizo'); await P.waitFor(`window.era && window.era.listo()`, 60000);
  paso('cargado');
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2500); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); localStorage.setItem('era.clima', 'no'); e.pvp.clima('despejado', 0.95); e.estado.mil.horda.proxima = 99999; })()`);
  paso('fundada');
  check('la vista 3D arranca', !!(await P.waitFor(`document.body.classList.contains('en3d')`, 25000)));
  const c = await P.ev(`({ x: era.estado.ciudad.x, y: era.estado.ciudad.y })`), x = c.x + 34, y = c.y;
  const TIPOS = ['casa', 'casa', 'casa', 'casa', 'granja', 'almacen', 'aserradero', 'cantera', 'cuartel', 'herreria', 'mercado', 'templo', 'taberna', 'molino', 'hospital', 'biblioteca'];
  const pon = (era_, nivel) => P.ev(`(() => { const l = era.vecinas(); l.length = 0; l.push({ uid: 'prueba', jugador: 'Vecina', nombre: 'Ciudad ajena', x: ${x}, y: ${y}, nivel: ${nivel}, radio: 18, era: ${era_}, rot: 0, edificios: ${JSON.stringify(TIPOS)}.map((t, i) => ({ t, n: 1 + (i % 4), x: Math.floor(${x}) - 12 + (i % 4) * 7, y: Math.floor(${y}) + (i < 8 ? -13 : 6) + (Math.floor(i / 4) % 2) * 5, r: i % 4 })) }); })()`);
  const mira = async (n, s, espera = 3000) => { await P.ev(`(() => { era.estado.rey.x = ${x}; era.estado.rey.y = ${y + 4}; era.ver(${x}, ${y}, ${s}, 'aerea'); })()`); await sleep(espera); await cerrar(); await P.shot(`vecino-${n}.png`); paso(n); };
  await mira('descubre', 24, 1500);
  for (const [e, nv] of [[1, 2], [3, 5], [5, 9]]) { await pon(e, nv); await mira(`era${e}`, 26); }
  await mira('lejos', 9, 3500); await mira('muy-lejos', 4, 2500);
  check('sin errores', !P.errors?.length, (P.errors ?? []).slice(0, 3).join(' | '));
} finally { P.close?.(); P.cerrar?.(); }
process.exit(results.every(Boolean) ? 0 : 1);
