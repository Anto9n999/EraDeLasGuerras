// «Llévame» de la ofrenda del castillo: llega a la veta, acerca la cámara, la enseña y la señala. Uso: node scripts/llevame.mjs [url] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9681), P = await browser('llevame' + puerto, puerto, APP, { gpu: true, tope: true, ancho: 1400, alto: 900 });
try {
  await P.go('?sinred&sinbautizo'); await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2500); await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); e.pvp.clima('despejado', 0.95); e.estado.mil.horda.proxima = 99999; e.seleccionarCastillo(); })()`);
  await sleep(2500);
  // el Rey, a una distancia a la que la niebla ya se ha levantado pero la veta aún no se ha «descubierto»
  await P.ev(`(() => { const q = era.vetasCastillo()[0]; era.estado.rey.x = q.x - 12; era.estado.rey.y = q.y; })()`); await sleep(2500);
  const v = await P.waitFor(`(() => { const b = document.querySelector('[data-ver-sitio]'); return b && b.dataset.verSitio; })()`, 38000); console.log('vetas', JSON.stringify(await P.ev(`era.vetasCastillo()`)), v);
  check('hay un botón Llévame', !!v);
  await P.ev(`(() => { era.cam.s = 8; document.querySelector('[data-ver-sitio]').click(); })()`); await sleep(4000);
  const r = await P.ev(`({ s: era.senal(), cam: [era.cam.x, era.cam.y, era.cam.s] })`); console.log(JSON.stringify(r));
  check('señala la veta', !!r.s); check('la cámara llega cerca', Math.hypot(r.cam[0] - +v.split(',')[0], r.cam[1] - +v.split(',')[1]) < 3); await P.shot('llevame.png');
  check('sin errores', !P.errors.length, P.errors.slice(0, 3).join(' | '));
} finally { P.close(); }
process.exit(results.every(Boolean) ? 0 : 1);
