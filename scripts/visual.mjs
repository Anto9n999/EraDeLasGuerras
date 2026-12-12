// Capturas de comprobación a varios niveles de zoom.
// Uso: npm run dev (otra terminal) y luego: node scripts/visual.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';

const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('visual', 9411, APP);
try {
  await P.go('?sinred');
  const ok = await P.waitFor(`window.era && window.era.listo()`, 60000);
  check('carga el mundo', !!ok);
  await sleep(1500);
  await P.shot('00-inicio.png');
  check('pantalla de inicio con Jugar', await P.ev(`!!document.querySelector('[data-test=jugar]') && !document.getElementById('inicio-menu').hidden`));
  await P.ev(`document.querySelector('[data-test=opciones]').click()`);
  await sleep(400);
  await P.shot('00b-opciones.png');
  await P.ev(`(() => { const m = document.getElementById('op-musica'); m.value = 30; m.dispatchEvent(new Event('input')); document.getElementById('b-cerrar-opciones').click(); })()`);
  check('volumen de música en opciones', Math.abs((await P.ev(`window.era.audio().musica`)) - 0.3) < 0.01);
  check('pulsar Jugar entra en la partida', await P.ev(`window.era.jugar()`));
  check('el audio se activa al jugar', await P.ev(`window.era.audio().activo`));
  const fps = async () => P.ev(`new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else r(n); }; requestAnimationFrame(f); })`);
  const esperar = async () => { await P.waitFor(`window.era.stats.pendientes === 0`, 20000); await sleep(300); };
  await esperar();
  await P.shot('01-rey-inicio.png');
  check('el Rey está en tierra', await P.ev(`window.era.M.VELOCIDAD[window.era.M.tipoEn(window.era.estado.rey.x, window.era.estado.rey.y)] > 0`));
  const [ix, iy] = await P.ev(`[window.era.estado.rey.x, window.era.estado.rey.y]`);
  const vistas = [
    ['02-mundo', 8192, 8192, 0.07],
    ['03-continente', ix, iy, 0.6],
    ['04-region', ix, iy, 3],
    ['05-comarca', ix, iy, 7],
    ['06-detalle', ix + 40, iy - 30, 20],
    ['07-detalle-cerca', ix, iy, 40],
  ];
  for (const [n, x, y, s] of vistas) {
    await P.ev(`window.era.ver(${x}, ${y}, ${s})`);
    await esperar();
    await P.shot(`${n}.png`);
  }
  // volver al Rey, andar y fundar
  await P.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y, 32, 'rey')`);
  await esperar();
  const x0 = await P.ev(`window.era.estado.rey.x`);
  await P.cmd('Input.dispatchKeyEvent', { type: 'keyDown', code: 'KeyD', key: 'd' });
  await sleep(900);
  await P.cmd('Input.dispatchKeyEvent', { type: 'keyUp', code: 'KeyD', key: 'd' });
  const x1 = await P.ev(`window.era.estado.rey.x`);
  check('el Rey camina', x1 > x0 + 2, `${x0.toFixed(1)} → ${x1.toFixed(1)}`);
  // lejos de las ciudades que ya haya en la nube (en el inicio está la del usuario)
  await P.ev(`(() => { const e = window.era, M = e.M, r = e.estado.rey, x0 = r.x, y0 = r.y; if (!e.motivoFundar()) return true; for (let d = 100; d < 3000; d += 50) for (let a = 0; a < 16; a++) { const x = Math.floor(x0 + Math.cos(a / 16 * 6.283) * d) + 0.5, y = Math.floor(y0 + Math.sin(a / 16 * 6.283) * d) + 0.5; if (M.tipoEn(x, y) !== M.T.PRADERA) continue; r.x = x; r.y = y; if (!e.motivoFundar()) return true; } r.x = x0; r.y = y0; return false; })()`);
  const fundada = await P.ev(`window.era.fundar('Villavapor')`);
  check('fundar ciudad', fundada);
  await esperar();
  await sleep(500);
  await P.shot('11-ciudad.png');
  check('la guía pasa a «casa» al fundar', (await P.ev(`window.era.guia().paso`)) === 1, await P.ev(`window.era.guia().titulo`));
  // construir unos cuantos edificios en sitios válidos
  const hechos = await P.ev(`(() => {
    const e = window.era, c = e.estado.ciudad, out = [];
    e.estado.eco.rec.madera = 2000; e.estado.eco.rec.piedra = 2000; e.estado.eco.rec.hierro = 200; e.estado.eco.rec.oro = 500;
    for (const t of ['casa', 'casa', 'granja', 'granja', 'aserradero', 'cantera', 'almacen', 'mercado', 'mina', 'casa', 'cuartel', 'torre', 'torre']) {
      let ok = false;
      for (let r = 3; r < 12 && !ok; r++) for (let a = 0; a < 24 && !ok; a++) {
        const x = Math.round(c.x + Math.cos(a / 24 * 6.283 + r) * r) - 1, y = Math.round(c.y + Math.sin(a / 24 * 6.283 + r) * r) - 1;
        if (!e.motivo(t, x, y)) ok = e.construir(t, x, y);
      }
      out.push(t + (ok ? '' : '(no)'));
    }
    return out.join(' ');
  })()`);
  console.log('edificios:', hechos);
  check('se construyen edificios', !hechos.includes('casa(no)') && !hechos.includes('granja(no)'));
  await P.ev(`window.era.ver(window.era.estado.ciudad.x, window.era.estado.ciudad.y, 24, 'aerea')`);
  await esperar();
  await P.shot('12-obras.png');
  await P.ev(`window.era.simular(120)`);
  const eco = await P.ev(`JSON.stringify({ pob: window.era.estado.eco.poblacion, rec: window.era.estado.eco.rec })`);
  console.log('tras 2 min:', eco);
  check('crece la población', JSON.parse(eco).pob > 6);
  await sleep(400);
  await P.shot('13-ciudad-construida.png');
  await sleep(300);
  check('la guía avanza con los edificios', (await P.ev(`window.era.guia().paso`)) >= 5, await P.ev(`window.era.guia().titulo`));
  await P.ev(`window.era.ver(window.era.estado.eco.edificios.find(b => b.tipo === 'casa').x + 1, window.era.estado.eco.edificios.find(b => b.tipo === 'casa').y, 48, 'aerea')`);
  await esperar();
  await P.shot('13b-humo.png');
  await P.ev(`window.era.seleccionar(window.era.estado.eco.edificios.find(b => b.tipo === 'mercado')?.id ?? 'castillo')`);
  await sleep(500);
  await P.shot('14-panel-mercado.png');
  await P.ev(`window.era.seleccionar('castillo')`);
  await sleep(400);
  await P.shot('15-panel-castillo.png');
  await P.ev(`window.era.seleccionar(null); window.era.colocar('granja'); window.era.raton(window.era.estado.ciudad.x + 6, window.era.estado.ciudad.y + 4)`);
  await sleep(500);
  await P.shot('16-colocando.png');
  await P.ev(`window.era.colocar(null)`);
  // ---- ejército ----
  await P.ev(`window.era.simular(30); window.era.entrenarYa('lancero', 4); window.era.entrenarYa('hondero', 2); window.era.entrenarYa('jinete', 2)`);
  await P.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y, 32, 'rey')`);
  await sleep(2500);
  await esperar();
  await P.shot('18-ejercito.png');
  await P.ev(`window.era.seleccionar(window.era.estado.eco.edificios.find(b => b.tipo === 'cuartel').id)`);
  await sleep(500);
  await P.shot('19-cuartel.png');
  await P.ev(`window.era.seleccionar(null)`);
  const camp = await P.ev(`(() => { const e = window.era, r = e.estado.rey, c = e.estado.ciudad; const t = (x, y) => e.M.VELOCIDAD[e.M.tipoEn(x, y)] > 0; const ks = e.C.campamentosEn(r.x - 300, r.y - 300, r.x + 300, r.y + 300, t).filter(k => Math.hypot(k.x - c.x, k.y - c.y) > c.radio + 14 && k.nivel === 1); ks.sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y)); return ks[0] ?? null; })()`);
  check('hay campamentos saurios', !!camp);
  if (camp) {
    await P.ev(`(() => { const e = window.era; e.estado.rey.x = ${camp.x}; e.estado.rey.y = ${camp.y} + 9; for (const u of e.estado.mil.unidades) if (u.bando === 'rey') { u.x = e.estado.rey.x + Math.random() * 2 - 1; u.y = e.estado.rey.y + 1 + Math.random(); } })()`);
    await P.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y - 4, 28, 'rey')`);
    await sleep(300);
    await P.ev(`(() => { window.era.estado.rey.y -= 5; })()`);
    await sleep(2500);
    await esperar();
    await P.shot('20-batalla.png');
    await P.ev(`window.era.combatir(40)`);
    const quedan = await P.ev(`window.era.estado.mil.unidades.filter(u => u.campamento === '${camp.clave}').length`);
    check('el ejército arrasa un campamento', quedan === 0, `quedan ${quedan}`);
    await sleep(800);
    await P.shot('21-tras-batalla.png');
  }
  // ---- horda ----
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.estado.rey.x = c.x; e.estado.rey.y = c.y + 3; e.estado.mil.orden = 'defender'; for (const u of e.estado.mil.unidades) if (u.bando === 'rey') { u.x = c.x + Math.random() * 4 - 2; u.y = c.y + 3; } e.horda(); })()`);
  await P.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y, 20, 'rey')`);
  await sleep(1500);
  await esperar();
  await P.shot('22-horda-aviso.png');
  await P.ev(`window.era.combatir(8)`);
  await sleep(1200);
  await P.shot('23-horda-llega.png');
  await P.ev(`window.era.combatir(60)`);
  const hordaViva = await P.ev(`window.era.estado.mil.unidades.filter(u => u.horda).length`);
  const resto = await P.ev(`JSON.stringify(window.era.estado.mil.unidades.filter(u => u.horda).map(u => [u.tipo, Math.round(u.x - window.era.estado.ciudad.x), Math.round(u.y - window.era.estado.ciudad.y), Math.round(u.vida), window.era.M.NOMBRE_TIPO[window.era.M.tipoEn(u.x, u.y)]]))`);
  check('la horda termina (rechazada o saqueando)', hordaViva === 0, `quedan ${hordaViva} ${resto}`);
  // ---- bestias (v0.5) ----
  await P.ev(`(() => { const i = document.createElement('img'); i.id = 'hoja'; i.src = window.era.hojaBestias(); i.style.cssText = 'position:fixed;left:0;top:0;z-index:99;image-rendering:pixelated;max-width:100vw;max-height:100vh'; document.body.appendChild(i); })()`);
  await sleep(500);
  await P.shot('24-hoja-bestias.png');
  await P.ev(`document.getElementById('hoja').remove()`);
  const especies = await P.ev(`[...new Set(window.era.nidos(900).map(n => n.especie))].join()`);
  console.log('nidos cerca:', especies);
  for (const esp of ['raptor', 'triceratops', 'pterodactilo']) {
    const n = await P.ev(`(() => { const r = window.era.estado.rey, ns = window.era.nidos(1500).filter(n => n.especie === '${esp}'); ns.sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y)); return ns[0] ?? null; })()`);
    if (!n) { console.log('sin nido de', esp); continue; }
    await P.ev(`(() => { const e = window.era; e.estado.rey.x = ${n.x}; e.estado.rey.y = ${n.y} + 7; for (const u of e.estado.mil.unidades) if (u.bando === 'rey') { u.x = e.estado.rey.x + Math.random() * 2 - 1; u.y = e.estado.rey.y + 1; } e.estado.mil.orden = 'defender'; })()`);
    await P.ev(`window.era.ver(${n.x}, ${n.y} + 2, 30, 'rey')`);
    await sleep(1800);
    await esperar();
    await P.shot(`25-nido-${esp}.png`);
  }
  // capturar: el último nido visitado; dejar agotada a una bestia y capturarla con E
  const cap = await P.ev(`(async () => {
    const e = window.era, m = e.estado.mil;
    for (let intento = 0; intento < 12; intento++) {
      const b = m.unidades.find(u => u.bando === 'salvaje');
      if (!b) return 'sin bestias';
      for (const o of m.unidades) if (o.bando === 'salvaje') { o.vida = 1; o.agotada = 15; }
      m.rey.muerto = 0; m.rey.vida = 999;
      e.estado.rey.x = b.x - 1; e.estado.rey.y = b.y + 0.5;
      e.accion();
      if (!m.captura) return 'no empieza ' + JSON.stringify({ muerto: m.rey.muerto, cap: !!e.C.capturable(m, e.estado.rey), plazas: e.B.capacidadEstablo(e.estado.eco), aviso: document.getElementById('aviso').textContent });
      e.combatir(3);
      if (e.establo().lista.length) return 'ok';
      if (m.captura) return 'sigue capturando ' + m.captura.t;
    }
    return 'falla siempre';
  })()`);
  check('capturar una bestia con E', cap === 'ok', cap);
  check('la guía cuenta la captura', (await P.ev(`window.era.guia().logros.capturas`)) >= 1);
  await P.ev(`window.era.montura()`);
  check('el Rey monta la bestia (M)', await P.ev(`window.era.establo().montura !== null`));
  await P.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y, 40, 'rey')`);
  await sleep(1200);
  await P.shot('26-rey-montado.png');
  // criadero + incubadora + huevo
  const eds = await P.ev(`(() => {
    const e = window.era, c = e.estado.ciudad, out = [];
    Object.assign(e.estado.eco.rec, { madera: 3000, piedra: 3000, hierro: 300, oro: 900 });
    for (const t of ['criadero', 'incubadora']) {
      let ok = false;
      for (let r = 4; r < 16 && !ok; r++) for (let a = 0; a < 24 && !ok; a++) {
        const x = Math.round(c.x + Math.cos(a / 24 * 6.283 + r) * r) - 1, y = Math.round(c.y + Math.sin(a / 24 * 6.283 + r) * r) - 1;
        if (!e.motivo(t, x, y)) ok = e.construir(t, x, y);
      }
      out.push(t + (ok ? '' : '(no)'));
    }
    for (const b of e.estado.eco.edificios) b.obra = 0;
    e.establo().huevos.push('triceratops', 'pterodactilo', 'raptor');
    return out.join(' ');
  })()`);
  check('se construyen criadero e incubadora', !eds.includes('(no)'), eds);
  await P.ev(`window.era.seleccionar(window.era.estado.eco.edificios.find(b => b.tipo === 'incubadora').id)`);
  await sleep(500);
  await P.ev(`document.querySelector('[data-test=incubar-triceratops]')?.click()`);
  await sleep(400);
  await P.shot('27-incubadora.png');
  check('incubar un huevo', await P.ev(`window.era.establo().incubando.length === 1`));
  await P.ev(`(() => { for (let i = 0; i < 95; i++) window.era.B.simularEstablo(window.era.establo(), window.era.estado.eco, 1); })()`);
  check('el huevo eclosiona', await P.ev(`window.era.establo().lista.length === 2`));
  await P.ev(`(() => { const e = window.era; e.estado.mil.orden = 'seguir'; const l = e.establo().lista; l[1].crece = 0; e.alistar(l[1].id); e.seleccionar(e.estado.eco.edificios.find(b => b.tipo === 'criadero').id); })()`);
  check('una bestia se une al ejército', await P.ev(`window.era.estado.mil.unidades.some(u => u.bestia)`));
  await sleep(600);
  await P.shot('28-criadero.png');
  await P.ev(`window.era.seleccionar(null)`);
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.estado.rey.x = c.x + 3; e.estado.rey.y = c.y + 4; for (const u of e.estado.mil.unidades) if (u.bando === 'rey') { u.x = c.x + 3 + Math.random() * 3; u.y = c.y + 6; } })()`);
  await P.ev(`window.era.ver(window.era.estado.ciudad.x + 1, window.era.estado.ciudad.y + 2, 24, 'aerea')`);
  await sleep(1500);
  await esperar();
  await P.shot('29-ciudad-bestias.png');

  await P.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y, 3)`);
  await esperar();
  await P.shot('17-ciudad-region.png');
  const f = await fps();
  check('fotogramas por segundo', f > 20, `${f} fps (headless, sin GPU)`);
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally {
  P.close();
}
console.log(results.every(Boolean) ? '\nTODO OK' : '\nHAY FALLOS');
process.exit(results.every(Boolean) ? 0 : 1);
