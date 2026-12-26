// U029: mover, girar y recoger los muebles del castillo. Uso: node scripts/decorar.mjs [url] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9780), P = await browser('decorar' + puerto, puerto, APP, { gpu: true, tope: true, ancho: 1400, alto: 900 });
const limpia = () => P.ev(`(() => { for (const d of document.querySelectorAll('.dlg')) d.hidden = true; })()`);
const mueble = (k) => P.ev(`(() => { const m = era.dentro().muebles.find((q) => q.k === '${k}'); return m ? [m.x, m.y, m.r] : null; })()`);
const toca = async (x, y) => { await P.ev(`era.tocarDeco(${x}, ${y})`); await sleep(350); };
try {
  await P.go('?sinred&sinbautizo'); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2000); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); e.pvp.clima('despejado', 0.95, 11); e.estado.mil.horda.proxima = 99999; e.estado.ciudad.nivel = 4; e.estado.eco.era = 2; e.entrarCastillo(); })()`);
  await sleep(3500); await limpia(); check('el botón de decorar está a la vista', await P.ev(`!!document.querySelector('#b-decorar') && !document.querySelector('#b-decorar').hidden`)); await P.shot('decorar-boton.png');
  await P.click('#b-decorar'); await sleep(500); const c = await mueble('alcoba:cama:0');
  await P.ev(`(() => { const l = era.dentro(), ox = era.estado.rey.x - l.ini.x, oy = era.estado.rey.y - l.ini.y, s = l.salas[0]; era.estado.rey.x = ox + s.x + 3.5; era.estado.rey.y = oy + s.y + 2.5; })()`); await sleep(1500); await P.shot('decorar-alcoba.png');
  await P.click('[data-modo=recoger]'); await toca(c[0], c[1]); check('se recoge la cama', (await mueble('alcoba:cama:0')) === null && (await P.ev(`era.estado.deco.casa.fuera.join()`)) === 'alcoba:cama:0'); await sleep(900); await P.shot('decorar-recogida.png');
  await P.click('[data-m="casa:cama"]'); await toca(c[0], c[1]); const v = await mueble('alcoba:cama:0'); check('y se vuelve a poner', !!v && Math.floor(v[0]) === Math.floor(c[0]), JSON.stringify(v));
  await P.click('[data-modo=mover]'); const p = await mueble('alcoba:armario:0'), a = await mueble('alcoba:silla:0'); await toca(p[0], p[1]); await P.ev(`(() => { const l = era.dentro(), s = l.salas[0]; const o = era.estado.rey.x - (s.x + 3.5), q = era.estado.rey.y - (s.y + 2.5); era.raton(s.x + 1.5 + o, s.y + 2.5 + q); })()`); await sleep(500); await P.shot('decorar-mano.png');
  const s = await P.ev(`(() => { const s = era.dentro().salas[0]; return [s.x + 1.5, s.y + 2.5]; })()`); await toca(s[0], s[1]); const p2 = await mueble('alcoba:armario:0'); check('se mueve el armario', p2[0] === s[0] && p2[1] === s[1], JSON.stringify([p, p2]));
  await P.click('[data-modo=girar]'); await toca(p2[0], p2[1]); check('y se gira', (await mueble('alcoba:armario:0'))[2] === (p2[2] + 1) % 4); await sleep(900); await P.shot('decorar-movido.png');
  await P.click('[data-cat=ganados]'); await P.click('[data-m=maceta]'); const h = await P.ev(`(() => { const s = era.dentro().salas[0]; return [s.x + 3.5, s.y + 3.5]; })()`); await toca(h[0], h[1]); check('un adorno en la alcoba', (await P.ev(`era.estado.deco.casa.piezas.length`)) === 1); await sleep(700); await P.shot('decorar-adorno.png');
  await P.click('[data-reponer]'); await sleep(400); check('todo como al principio', await P.ev(`!Object.keys(era.estado.deco.casa.mov).length && !era.estado.deco.casa.fuera.length`)); await P.click('[data-hecho]'); await sleep(500); check('se cierra', await P.ev(`!document.body.classList.contains('decorando3')`));
  check('sin errores', !P.errors.length, P.errors.slice(0, 3).join(' | '));
} finally { P.close(); }
process.exit(results.every(Boolean) ? 0 : 1);
