// v0.27: el Rey. Experiencia por enemigos, nivel y título, equipo, héroe que le acompaña, grito de guerra (T),
// aspecto y linaje (heredero al caer). Uso: node scripts/rey.mjs [url]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/';
const P = await browser('rey', 9551, APP);
const tecla = async (code) => { await P.cmd('Input.dispatchKeyEvent', { type: 'keyDown', code, key: code.slice(-1).toLowerCase() }); await P.cmd('Input.dispatchKeyEvent', { type: 'keyUp', code, key: code.slice(-1).toLowerCase() }); };
try {
  await P.go('?sinred');
  await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`window.era.jugar()`);
  await P.ev(`(() => { const e = window.era, r = e.estado.rey, x0 = r.x, y0 = r.y; for (let d = 0; d < 900; d += 3) for (let a = 0; a < 12; a++) { r.x = Math.round(x0 + Math.cos(a / 12 * 6.283) * d) + 0.5; r.y = Math.round(y0 + Math.sin(a / 12 * 6.283) * d) + 0.5; if (!e.motivoFundar()) return true; } return false; })()`);
  check('fundar', await P.ev(`window.era.fundar('Corona')`));
  await P.ev(`(() => { const e = window.era; Object.assign(e.estado.eco.rec, { comida: 900, madera: 900, piedra: 900, hierro: 900, oro: 1000 }); e.estado.ciudad.nivel = 3; e.estado.ciudad.radio = 23; })()`);
  // una horda: el Rey gana experiencia
  await P.ev(`(() => { const e = window.era; e.entrenarYa('espadachin', 8); e.estado.mil.orden = 'defender'; e.horda(); })()`);
  await P.ev(`window.era.combatir(80)`);
  const xp = await P.ev(`window.era.estado.reino.xp`);
  check('al vencer la horda el Rey gana experiencia', xp > 0, String(xp));
  await P.ev(`(() => { window.era.estado.reino.xp = 1400; Object.assign(window.era.estado.eco.rec, { comida: 900, hierro: 900, oro: 5000 }); })()`);
  await tecla('KeyY');
  await sleep(500);
  check('se abre «Mi Rey»', !(await P.ev(`document.getElementById('dlg-rey').hidden`)));
  check('título por nivel', /Señor de la guerra|Rey|Caudillo/.test(await P.ev(`document.getElementById('rey-titulo').textContent`)));
  check('comprar espada de hierro', await P.click('[data-test=eq-espada_hierro]'));
  check('contratar a la General', await P.click('[data-test=heroe-general]'));
  await P.ev(`document.querySelector('[data-rey=capa][data-v="#2f6fb0"]').click()`);
  await sleep(300);
  await P.shot('r1-mi-rey.png');
  await tecla('KeyY');
  await P.ev(`window.era.combatir(1)`);
  check('la General aparece junto al Rey', await P.ev(`window.era.estado.mil.unidades.some(u => u.tipo === 'heroe_general')`));
  check('la espada suma ataque', (await P.ev(`window.era.estado.mil.reyExtra.ataque`)) >= 4);
  await tecla('KeyT');
  await sleep(200);
  check('grito de guerra (T)', (await P.ev(`window.era.estado.reino.gritoCd`)) > 50);
  await P.ev(`(() => { const e = window.era, c = e.estado.ciudad; e.ver(e.estado.rey.x, e.estado.rey.y, 30, 'rey'); })()`);
  await sleep(700);
  await P.shot('r2-rey-y-general.png');
  // el Rey cae: heredero
  await P.ev(`(() => { const e = window.era, m = e.estado.mil, r = e.estado.rey; m.unidades = m.unidades.filter(u => u.bando !== 'rey'); m.rey.vida = 1; for (let i = 0; i < 4; i++) m.unidades.push({ id: m.sigId++, tipo: 'jefe', bando: 'horda', x: r.x + 0.6, y: r.y, vida: 999, cd: 0, flip: false, paso: 0, golpe: 0 }); })()`);
  await P.ev(`window.era.combatir(4)`);
  await sleep(300);
  check('al caer, reina su heredero (generación II)', (await P.ev(`window.era.estado.reino.linaje.generacion`)) === 2);
  check('sin errores en consola', P.errors.length === 0, P.errors.join(' | '));
} finally { P.close(); }
console.log(results.every(Boolean) ? 'TODO OK' : 'HAY FALLOS');
process.exit(0);
