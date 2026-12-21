// Prueba de humo en la nube: node scripts/humo-nube.cjs "<js opcional>" captura.png (necesita vite en el puerto 5199).
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:5199/?sinred&sinbautizo');
  await p.waitForFunction(() => window.era && window.era.listo(), null, { timeout: 300000 });
  await p.click('[data-test=modo-solo]'); await p.waitForTimeout(400); await p.click('[data-test=solo-nueva]');
  await p.waitForTimeout(3000);
  await p.waitForFunction(() => window.era && window.era.listo(), null, { timeout: 300000 });
  await p.evaluate(async () => { const e = window.era; e.estado.tutorial.saltado = true; for (const d of document.querySelectorAll('.dlg')) d.hidden = true; e.ponerSitio(8410, 1479); await e.fundar('B'); });
  await p.waitForTimeout(1500);
  const extra = process.argv[2] ? await p.evaluate(process.argv[2]) : null;
  await p.waitForTimeout(1500);
  console.log(JSON.stringify(extra)?.slice(0, 1500));
  await p.screenshot({ path: process.argv[3] || 'humo.png' }); console.log('ERR', errs.slice(0, 5)); await b.close();
})();
