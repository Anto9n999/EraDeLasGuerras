// El salón del trono en 3D, con adornos, bebés en su cuna y esposas en casa. Uso: node scripts/salon3d.mjs [url] [puerto] [nivel] [era]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9701), nivel = +(process.argv[4] ?? 1), era = +(process.argv[5] ?? 1), P = await browser('salon' + puerto, puerto, APP, { gpu: true, tope: true, ancho: 1400, alto: 900 });
try {
  await P.go('?sinred&sinbautizo'); await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2500); await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); e.pvp.clima('despejado', 0.95); e.estado.mil.horda.proxima = 99999; e.estado.ciudad.nivel = ${nivel}; e.estado.eco.era = ${era};
    e.estado.emerg.his.esposas.push('marfil', 'jade'); e.estado.emerg.his.reina = 'marfil';
    e.estado.hijos.lista.push(...['Alba', 'Bruno', 'Clara'].map((n, i) => ({ id: 900 + i, nombre: n, mujer: i !== 1, madre: 'h:marfil', madreNombre: 'Marfil', nivel: 1, bebe: 3000 }))); })()`);
  await sleep(2000); await P.ev(`era.entrarCastillo()`); await sleep(3500);
  const l = await P.ev(`(() => { const l = era.dentro(); return l && { z: l.zonas, cunas: l.cunas, damas: l.damas, puntos: l.puntos, trono: l.muebles.find((m) => m.m === 'trono'), ini: l.ini, w: l.capa.w, h: l.capa.h }; })()`); console.log(JSON.stringify({ z: l?.z, w: l?.w, h: l?.h }));
  check('está dentro del castillo', !!l); check('hay tres bebés que mecer', l.puntos.filter((p) => p.id.startsWith('bebe:')).length === 3);
  const va = async (x, y) => { await P.ev(`(() => { const o = [era.estado.rey.x, era.estado.rey.y], l = era.dentro(); window.__o ??= [o[0] - l.ini.x, o[1] - l.ini.y]; era.estado.rey.x = __o[0] + ${x}; era.estado.rey.y = __o[1] + ${y}; })()`); await sleep(1800); };
  await P.shot(`salon3d-${nivel}-entrada.png`); await va(l.cunas[4].x, l.cunas[4].y + 0.6 > 0 ? l.cunas[4].y - 0.2 : 0); await P.shot(`salon3d-${nivel}-alcoba.png`);
  check('la esposa a la que se visita está ahí', !!l.puntos.find((p) => p.id === 'visita')); await va(l.damas[0].x, l.damas[0].y + 1.2); await P.shot(`salon3d-${nivel}-reina.png`);
  await va(l.trono.x, l.trono.y + 1.7); await P.key?.('KeyE'); await P.ev(`(() => { for (const t of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(t, { code: 'KeyE', key: 'e', bubbles: true })); })()`); await sleep(700);
  check('se abre la barra de decorar', await P.ev(`getComputedStyle(document.getElementById('barra-deco3') ?? document.head).display === 'flex'`));
  const z = l.z[0], n0 = await P.ev(`era.estado.deco.piezas.length`);
  const libres = [[8, 6], [8, 8], [18, 6], [18, 8], [8, 12], [18, 12], [12, 7], [15, 8]], fams = await P.ev(`(() => { era.estado.deco.hechos = {}; return [...document.querySelectorAll('#barra-deco3 [data-cat]')].map((b) => b.dataset.cat); })()`); console.log(fams.join());
  const ids = ['sillon', 'estanteria', 'candelabro', 'armadura_pie', 'jarron', 'globo', 'estatua_bestia', 'arbolito'], pared = ['cuadro', 'tapiz', 'cabeza'];
  const pon = async (fam, x, y) => { await P.ev(`(() => { const ids = era.adornos().filter((a) => a.fam.id === '${fam}'); era.estado.deco.hechos[ids[0].id] = 1; for (const c of document.querySelectorAll('#barra-deco3 [data-cat]')) { if (c.dataset.cat === ids[0].fam.cat) { c.click(); break; } } document.querySelector('#barra-deco3 [data-m="' + ids[0].id + '"]').click(); era.tocarDeco(${x + z.dx + 0.5}, ${y + z.dy + 0.5}); })()`); await sleep(150); };
  for (const [i, f] of ids.entries()) await pon(f, ...libres[i]); for (const [i, f] of pared.entries()) await pon(f, [8, 10, 16][i], 0);
  const n1 = await P.ev(`era.estado.deco.piezas.length`); console.log('puestas', n1 - n0); check('se ponen adornos en el suelo y en la pared', n1 - n0 >= 8); await sleep(1500); await P.shot(`salon3d-${nivel}-decorar.png`);
  await P.ev(`document.querySelector('#barra-deco3 [data-hecho]').click()`); await va(l.trono.x, l.trono.y + 4); await P.shot(`salon3d-${nivel}-salon.png`);
  for (const q of l.z.slice(1)) { await va((q.x0 + q.x1) / 2 + q.dx + 0.5, q.y0 + q.dy + 5.5); await P.shot(`salon3d-${nivel}-${q.id}.png`); }
  check('sin errores', !P.errors.length, P.errors.slice(0, 3).join(' | '));
} finally { P.close(); }
process.exit(results.every(Boolean) ? 0 : 1);
