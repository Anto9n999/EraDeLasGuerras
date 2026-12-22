// Era de las Guerras para PC. Abre el juego en su propia ventana, con la tarjeta gráfica potente y los archivos en el disco.
// El juego se pone al día solo: al abrir mira `archivos.json` de la web y baja únicamente lo que haya cambiado.
const { app, BrowserWindow, Menu, protocol, session, shell, ipcMain } = require('electron');
const fs = require('node:fs'), path = require('node:path'), { createHash } = require('node:crypto');

const WEB = (!app.isPackaged && process.env.WEB_PRUEBA) || 'https://anto9n999.github.io/EraDeLasGuerras/', INICIO = 'era://juego/index.html';
const PRUEBA = process.argv.find((a) => a.startsWith('--prueba='))?.slice(9); // hace una foto, la guarda ahí y se cierra

// ---- la gráfica a tope ----
app.commandLine.appendSwitch('force_high_performance_gpu'); // en portátiles con dos gráficas, la buena
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=4096');
protocol.registerSchemesAsPrivileged([{ scheme: 'era', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true } }]);
if (!PRUEBA && !app.requestSingleInstanceLock()) app.exit(0);

// ---- archivos del juego: los que trae el instalador o los bajados después, si son más nuevos ----
const deFabrica = app.isPackaged ? path.join(process.resourcesPath, 'juego') : path.join(__dirname, '..', 'dist');
const bajados = () => path.join(app.getPath('userData'), 'juego');
const lee = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const huella = (b) => createHash('sha256').update(b).digest('hex');
const nueva = (a, b) => { const A = String(a).split('.').map(Number), B = String(b).split('.').map(Number); for (let i = 0; i < 4; i++) if ((A[i] || 0) !== (B[i] || 0)) return (A[i] || 0) > (B[i] || 0); return false; };
const sano = (n) => typeof n === 'string' && /^[\w./ -]+$/.test(n) && !n.split('/').some((p) => p === '..' || p === '') && !path.isAbsolute(n);
let raiz = deFabrica;
function elige() {
  const de = lee(path.join(deFabrica, 'archivos.json')), ver = lee(path.join(bajados(), 'actual.json'))?.version;
  const dir = ver && /^[\d.]+$/.test(ver) ? path.join(bajados(), ver) : null, ba = dir && lee(path.join(dir, 'archivos.json'));
  raiz = ba && (!de || nueva(ba.version, de.version)) && Object.keys(ba.archivos).every((n) => fs.existsSync(path.join(dir, n))) ? dir : deFabrica;
  return lee(path.join(raiz, 'archivos.json'));
}
async function baja(url, ms) { const r = await fetch(url, { signal: AbortSignal.timeout(ms), cache: 'no-store' }); if (!r.ok) throw new Error(url + ' ' + r.status); return Buffer.from(await r.arrayBuffer()); }
/** Baja la versión de la web si es más nueva. Todo o nada: hasta que no está entera y comprobada, no se usa. */
async function actualiza(tengo, avisa) {
  const m = JSON.parse((await baja(WEB + 'archivos.json?t=' + Date.now(), 5000)).toString('utf8'));
  if (!/^[\d.]+$/.test(m.version) || (tengo && !nueva(m.version, tengo.version))) return false;
  const dir = path.join(bajados(), m.version), nombres = Object.keys(m.archivos); if (!nombres.every(sano)) return false;
  const faltan = nombres.filter((n) => { // lo que no ha cambiado se copia de la versión que ya tenemos
    const f = path.join(dir, n), h = m.archivos[n].h;
    if (fs.existsSync(f) && huella(fs.readFileSync(f)) === h) return false;
    if (tengo?.archivos[n]?.h !== h) return true;
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(path.join(raiz, n), f); return huella(fs.readFileSync(f)) !== h;
  });
  const total = faltan.reduce((s, n) => s + m.archivos[n].t, 0) || 1; let va = 0; avisa(m.version, 0);
  const cola = [...faltan]; await Promise.all(Array.from({ length: 6 }, async () => {
    for (let n; (n = cola.shift());) {
      const b = await baja(WEB + n.split('/').map(encodeURIComponent).join('/') + '?v=' + m.archivos[n].h.slice(0, 10), 60000); if (huella(b) !== m.archivos[n].h) throw new Error('a medias: ' + n);
      const f = path.join(dir, n); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); avisa(m.version, (va += b.length) / total);
    }
  }));
  fs.writeFileSync(path.join(dir, 'archivos.json'), JSON.stringify(m)); fs.writeFileSync(path.join(bajados(), 'actual.json'), JSON.stringify({ version: m.version }));
  for (const d of fs.readdirSync(bajados(), { withFileTypes: true })) if (d.isDirectory() && /^[\d.]+$/.test(d.name) && d.name !== m.version) fs.rmSync(path.join(bajados(), d.name), { recursive: true, force: true }); // las versiones viejas del juego
  return true;
}

// ---- servir los archivos a la ventana (con trozos, para la música) ----
const TIPO = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', txt: 'text/plain; charset=utf-8', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', ogg: 'audio/ogg', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', opus: 'audio/ogg', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', wasm: 'application/wasm' };
async function sirve(pet) {
  const u = new URL(pet.url), n = decodeURIComponent(u.pathname).slice(1) || 'index.html'; if (u.host !== 'juego' || !sano(n)) return new Response('', { status: 404 });
  let b; try { b = await fs.promises.readFile(path.join(raiz, n)); } catch { return new Response('', { status: 404 }); }
  const cab = { 'content-type': TIPO[n.split('.').pop()] ?? 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': n.startsWith('assets/') ? 'max-age=31536000, immutable' : 'no-cache' };
  const q = /^bytes=(\d+)-(\d*)$/.exec(pet.headers.get('range') ?? '');
  if (q) { const a = +q[1], z = Math.min(q[2] ? +q[2] : b.length - 1, b.length - 1); if (a > z) return new Response('', { status: 416 }); return new Response(b.subarray(a, z + 1), { status: 206, headers: { ...cab, 'content-range': `bytes ${a}-${z}/${b.length}`, 'content-length': String(z - a + 1) } }); }
  return new Response(b, { headers: { ...cab, 'content-length': String(b.length) } });
}

// ---- la ventana ----
let v = null; const AJ = () => path.join(app.getPath('userData'), 'ventana.json');
function ventana() {
  const a = lee(AJ()) ?? { completa: true };
  v = new BrowserWindow({ width: a.w ?? 1280, height: a.h ?? 720, x: a.x, y: a.y, minWidth: 960, minHeight: 540, show: false, fullscreen: !PRUEBA && a.completa !== false, backgroundColor: '#1a120b', title: 'Era de las Guerras', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'puente.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false } });
  v.once('ready-to-show', () => { if (!v.isFullScreen() && a.max) v.maximize(); v.show(); });
  v.on('close', () => { const [w, h] = v.getNormalBounds ? [v.getNormalBounds().width, v.getNormalBounds().height] : v.getSize(), p = v.getNormalBounds(); if (!PRUEBA) try { fs.writeFileSync(AJ(), JSON.stringify({ w, h, x: p.x, y: p.y, max: v.isMaximized(), completa: v.isFullScreen() })); } catch { /* disco lleno */ } session.defaultSession.flushStorageData(); });
  v.webContents.on('before-input-event', (e, k) => { if (k.type !== 'keyDown') return; if (k.key === 'F11' || (k.alt && k.key === 'Enter')) { v.setFullScreen(!v.isFullScreen()); e.preventDefault(); } else if (k.key === 'F12' && k.control && k.shift) v.webContents.toggleDevTools(); });
  const fuera = (u) => { if (/^https:\/\//.test(u)) shell.openExternal(u); };
  v.webContents.setWindowOpenHandler(({ url }) => { fuera(url); return { action: 'deny' }; });
  v.webContents.on('will-navigate', (e) => { if (!e.url.startsWith('era://juego/')) { e.preventDefault(); fuera(e.url); } });
  v.webContents.on('render-process-gone', (_e, d) => { if (d.reason !== 'clean-exit' && !v.isDestroyed()) v.loadURL(INICIO); }); // si la gráfica se cuelga, vuelve a abrir (la partida se guarda sola)
}
const mia = (e) => e.senderFrame?.url.startsWith('era://juego/');
ipcMain.on('salir', (e) => { if (mia(e)) app.quit(); });
ipcMain.on('pantalla', (e) => { if (mia(e)) v.setFullScreen(!v.isFullScreen()); });
app.on('second-instance', () => { if (v) { if (v.isMinimized()) v.restore(); v.focus(); } });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(async () => {
  Menu.setApplicationMenu(null); protocol.handle('era', sirve);
  session.defaultSession.setPermissionRequestHandler((_w, p, si) => si(['fullscreen', 'pointerLock', 'clipboard-sanitized-write', 'clipboard-read'].includes(p)));
  let tengo = elige(); ventana();
  if (!process.argv.includes('--sin-actualizar')) {
    await v.loadFile('carga.html'); const dile = (ver, p) => { if (!v.isDestroyed()) { v.setProgressBar(p); v.webContents.send('avance', ver, p); } };
    try { if (await actualiza(tengo, dile)) tengo = elige(); } catch (e) { console.log('sin actualizar:', e.message); }
    if (v.isDestroyed()) return; v.setProgressBar(-1);
  }
  await v.loadURL(INICIO + (PRUEBA ? '?sinred&sinbautizo' : ''));
  setInterval(() => session.defaultSession.flushStorageData(), 30000);
  if (PRUEBA) { // foto de comprobación para la compilación automática
    await new Promise((r) => setTimeout(r, 15000)); const q = await v.webContents.executeJavaScript(`({ version: document.body.innerText.match(/0\\.99\\.\\d+/)?.[0] ?? '', gl: !!document.createElement('canvas').getContext('webgl2'), puente: !!window.escritorio, botones: document.querySelectorAll('button').length })`);
    fs.writeFileSync(PRUEBA, (await v.webContents.capturePage()).toPNG()); console.log('PRUEBA', JSON.stringify({ ...q, datos: tengo?.version, raiz })); app.exit(q.gl && q.puente && q.botones > 5 ? 0 : 1);
  }
});
