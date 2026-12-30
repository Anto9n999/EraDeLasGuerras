// Panel del Rey, Aspecto: cualquier color con «Otro…». Uso: node scripts/colores-rey.mjs [url] [puerto]
import { browser, sleep, check, results } from './lib-navegador.mjs';
const APP = process.argv[2] ?? 'http://localhost:5200/', puerto = +(process.argv[3] ?? 9691), P = await browser('colores' + puerto, puerto, APP, { gpu: true, tope: true, ancho: 1400, alto: 900 });
try {
  await P.go('?sinred&sinbautizo'); await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.click('[data-test=modo-solo]'); await sleep(400); await P.click('[data-test=solo-nueva]'); await sleep(2500); await P.waitFor(`window.era && window.era.listo()`, 90000);
  await P.ev(`(async () => { const e = era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8160, 8247); await e.fundar('Mirador'); e.estado.mil.horda.proxima = 99999; e.estado.desbloqueado.rey = 1; })()`); await sleep(1500);
  await P.ev(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'y', code: 'KeyY', bubbles: true }))`); await sleep(500);
  await P.ev(`(() => { document.getElementById('dlg-rey').hidden = false; [...document.querySelectorAll('#dlg-rey button')].find((b) => b.textContent.includes('Aspecto'))?.click(); })()`); await sleep(500);
  await P.ev(`document.querySelectorAll('#dlg-rey details').forEach((d) => { d.open = true; })`);
  const campos = ['capa', 'estandarte', 'ropa', 'piel', 'pelo', 'metal', 'tela'], quiero = Object.fromEntries(campos.map((c, i) => [c, '#12' + (40 + i * 20).toString(16) + 'c' + i]));
  for (const c of campos) { await P.ev(`(() => { const t = document.querySelector('[data-rey-libre=${c}]'); if (!t) return; t.value = '${quiero[c]}'; t.dispatchEvent(new Event('input', { bubbles: true })); t.dispatchEvent(new Event('change', { bubbles: true })); })()`); await sleep(120); }
  const hay = await P.ev(`Object.fromEntries(${JSON.stringify(campos)}.map((c) => [c, era.estado.reino.aspecto[c]]))`); console.log(JSON.stringify(hay));
  for (const c of campos) check(`${c}: se queda el color elegido`, hay[c] === quiero[c]);
  check('salen marcados', (await P.ev(`document.querySelectorAll('#dlg-rey .cp-libre.sel').length`)) === 7);
  await P.shot('colores-rey-1.png'); await P.ev(`document.getElementById('dlg-rey').hidden = true`); await sleep(1500); await P.shot('colores-rey-2.png');
  check('sin errores', !P.errors.length, P.errors.slice(0, 3).join(' | '));
} finally { P.close(); }
process.exit(results.every(Boolean) ? 0 : 1);
