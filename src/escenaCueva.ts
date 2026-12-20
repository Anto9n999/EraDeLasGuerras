/** v1.5: escena de cueva (cambio de escena). Pantalla propia con su mapa de casillas, el Rey, vetas, peligros y criaturas. */
import { spriteCueva } from './render/criaturasCueva';
import * as ANM from './render/animar';
import * as CU from './juego/cuevas';
import * as MI from './juego/minerales';
import * as MZ from './juego/mazmorras';

export interface ContextoCueva {
  cueva: CU.Cueva; equipo: MI.Equipo;
  vida(): number; vidaMax(): number; danar(n: number): void; curar(n: number): void; danoRey(): number; soldados: number;
  avisar(t: string, tipo?: 'bien' | 'mal' | ''): void; sonar(n: string, v?: number): void;
  /** Si se defiende la boca de una mina: criaturas que han salido. */
  defensa?: CU.Amenaza[];
  /** v1.7: avisa al Libro del mundo de que se ha visto una criatura. */
  visto?(tipo: string): void;
  /** v0.99.24: si es una mazmorra (en vez de una cueva) y a qué nivel. */
  mazmorra?: { m: MZ.Mazmorra; nivel: number };
  /** v0.99.271: arma de mazmorra al abrir un cofre (jefe=false) o vencer al jefe (true); devuelve el texto del aviso o null. */
  reliquia?(jefe: boolean): string | null;
  salir(r: { botin: Record<string, number>; muerto: boolean; bajas: number; victoria: boolean; oro?: number; cofres?: number; jefe?: boolean }): void;
}
const TS = 36;
const COL: Record<number, [string, string]> = { 0: ['#4a4038', '#403830'], 1: ['#26211e', '#1e1a18'], 2: ['#26211e', '#1e1a18'], 3: ['#e0501c', '#f08a2a'], 4: ['#24506a', '#2e6a8a'], 5: ['#5a6a2a', '#6a7a32'], 6: ['#c8b87a', '#d8c88a'], 7: ['#3a3a4a', '#40405a'], 8: ['#3a3a30', '#403a30'], 9: ['#4a4038', '#403830'] };
const sprites: Record<string, HTMLCanvasElement> = {};
export function spriteCriatura(tipo: string) { return sprite(tipo); }
function sprite(tipo: string) {
  if (sprites[tipo]) return sprites[tipo];
  // v0.99.274: 32x32 con volumen, contorno y rasgos propios de cada criatura
  const cr = CU.CRIATURAS[tipo]; if (cr) return (sprites[tipo] = spriteCueva(cr, tipo));
  const c = document.createElement('canvas'); c.width = c.height = 32; return (sprites[tipo] = c);
}
interface Proy { x: number; y: number; vx: number; vy: number; d: number; t: number; col: string }
export function iniciarCueva(cx: ContextoCueva) {
  const maz = cx.mazmorra ? MZ.generar(cx.mazmorra.m, cx.mazmorra.nivel) : null, tema = maz ? MZ.TEMAS[maz.tema] : null;
  const mapa: CU.MapaCueva = maz ?? (cx.defensa ? CU.arena(cx.defensa, cx.cueva.prof, cx.cueva.semilla) : CU.generar(cx.cueva)), W = mapa.w, H = mapa.h, mD = maz ? maz.mult : 1;
  let llave = false, oro = 0, cofres = 0, jefe = false;
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:50;background:#000;cursor:crosshair';
  cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv);
  const g = cv.getContext('2d')!; g.imageSmoothingEnabled = false;
  const r = { x: mapa.ini.x, y: mapa.ini.y }, teclas = new Set<string>();
  const animB = new Map<number, { x: number; y: number; rec: number; vida: number; mueve: number; golpe: number; herido: number; paso: number }>(), caidos: { tipo: string; x: number; y: number; t: number; flip: boolean }[] = [];
  const botin: Record<string, number> = {}; let bajas = 0, minando: { i: number; t: number; total: number } | null = null, golpeT = 0, invul = 0, fin = false, ult = performance.now(), aviso = '', avisoT = 0, anim = 0, lastDir = { x: 1, y: 0 };
  // controles táctiles: joystick a la izquierda y botones a la derecha
  const tactil = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  const ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;z-index:51;pointer-events:none;touch-action:none;user-select:none;-webkit-user-select:none';
  let joy = { x: 0, y: 0 };
  if (tactil) {
    const base = document.createElement('div'), knob = document.createElement('div');
    base.style.cssText = 'position:absolute;left:max(18px,env(safe-area-inset-left));bottom:max(24px,env(safe-area-inset-bottom));width:140px;height:140px;border-radius:50%;background:rgba(255,255,255,0.10);border:2px solid rgba(255,255,255,0.3);pointer-events:auto;touch-action:none';
    knob.style.cssText = 'position:absolute;left:45px;top:45px;width:50px;height:50px;border-radius:50%;background:rgba(255,232,160,0.55);border:2px solid #fff6';
    base.appendChild(knob); ui.appendChild(base);
    const mover = (e: PointerEvent) => { const b = base.getBoundingClientRect(); let dx = e.clientX - (b.left + 70), dy = e.clientY - (b.top + 70); const l = Math.hypot(dx, dy), m = 55; if (l > m) { dx = dx / l * m; dy = dy / l * m; } knob.style.left = 45 + dx + 'px'; knob.style.top = 45 + dy + 'px'; joy = Math.hypot(dx, dy) > 12 ? { x: dx / m, y: dy / m } : { x: 0, y: 0 }; };
    base.addEventListener('pointerdown', (e) => { base.setPointerCapture(e.pointerId); mover(e); });
    base.addEventListener('pointermove', (e) => { if (base.hasPointerCapture(e.pointerId)) mover(e); });
    const suelta = () => { joy = { x: 0, y: 0 }; knob.style.left = knob.style.top = '45px'; };
    base.addEventListener('pointerup', suelta); base.addEventListener('pointercancel', suelta);
    const boton = (txt: string, bottom: number, right: number, size: number, f: () => void) => { const b = document.createElement('button'); b.textContent = txt; b.style.cssText = `position:absolute;right:calc(${right}px + env(safe-area-inset-right));bottom:calc(${bottom}px + env(safe-area-inset-bottom));width:${size}px;height:${size}px;border-radius:50%;font-size:${size * 0.42}px;background:rgba(40,28,16,0.8);color:#fff;border:3px solid #c8a24a;pointer-events:auto;touch-action:none`; b.addEventListener('pointerdown', (e) => { e.preventDefault(); f(); }); ui.appendChild(b); };
    boton('⚔', 30, 24, 84, () => atacar()); boton('⛏', 130, 110, 68, () => empezarMina()); boton('🚪', 24, 130, 56, () => salir(false));
  }
  document.body.appendChild(ui);
  const proys: Proy[] = []; const flashes: { x: number; y: number; t: number; r: number }[] = [];
  const dice = (t: string) => { aviso = t; avisoT = 3.5; };
  const kd = (e: KeyboardEvent) => { if (fin) return; e.stopImmediatePropagation(); if (e.code === 'Escape') return salir(false); teclas.add(e.code); if (e.code === 'Space') atacar(); if (e.code === 'KeyE') empezarMina(); e.preventDefault(); };
  const ku = (e: KeyboardEvent) => { teclas.delete(e.code); if (fin) return; e.stopImmediatePropagation(); };
  const click = () => atacar();
  addEventListener('keydown', kd, true); addEventListener('keyup', ku, true); cv.addEventListener('mousedown', click);
  const rs = () => { cv.width = innerWidth; cv.height = innerHeight; g.imageSmoothingEnabled = false; }; addEventListener('resize', rs);
  function salir(muerto: boolean, victoria = false) {
    if (fin) return; fin = true;
    removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); removeEventListener('resize', rs); cv.remove(); ui.remove();
    cx.salir({ botin, muerto, bajas, victoria: victoria || jefe, oro, cofres, jefe });
  }
  function dar(id: string, n: number) { const nuevo = MI.dar(cx.equipo, id, n); botin[id] = (botin[id] ?? 0) + n; if (nuevo) cx.avisar(`✨ ¡Mineral nuevo: ${MI.MINERALES[id].nombre}!`, 'bien'); }
  function atacar() {
    if (golpeT > 0 || fin) return; golpeT = 0.35; cx.sonar('golpe', 0.5);
    const dano = cx.danoRey() * (1 + Math.min(1, cx.soldados * 0.08)); let acierto = false;
    for (const b of mapa.bichos) { if (b.vida <= 0) continue; const d = Math.hypot(b.x - r.x, b.y - r.y); if (d < 1.9) { b.vida -= dano; b.estado = 'activo'; acierto = true; flashes.push({ x: b.x, y: b.y, t: 0.15, r: 0.5 }); if (b.vida <= 0) matar(b); } }
    flashes.push({ x: r.x + lastDir.x * 0.9, y: r.y + lastDir.y * 0.9, t: 0.12, r: acierto ? 0.9 : 0.5 });
  }
  function matar(b: CU.Bicho) {
    caidos.push({ tipo: b.tipo, x: b.x, y: b.y, t: performance.now(), flip: r.x < b.x }); // v0.99.276
    const cr = CU.CRIATURAS[b.tipo]; bajas++;
    const p = cr.clase === 'fantasia' ? 0.6 : 0.4;
    if (Math.random() < p) { const ms = CU.mineralesDeCueva(mapa.prof, MI.zonaMin(cx.cueva.x, cx.cueva.y)); dar(ms[Math.floor(Math.random() * ms.length)], 1 + Math.floor(Math.random() * 2)); }
    cx.sonar('botin', 0.4);
    if (cr.id === 'hada_de_las_setas') { cx.curar(40); dice('El hada te bendice… (+vida)'); }
    if (maz && b.id === maz.jefeId) { jefe = true; cx.sonar('victoria', 0.7); const rq = cx.reliquia?.(true); dice(`¡Has vencido a ${cr.nombre}! ${rq ? rq + '. ' : ''}Abre sus cofres y sal por la escalera.`); }
  }
  function empezarMina() {
    const px = Math.floor(r.x), py = Math.floor(r.y);
    let mejor = -1, md = 9;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const i = (py + dy) * W + px + dx; if (mapa.t[i] === CU.Mena) { const d = Math.hypot(px + dx + 0.5 - r.x, py + dy + 0.5 - r.y); if (d < md) { md = d; mejor = i; } } }
    if (mejor < 0) return dice('No hay veta al alcance.');
    const id = mapa.mena[mejor];
    if (!MI.puedeMinar(cx.equipo, id)) return dice(`Necesitas ${MI.PICOS[MI.MINERALES[id].tier].nombre} (nivel ${MI.MINERALES[id].tier}) para ${MI.MINERALES[id].nombre.toLowerCase()}.`);
    minando = { i: mejor, t: 0, total: MI.tiempoMinado(id, MI.mejorPico(cx.equipo)) };
  }
  function pasos(dt: number) {
    let vx = joy.x + (teclas.has('KeyD') || teclas.has('ArrowRight') ? 1 : 0) - (teclas.has('KeyA') || teclas.has('ArrowLeft') ? 1 : 0), vy = joy.y + (teclas.has('KeyS') || teclas.has('ArrowDown') ? 1 : 0) - (teclas.has('KeyW') || teclas.has('ArrowUp') ? 1 : 0);
    const cc = mapa.t[Math.floor(r.y) * W + Math.floor(r.x)];
    let v = 5 * (cc === CU.Agua ? 0.5 : cc === CU.Gas ? 0.7 : 1);
    if (vx || vy) { const l = Math.hypot(vx, vy); vx /= l; vy /= l; lastDir = { x: vx, y: vy }; if (!CU.solido(mapa, r.x + vx * v * dt, r.y)) r.x += vx * v * dt; if (!CU.solido(mapa, r.x, r.y + vy * v * dt)) r.y += vy * v * dt; if (minando) minando = null; }
    if (cc === CU.Lava) dano(7 * dt, 'lava');
    if (cc === CU.Gas) dano(3 * dt, 'gas');
    if (cc === CU.Trampa) { mapa.t[Math.floor(r.y) * W + Math.floor(r.x)] = CU.Suelo; dano(14, 'piedras'); dice('¡Trampa de piedras!'); }
    if (cc === CU.Seta) { mapa.t[Math.floor(r.y) * W + Math.floor(r.x)] = CU.Suelo; cx.curar(15); dice('Hongo comestible: +vida'); }
    if (maz) {
      const k = Math.floor(r.y) * W + Math.floor(r.x);
      if (cc === MZ.Cofre) { mapa.t[k] = MZ.CofreAbierto; cofres++; const q = MZ.oroCofre(maz.nivel, Math.random()) * (k === maz.tesoros[maz.tesoros.length - 1] && jefe ? 2 : 1); oro += q; cx.sonar('botin', 0.6); let txt = `Cofre: +${q} oro`; if (Math.random() < 0.6) { const ms = CU.mineralesDeCueva(mapa.prof), id = ms[Math.floor(Math.random() * ms.length)], n = 1 + Math.floor(Math.random() * (1 + maz.nivel / 3)); dar(id, n); txt += ` y ${n} ${MI.MINERALES[id].nombre.toLowerCase()}`; } const rq = cx.reliquia?.(false); if (rq) txt += `. ${rq}`; dice(txt); }
      if (cc === MZ.Llave) { mapa.t[k] = CU.Suelo; llave = true; cx.sonar('botin', 0.8); dice('🗝 ¡La llave del jefe! Busca la puerta de hierro.'); }
      if (cc === MZ.Pinchos && MZ.pinchosFuera(Math.floor(r.x), Math.floor(r.y), performance.now() / 1000)) dano(10 * mD, 'pinchos');
      for (const d of [1, -1, W, -W]) if (mapa.t[k + d] === MZ.Puerta && Math.hypot((k + d) % W + 0.5 - r.x, Math.floor((k + d) / W) + 0.5 - r.y) < 1.2) {
        if (llave) { MZ.abrirPuertas(maz); cx.sonar('menu-abrir', 0.8); dice('La puerta cruje y se abre… algo enorme despierta.'); for (const b of mapa.bichos) if (b.id === maz.jefeId) b.estado = 'activo'; }
        else if (avisoT <= 0) dice('Puerta de hierro cerrada: necesitas la llave de la mazmorra.');
        break;
      }
    }
    if (cc === CU.Salida || (r.x < 2.2 && !mapa.superficie && !maz)) salir(false);
  }
  function dano(n: number, causa: string) { if (invul > 0 && causa !== 'lava' && causa !== 'gas') return; cx.danar(n); if (causa !== 'lava' && causa !== 'gas') invul = 0.5; if (cx.vida() <= 0) salir(true); }
  const vistas = new Set<string>();
  function criaturas(dt: number) {
    for (const b of mapa.bichos) {
      if (b.vida <= 0) continue; const cr = CU.CRIATURAS[b.tipo], dx = r.x - b.x, dy = r.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (d < 9 && !vistas.has(b.tipo)) { vistas.add(b.tipo); cx.visto?.(b.tipo); }
      b.recarga -= dt;
      if (b.estado === 'dormido') { if (d < (cr.conducta === 'guardian' ? 3.2 : 4.5)) b.estado = 'activo'; continue; }
      let m = 0; const sv = cr.vel * 0.8;
      switch (cr.conducta) {
        case 'pasiva': if (d < 5) m = -sv; break;
        case 'escupe': if (d > 6) m = sv; else if (d < 3.5) m = -sv * 0.6; if (d < 8 && b.recarga <= 0) { b.recarga = 2.2; proys.push({ x: b.x, y: b.y, vx: dx / d * 5, vy: dy / d * 5, d: cr.dano * mD, t: 2, col: cr.color }); } break;
        case 'guardian': if (d < 9) m = sv; break;
        case 'vuela': if (d < 12) { m = sv; const w = Math.sin(performance.now() / 200 + b.id) * 0.6; b.x += -dy / d * w * dt * 2; b.y += dx / d * w * dt * 2; } break;
        case 'enjambre': if (d < 13) m = sv; break;
        default: if (d < (cr.conducta === 'embosca' ? 8 : 10)) m = sv;
      }
      if (m) { const nx = b.x + dx / d * m * dt, ny = b.y + dy / d * m * dt; if (cr.conducta === 'vuela' || !CU.solido(mapa, nx, b.y)) b.x = nx; if (cr.conducta === 'vuela' || !CU.solido(mapa, b.x, ny)) b.y = ny; }
      if (cr.dano > 0 && d < 0.85 && b.recarga <= 0 && cr.conducta !== 'pasiva') {
        if (cr.conducta === 'explota') { dano(cr.dano * mD, 'explosion'); flashes.push({ x: b.x, y: b.y, t: 0.3, r: 1.6 }); b.vida = 0; bajas++; continue; }
        b.recarga = 1; dano(cr.dano * 0.5 * mD, cr.id);
      }
    }
    for (let i = proys.length - 1; i >= 0; i--) { const p = proys[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; if (CU.solido(mapa, p.x, p.y) || p.t <= 0) { proys.splice(i, 1); continue; } if (Math.hypot(p.x - r.x, p.y - r.y) < 0.6) { dano(p.d * 0.6, 'proyectil'); proys.splice(i, 1); } }
  }
  function mina(dt: number) {
    if (!minando) return; minando.t += dt; if (minando.t < minando.total) return;
    const id = mapa.mena[minando.i], mi = MI.MINERALES[id], pico = MI.mejorPico(cx.equipo);
    const n = 1 + Math.floor(Math.random() * 2) + (cx.soldados >= 3 ? 1 : 0);
    dar(id, n); mapa.t[minando.i] = CU.Suelo; delete mapa.mena[minando.i]; minando = null;
    cx.sonar('botin', 0.4); dice(`${mi.icono} +${n} ${mi.nombre.toLowerCase()}`);
    if (MI.gastar(cx.equipo, pico)) dice(`¡Se ha roto tu ${pico.nombre.toLowerCase()}!`);
  }
  /** Casilla de mazmorra: losas, muros de ladrillo, puertas, cofres, llave, pinchos y antorchas. */
  /** v0.99.271: adornos de los temas de las grietas (se pueden pisar). */
  function dibDecor(d: string, px: number, py: number, tt: number, sd: number) {
    const R = (c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(px + x, py + y, w, h); };
    R('#00000040', 6, 28, 24, 4);
    switch (d) {
      case 'vagoneta': R('#5a4a3a', 2, 30, 32, 2); R('#6a5a4a', 7, 14, 22, 12); R('#4a3a2a', 7, 14, 22, 3); R('#8a7a6a', 10, 10, 6, 5); R('#a8783a', 17, 9, 7, 6); R('#222', 9, 25, 5, 5); R('#222', 22, 25, 5, 5); break;
      case 'esporas': R('#c8b8a0', 15, 16, 6, 12); R('#a84ac8', 8, 8, 20, 9); R('#d88aff', 11, 9, 4, 3); R('#d88aff', 21, 11, 3, 3); { const k = Math.sin(tt * 2 + sd) * 3; R('#e8c0ff', 6 + k, 3, 2, 2); R('#e8c0ff', 26 - k, 5, 2, 2); } break;
      case 'sarcofago': R('#6a6050', 8, 4, 20, 26); R('#8a8070', 10, 6, 16, 22); R('#c8a84a', 16, 8, 4, 14); R('#c8a84a', 13, 11, 10, 3); break;
      case 'barril': R('#6a4424', 9, 8, 18, 22); R('#8a5a2e', 11, 8, 6, 22); R('#3a3a42', 9, 12, 18, 2); R('#3a3a42', 9, 24, 18, 2); R('#2a6a6a', 12, 4, 12, 4); break;
      case 'coral': R('#e85a6a', 10, 10, 4, 20); R('#e85a6a', 6, 14, 6, 3); R('#ff8a7a', 18, 6, 4, 24); R('#ff8a7a', 22, 12, 6, 3); R('#ffb84a', 26, 20, 3, 10); { const k = Math.sin(tt * 1.5 + sd) * 2; R('#bfe8ff88', 14 + k, 2, 3, 3); } break;
      case 'farol': R('#3a3a42', 17, 10, 3, 20); R('#5a5a62', 12, 28, 13, 3); R('#3a3a42', 12, 2, 13, 10); { const k = 0.6 + Math.sin(tt * 6 + sd) * 0.3; g.globalAlpha = k; R('#ffe86a', 14, 4, 9, 6); g.globalAlpha = 1; } break;
      case 'estandarte': R('#5a4a3a', 17, 2, 2, 28); R('#8a1a1e', 9, 4, 18, 18); R('#c8a84a', 9, 4, 18, 2); R('#c8a84a', 16, 9, 4, 8); R('#8a1a1e', 9, 22, 6, 4); R('#8a1a1e', 21, 22, 6, 4); break;
      case 'engranaje': { g.save(); g.translate(px + 18, py + 17); g.rotate(tt * 0.8 + sd); g.fillStyle = '#a8783a'; for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillRect(-2, -13, 4, 5); } g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(0, 0, 3, 0, Math.PI * 2); g.fill(); g.restore(); break; }
      case 'hielo': R('#a8e0ff', 8, 12, 7, 18); R('#d8f4ff', 9, 6, 4, 8); R('#7ac8f0', 17, 4, 8, 26); R('#e8faff', 19, 2, 3, 6); R('#a8e0ff', 26, 18, 4, 12); break;
      case 'aurora': { const k = Math.sin(tt * 2 + sd); R('#3a3050', 12, 20, 12, 10); g.globalAlpha = 0.5 + k * 0.3; R('#6aff9a', 14, 4, 3, 16); R('#8a6aff', 19, 2, 3, 18); R('#ff6ae8', 24, 8, 2, 12); g.globalAlpha = 1; break; }
    }
  }
  function dibCasillaMaz(t: number, x: number, y: number, px: number, py: number, tt: number) {
    const tm = tema!, h = (x * 7 + y * 13) & 3;
    if (t === CU.Pared || t === MZ.Antorcha) {
      const abajo = y + 1 < H && mapa.t[(y + 1) * W + x] !== CU.Pared && mapa.t[(y + 1) * W + x] !== MZ.Antorcha;
      g.fillStyle = abajo ? tm.pared[0] : '#0e0c10'; g.fillRect(px, py, TS, TS);
      if (abajo) { g.fillStyle = tm.junta; for (let f = 0; f < 4; f++) { g.fillRect(px, py + f * 9, TS, 1); const o = f % 2 ? 9 : 0; for (let k = o; k < TS; k += 18) g.fillRect(px + k, py + f * 9, 1, 9); } g.fillStyle = tm.pared[1]; g.fillRect(px, py, TS, 3); g.fillStyle = '#00000066'; g.fillRect(px, py + TS - 4, TS, 4); }
      if (t === MZ.Antorcha) { g.fillStyle = '#5a3a1a'; g.fillRect(px + 15, py + 16, 6, 12); g.fillStyle = '#3a3a3a'; g.fillRect(px + 13, py + 14, 10, 3); const f = Math.sin(tt * 12 + x) * 2; g.fillStyle = '#ff8a1a'; g.fillRect(px + 13, py + 5 + f, 10, 10 - f); g.fillStyle = '#ffe05a'; g.fillRect(px + 15, py + 8 + f, 6, 6 - f); g.globalAlpha = 0.18 + Math.sin(tt * 7 + x) * 0.05; g.fillStyle = '#ffb040'; g.beginPath(); g.arc(px + 18, py + 12, 26, 0, 7); g.fill(); g.globalAlpha = 1; }
      return;
    }
    // suelo de losas
    g.fillStyle = h === 0 ? tm.suelo[1] : tm.suelo[0]; g.fillRect(px, py, TS, TS);
    g.fillStyle = '#00000030'; g.fillRect(px, py, TS, 1); g.fillRect(px, py, 1, TS); g.fillRect(px + 18, py + ((x & 1) ? 0 : 18), 1, 18);
    if (h === 2) { g.fillStyle = '#ffffff10'; g.fillRect(px + 4, py + 5, 8, 2); }
    if (t === MZ.Decor && tm.decor) { dibDecor(tm.decor, px, py, tt, x + y); return; }
    if (t === MZ.Puerta) { g.fillStyle = '#4a3018'; g.fillRect(px + 2, py, TS - 4, TS); g.fillStyle = '#6a4424'; for (let k = 4; k < TS - 4; k += 8) g.fillRect(px + k, py + 1, 5, TS - 2); g.fillStyle = '#5a5a62'; g.fillRect(px + 2, py + 6, TS - 4, 4); g.fillRect(px + 2, py + TS - 10, TS - 4, 4); g.fillStyle = '#c8a24a'; g.fillRect(px + TS / 2 - 3, py + TS / 2 - 3, 6, 7); g.fillStyle = '#000'; g.fillRect(px + TS / 2 - 1, py + TS / 2, 2, 3); }
    else if (t === MZ.Cofre || t === MZ.CofreAbierto) { const ab = t === MZ.CofreAbierto; g.fillStyle = '#00000055'; g.fillRect(px + 5, py + 27, 26, 4); g.fillStyle = '#7a4a1e'; g.fillRect(px + 6, py + 15, 24, 13); g.fillStyle = ab ? '#2a1a0a' : '#8a5a26'; g.fillRect(px + 6, py + 8, 24, 8); g.fillStyle = '#c8a24a'; g.fillRect(px + 6, py + 15, 24, 2); g.fillRect(px + 10, py + 8, 2, 20); g.fillRect(px + 24, py + 8, 2, 20); if (!ab) { g.fillStyle = '#ffd84a'; g.fillRect(px + 16, py + 14, 4, 5); g.globalAlpha = 0.4 + Math.sin(tt * 3 + x) * 0.3; g.fillStyle = '#fff6c0'; g.fillRect(px + 27, py + 6, 2, 2); g.globalAlpha = 1; } else { g.fillStyle = '#ffd84a'; g.fillRect(px + 9, py + 10, 18, 3); } }
    else if (t === MZ.Llave) { const b = Math.sin(tt * 3) * 3; g.globalAlpha = 0.3; g.fillStyle = '#ffe080'; g.beginPath(); g.arc(px + 18, py + 18 + b, 12, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#ffd84a'; g.fillRect(px + 10, py + 12 + b, 8, 8); g.fillStyle = tm.suelo[0]; g.fillRect(px + 12, py + 14 + b, 4, 4); g.fillStyle = '#ffd84a'; g.fillRect(px + 18, py + 15 + b, 12, 3); g.fillRect(px + 25, py + 18 + b, 2, 4); g.fillRect(px + 29, py + 18 + b, 2, 3); }
    else if (t === MZ.Pinchos) { const fuera = MZ.pinchosFuera(x, y, tt); g.fillStyle = '#2a2a2e'; g.fillRect(px + 3, py + 3, TS - 6, TS - 6); for (let a = 0; a < 3; a++) for (let b2 = 0; b2 < 3; b2++) { const sx = px + 7 + a * 10, sy = py + 7 + b2 * 10; if (fuera) { g.fillStyle = '#d8dce4'; g.fillRect(sx + 1, sy - 3, 3, 7); g.fillStyle = '#fff'; g.fillRect(sx + 2, sy - 4, 1, 2); } else { g.fillStyle = '#111'; g.fillRect(sx + 1, sy + 1, 3, 3); } } }
    else if (t === CU.Salida) { g.fillStyle = '#1a1612'; g.fillRect(px + 2, py + 2, TS - 4, TS - 4); g.fillStyle = '#8a8478'; for (let k = 0; k < 4; k++) g.fillRect(px + 4 + k * 3, py + 4 + k * 7, TS - 8 - k * 6, 5); g.fillStyle = '#fff6c8'; g.globalAlpha = 0.3; g.fillRect(px + 2, py + 2, TS - 4, TS - 4); g.globalAlpha = 1; }
  }
  function dibujar() {
    const w = cv.width, h = cv.height; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const ox = Math.round(w / 2 - r.x * TS), oy = Math.round(h / 2 - r.y * TS);
    const x0 = Math.max(0, Math.floor(-ox / TS)), x1 = Math.min(W - 1, Math.ceil((w - ox) / TS)), y0 = Math.max(0, Math.floor(-oy / TS)), y1 = Math.min(H - 1, Math.ceil((h - oy) / TS));
    const tt = performance.now() / 1000;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = mapa.t[y * W + x], c = COL[t] ?? COL[0], px = ox + x * TS, py = oy + y * TS;
      if (tema) { dibCasillaMaz(t, x, y, px, py, tt); continue; }
      g.fillStyle = ((x * 7 + y * 13) & 3) === 0 ? c[1] : c[0]; g.fillRect(px, py, TS, TS);
      if (t === CU.Mena) { const m = MI.MINERALES[mapa.mena[y * W + x]]; g.fillStyle = m.color; for (const [a, b] of [[6, 7], [18, 5], [12, 18], [24, 22], [8, 25]]) { g.fillRect(px + a, py + b, 7, 6); g.fillStyle = '#ffffff88'; g.fillRect(px + a, py + b, 3, 2); g.fillStyle = m.color; } if (m.tier >= 7) { g.globalAlpha = 0.4 + Math.sin(tt * 3 + x) * 0.3; g.fillStyle = '#fff'; g.fillRect(px + 14, py + 10, 4, 4); g.globalAlpha = 1; } }
      else if (t === CU.Lava) { g.fillStyle = '#ffd05a'; g.globalAlpha = 0.5 + Math.sin(tt * 2 + x + y) * 0.3; g.fillRect(px + 6, py + 8, 10, 4); g.globalAlpha = 1; }
      else if (t === CU.Agua) { g.fillStyle = '#9ad0f0'; g.globalAlpha = 0.3; g.fillRect(px + 4 + Math.sin(tt + y) * 4, py + 14, 14, 2); g.globalAlpha = 1; }
      else if (t === CU.Gas) { g.fillStyle = '#c8e87a'; g.globalAlpha = 0.25 + Math.sin(tt * 1.5 + x * y) * 0.12; g.beginPath(); g.arc(px + 18, py + 18, 14, 0, 7); g.fill(); g.globalAlpha = 1; }
      else if (t === CU.Cristal) { g.fillStyle = '#9ad8f0'; g.fillRect(px + 14, py + 6, 8, 22); g.fillStyle = '#ffffffaa'; g.fillRect(px + 16, py + 8, 2, 12); }
      else if (t === CU.Seta) { g.fillStyle = '#e8dcc0'; g.fillRect(px + 15, py + 18, 6, 10); g.fillStyle = '#c85a8a'; g.fillRect(px + 8, py + 10, 20, 9); }
      else if (t === CU.Salida) { g.fillStyle = '#fff6c8'; g.fillRect(px + 4, py + 4, TS - 8, TS - 8); }
      else if (t === CU.Trampa && ((x + y) & 1) === 0) { g.fillStyle = '#00000022'; g.fillRect(px + 10, py + 10, 14, 14); }
      if ((t === CU.Pared) && y + 1 < H && mapa.t[(y + 1) * W + x] === CU.Suelo) { g.fillStyle = '#00000055'; g.fillRect(px, py + TS - 5, TS, 5); }
    }
    g.imageSmoothingEnabled = false;
    for (const m of caidos) { // v0.99.276: los que mueren caen tumbados y se desvanecen
      const s = CU.CRIATURAS[m.tipo], sz = TS * (s.vida > 300 ? 2.4 : s.vida > 120 ? 1.5 : 1), t = (performance.now() - m.t) / 1000; if (t > 1.6) continue;
      const sp = ANM.fotograma([sprite(m.tipo)], 'muerte', Math.min(3, Math.floor(t / 0.14))), k = sz / 32;
      g.save(); g.globalAlpha = t > 1 ? Math.max(0, 1 - (t - 1) / 0.6) : 1; g.translate(ox + m.x * TS, oy + m.y * TS + sz / 2); if (m.flip) g.scale(-1, 1); g.drawImage(sp, -sp.width * k / 2, -sp.height * k, sp.width * k, sp.height * k); g.restore();
    }
    for (let i = caidos.length - 1; i >= 0; i--) if (performance.now() - caidos[i].t > 1700) caidos.splice(i, 1);
    for (const b of mapa.bichos) { if (b.vida <= 0) continue; const s = CU.CRIATURAS[b.tipo], sz = TS * (s.vida > 300 ? 2.4 : s.vida > 120 ? 1.5 : 1); g.globalAlpha = b.estado === 'dormido' ? 0.55 : 1;
      // v0.99.276: animación según lo que hace (dormido o quieto respira, anda, ataca, le dan) y mirando hacia el Rey
      const st = animB.get(b.id) ?? { x: b.x, y: b.y, rec: b.recarga, vida: b.vida, mueve: 0, golpe: 0, herido: 0, paso: 0 }, ahora = performance.now();
      if (Math.hypot(b.x - st.x, b.y - st.y) > 0.002) { st.paso += Math.hypot(b.x - st.x, b.y - st.y); st.mueve = ahora; }
      if (b.recarga > st.rec + 0.3) st.golpe = ahora; if (b.vida < st.vida - 0.01) st.herido = ahora;
      st.x = b.x; st.y = b.y; st.rec = b.recarga; st.vida = b.vida; animB.set(b.id, st);
      const base = [sprite(b.tipo)], vuela = s.conducta === 'vuela';
      const sp = ahora - st.herido < 150 ? ANM.fotograma(base, 'herido', ahora - st.herido < 75 ? 0 : 1) : ANM.fotogramaGolpe(ahora - st.golpe) >= 0 || (b.recarga < 0.2 && ahora - st.golpe < 3000) ? ANM.fotograma(base, (s.forma === 'humanoide' ? 'ataque' : s.forma === 'golem' || s.forma === 'cristal' ? 'mazazo' : 'embestida'), Math.max(0, ANM.fotogramaGolpe(ahora - st.golpe))) : !vuela && b.estado === 'activo' && ahora - st.mueve < 200 ? ANM.fotograma(base, 'andar', Math.floor(st.paso * 6) % 4) : ANM.fotograma(base, 'reposo', ANM.fotogramaReposo(ahora / 1000, b.id));
      const k = sz / 32, flip = r.x < b.x, bote = vuela ? Math.sin(tt * 4 + b.id) * 1.5 : 0;
      g.save(); g.translate(ox + b.x * TS, oy + b.y * TS + sz / 2 - bote); if (flip) g.scale(-1, 1); g.drawImage(sp, -sp.width * k / 2, -sp.height * k, sp.width * k, sp.height * k); g.restore(); g.globalAlpha = 1; if (b.vida < s.vida) { g.fillStyle = '#000a'; g.fillRect(ox + b.x * TS - 14, oy + b.y * TS - sz / 2 - 6, 28, 4); g.fillStyle = '#e04a3a'; g.fillRect(ox + b.x * TS - 14, oy + b.y * TS - sz / 2 - 6, 28 * Math.max(0, Math.min(1, b.vida / (b.max ?? s.vida * (1 + mapa.prof * 0.1)))), 4); } }
    for (const p of proys) { g.fillStyle = p.col; g.beginPath(); g.arc(ox + p.x * TS, oy + p.y * TS, 6, 0, 7); g.fill(); }
    for (const f of flashes) { g.globalAlpha = Math.min(1, f.t * 6); g.fillStyle = '#fff'; g.beginPath(); g.arc(ox + f.x * TS, oy + f.y * TS, f.r * TS * 0.6, 0, 7); g.fill(); g.globalAlpha = 1; }
    // el Rey
    g.fillStyle = '#00000066'; g.fillRect(w / 2 - 10, h / 2 + 10, 20, 6); g.fillStyle = invul > 0 && ((tt * 20) | 0) % 2 ? '#fff' : '#d8b848'; g.fillRect(w / 2 - 8, h / 2 - 16, 16, 24); g.fillStyle = '#7a2a2a'; g.fillRect(w / 2 - 9, h / 2 - 4, 18, 10); g.fillStyle = '#f0d8b0'; g.fillRect(w / 2 - 5, h / 2 - 22, 10, 8); g.fillStyle = '#ffd84a'; g.fillRect(w / 2 - 5, h / 2 - 25, 10, 4);
    g.fillStyle = '#b8c0c8'; g.fillRect(w / 2 + lastDir.x * 12 - 2, h / 2 - 4 + lastDir.y * 12, 4, 14);
    // oscuridad con luz alrededor (más luz cerca de cristales)
    let luz = tema ? 7.4 : 6.2; for (let y = Math.max(0, Math.floor(r.y) - 5); y <= Math.min(H - 1, Math.floor(r.y) + 5); y++) for (let x = Math.max(0, Math.floor(r.x) - 5); x <= Math.min(W - 1, Math.floor(r.x) + 5); x++) if (mapa.t[y * W + x] === CU.Cristal || mapa.t[y * W + x] === CU.Lava) luz = Math.max(luz, 7.2); else if (mapa.t[y * W + x] === MZ.Antorcha) luz = Math.max(luz, 8.6);
    if (mapa.superficie) { g.fillStyle = 'rgba(255,240,200,0.06)'; g.fillRect(0, 0, w, h); } else {
    const rad = luz * TS, gr = g.createRadialGradient(w / 2, h / 2, rad * 0.25, w / 2, h / 2, rad); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.94)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    // barra de minado
    if (minando) { g.fillStyle = '#000a'; g.fillRect(w / 2 - 40, h / 2 + 24, 80, 8); g.fillStyle = '#e0b848'; g.fillRect(w / 2 - 40, h / 2 + 24, 80 * (minando.t / minando.total), 8); }
    // HUD
    g.font = '14px sans-serif'; g.textAlign = 'left'; g.fillStyle = '#000b'; g.fillRect(8, 8, 330, 58);
    const vid = Math.max(0, cx.vida()), vmax = cx.vidaMax(); g.fillStyle = '#400'; g.fillRect(14, 14, 200, 10); g.fillStyle = '#e04a4a'; g.fillRect(14, 14, 200 * Math.min(1, vid / vmax), 10);
    g.fillStyle = '#fff'; g.fillText(maz ? `${tema!.nombre} (nivel ${maz.nivel}) · ${llave ? '🗝 llave' : 'sin llave'} · ${oro} oro` : `${mapa.superficie ? 'Defensa de la mina' : 'Cueva (profundidad ' + mapa.prof + ')'} · ${MI.mejorPico(cx.equipo).nombre} ${cx.equipo.picos[MI.mejorPico(cx.equipo).nivel] ?? 0}`, 14, 42);
    g.fillStyle = '#ccc'; g.fillText(tactil ? 'Joystick mover · ⚔ atacar · ⛏ picar · 🚪 salir' : 'WASD mover · Espacio/clic atacar · E picar veta · Esc salir', 14, 58);
    const bs = Object.keys(botin); if (bs.length) { g.fillStyle = '#000b'; g.fillRect(w - 250, 8, 242, 18 + bs.length * 18); g.fillStyle = '#ffe8a0'; g.fillText('Botín de la cueva', w - 242, 24); g.fillStyle = '#fff'; bs.slice(0, 12).forEach((k, i) => g.fillText(`${MI.MINERALES[k].icono} ${MI.MINERALES[k].nombre} ×${botin[k]}`, w - 242, 42 + i * 18)); }
    if (maz) { const jb = mapa.bichos.find((b) => b.id === maz.jefeId); if (jb && jb.vida > 0 && jb.estado === 'activo') { const jc = CU.CRIATURAS[jb.tipo], bw = Math.min(420, w - 40); g.fillStyle = '#000c'; g.fillRect(w / 2 - bw / 2 - 4, 74, bw + 8, 30); g.fillStyle = '#3a0a0a'; g.fillRect(w / 2 - bw / 2, 90, bw, 10); g.fillStyle = '#d83a2a'; g.fillRect(w / 2 - bw / 2, 90, bw * Math.max(0, jb.vida / (jb.max ?? jc.vida)), 10); g.fillStyle = '#ffe8a0'; g.textAlign = 'center'; g.fillText(`☠ ${jc.nombre}`, w / 2, 87); g.textAlign = 'left'; } }
    if (avisoT > 0) { g.textAlign = 'center'; g.fillStyle = '#000b'; g.fillRect(w / 2 - 230, h - 70, 460, 30); g.fillStyle = '#ffe8a0'; g.fillText(aviso, w / 2, h - 50); g.textAlign = 'left'; }
    anim += 0;
  }
  const bucle = (ahora: number) => {
    if (fin) return; const dt = Math.min(0.05, (ahora - ult) / 1000); ult = ahora;
    golpeT -= dt; invul -= dt; avisoT -= dt; for (let i = flashes.length - 1; i >= 0; i--) { flashes[i].t -= dt; if (flashes[i].t <= 0) flashes.splice(i, 1); }
    pasos(dt); if (fin) return; criaturas(dt); if (fin) return;
    if (mapa.superficie && mapa.bichos.every((b) => b.vida <= 0)) { dice('¡Amenaza eliminada!'); setTimeout(() => salir(false, true), 900); mapa.bichos.push({ id: 999, tipo: 'cangrejo_roca', x: -5, y: -5, vida: 1, recarga: 0, estado: 'dormido' }); } if (fin) return; mina(dt); dibujar(); requestAnimationFrame(bucle);
  };
  dice(maz ? `${tema!.nombre}: encuentra la llave, abre la puerta de hierro y vence al jefe.` : `Entras en la cueva (${mapa.bichos.length} criaturas acechan). Cuidado con la lava y el gas.`);
  requestAnimationFrame(bucle);
}
