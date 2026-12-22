// dibuja la hoja de vecinos 2D en un navegador y la guarda: node figuras.cjs <programa.js> <salida.png>
const { chromium } = require('playwright'), fs = require('fs'), [, , js, sale] = process.argv;
(async () => { const b = await chromium.launch(), p = await b.newPage(); await p.addScriptTag({ path: js }); fs.writeFileSync(sale, Buffer.from((await p.evaluate(() => window.TRI.hojaTribu().toDataURL())).split(',')[1], 'base64')); await b.close(); })().catch((e) => { console.error(e); process.exit(1); });
