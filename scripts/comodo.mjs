// U022-U025: los edificios iguales se iluminan al colocar, los hijos están en el castillo, las tarjetas no se mueven y cada botón de mejora dice lo que falta.
// Uso: node scripts/comodo.mjs [url] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9751), P = await browser('comodo' + puerto, puerto, APP, { gpu: true, tope: true, ancho: 1400, alto: 900 });
const raton = (x, y, type = 'mouseMoved') => P.cmd('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
const pulsa = async (x, y) => { await raton(x, y); await raton(x, y, 'mousePressed'); await raton(x, y, 'mouseReleased'); };
const caja = (s) => P.ev(`(() => { const e = document.querySelector(${JSON.stringify(s)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), t: Math.round(r.top), b: Math.round(r.bottom) } : null; })()`);
const cartel = async (s) => { await raton(5, 890); const r = await caja(s); if (!r) return 'no está ' + s; await raton(r.x, r.y); await sleep(250); return P.ev(`(() => { const t = document.getElementById('tip'); return t.hidden ? '' : t.innerText.replace(/\\n/g, ' | '); })()`); };
const limpia = () => P.ev(`(() => { for (const d of document.querySelectorAll('.dlg')) d.hidden = true; })()`);
try {
  await P.go('?sinred&sinbautizo'); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2000); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); e.pvp.clima('despejado', 0.95, 11); e.estado.mil.horda.proxima = 99999; const c = e.estado.ciudad, q = e.estado.eco, X = Math.floor(c.x), Y = Math.floor(c.y); c.nivel = 2; q.poblacion = 20;
    const t = [['casa', -10, 4], ['casa', 7, 4], ['casa', -6, 9], ['mercado', 1, 8], ['torre', 8, 10], ['granja', -12, 9]]; q.edificios = t.map(([tipo, x, y], i) => ({ id: i + 1, tipo, x: X + x, y: Y + y, nivel: 1, obra: 0, obraTotal: 10, factor: 1, rot: 0, asig: 0 })); q.sigId = 50; q.rec.madera = 5; q.rec.piedra = 3; q.rec.oro = 1;
    e.estado.rey.x = X; e.estado.rey.y = Y + 6; e.estado.hijos.lista.push({ id: 901, nombre: 'Bruno', mujer: false, madre: 'h:marfil', madreNombre: 'Marfil', nivel: 3 }, { id: 902, nombre: 'Clara', mujer: true, madre: 'h:marfil', madreNombre: 'Marfil', nivel: 2 }, { id: 903, nombre: 'Leo', mujer: false, madre: 'h:marfil', madreNombre: 'Marfil', nivel: 1, bebe: 3000 }); e.ver(X, Y + 5, 26, 'aerea'); })()`);
  await sleep(2500); await limpia();
  // U025
  await P.ev(`era.sel(1)`); await sleep(500); const m1 = await cartel('[data-acc=mejorar]'); check('al pasar por «Mejorar» de una casa, dice lo que falta', /falta/i.test(m1) && /madera|piedra|oro/.test(m1), m1); await P.shot('comodo-mejorar.png');
  await P.ev(`era.sel('castillo')`); await sleep(500); const m2 = await cartel('[data-acc=mejorar-castillo]'); check('y en el del castillo', /falta/i.test(m2), m2); await P.shot('comodo-castillo.png'); await raton(5, 890); await P.ev(`era.sel(null)`);
  // U022
  await P.ev(`(() => { const q = era.estado.eco; q.poblacion = 300; for (const r of Object.keys(q.rec)) q.rec[r] = 9000; })()`); await sleep(1500); await limpia(); const alto0 = await P.ev(`document.getElementById('guia').offsetHeight`);
  for (const [t, n] of [['casa', 3], ['granja', 1]]) { await P.ev(`era.colocar('${t}'); era.raton(Math.floor(era.estado.ciudad.x) + 1, Math.floor(era.estado.ciudad.y) + 13)`); await sleep(700); const l = await P.ev(`era.iguales()`); check(`al colocar ${t}, se iluminan las que hay`, l.length === n, JSON.stringify(l)); await P.shot(`comodo-iguales-${t}.png`); }
  const jun = await P.ev(`(() => { const a = document.getElementById('guia').getBoundingClientRect(), b = document.getElementById('tira-ed').getBoundingClientRect(); return [a.right, b.left, b.width, a.height]; })()`); check('con la barra de edificios abierta, la tarjeta no cambia ni se tapan', Math.abs(jun[3] - alto0) <= 1 && jun[2] > 0 && jun[0] <= jun[1], JSON.stringify([alto0, jun]));
  await P.ev(`era.ver(era.estado.ciudad.x, era.estado.ciudad.y + 5, 9, 'aerea'); era.colocar('casa')`); await sleep(1500); await P.shot('comodo-iguales-lejos.png'); await P.ev(`era.colocar(null)`); await sleep(300); await P.ev(`document.querySelector('#tira-ed .te-x')?.click()`); check('al dejarlo, se apagan', (await P.ev(`era.iguales()`)).length === 0);
  // U024: la tarjeta «Qué hago ahora»
  await P.ev(`era.ver(era.estado.ciudad.x, era.estado.ciudad.y + 5, 26, 'aerea')`); await sleep(900); const altos = [], ids = await P.ev(`[...document.querySelectorAll('#guia [data-ahora-ver]')].map((b) => b.dataset.ahoraVer)`);
  for (const id of [null, ...ids]) { if (id) await P.ev(`document.querySelector('#guia [data-ahora-ver="${id}"]')?.click()`); await sleep(350); altos.push(await P.ev(`(() => { const g = document.getElementById('guia'), p = g.querySelector('.pt-pie'); return [Math.round(p.getBoundingClientRect().top), Math.round(g.getBoundingClientRect().bottom)]; })()`)); }
  check('la tarjeta mide siempre lo mismo', altos.length > 1 && altos.every((a) => a[0] === altos[0][0] && a[1] === altos[0][1]), JSON.stringify(altos)); await P.shot('comodo-tarjeta.png');
  // U024: los consejos del Árbol del Saber
  await P.ev(`era.estado.eco.saber.pd = 60; for (const r of Object.keys(era.estado.eco.rec)) era.estado.eco.rec[r] = 9000`); await P.ev(`document.getElementById('b-arbol').click()`); await sleep(900);
  const fotos = []; for (let i = 0; i < 7; i++) { const q = await P.ev(`[...document.querySelectorAll('.tg-cons article')].map((a) => { const b = a.querySelector('[data-apr]'), r = a.getBoundingClientRect(), s = b?.getBoundingClientRect(); return { id: b?.dataset.apr, t: Math.round(r.top), h: Math.round(r.height), y: s && Math.round(s.top + s.height / 2), x: s && Math.round(s.left + s.width / 2) }; })`); fotos.push(q); if (!i) await P.shot('comodo-saber.png'); const b = q[1]; if (!b?.y) break; await pulsa(b.x, b.y); await sleep(300); }
  console.log(JSON.stringify(fotos.map((q) => q.map((k) => [k.id, k.t, k.h, k.y]))));
  check('al aprender, los otros dos consejos no se mueven', fotos.length > 3 && fotos.slice(1).every((q, i) => q[0].id === fotos[i][0].id && q[2].id === fotos[i][2].id && q[1].id !== fotos[i][1].id)); check('y los botones siguen en el mismo sitio', fotos.every((q) => q.every((k, j) => k.t === fotos[0][j].t && k.h === fotos[0][j].h && Math.abs(k.y - fotos[0][j].y) <= 1))); await P.shot('comodo-saber-fin.png');
  await P.ev(`document.querySelector('.tab-saber [data-test=saber-cerrar], .tab-saber .ts-x, .tab-saber .cerrar')?.click(); document.querySelector('.tab-saber')?.remove()`);
  // U023
  await limpia(); await P.ev(`era.entrarCastillo()`); await sleep(3000); const h0 = await P.ev(`era.hijosCasa().map((h) => [h.id, h.x, h.y])`); check('los dos hijos crecidos están en casa', h0.length === 2, JSON.stringify(h0));
  await P.ev(`(() => { const l = era.dentro(), h = era.hijosCasa()[0]; const ox = era.estado.rey.x - l.ini.x, oy = era.estado.rey.y - l.ini.y; era.estado.rey.x = ox + h.x + 0.9; era.estado.rey.y = oy + h.y + 0.3; })()`); await sleep(1200); await P.shot('comodo-hijos.png'); await sleep(6000); const h1 = await P.ev(`era.hijosCasa().map((h) => [h.id, h.x, h.y])`); check('y se mueven por el castillo', h1.some((h, i) => Math.hypot(h[1] - h0[i][1], h[2] - h0[i][2]) > 0.5), JSON.stringify(h1));
  check('sin errores', !P.errors.length, P.errors.slice(0, 3).join(' | '));
} finally { P.close(); }
process.exit(results.every(Boolean) ? 0 : 1);
