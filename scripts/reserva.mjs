// U030-U032: servicios que pide cada era, reserva del castillo y murallas al borde de los acantilados. Uso: node scripts/reserva.mjs [url] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9790), P = await browser('reserva' + puerto, puerto, APP, { gpu: true, tope: true, ancho: 1400, alto: 900 });
const limpia = () => P.ev(`(() => { for (const d of document.querySelectorAll('.dlg')) d.hidden = true; })()`);
try {
  await P.go('?sinred&sinbautizo'); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2000); await P.waitFor(`window.era && window.era.listo()`, 60000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); e.pvp.clima('despejado', 0.95, 11); e.estado.mil.horda.proxima = 99999; const q = e.estado.eco; q.poblacion = 60; for (const r of Object.keys(q.rec)) q.rec[r] = 900; })()`); await sleep(2500); await limpia();
  // la reserva
  const r = await P.ev(`(() => { const c = era.estado.ciudad, X = Math.floor(c.x), Y = Math.floor(c.y), o = []; for (const [i, j] of [[-6, -1], [5, -1], [-1, -9], [-9, 0], [9, 0], [-4, 6]]) o.push([i, j, era.motivo('casa', X + i, Y + j)]); return o; })()`); console.log(JSON.stringify(r));
  check('pegado al castillo no se construye', r.slice(0, 2).every((k) => /ampliar el castillo/.test(k[2] ?? ''))); check('más allá, sí', r.slice(2).some((k) => !/ampliar el castillo/.test(k[2] ?? '')));
  await P.ev(`era.ver(era.estado.ciudad.x, era.estado.ciudad.y, 26, 'aerea'); era.colocar('casa'); era.raton(Math.floor(era.estado.ciudad.x) + 5, Math.floor(era.estado.ciudad.y) + 7)`); await sleep(1500); await limpia(); await P.shot('reserva-marco.png'); await P.ev(`era.colocar(null)`);
  // murallas en los acantilados
  const m = await P.ev(`(() => { const e = era, c = e.estado.ciudad, R = 60; for (let d = 6; d < R; d++) for (let a = 0; a < 90; a++) { const x = Math.floor(c.x + Math.cos(a / 14.3) * d), y = Math.floor(c.y + Math.sin(a / 14.3) * d); if (e.M.tipoEn(x, y) === e.M.T.ACANTILADO) return [x, y, d]; } return null; })()`); console.log('acantilado', JSON.stringify(m));
  if (m) { await P.ev(`era.estado.ciudad.radio = Math.max(era.estado.ciudad.radio, ${m[2]} + 14)`);
    const l = await P.ev(`(() => { const e = era, o = []; for (let i = -8; i <= 8; i++) { for (let j = -6; j <= 6; j++) { const x = ${m[0]} + i, y = ${m[1]} + j; if (e.M.tipoEn(x, y) !== e.M.T.ACANTILADO) continue; o.push(e.muro(x, y, 'muro')); } } return o; })()`); check('se levanta muralla en el borde del acantilado', l.length > 3 && l.every((k) => k === true), JSON.stringify(l.slice(0, 6)) + ' ' + l.length);
    await P.ev(`era.ver(${m[0]}, ${m[1]}, 34, 'aerea')`); await sleep(2500); await limpia(); await P.shot('reserva-acantilado.png'); }
  // el mínimo de edificios
  const n = await P.ev(`(() => { const e = era, q = e.estado.eco, c = e.estado.ciudad; c.nivel = 3; q.edificios.push({ id: q.sigId++, tipo: 'plaza', x: Math.floor(c.x) + 9, y: Math.floor(c.y) + 8, nivel: 1, obra: 0, obraTotal: 1, factor: 1 }); return [e.E.motivoNoEra(q, c), q.sigId - 1]; })()`); check('la era pide sus servicios', /falta.*mercado/.test(n[0] ?? ''), n[0]); await P.ev(`era.ver(era.estado.ciudad.x, era.estado.ciudad.y, 26, 'aerea'); era.sel(${n[1]})`); await sleep(900); await limpia(); await P.shot('reserva-era.png');
  await P.ev(`(() => { const e = era, q = e.estado.eco, c = e.estado.ciudad; q.era = 2; c.nivel = 6; ['biblioteca', 'herreria', 'bomberos'].forEach((tipo, i) => q.edificios.push({ id: q.sigId++, tipo, x: Math.floor(c.x) - 14 + i * 5, y: Math.floor(c.y) + 10, nivel: 1, obra: 0, obraTotal: 1, factor: 1 })); e.sel(q.sigId - 3); })()`); await sleep(900); await limpia(); await P.shot('reserva-era2.png');
  const av = await P.ev(`(() => { const e = era, q = e.estado.eco, antes = e.avanzarEra(), c = e.estado.ciudad; for (const r of Object.keys(q.rec)) q.rec[r] = 9e4; ['comisaria', 'hospital', 'escuela', 'cementerio'].forEach((tipo, i) => q.edificios.push({ id: q.sigId++, tipo, x: Math.floor(c.x) - 14 + i * 5, y: Math.floor(c.y) + 16, nivel: 1, obra: 0, obraTotal: 1, factor: 1 })); return [antes, e.E.motivoNoEra(q, c), e.avanzarEra(), q.era]; })()`); check('sin los servicios no se pasa y con ellos sí', !av[0] && av[1] === null && av[3] === 3, JSON.stringify(av));
  check('sin errores', !P.errors.length, P.errors.slice(0, 3).join(' | '));
} finally { P.close(); }
process.exit(results.every(Boolean) ? 0 : 1);
