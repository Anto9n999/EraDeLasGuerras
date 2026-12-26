// Visitar la ciudad de un amigo: dos navegadores en una sala de pruebas. B tiene que ver las calles, los muros y la gente de A, y seguir viéndolos cuando A se va.
// Uso: node scripts/visita.mjs [url] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9741), sala = 'visita-' + Math.random().toString(36).slice(2, 8);
const abre = async (n, i) => { const P = await browser('visita' + n + puerto, puerto + i, APP, { gpu: true, tope: true, ancho: 1300, alto: 800 }); await P.go(`?sala=${sala}&sinbautizo`); await P.waitFor(`window.era && window.era.listo()`, 60000); await P.ev(`era.jugar()`); return P; };
const cierra = (P) => P.ev(`(() => { for (const d of document.querySelectorAll('.dlg')) d.hidden = true; document.getElementById('carta-his')?.remove(); })()`);
const [A, B] = await Promise.all([abre('A', 0), abre('B', 1)]);
try {
  const funda = (P, x, y, n) => P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(${x}, ${y}); await e.fundar('${n}'); e.pvp.clima('despejado', 0.95, 11); e.estado.mil.horda.proxima = 99999; e.estado.desbloqueado && (e.estado.desbloqueado.vista = 1); })()`);
  await Promise.all([funda(A, 8160, 8247, 'Alba'), funda(B, 8900, 8247, 'Brisa')]);
  const c = await A.ev(`({ x: Math.floor(era.estado.ciudad.x), y: Math.floor(era.estado.ciudad.y) })`), cb = await B.ev(`era.estado.ciudad && ({ x: era.estado.ciudad.x, y: era.estado.ciudad.y })`);
  check('las dos ciudades, lejos una de otra', !!cb && Math.hypot(cb.x - c.x, cb.y - c.y) > 480, JSON.stringify([c, cb]));
  // la ciudad de A: calles en cruz, un muro, casas giradas, granja, una obra y trabajadores
  await A.ev(`(() => { const e = era, c = e.estado.ciudad, eco = e.estado.eco, X = ${c.x}, Y = ${c.y}; eco.era = 2; e.estado.sociedad.horario.horas = Array(24).fill('trabajo'); c.nivel = 4; c.tam = 4; eco.poblacion = 40;
    const A = e.ancho(), k = (x, y) => y * A + x; eco.caminos = []; for (let i = -13; i <= 13; i++) { eco.caminos.push(k(X + i, Y + 6)); if (i > 6) eco.caminos.push(k(X, Y + i)); }
    eco.muros = []; for (let i = -8; i <= 8; i++) eco.muros.push({ k: k(X + i, Y + 15), vida: 100, ...(i === 0 ? { puerta: true } : {}) });
    const t = [['casa', -12, 3, 0], ['casa', -9, 3, 0], ['casa', 8, 3, 0], ['casa', 11, 3, 0], ['casa', -12, 7, 2], ['casa', -9, 7, 2], ['mercado', 3, 8, 0], ['aserradero', 8, 8, 0], ['cantera', -5, 8, 0], ['torre', 12, 9, 0], ['granja', -12, 11, 0], ['almacen', 6, 12, 0]];
    eco.edificios = t.map(([tipo, x, y, rot], i) => ({ id: i + 1, tipo, x: X + x, y: Y + y, nivel: 1, obra: 0, obraTotal: 10, factor: 1, rot, asig: tipo === 'casa' ? 0 : 3 })); eco.edificios.push({ id: 40, tipo: 'casa', x: X - 6, y: Y + 11, nivel: 1, obra: 500, obraTotal: 1000, factor: 1 }); eco.sigId = 50;
    e.estado.mil.unidades.push(...[0, 1, 2].map((i) => ({ id: 9000 + i, tipo: 'lancero', bando: 'rey', x: X + 2 + i, y: Y + 7.5, vida: 50, cd: 0, golpe: 0, paso: 0, flip: false, orden: { x: X + 2 + i, y: Y + 7.5 } }))); e.ver(X, Y + 8, 26, 'aerea'); })()`);
  check('están conectados', !!(await B.waitFor(`era.red.lista().some((o) => o.ciudad)`, 30000)));
  await B.ev(`(() => { era.estado.rey.x = ${c.x}; era.estado.rey.y = ${c.y + 9}; era.ver(${c.x}, ${c.y + 8}, 26, 'aerea'); })()`);
  check('B ve la ciudad de A en directo', !!(await B.waitFor(`era.ajena()?.directo && era.ajena().hab.length > 0`, 20000)));
  await sleep(4000); await Promise.all([cierra(A), cierra(B)]);
  const a = await A.ev(`({ cam: era.estado.eco.caminos.length, ed: era.estado.eco.edificios.length })`), b = await B.ev(`(() => { const q = era.ajena(); return q && { cam: q.caminos.length, ed: q.edificios.length, hab: q.hab.length, tropas: q.suyas.filter((u) => u.tipo === 'lancero').length }; })()`);
  check('las mismas calles y los mismos edificios', !!b && a.cam === b.cam && a.ed === b.ed, JSON.stringify([a, b])); check('sus tropas', b?.tropas === 3, String(b?.tropas));
  check('mis datos siguen siendo los míos', await B.ev(`era.estado.ciudad.nombre === 'Brisa' && !era.estado.eco.edificios.some((e) => e.id === 40) && !era.estado.mil.unidades.some((u) => u.id > 4e7)`));
  await Promise.all([A.shot('visita-1-duenno.png'), B.shot('visita-2-amigo.png')]);
  await A.ev(`(() => { const e = era, A = e.ancho(); for (let i = 1; i < 6; i++) e.estado.eco.caminos.push((${c.y + 6} + i) * A + ${c.x + 13}); })()`);
  check('una calle nueva se ve al momento', !!(await B.waitFor(`era.ajena()?.caminos.length === ${a.cam + 5}`, 8000)));
  await B.ev(`(() => { const o = era.red.lista().find((q) => q.ciudad); window.__c = JSON.parse(JSON.stringify(o.ciudad)); })()`); // esta sala no pasa por la nube: su ciudad publicada se pone a mano
  await A.close(); for (let i = 0; i < 9; i++) { await B.ev(`(() => { const l = era.vecinas(); if (!l.includes(__c)) l.push(__c); })()`); await sleep(1000); }
  const s = await B.ev(`(() => { const q = era.ajena(); return q && { directo: q.directo, hab: q.hab.length, cam: q.caminos.length }; })()`); check('con el dueño fuera, la gente sigue con su vida', !!s && !s.directo && s.cam === a.cam + 5 && s.hab > 0, JSON.stringify([s, await B.ev(`[era.vecinas().map((v) => [v.uid, v.nombre, v.x]), era.camara(), __c?.uid]`)])); await cierra(B); await B.shot('visita-3-sin-duenno.png');
  await B.ev(`era.ver(${cb.x}, ${cb.y + 6}, 26, 'aerea')`); await sleep(2500); check('al volver a casa, la mía', await B.ev(`era.ajena() === null`)); await cierra(B); await B.shot('visita-4-mia.png');
  check('sin errores', !A.errors.length && !B.errors.length, [...A.errors, ...B.errors].slice(0, 3).join(' | '));
} finally { try { A.close(); } catch { /* ya */ } B.close(); }
process.exit(results.every(Boolean) ? 0 : 1);
