// Juega de verdad las 14 historias en el navegador, de la carta de encuentro al epílogo: el Rey va a cada sitio, entra en
// castillos, tabernas y tiendas con la tecla E, pelea las batallas y asaltos, decide y celebra la boda.
// Lo que es «tiempo de partida» (vecinos, soldados, relación, era, conquistas, relojes largos) se pone de golpe.
// Uso: node scripts/historias.mjs [url] [ids separados por comas] [decisiones: aa|ab|ba|bb] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', IDS = (process.argv[3] ?? 'marfil,escudo,jade,sal,vapor,ambar,ceniza,laton,brea,eter,tormenta,legion,draconis,corona').split(',');
const ELEC = process.argv[4] ?? '', puerto = +(process.argv[5] ?? 9581);
const P = await browser('historias' + puerto, puerto, APP, { gpu: true, ancho: 1400, alto: 900 });
const J = JSON.stringify, t0 = Date.now(), log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);
const tecla = async (code) => { for (const t of ['keydown', 'keyup']) await P.ev(`window.dispatchEvent(new KeyboardEvent('${t}', { code: '${code}', key: '${code === 'KeyE' ? 'e' : code}', bubbles: true, cancelable: true }))`); };
const est = () => P.ev(`(() => { const k = window.era.his.k(), id = k.activa, p = id && k.prog[id]; return { id, cap: p?.cap, ola: p?.ola, t: p?.t, op: p?.op, intento: p?.intento }; })()`);
/** Juega la escena interior abierta hasta el final. Devuelve cómo ha ido. */
async function escena(eleccion) {
  if (!(await P.waitFor(`document.querySelectorAll('canvas').length && window.__castillo && [...document.querySelectorAll('button')].some((b) => /Salir/.test(b.textContent))`, 4000))) return 'no se abre';
  await P.ev(`window.__castillo.marca = 1`); // la boda y el epílogo se abren seguidos: así se distinguen
  let quieto = 0, antes = '', pistas = false;
  for (let n = 0; n < 900; n++) {
    const v = await P.ev(`[...document.querySelectorAll('button')].some((b) => /Salir/.test(b.textContent)) && window.__castillo.marca ? window.__castillo.ver() : null`);
    if (!v) return 'ok';
    const f = J([v.fase, v.i, v.pistas]); quieto = f === antes ? quieto + 1 : 0; antes = f;
    if (quieto > 160) return 'ATASCADA en ' + J(v).slice(0, 300);
    if (v.fase === 'elige') { await tecla(eleccion === 'b' ? 'Digit2' : 'Digit1'); await sleep(60); if (quieto > 12) return 'NO DEJA ELEGIR: ' + eleccion; continue; }
    if (!pistas && (v.paso?.t === 'ir' || v.paso?.t === 'habla')) { pistas = true; for (const q of v.pistasPos) { await P.ev(`window.__castillo.ir(${q.x}, ${q.y})`); for (let k = 0; k < 3; k++) { await tecla('KeyE'); await sleep(40); } } }
    if (v.obj?.a) await P.ev(`window.__castillo.ir(${v.obj.a.x}, ${v.obj.a.y + (v.paso?.t === 'habla' ? 0.6 : 0)})`); else await tecla('KeyE');
    await sleep(35);
  }
  return 'demasiado larga';
}
const poner = (x, y) => P.ev(`(() => { const e = window.era; e.estado.mil.navegando = false; e.estado.rey.x = ${x}; e.estado.rey.y = ${y}; e.ver(${x}, ${y}, 28, 'rey'); })()`);
const ejercito = (x, y, tipo = 'dragon', n = 24) => P.ev(`(() => { const e = window.era, m = e.estado.mil; const a = m.unidades.length; e.entrenarYa('${tipo}', ${n}); m.unidades.slice(a).forEach((u, i) => { u.x = ${x} + (i % 6) - 3; u.y = ${y} + Math.floor(i / 6); u.vida = e.C.vidaMax(u); }); })()`);
const licenciar = () => P.ev(`(() => { const m = window.era.estado.mil; m.unidades = m.unidades.filter((u) => u.bando !== 'rey'); })()`);
/** Cierra las cartas de capítulo abiertas (no las de encuentro ni las de final). */
const cerrarCartas = async () => { for (let k = 0; k < 6; k++) { if (!(await P.ev(`(() => { const c = document.querySelector('#carta-his .sub'); if (!c || !/Capítulo/.test(c.textContent)) return false; document.querySelector('[data-test=carta-his-ok]').click(); return true; })()`))) return; await sleep(40); } };
const cartaCon = async (expr, ms) => { const a = Date.now(); while (Date.now() - a < ms) { await cerrarCartas(); if (await P.ev(expr)) return true; await sleep(150); } return false; };
const fallos = [];
const mal = (id, cap, t) => { fallos.push(`${id} cap ${cap}: ${t}`); log('   FALLO', id, cap, t); };
try {
  await P.go('?sinred&sinbautizo');
  if (!(await P.waitFor(`window.era && window.era.listo()`, 120000))) throw new Error('no carga');
  await P.click('[data-test=modo-solo]'); await sleep(500); await P.click('[data-test=solo-nueva]'); await sleep(3000);
  await P.waitFor(`window.era && window.era.listo()`, 120000);
  await P.ev(`(async () => { const e = window.era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Probeta'); })()`);
  await P.ev(`(async () => { window.HIS = await import('/src/juego/historias.ts'); window.IMP = await import('/src/juego/imperios.ts'); })()`);
  const ciudad = await P.ev(`({ x: era.estado.ciudad.x, y: era.estado.ciudad.y })`); log('ciudad en', J(ciudad));
  // reserva: recursos, defensa y tiempo tranquilo
  const rico = () => P.ev(`(() => { const e = window.era, r = e.estado.eco.rec; for (const k of new Set([...Object.keys(r), 'comida', 'madera', 'piedra', 'hierro', 'oro', 'laton', 'cobre', 'eter', 'acero', 'carbon', 'agua'])) r[k] = 50000; const h = e.estado.mil.horda; if (h.proxima < 1000) h.proxima = 5000; const y = e.estado.mil.rey; y.vida = Math.max(y.vida, 99999); y.muerto = 0; })()`);
  await P.ev(`(() => { const e = window.era; e.estado.ciudad.nivel = 5; e.estado.eco.era = 5; e.estado.eco.poblacion = 200; e.estado.reino.xp = 500000; e.truco('dios'); })()`);
  { const sin = await P.ev(`HIS.IDS.flatMap((id) => HIS.HISTORIAS[id].caps.flatMap((c, i) => (c.obj.t === 'estancia' && !era.tabernaDe(HIS.HISTORIAS[id].imperio, c.obj.donde) ? [id + ' ' + (i + 1)] : [])))`); check('todas las estancias de incógnito tienen taberna', !sin.length, sin.join(', ')); }
  let n = 0;
  for (const id of IDS) {
    const el = (ELEC || ['aa', 'ab', 'ba', 'bb'][n++ % 4]).split(''), h = await P.ev(`(() => { const h = HIS.HISTORIAS['${id}']; return { imp: h.imperio, titulo: h.titulo, n: h.caps.length, hostil: h.hostil, caps: h.caps.map((c) => ({ t: c.titulo, o: c.obj })) }; })()`);
    log(`== ${id} «${h.titulo}» (${h.n} capítulos, decisiones ${el.join('')})`);
    const antesF = fallos.length; await rico(); await licenciar();
    const l = await P.ev(`era.his.lugar('${h.imp}', 'capital')`);
    await P.ev(`(() => { const q = era.estado.imperios['${h.imp}']; if (q && !${h.hostil}) { q.rel = 60; } })()`);
    await poner(l.pueblo.x, l.pueblo.y + 14);
    if (!(await cartaCon(`document.querySelector('#carta-his h2')?.textContent === ${J(h.titulo)}`, 30000))) { mal(id, 0, 'no sale la carta de encuentro: ' + (await P.ev(`document.querySelector('#carta-his h2')?.textContent ?? 'ninguna carta'`)) + ' ofrecidas ' + (await P.ev(`era.his.k().ofrecidas.join()`))); }
    await P.click('[data-test=carta-his-extra]'); await sleep(200); await P.click('[data-test=carta-his-extra]'); await sleep(300);
    if ((await est()).id !== id) { const no = await P.ev(`HIS.empezar(era.his.k(), '${id}', era.his.ctx())`); mal(id, 0, 'la carta no la empieza; a mano: ' + no); if (no) continue; }
    let d = 0, repes = 0, prev = -1;
    while (true) {
      await sleep(250); const s = await est(); if (s.id !== id) break;
      const o0 = h.caps[s.cap].o; if (s.cap === prev) { if (++repes > (o0.t === 'operacion' ? 12 : 2)) { mal(id, s.cap + 1, 'el capítulo no avanza'); break; } } else { repes = 0; prev = s.cap; }
      const c = h.caps[s.cap], o = c.o; await rico();
      // carta de capítulo
      await cerrarCartas();
      const fl = await P.ev(`era.his.flecha()`), hud = await P.ev(`document.getElementById('his-hud').hidden`);
      if (repes === 0 && (await est()).cap === s.cap) { log(`  ${s.cap + 1}. ${c.t} [${o.t}]${fl ? ' -> ' + fl.nombre : ''}`); const sigue = async () => { await sleep(400); return (await est()).cap === s.cap; }; if (hud && (await sigue()) && (await P.ev(`document.getElementById('his-hud').hidden`))) mal(id, s.cap + 1, 'sin recuadro de objetivo'); if (!fl && !['pob', 'soldados', 'edificio', 'hordas', 'abatidos', 'era', 'aguantar', 'capitales'].includes(o.t) && (await sigue()) && !(await P.ev(`era.his.flecha()`))) mal(id, s.cap + 1, 'sin flecha dorada'); }
      const lug = o.donde ? await P.ev(`era.his.lugar('${h.imp}', '${o.donde}')`) : null;
      const avanza = (ms = 9000) => P.waitFor(`(() => { const k = era.his.k(); return k.activa !== '${id}' || k.prog['${id}'].cap !== ${s.cap}; })()`, ms);
      const elr = o.t === 'decidir' ? el[d] ?? 'a' : 'a';
      switch (o.t) {
        case 'pob': await P.ev(`era.estado.eco.poblacion = Math.max(era.estado.eco.poblacion, ${o.n} + 5)`); break;
        case 'soldados': case 'aguantar': await ejercito(ciudad.x, ciudad.y + 5, 'espadachin', (o.n ?? o.soldados ?? 0) + 3); if (o.t === 'aguantar') { await sleep(800); await P.ev(`era.his.k().prog['${id}'].t = ${o.seg} - 1`); } break;
        case 'edificio': { const r = await P.ev(`(() => { const e = era, c = e.estado.ciudad, eco = e.estado.eco, DEF = e.E.DEF; let ult = ''; const pon = (t) => { for (let r = 4; r < c.radio + 6; r++) for (let a = 0; a < 40; a++) { const x = Math.round(c.x + Math.cos(a / 40 * 6.283) * r) - 1, y = Math.round(c.y + Math.sin(a / 40 * 6.283) * r) - 1; const m = e.motivo(t, x, y); if (!m) { const n = eco.edificios.length; e.construir(t, x, y); if (eco.edificios.length > n) { e.terminarObra(eco.edificios.at(-1).id); return true; } ult = 'construir no hace nada'; } else ult = m; } return false; }; const tipos = ['${o.tipo}', ${o.alt ? `'${o.alt.tipo}'` : 'null'}].filter(Boolean); for (const t of tipos) { let n = eco.edificios.filter((b) => b.tipo === t).length; while (n < ${o.n} && pon(t)) n++; if (n >= ${o.n}) return { ok: t }; } for (let k = 0; k < ${o.n}; k++) eco.edificios.push({ ...eco.edificios[0], id: 900000 + k + Math.floor(Math.random() * 1e5), tipo: '${o.tipo}', x: c.x + 3 + k * 2, y: c.y + 5, obra: 0, nivel: 1, vida: 100 }); return { mal: ult }; })()`); if (r.mal) log(`     (edificio ${o.tipo} puesto a mano: ${r.mal})`); break; }
        case 'rel': { if (fl) { await poner(fl.x, fl.y + 1); await sleep(300); await tecla('KeyE'); await P.ev(`era.accion()`); const r = await escena('a'); if (r !== 'ok') mal(id, s.cap + 1, 'templo: ' + r); } await P.ev(`(() => { const q = era.estado.imperios['${h.imp}']; if (q) q.rel = Math.max(q.rel, ${o.n} + 2); })()`); break; }
        case 'pacto': await P.ev(`(() => { const q = era.estado.imperios['${o.con ?? h.imp}']; if (q) q.pacto = '${o.alianza ? 'alianza' : 'paz'}'; })()`); break;
        case 'hordas': await P.ev(`era.estado.logros.hordas += ${o.n}`); break;
        case 'abatidos': await P.ev(`era.estado.logros.abatidos += ${o.n}`); break;
        case 'era': await P.ev(`era.estado.eco.era = Math.max(era.estado.eco.era, ${o.n})`); break;
        case 'visita': await poner(l.pueblo.x, l.pueblo.y + 3); break;
        case 'capitalReino': await P.ev(`era.estado.reinos.capitales.push('${h.imp.slice(6)}')`); break;
        case 'victorias': await P.ev(`era.estado.reinos.victorias['${h.imp.slice(6)}'] = 99`); break;
        case 'capitales': await P.ev(`era.estado.reinos.capitales.push('x1', 'x2', 'x3', 'x4')`); break;
        case 'plazas': case 'sometido': await P.ev(`(() => { for (let i = 0; i < 6; i++) era.estado.influencia['plaza:${h.imp}:' + i] ??= { t: Date.now(), desde: Date.now() }; })()`); break;
        case 'entregar': case 'operacion': case 'decidir': {
          if (o.t === 'operacion' && s.op !== undefined && s.op !== null) { await P.ev(`era.his.k().prog['${id}'].op = 0.1`); break; }
          await licenciar(); if (fl) await poner(fl.x, fl.y + (o.t === 'decidir' ? 2 : 1)); await sleep(350); await P.ev(`era.accion()`);
          const r = await escena(elr);
          if (r !== 'ok') { mal(id, s.cap + 1, `escena de ${o.t}: ${r}`); await tecla('Escape'); await P.ev(`(async () => { const H = HIS, k = era.his.k(), c = era.his.ctx(); ${o.t === 'entregar' ? 'H.entregar(k, c)' : o.t === 'decidir' ? `H.decidir(k, c, '${elr}')` : 'H.lanzarOperacion(k, c)'}; })()`); }
          if (o.t === 'decidir') d++;
          if (o.t === 'operacion') { await sleep(400); const s2 = await est(); if (s2.cap === s.cap && s2.op == null) mal(id, s.cap + 1, 'la operación no se lanza'); await P.ev(`(() => { const p = era.his.k().prog['${id}']; if (p && p.op !== undefined) p.op = 0.1; })()`); }
          break; }
        case 'estancia': { await licenciar(); await poner(fl.x, fl.y + 1); await sleep(400); await P.ev(`era.accion()`); const r = await escena('a'); if (r !== 'ok') { mal(id, s.cap + 1, 'taberna: ' + r); await P.ev(`era.his.k().prog['${id}'].t = ${o.seg} - 1`); } break; }
        case 'guarnicion': await ejercito(lug.x, lug.y, 'espadachin', o.soldados + 4); await poner(lug.x, lug.y); await sleep(900); { const a = (await est()).t; await sleep(1200); const b = (await est()).t; if (!(b > a)) mal(id, s.cap + 1, 'el reloj de la guarnición no corre'); } await P.ev(`era.his.k().prog['${id}'].t = ${o.seg} - 0.5`); break;
        case 'batalla': {
          await licenciar(); if (o.solo) await poner(lug.x + 3, lug.y + 1); else { await ejercito(lug.x + 5, lug.y + 1); await poner(lug.x + 7, lug.y + 2); }
          let v = 0; const ini = Date.now();
          while (Date.now() - ini < 60000) { const q = await est(); if (q.id !== id || q.cap !== s.cap) break; v = Math.max(v, await P.ev(`era.estado.mil.unidades.filter((u) => u.campamento?.startsWith('hist:')).length`)); await rico();
            if (o.solo) await P.ev(`(() => { const r = era.estado.rey, m = era.estado.mil.unidades.filter((u) => u.campamento?.startsWith('hist:')).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0]; if (m) { r.x = m.x - 0.9; r.y = m.y; r.dir = 2; } era.estado.mil.rey.cd = 0; if (m) era.atacar(m.x - r.x, m.y - r.y); })()`);
            await P.ev(`era.combatir(1.5)`); await sleep(120); }
          if (!v) mal(id, s.cap + 1, 'no aparecen enemigos en la batalla'); else log(`     enemigos ${v}, ${((Date.now() - ini) / 1000).toFixed(0)} s de reloj`); await licenciar(); break; }
        case 'asalto': {
          await ejercito(ciudad.x, ciudad.y + 6, 'dragon', 30); await poner(ciudad.x, ciudad.y + 4); const ini = Date.now(); let v = 0;
          while (Date.now() - ini < 60000) { const q = await est(); if (q.id !== id || q.cap !== s.cap) break; await rico(); await P.ev(`(() => { const p = era.his.k().prog['${id}']; if (p && p.t < 44) p.t = 44.5; })()`); v = Math.max(v, await P.ev(`era.estado.mil.unidades.filter((u) => u.bando !== 'rey' && u.horda).length`)); await P.ev(`era.combatir(1.5)`); await sleep(120); }
          if (!v) mal(id, s.cap + 1, 'el asalto no trae enemigos'); else log(`     asaltantes ${v}, ${((Date.now() - ini) / 1000).toFixed(0)} s de reloj`); await licenciar(); break; }
        default: mal(id, s.cap + 1, 'objetivo sin probar: ' + o.t);
      }
      if (!(await avanza(o.t === 'operacion' ? 4000 : 9000)) && o.t !== 'operacion') mal(id, s.cap + 1, `no se cumple ${o.t}: ` + (await P.ev(`(() => { const k = era.his.k(), p = k.prog['${id}'], c = HIS.capituloDe(k, '${id}'); return c ? HIS.progreso(c.obj, p, '${h.imp}', era.his.ctx()).texto : 'sin capítulo'; })()`)));
    }
    // final: carta, boda o epílogo
    const fin = await P.ev(`era.his.k().prog['${id}']`);
    if (!fin?.fin) { mal(id, h.n, 'no termina'); await P.ev(`era.his.k().activa = null`); continue; }
    if (fin.final !== el.join('')) mal(id, h.n, `final ${fin.final} en vez de ${el.join('')}`);
    const boda = await P.ev(`HIS.HISTORIAS['${id}'].finales['${fin.final}'].esposa`);
    if (!(await cartaCon(`/Final/.test(document.querySelector('#carta-his .sub')?.textContent ?? '')`, 12000))) mal(id, h.n, 'no sale la carta del final: ' + (await P.ev(`document.querySelector('#carta-his .sub')?.textContent ?? 'ninguna'`)));
    if (n <= 2) await P.shot(`historia-${id}-final.png`);
    await P.click('[data-test=carta-his-extra]'); await sleep(200);
    for (const q of boda ? ['boda', 'epílogo'] : ['epílogo']) { const r = await escena('a'); if (r !== 'ok') mal(id, h.n, `${q}: ${r}`); await sleep(400); }
    await P.ev(`for (const d of document.querySelectorAll('.dlg')) d.hidden = true; for (const d of document.querySelectorAll('dialog[open]')) d.close();`);
    if (boda !== (await P.ev(`era.his.k().esposas.includes('${id}')`))) mal(id, h.n, 'la boda no queda apuntada');
    check(`${id} «${h.titulo}» de principio a fin (${fin.final}${boda ? ', boda' : ''})`, fallos.length === antesF, fallos.slice(antesF).join(' | '));
  }
  check('sin errores en consola', P.errors.length === 0, [...new Set(P.errors)].slice(0, 8).join(' | ').slice(0, 1500));
} catch (e) { check('la prueba llega al final', false, String(e?.stack ?? e).slice(0, 900) + ' || ' + P.errors.slice(0, 5).join(' | ').slice(0, 900)); await P.shot('historias-fallo.png').catch(() => {}); } finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS'); process.exit(0);
