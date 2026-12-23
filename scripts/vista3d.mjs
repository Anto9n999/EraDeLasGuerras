// Vista 3D en el PC, con la tarjeta gráfica de verdad: tiempo por fotograma y captura de cada bioma, la ciudad en cada era y las vistas de lejos.
// Uso: node scripts/vista3d.mjs [url] [biomas|eras|lejos|cuevas (separados por comas; por defecto, todo)] [2d] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', QUE = (process.argv[3] || 'biomas,eras,lejos,cuevas').split(','), D3 = process.argv[4] !== '2d', puerto = +(process.argv[5] ?? 9641);
const P = await browser('vista' + puerto, puerto, APP, { gpu: true, ancho: 1920, alto: 1080 }), tag = D3 ? '3d' : '2d', tabla = [];
const medir = (n = 150) => P.ev(`new Promise((ok) => { const t = []; let a = performance.now(); const f = (n) => { t.push(n - a); a = n; if (t.length < ${n}) requestAnimationFrame(f); else { t.sort((x, y) => x - y); ok({ media: +(t.reduce((s, v) => s + v, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1), max: +t.at(-1).toFixed(0) }); } }; requestAnimationFrame(f); })`);
const cerrar = () => P.ev(`(() => { for (const d of document.querySelectorAll('.dlg')) d.hidden = true; document.getElementById('carta-his')?.remove(); })()`);
async function mira(nombre, x, y, s, espera = 2600) {
  await P.ev(`(() => { const e = era; e.estado.rey.x = ${x}; e.estado.rey.y = ${y}; e.estado.mil.rey.muerto = 0; e.estado.mil.rey.vida = 9999; e.ver(${x}, ${y}, ${s}, 'aerea'); })()`);
  await sleep(espera); await cerrar(); const m = await medir(); await P.shot(`${tag}-${nombre.replace(/[^a-z0-9]+/gi, '_')}.jpg`.replace('.jpg', '.png'));
  tabla.push([nombre, m]); console.log(`${nombre.padEnd(30)} media ${m.media} ms · peor 5 % ${m.p95} · máx ${m.max}`);
}
try {
  await P.go(`?sinred&sinbautizo${D3 ? '' : '&2d'}`); await P.waitFor(`window.era && window.era.listo()`, 90000);
  console.log('gráfica:', await P.ev(`(() => { const g = document.createElement('canvas').getContext('webgl2'); const d = g?.getExtension('WEBGL_debug_renderer_info'); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'sin webgl2'; })()`));
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2500); await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); localStorage.setItem('era.clima', 'no'); e.pvp.clima('despejado', 0.95); for (const r of Object.keys(e.estado.eco.rec)) e.estado.eco.rec[r] = 90000; e.estado.mil.horda.proxima = 99999; })()`);
  if (D3) check('la vista 3D arranca', !!(await P.waitFor(`document.body.classList.contains('en3d')`, 25000)));
  const c = await P.ev(`({ x: era.estado.ciudad.x, y: era.estado.ciudad.y })`);
  if (QUE.includes('eras')) {
    await P.ev(`(() => { const e = era, c = e.estado.ciudad, eco = e.estado.eco; eco.era = 5; c.nivel = 12; c.radio = e.E.CASTILLO[11].radio; eco.poblacion = 600; e.truco('libre'); const L = ['casa', 'granja', 'casa', 'aserradero', 'cantera', 'casa', 'cuartel', 'torre', 'plaza', 'mercado', 'casa', 'almacen', 'taberna', 'templo', 'casa', 'establo', 'biblioteca', 'casa', 'molino', 'universidad', 'casa', 'estacion', 'banco', 'casa', 'hospital', 'escuela']; let k = 0, id = 700000; const x0 = Math.floor(c.x), y0 = Math.floor(c.y); for (let fy = -c.radio; fy < c.radio; fy += 4) { for (let fx = -c.radio; fx < c.radio; fx += 3) { const t = L[k % L.length], x = x0 + fx, y = y0 + fy; if (e.motivo(t, x, y)) continue; eco.edificios.push({ id: id++, tipo: t, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 }); k++; } } for (let fy = -c.radio + 3; fy < c.radio; fy += 8) e.trazar(x0 - c.radio + 2, y0 + fy, x0 + c.radio - 2, y0 + fy); })()`);
    console.log('edificios:', await P.ev(`era.estado.eco.edificios.length`));
    for (const n of [1, 2, 3, 4, 5]) { await P.ev(`era.estado.eco.era = ${n}`); await mira(`ciudad era ${n}`, c.x, c.y + 6, 32); }
    await P.ev(`era.pvp.clima('despejado', 0.15)`); await mira('ciudad de noche', c.x, c.y + 6, 32); await P.ev(`era.pvp.clima('tormenta', 0.6)`); await mira('ciudad con tormenta', c.x, c.y + 6, 32); await P.ev(`era.pvp.clima('despejado', 0.95)`);
    await P.ev(`era.estacion('invierno')`); await mira('ciudad en invierno', c.x, c.y + 6, 32, 3500); await P.ev(`era.estacion('verano')`);
    await mira('ciudad muy cerca', c.x, c.y + 6, 64); await mira('ciudad a media distancia', c.x, c.y + 6, 20);
  }
  if (QUE.includes('biomas')) {
    const sitios = await P.ev(`(() => { const M = era.M, hay = {}, R = (a, b) => a + Math.random() * (b - a), t0 = performance.now(); let i = 0; const Z = [[2000, 30000, 500, 30000], [-14000, -500, 2000, 30000], [34000, 64000, 2000, 30000], [2000, 60000, -11000, -500], [2000, 60000, M.ALTO + 200, M.Y_SUP - 200]]; while (performance.now() - t0 < 9000) { const z = Z[i++ % 5], x = Math.floor(R(z[0], z[1])), y = Math.floor(R(z[2], z[3])), t = M.tipoEn(x, y); if ((hay[t]?.[2] ?? 0) >= 12 || t === 18 || t === 19) continue; let n = 0; for (const [a, b] of [[8,0],[-8,0],[0,8],[0,-8],[6,6],[-6,6],[6,-6],[-6,-6],[14,0],[-14,0],[0,12],[0,-12]]) if (M.tipoEn(x + a, y + b) === t) n++; if (n >= (hay[t]?.[2] ?? 0)) hay[t] = [x + 0.5, y + 0.5, n]; } return hay; })()`);
    const nom = await P.ev(`era.M.NOMBRE_TIPO`); console.log('biomas hallados:', Object.keys(sitios).length);
    for (const [t, [x, y]] of Object.entries(sitios)) await mira(`bioma ${t} ${nom[t]}`.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), x, y, 32, 1700);
  }
  if (QUE.includes('lejos')) for (const s of [16, 9, 4, 1.5, 0.4, 0.06]) await mira(`lejos zoom ${s}`, c.x, c.y, s, 3000);
  if (QUE.includes('cuevas')) { const l = await P.ev(`(() => { const M = era.M, hay = {}, t0 = performance.now(); while (performance.now() - t0 < 4000) { const x = Math.floor(Math.random() * 8000), y = Math.floor(M.Y_SUP + Math.random() * 6000), t = M.tipoEn(x, y); if (t >= 54 && t < 74 && !hay[t] && M.tipoEn(x + 4, y) === t && M.tipoEn(x, y + 4) === t) hay[t] = [x + 0.5, y + 0.5]; } return hay; })()`); const nom = await P.ev(`era.M.NOMBRE_TIPO`); for (const [t, [x, y]] of Object.entries(l)) await mira(`cueva ${t} ${nom[t]}`.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), x, y, 32, 1700); }
  const malos = tabla.filter(([, m]) => m.media > 16.7);
  check('todas las vistas por debajo de 16,7 ms (60 fps)', !malos.length, malos.map(([n, m]) => `${n}: ${m.media}`).join(' | '));
  check('sin errores en consola', P.errors.length === 0, [...new Set(P.errors)].slice(0, 6).join(' | ').slice(0, 1200));
} catch (e) { check('la prueba llega al final', false, String(e?.stack ?? e).slice(0, 700)); await P.shot(`${tag}-fallo.png`).catch(() => {}); } finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS'); process.exit(0);
