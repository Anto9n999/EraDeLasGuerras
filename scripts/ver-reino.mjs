// «Ver su ciudad»: la cámara va a la ciudad elegida aunque antes se haya usado la rueda. Uso: node scripts/ver-reino.mjs [url] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9731), P = await browser('reino' + puerto, puerto, APP, { gpu: true, tope: true, ancho: 1400, alto: 900 });
try {
  await P.go('?sinred&sinbautizo'); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2500); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); e.pvp.clima('despejado', 0.95); e.estado.mil.horda.proxima = 99999; e.estado.desbloqueado && (e.estado.desbloqueado.vista = 1); })()`);
  await P.waitFor(`document.body.classList.contains('en3d')`, 25000);
  const c = await P.ev(`({ x: era.estado.ciudad.x, y: era.estado.ciudad.y })`), R = [['a', 120, 0], ['b', -90, 140], ['c', 300, -200]].map(([uid, dx, dy]) => ({ uid, jugador: 'Rey ' + uid, nombre: 'Ciudad ' + uid, x: c.x + dx, y: c.y + dy, nivel: 3, radio: 18, era: 2, rot: 0, edificios: [] }));
  const ir = async (r, z0, rueda) => {
    await P.ev(`(() => { era.ver(${c.x}, ${c.y}, ${z0}, 'aerea'); })()`); await sleep(300);
    if (rueda) { await P.ev(`(() => { for (let i = 0; i < 4; i++) document.getElementById('juego').dispatchEvent(new WheelEvent('wheel', { deltaY: ${rueda}, clientX: 1300, clientY: 780, bubbles: true, cancelable: true })); })()`); await sleep(900); }
    await P.ev(`(() => { const l = era.vecinas(); l.length = 0; l.push(...${JSON.stringify(R)}); const b = document.createElement('button'); b.dataset.mundo = 'ir'; b.dataset.uid = '${r.uid}'; document.getElementById('reinos-mundo').append(b); b.click(); b.remove(); })()`); await sleep(1500);
    const q = await P.ev(`({ x: era.camara().x, y: era.camara().y, s: era.camara().s })`), d = Math.hypot(q.x - r.x, q.y - r.y); check(`${r.nombre} desde zoom ${z0}${rueda ? ' con rueda' : ''}`, d < 1, `a ${d.toFixed(1)} casillas, zoom ${q.s.toFixed(1)}`);
  };
  await ir(R[0], 24, 0); await ir(R[1], 12, 100); await ir(R[2], 6, 100); await ir(R[0], 20, -100); await P.shot('ver-reino.png');
  check('sin errores', !P.errors.length, P.errors.slice(0, 3).join(' | '));
} finally { P.close(); }
process.exit(results.every(Boolean) ? 0 : 1);
