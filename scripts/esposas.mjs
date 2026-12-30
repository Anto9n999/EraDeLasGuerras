// Las esposas del Rey viven en el castillo: la campesina va a su granja y la princesa solo pasea. Uso: node scripts/esposas.mjs [url] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9671), P = await browser('esposas' + puerto, puerto, APP, { gpu: true, tope: true, ancho: 1400, alto: 900 });
const cerrar = () => P.ev(`(() => { for (const d of document.querySelectorAll('.dlg')) d.hidden = true; document.getElementById('carta-his')?.remove(); })()`), est = () => P.ev(`era.damas().map((d) => [d.clave, d.estado, d.meta?.que ?? '', +d.x.toFixed(1), +d.y.toFixed(1)])`);
try {
  await P.go('?sinred&sinbautizo'); await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2500); await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); localStorage.setItem('era.clima', 'no'); e.pvp.clima('despejado', 0.95); e.estado.mil.horda.proxima = 99999;
    const c = e.estado.ciudad, x = Math.floor(c.x), y = Math.floor(c.y), l = e.estado.eco.edificios, ed = (id, tipo, dx, dy) => l.push({ id, tipo, x: x + dx, y: y + dy, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
    ed(9001, 'granja', 5, 5); ed(9002, 'plaza', -7, 5);
    e.estado.emerg.cor.esposas.push({ origen: 'pueblo', nombre: 'Rosa' }, { origen: 'norte_escarcha', nombre: 'Ilsevi' }); e.estado.emerg.cor.reina = 'norte_escarcha'; })()`);
  await P.waitFor(`era.damas().length === 2`, 20000); console.log(JSON.stringify([await P.ev(`era.vida().fase`), await est()]));
  await P.ev(`(() => { const c = era.estado.ciudad; era.ver(c.x, c.y + 4, 40, 'aerea'); for (const d of era.damas()) d.t = 0; })()`); await cerrar();
  await sleep(2500); await cerrar(); console.log(JSON.stringify(await est())); await P.shot('esposas-1.png');
  check('la campesina trabaja en la granja', !!(await P.waitFor(`era.damas().find((d) => d.clave === 'c:pueblo').estado === 'trabaja'`, 40000)));
  check('la princesa pasea y no trabaja', await P.ev(`(() => { const d = era.damas().find((q) => q.clave === 'c:norte_escarcha'); return d.palacio && d.meta?.que !== 'trabaja'; })()`));
  console.log(JSON.stringify(await est())); await cerrar(); await P.ev(`(() => { const d = era.damas()[1]; if (d.estado === 'pasea') d.t = 30; })()`); await P.shot('esposas-2.png');
  check('sin errores', !P.errors.length, P.errors.slice(0, 3).join(' | '));
} finally { P.close(); }
process.exit(results.every(Boolean) ? 0 : 1);
