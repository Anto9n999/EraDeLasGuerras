// v0.21: árbol tecnológico en la Biblioteca, Fundición, Academia, Muralla (alrededor del territorio) y Ariete.
// Uso: node scripts/tecnologia.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('tec', 9481, APP);
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 0; d < 900; d += 3) for (let a = 0; a < 12; a++) { r.x = Math.round(x0 + Math.cos(a / 12 * 6.283) * d) + 0.5; r.y = Math.round(y0 + Math.sin(a / 12 * 6.283) * d) + 0.5; if (!e.motivoFundar()) return true; } return false; })()`);
  check('fundar', await P.ev(`window.era.fundar('Engranaje')`));
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 90000, madera: 90000, piedra: 90000, hierro: 90000, oro: 90000 }); e.estado.ciudad.nivel = 3; e.estado.ciudad.radio = 23; e.estado.eco.poblacion = 60; })()`);
  const poner = (t) => P.ev(`(() => { const e = window.era, c = e.estado.ciudad; for (let r = 3; r < 20; r++) for (let a = 0; a < 24; a++) { const x = Math.round(c.x + Math.cos(a / 24 * 6.283) * r) - 1, y = Math.round(c.y + Math.sin(a / 24 * 6.283) * r) - 1; if (!e.motivo('${t}', x, y)) { e.construir('${t}', x, y); const b = e.estado.eco.edificios.at(-1); b.obra = 0; return true; } } return false; })()`);
  check('biblioteca', await poner('biblioteca'));
  check('cuartel', await poner('cuartel'));
  check('fundición bloqueada sin investigar', !(await P.ev(`window.era.E.desbloqueado(window.era.estado.eco, 'fundicion', 3)`)));
  const b = await P.ev(`window.era.estado.eco.edificios.find(b => b.tipo === 'biblioteca').id`);
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.ver(c.x, c.y, 22); e.seleccionar(${b}); })()`);
  await sleep(800);
  check('se ve el árbol con 15 avances', (await P.ev(`document.querySelectorAll('.arbol-tec .tec').length`)) === 15);
  check('investigar Albañilería con el ratón', await P.click('[data-test=tec-albanileria]'));
  await sleep(300);
  check('está investigando', (await P.ev(`window.era.estado.eco.tec?.actual?.id`)) === 'albanileria');
  await P.ev(`window.era.simular(50)`);
  check('Albañilería terminada', await P.ev(`window.era.estado.eco.tec.hechas.includes('albanileria')`));
  await P.ev(`window.era.avanzarEra()`);
  // el resto, a mano (rápido)
  for (const id of ['fundicion', 'murallas', 'formacion', 'oficiales', 'asedio', 'doma', 'cartografia', 'astilleros', 'brujula']) {
    await P.ev(`window.era.seleccionar(${b})`);
    await sleep(250);
    const ok = await P.click(`[data-test=tec-${id}]`);
    await P.ev(`window.era.simular(130)`);
    check(`investigar ${id}`, ok && await P.ev(`window.era.estado.eco.tec.hechas.includes('${id}')`));
  }
  await P.ev(`window.era.seleccionar(${b})`);
  await sleep(600);
  await P.shot('t1-arbol.png');
  for (const t of ['fundicion', 'academia', 'muralla']) check(`construir ${t}`, await poner(t));
  const c0 = await P.ev(`window.era.miDefensa()`);
  check('la muralla sube la defensa', c0 >= 60, String(c0));
  const cu = await P.ev(`window.era.estado.eco.edificios.find(b => b.tipo === 'cuartel').id`);
  await P.ev(`window.era.seleccionar(${cu})`);
  await sleep(400);
  check('el cuartel entrena arietes', await P.click('[data-test=entrenar-ariete]'));
  await P.shot('t2-cuartel.png');
  await P.ev(`window.era.seleccionar(null)`);
  await P.ev(`window.era.combatir(25)`);
  check('sale un ariete', await P.ev(`window.era.estado.mil.unidades.some(u => u.tipo === 'ariete')`));
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.ver(c.x, c.y, 9, 'aerea'); })()`);
  await sleep(1500);
  await P.shot('t3-muralla.png');
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
