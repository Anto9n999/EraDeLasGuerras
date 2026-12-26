// Utilidades E2E con navegadores reales (Edge headless + DevTools). Reutilizado de Cartas Espaciales.
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const OUT = join(process.cwd(), 'e2e-out');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
mkdirSync(OUT, { recursive: true });
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const results = [];
export const check = (name, ok, extra = '') => {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  · ' + extra : ''}`);
};

/** Un navegador con su propio perfil (= sus propias cookies y sesión). Con `{ gpu: true }` usa la tarjeta gráfica del PC (sin límite de 60 fps, salvo con `tope`). */
export async function browser(name, port, APP, { gpu = false, tope = false, ancho = 1400, alto = 1300 } = {}) {
  const profile = join(OUT, `edge-era-${name}`);
  rmSync(profile, { recursive: true, force: true });
  const proc = spawn(EDGE, ['--headless=new', ...(gpu ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', ...(tope ? [] : ['--disable-frame-rate-limit', '--disable-gpu-vsync'])] : ['--disable-gpu']), '--autoplay-policy=no-user-gesture-required', '--mute-audio', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${ancho},${alto}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  return pagina(name, port, APP, proc);
}

/** Otra PESTAÑA del mismo navegador (mismo perfil: comparte el almacén local; la sesión local es por pestaña). */
export async function otraPestana(P) {
  return pagina(P.name + '-2', P.port, P.APP, null);
}

async function pagina(name, port, APP, proc) {
  let t;
  for (let i = 0; i < 40 && !t; i++) {
    try {
      t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    } catch {
      await sleep(250);
    }
  }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let n = 0;
  let obj = null;
  const pending = new Map();
  const errors = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (obj?.onEvento) obj.onEvento(m);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.exception?.description ?? 'excepción');
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args?.map((a) => a.value ?? a.description).join(' '));
  });
  const cmd = (method, params = {}) =>
    new Promise((r) => {
      const id = ++n;
      pending.set(id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const ev = async (expression) => {
    const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description);
    return r.result?.result?.value;
  };
  const waitFor = async (expr, ms = 20000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      try {
        const v = await ev(expr);
        if (v) return v;
      } catch {}
      await sleep(250);
    }
    return null;
  };
  await cmd('Runtime.enable');
  await cmd('Page.enable');
  obj = {
    name,
    port,
    APP,
    errors,
    ev,
    waitFor,
    go: (hash) => cmd('Page.navigate', { url: APP + hash }),
    click: (sel) => ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || e.disabled) return false; e.click(); return true; })()`),
    type: (sel, value) =>
      ev(`(() => { const i = document.querySelector(${JSON.stringify(sel)}); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, ${JSON.stringify(value)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`),
    shot: async (file) => writeFileSync(join(OUT, file), Buffer.from((await cmd('Page.captureScreenshot', { format: 'png' })).result.data, 'base64')),
    cmd,
    /** Emula un móvil (ancho en px). */
    movil: (w = 390, h = 844) => cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }),
    close: () => (proc ? proc.kill() : ws.close()),
  };
  return obj;
}
