// Hace apuntes/GUIA_JUGADOR.html (un solo archivo, para abrirlo en el PC o en el móvil) con la misma Guía del Jugador de Ayuda: línea del tiempo, ejército y transporte.
// Los datos salen de src/juego (lineaTiempo, guiaMilitar, guiaTransporte) y los dibujos, del propio juego. Volver a pasarlo cuando cambie lo que se desbloquea o haya tropas o transportes nuevos.
// Uso (en el PC, con Edge): node scripts/guia-jugador.mjs [puerto de Vite]
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { browser, sleep } from './lib-navegador.mjs';
const puerto = +(process.argv[2] ?? 5221), SALE = 'apuntes/GUIA_JUGADOR.html';
const vite = await createServer({ server: { port: puerto, strictPort: true }, logLevel: 'error' }); await vite.listen();
const P = await browser('linea', 9655, `http://localhost:${puerto}/`, { gpu: true, ancho: 1200, alto: 800 }); let mal = 0;
try {
  await P.go('?sinred&sinbautizo&sinespera'); await P.waitFor('window.era && window.era.listo()', 90000);
  // una partida de prueba, solo para que cargue la vista 3D (de ahí salen los dibujos de los edificios)
  await P.ev(`(() => { sessionStorage.setItem('era.autojugar', '1'); localStorage.setItem('era.modo', JSON.stringify({ modo: 'solo', mapa: 'actual', semilla: 0, partida: 'lt' })); localStorage.setItem('era.partidas.solo', JSON.stringify([{ id: 'lt', nombre: 'L', mapa: 'actual', semilla: 0, creada: 1 }])); })()`);
  await P.go('?sinred&sinbautizo&sinespera'); await sleep(1500); await P.waitFor('window.era && window.era.listo()', 90000);
  await P.ev(`(async () => { era.estado.tutorial.saltado = true; era.ponerSitio(8160, 8247); await era.fundar('L'); })()`);
  await P.waitFor(`document.body.classList.contains('en3d')`, 40000);
  const html = await P.ev(`(async () => (await import('/src/interfaz/guiaSuelta.ts')).paginaSuelta(era.fotoGuia, era.iconoUI))()`);
  if (typeof html !== 'string' || html.length < 50000) throw new Error('no ha salido la página: ' + String(html).slice(0, 300));
  writeFileSync(SALE, html); console.log(`${SALE}: ${Math.round(html.length / 1024)} KB`);
} catch (e) { mal = 1; console.error(e); } finally { P.close(); await vite.close(); }
process.exit(mal);
