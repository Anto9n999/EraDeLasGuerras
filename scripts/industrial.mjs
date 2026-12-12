// v0.24: era Industrial. Estación y viaje en tren (ida y vuelta con tropas), vías, puentes y túneles,
// artillería, mechas, jinetes de wyvern y acorazado. Uso: node scripts/industrial.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('industrial', 9511, APP);
const tecla = async (code, ms) => { await P.cmd('Input.dispatchKeyEvent', { type: 'keyDown', code, key: code.slice(-1).toLowerCase() }); await sleep(ms); await P.cmd('Input.dispatchKeyEvent', { type: 'keyUp', code, key: code.slice(-1).toLowerCase() }); };
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 0; d < 900; d += 3) for (let a = 0; a < 12; a++) { r.x = Math.round(x0 + Math.cos(a / 12 * 6.283) * d) + 0.5; r.y = Math.round(y0 + Math.sin(a / 12 * 6.283) * d) + 0.5; if (!e.motivoFundar()) return true; } return false; })()`);
  check('fundar', await P.ev(`window.era.fundar('Hollín')`));
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 90000, madera: 90000, piedra: 90000, hierro: 90000, carbon: 5000, cobre: 5000, laton: 5000, oro: 90000 }); e.estado.ciudad.nivel = 3; e.estado.ciudad.radio = 23; e.estado.eco.poblacion = 60; e.estado.eco.era = 4; })()`);
  const poner = (t) => P.ev(`(() => { const e = window.era, c = e.estado.ciudad; for (let r = 3; r < 20; r++) for (let a = 0; a < 24; a++) { const x = Math.round(c.x + Math.cos(a / 24 * 6.283) * r) - 1, y = Math.round(c.y + Math.sin(a / 24 * 6.283) * r) - 1; if (!e.motivo('${t}', x, y)) { e.construir('${t}', x, y); const b = e.estado.eco.edificios.at(-1); b.obra = 0; return true; } } return false; })()`);
  for (const t of ['cuartel', 'criadero', 'taller', 'estacion']) check(`construir ${t}`, await poner(t));
  // otro reino inventado para el tren
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.vecinas().push({ uid: 'prueba-tren', jugador: 'Maquinista', nombre: 'Villavía', x: c.x + 400, y: c.y + 150, radio: 14, nivel: 1, edificios: [] }); })()`);
  await P.ev(`(() => { const e = window.era, b = e.estado.eco.edificios.find(b => b.tipo === 'estacion'); const r = e.estado.rey; r.x = b.x + 1; r.y = b.y + 3; e.entrenarYa('mecha', 2); e.entrenarYa('artilleria', 1); e.entrenarYa('jinete_wyvern', 1); for (const u of e.estado.mil.unidades) { u.x = r.x + 1; u.y = r.y + 1; } e.seleccionar(b.id); })()`);
  await sleep(500);
  await P.shot('i1-estacion.png');
  const carb = await P.ev(`window.era.estado.eco.rec.carbon`);
  check('viajar en tren', await P.click('[data-test=tren-destino][data-n="Villavía"]'));
  await sleep(500);
  const pos = await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; return [e.estado.rey.x - c.x, e.estado.rey.y - c.y]; })()`);
  check('el Rey llega a Villavía', Math.hypot(pos[0] - 400, pos[1] - 150) < 30, JSON.stringify(pos));
  check('las tropas viajan con él', (await P.ev(`window.era.estado.mil.unidades.filter(u => u.bando === 'rey' && Math.hypot(u.x - window.era.estado.rey.x, u.y - window.era.estado.rey.y) < 6).length`)) === 4);
  check('gasta carbón', (await P.ev(`window.era.estado.eco.rec.carbon`)) < carb);
  await P.ev(`window.era.ver(window.era.estado.rey.x, window.era.estado.rey.y, 6, 'aerea')`);
  await sleep(800);
  await P.shot('i2-vias.png');
  await tecla('KeyE', 100);
  await sleep(400);
  const vuelta = await P.ev(`(() => { const e = window.era, b = e.estado.eco.edificios.find(b => b.tipo === 'estacion'); return Math.hypot(e.estado.rey.x - b.x, e.estado.rey.y - b.y); })()`);
  check('E en el apeadero: vuelve a casa en tren', vuelta < 8, String(vuelta));
  // puente sobre agua
  const orilla = await P.ev(`(() => { const e = window.era, M = e.M, r = e.estado.rey; for (let d = 10; d < 2500; d += 9) for (let a = 0; a < 24; a++) { const x0 = Math.floor(r.x + Math.cos(a / 24 * 6.283) * d), y = Math.floor(r.y + Math.sin(a / 24 * 6.283) * d); if (!(M.VELOCIDAD[M.tipoEn(x0, y)] > 0)) continue; for (let k = 1; k < 80; k++) { const x = x0 + k; const t = M.tipoEn(x, y); if (t <= 2) { if (M.VELOCIDAD[M.tipoEn(x - 1, y)] > 0 && [0, 1, 2, 3].every((q) => M.tipoEn(x + q, y) <= 2)) return [x, y]; break; } if (!(M.VELOCIDAD[t] > 0)) break; } } return null; })()`);
  check('hay agua junto a tierra', !!orilla);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey; r.x = ${orilla[0]} - 0.5; r.y = ${orilla[1]} + 0.5; })()`);
  const hechos = await P.ev(`[0, 1, 2, 3].map((q) => window.era.ponerCamino(${orilla[0]} + q, ${orilla[1]}))`);
  check('se construye un puente de 4 casillas', hechos.every(Boolean), JSON.stringify(hechos));
  await P.ev(`window.era.ver(window.era.estado.rey.x + 2, window.era.estado.rey.y, 24, 'rey')`);
  const x0 = await P.ev(`window.era.estado.rey.x`);
  await tecla('KeyD', 700);
  check('el Rey camina por el puente', (await P.ev(`window.era.estado.rey.x`)) > x0 + 1.5 && !(await P.ev(`window.era.estado.mil.navegando`)));
  await P.shot('i3-puente.png');
  // acorazado
  await P.ev(`(() => { const e = window.era; e.estado.mil.navegando = true; e.estado.rey.y += 1.2; })()`);
  await sleep(500);
  await P.shot('i4-acorazado.png');
  await P.ev(`(() => { window.era.estado.mil.navegando = false; })()`);
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
