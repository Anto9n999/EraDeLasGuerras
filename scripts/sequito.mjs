// La montura y los animales domados siguen al Rey; diez rarezas; mano vacía sin pico. Uso: node scripts/sequito.mjs [url] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9721), P = await browser('sequito' + puerto, puerto, APP, { gpu: true, tope: true, ancho: 1400, alto: 900 });
try {
  await P.go('?sinred&sinbautizo'); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2500); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); e.pvp.clima('despejado', 0.95); e.estado.mil.horda.proxima = 99999;
    const l = e.estado.establo.lista; for (let r = 0; r < 10; r++) l.push({ id: 500 + r, especie: r % 2 ? 'raptor' : 'triceratops', rareza: r, nombre: 'N' + r, crece: 0, lugar: 'criadero' }); e.estado.establo.sigId = 600; e.estado.equipo.picos = { 0: 0 }; e.estado.modo = 'rey'; })()`);
  await P.waitFor(`document.body.classList.contains('en3d')`, 25000); await sleep(1500);
  check('los diez van detrás', await P.ev(`era.sequito().length`) === 10);
  const x0 = await P.ev(`[era.estado.rey.x, era.sequito()[0].x]`); await P.ev(`dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD', key: 'd' }))`); await sleep(1500); await P.shot('sequito-anda.png'); await sleep(700); await P.ev(`dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyD', key: 'd' }))`); await sleep(1500);
  const x1 = await P.ev(`({ rey: [era.estado.rey.x, era.estado.rey.y], s: era.sequito().map((q) => [q.x, q.y, q.moviendo]) })`), lejos = Math.max(...x1.s.map((q) => Math.hypot(q[0] - x1.rey[0], q[1] - x1.rey[1]))); console.log('Rey movido', (x1.rey[0] - x0[0]).toFixed(1), 'el más lejos a', lejos.toFixed(1));
  check('el Rey se ha movido y le han seguido', Math.hypot(x1.rey[0] - x0[0]) > 1.5 && lejos < 13);
  await P.ev(`era.ver(era.estado.rey.x, era.estado.rey.y, 48, 'aerea')`); await sleep(1200); await P.shot('sequito-rarezas.png');
  const tecla = (c) => P.ev(`(() => { for (const t of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(t, { code: '${c}', key: '${c.slice(3).toLowerCase()}' })); })()`);
  await tecla('KeyM'); await sleep(800); check('al montar, esa ya no va detrás', await P.ev(`era.estado.establo.montura === 509 && era.sequito().length === 9 && !era.sequito().some((s) => s.id === 509)`)); await P.shot('sequito-montado.png');
  await tecla('KeyM'); await sleep(800); check('al desmontar, la montura es la primera que le sigue', await P.ev(`era.sequito()[0]?.id === 509`));
  await P.ev(`era.estado.modo = 'rey'`); await sleep(300); await tecla('KeyC'); await sleep(200); await tecla('KeyC'); await sleep(900); check('tiene el pico elegido', await P.ev(`era.estado.equipo.mano === 'pico'`)); check('y la casilla sale vacía', await P.ev(`document.querySelector('[data-mano="pico"] img').src.startsWith('data:image/gif')`)); await P.shot('sequito-sinpico.png');
  check('sin errores', !P.errors.length, P.errors.slice(0, 3).join(' | '));
} finally { P.close(); }
process.exit(results.every(Boolean) ? 0 : 1);
