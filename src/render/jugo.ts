// v0.94 «Jugo»: lo que hace que cada golpe, cada moneda y cada obra terminada SE SIENTA.
// Sacudida de cámara (por «trauma»), parón de impacto, partículas de píxel, textos flotantes y anillos.
// Todo vive en coordenadas del mundo (casillas) para que se mueva con la cámara.
import type { Camara } from './mapa';
import * as IC from './iconos';

export interface Particula { x: number; y: number; vx: number; vy: number; g: number; vida: number; max: number; color: string; t: number; giro?: boolean }
export interface Texto { x: number; y: number; vy: number; vida: number; max: number; texto: string; color: string; t: number; grande?: boolean; /** suma de oro del cartel «por descubrir» */ oro?: number; /** letra pequeña */ peque?: boolean; /** y del suelo del que cuelga */ pie?: number }
export interface Anillo { x: number; y: number; r: number; v: number; vida: number; max: number; color: string }

export const estado = {
  particulas: [] as Particula[],
  textos: [] as Texto[],
  /** carteles grandes que esperan a que se vaya el que hay en ese sitio */ turno: [] as { x: number; y: number; texto: string; color: string }[],
  anillos: [] as Anillo[],
  trauma: 0, // 0..1: la sacudida crece con el cuadrado
  paron: 0, // segundos de «hit-stop» que quedan
  destello: 0, // 0..1 destello blanco de pantalla (golpes enormes)
  tiempo: 0,
};
const MAX_P = 700, MAX_T = 60;

// ---------------- v0.96: ajustes para quitar efectos (se guardan en el navegador) ----------------
export type Ajuste = 'sacudida' | 'paron' | 'particulas' | 'textos' | 'destellos' | 'interfaz';
export const NOMBRE_AJUSTE: Record<Ajuste, string> = {
  sacudida: 'Temblor de pantalla en golpes y celebraciones',
  paron: 'Parón de impacto (el juego se frena un instante al golpear)',
  particulas: 'Partículas (polvo, chispas, hojas, confeti, anillos)',
  textos: 'Textos flotantes (números de daño, «+12 🪵», «¡NIVEL 4!»)',
  destellos: 'Destellos (blanco al golpear, bordes rojos al herir al Rey, edificios que botan)',
  interfaz: 'Animaciones de la interfaz (avisos que rebotan, recursos que laten, botones que tiemblan)',
};
const CLAVE_AJ = 'era.efectosVisuales';
const reducir = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; // el sistema pide menos movimiento
export const ajustes: Record<Ajuste, boolean> = { sacudida: !reducir, paron: !reducir, particulas: true, textos: true, destellos: !reducir, interfaz: !reducir };
try { Object.assign(ajustes, JSON.parse(localStorage.getItem(CLAVE_AJ) ?? '{}')); } catch { /* sin almacenamiento */ }
export function ponerAjuste(a: Ajuste, v: boolean) {
  ajustes[a] = v;
  try { localStorage.setItem(CLAVE_AJ, JSON.stringify(ajustes)); } catch { /* sin almacenamiento */ }
  if (!v && a === 'particulas') { estado.particulas.length = 0; estado.anillos.length = 0; }
  if (!v && a === 'textos') estado.textos.length = 0;
}

/** Sacude la cámara: suma trauma (se acumula hasta 1). */
export function sacudir(cuanto: number) {
  if (!ajustes.sacudida) return; estado.trauma = Math.min(1, estado.trauma + cuanto); }
/** Congela un instante el juego para que el golpe pese. */
export function paron(seg: number) {
  if (!ajustes.paron) return; estado.paron = Math.max(estado.paron, seg); }
export function destello(f: number) {
  if (!ajustes.destellos) return; estado.destello = Math.max(estado.destello, f); }

/** Multiplicador de tiempo del juego (0.05 durante el parón). */
export function escalaTiempo() { return estado.paron > 0 ? 0.05 : 1; }

/** Desplazamiento de la cámara en píxeles para este fotograma. */
export function desplazamiento(): [number, number] {
  const s = estado.trauma * estado.trauma * 14, t = estado.tiempo * 60;
  return [s * ruido(t, 1), s * ruido(t, 7)];
}
function ruido(t: number, sem: number) { return Math.sin(t * 1.7 + sem) * 0.6 + Math.sin(t * 3.1 + sem * 3) * 0.4; }

/** Puñado de partículas que salen disparadas desde (x, y). */
export function estallido(x: number, y: number, n: number, colores: string[], fuerza = 4, opc: { g?: number; vida?: number; t?: number; arriba?: number; giro?: boolean } = {}) {
  if (!ajustes.particulas) return;
  for (let i = 0; i < n && estado.particulas.length < MAX_P; i++) {
    const a = Math.random() * Math.PI * 2, v = fuerza * (0.35 + Math.random() * 0.65), vida = (opc.vida ?? 0.6) * (0.6 + Math.random() * 0.6);
    estado.particulas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (opc.arriba ?? 0), g: opc.g ?? 9, vida, max: vida, color: colores[i % colores.length], t: opc.t ?? 0.18, giro: opc.giro });
  }
}
/** «+14 madera» al lado de otro «+18 madera» que acaba de salir: se suman en uno (varios aserraderos juntos hacían un montón ilegible). */
function sumar(x: number, y: number, texto: string, color: string): boolean {
  const m = /^(.*?)\+(\d+)(\D*)$/.exec(texto); if (!m) return false;
  for (const o of estado.textos) {
    if (o.grande || o.color !== color || o.vida < o.max * 0.35 || Math.abs(o.x - x) > 4 || Math.abs(o.y - y) > 3) continue;
    const q = /^(.*?)\+(\d+)(\D*)$/.exec(o.texto); if (!q || q[1] !== m[1] || q[3] !== m[3]) continue;
    o.texto = `${m[1]}+${Number(q[2]) + Number(m[2])}${m[3]}`; o.vida = Math.min(o.max, o.vida + 0.25); return true;
  }
  return false;
}
/** Texto que sube y se desvanece («+5 🪵», «-12», «¡NIVEL 4!»). */
export function flotar(x: number, y: number, texto: string, color = '#fff3c4', grande = false) {
  if (!ajustes.textos) return;
  texto = IC.quitarSueltos(texto); // v0.99.264: sin emoticonos
  // v0.99.382: en las batallas grandes los daños que caen juntos se suman en un número (que crece) y la racha es un solo cartel
  const dano = /^-(\d+)$/.exec(texto);
  if (dano || grande) { const o = estado.textos.find((q) => q.oro !== undefined && !q.peque); if (o) { o.peque = true; o.y -= 2.8; } } // empieza la pelea con el oro en pantalla: se aparta
  if (dano) {
    let cerca = 0, junto: (typeof estado.textos)[number] | null = null;
    for (const o of estado.textos) if (o.color === color && Math.abs(o.x - x) < 2.4 && Math.abs(o.y - y) < 2.4 && /^-\d+$/.test(o.texto)) { cerca++; if (o.vida > o.max * 0.45) junto = o; }
    if (junto && cerca >= 3) { junto.texto = `-${-Number(junto.texto) + Number(dano[1])}`; junto.vida = Math.min(junto.max, junto.vida + 0.15); return; }
  } else if (!grande && sumar(x, y, texto, color)) return;
  else if (texto.includes('RACHA')) { const o = estado.textos.find((q) => q.texto.includes('RACHA')); if (o) { o.texto = texto; o.color = color; o.x = x; o.y = y; o.pie = y + 1; o.vida = o.max; o.grande = grande; return; } }
  // los carteles grandes del mismo sitio salen de uno en uno: encimados no se lee ninguno
  if (grande) {
    const junto = (o: { x: number; y: number }) => Math.abs(o.x - x) < 9 && Math.abs(o.y - y) < 7;
    if (estado.textos.some((o) => o.grande && o.texto === texto && junto(o)) || estado.turno.some((o) => o.texto === texto)) return;
    if (estado.textos.some((o) => o.grande && o.vida > 0.35 && junto(o))) { estado.turno.push({ x, y, texto, color }); if (estado.turno.length > 4) estado.turno.shift(); return; }
  }
  if (estado.textos.length >= MAX_T) estado.textos.shift();
  // si hay otro texto justo ahí, se apila encima para que no se tapen
  let yy = y;
  for (let v = 0, sube = true; sube && v < 6; v++) { sube = false; for (const o of estado.textos) if (Math.abs(o.x - x) < Math.max(1.2, (o.texto.length + texto.length) * 0.14) && Math.abs(o.y - yy) < 0.5 && o.vida > o.max - 0.6) { yy = o.y - 0.55; sube = true; } }
  const max = grande ? 2.2 : 1.1;
  estado.textos.push({ x: x + (Math.random() - 0.5) * 0.3, y: yy, vy: grande ? -0.6 : -1.6, vida: max, max, texto, color, t: 0, grande, pie: y + 1 });
}
/** «+12 oro por descubrir»: uno solo a la vez (si ya hay uno, se suma a él) y, en plena pelea, pequeño y bien por encima de los golpes */
export function flotarOro(x: number, y: number, oro: number, pelea: boolean) {
  if (!ajustes.textos) return; const o = estado.textos.find((q) => q.oro !== undefined);
  if (o) { o.oro! += oro; o.texto = `+${o.oro} oro por descubrir`; o.vida = o.max; o.vy = 0; if (pelea && !o.peque) { o.peque = true; o.y = Math.min(o.y, y - 2.8); } if (Math.abs(o.x - x) > 3 || Math.abs(o.y - y) > 6) { o.x = x; o.y = pelea ? y - 2.8 : y; o.pie = y + 2; } return; }
  estado.textos.push({ x, y: pelea ? y - 2.8 : y, vy: -0.8, vida: 1.4, max: 1.4, texto: `+${oro} oro por descubrir`, color: '#f0d890', t: 0, grande: false, oro, peque: pelea, pie: y + 2 });
}
export function anillo(x: number, y: number, color = '#f2c230', radio = 3, dur = 0.5) {
  if (!ajustes.particulas) return;
  estado.anillos.push({ x, y, r: 0.2, v: radio / dur, vida: dur, max: dur, color });
}

// Recetas de efectos con significado (para que todo el juego hable el mismo idioma)
export const COLOR = {
  polvo: ['#c8b48a', '#a89468', '#e0d0a8'],
  piedra: ['#9a9aa2', '#6e6e78', '#c4c4cc'],
  madera: ['#a0703a', '#7a5028', '#c8945a'],
  hojas: ['#6fae3c', '#4c8a2a', '#9bd25a'],
  sangre: ['#c03028', '#8a1c18', '#e85a48'],
  chispas: ['#fff3c4', '#f2c230', '#ff9a3c'],
  oro: ['#f2c230', '#ffe680', '#c8961e'],
  confeti: ['#f2c230', '#e85a48', '#5ab4e8', '#9bd25a', '#d87ae8', '#fff3c4'],
  magia: ['#b48aff', '#7ae8ff', '#fff3c4'],
};
export function polvo(x: number, y: number, n = 10) { estallido(x, y, n, COLOR.polvo, 2.2, { g: -0.5, vida: 0.7, t: 0.22 }); }
export function confeti(x: number, y: number, n = 40) { estallido(x, y, n, COLOR.confeti, 6, { g: 7, vida: 1.4, t: 0.16, arriba: 4, giro: true }); }
export function chispas(x: number, y: number, n = 8) { estallido(x, y, n, COLOR.chispas, 5, { g: 10, vida: 0.35, t: 0.12 }); }

export function actualizar(dtReal: number) {
  const E = estado;
  E.tiempo += dtReal;
  E.trauma = Math.max(0, E.trauma - dtReal * 1.6);
  E.paron = Math.max(0, E.paron - dtReal);
  E.destello = Math.max(0, E.destello - dtReal * 4);
  const dt = dtReal; // las partículas siguen moviéndose durante el parón: así el golpe «revienta»
  let j = 0;
  for (const p of E.particulas) {
    p.vida -= dt; if (p.vida <= 0) continue;
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2.5 * dt;
    E.particulas[j++] = p;
  }
  E.particulas.length = j;
  j = 0;
  for (const t of E.textos) {
    t.vida -= dt; t.t += dt; if (t.vida <= 0) continue;
    t.y += t.vy * dt; t.vy *= 1 - 2.2 * dt;
    E.textos[j++] = t;
  }
  E.textos.length = j;
  if (E.turno.length) for (const q of E.turno.splice(0)) flotar(q.x, q.y, q.texto, q.color, true); // el que aún no cabe vuelve a la espera
  j = 0;
  for (const a of E.anillos) { a.vida -= dt; if (a.vida <= 0) continue; a.r += a.v * dt; E.anillos[j++] = a; }
  E.anillos.length = j;
}

/** Escala «squash & stretch» de un texto al aparecer: salta grande y se asienta. */
export function rebote(t: number) { return t < 0.12 ? 0.4 + (t / 0.12) * 1.0 : t < 0.25 ? 1.4 - ((t - 0.12) / 0.13) * 0.4 : 1; }

export function dibujar(ctx: CanvasRenderingContext2D, cam: Camara, aPantalla: (c: Camara, x: number, y: number) => [number, number], dpr = 1, /** de lejos solo salen los carteles grandes: los «+1» sueltos sobre la ciudad no se entienden */ lejos = false) {
  const E = estado, s = cam.s;
  ctx.save();
  for (const a of E.anillos) {
    const [x, y] = aPantalla(cam, a.x, a.y), f = a.vida / a.max;
    ctx.globalAlpha = f; ctx.strokeStyle = a.color; ctx.lineWidth = Math.max(2 * dpr, s * 0.25 * f);
    ctx.beginPath(); ctx.ellipse(x, y, a.r * s, a.r * s * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
  }
  for (const p of E.particulas) {
    const [x, y] = aPantalla(cam, p.x, p.y);
    if (x < -20 || y < -20 || x > cam.W + 20 || y > cam.H + 20) continue;
    const f = p.vida / p.max, tam = Math.max(2 * dpr, Math.round(p.t * s * (0.5 + f * 0.5)));
    ctx.globalAlpha = Math.min(1, f * 2); ctx.fillStyle = p.color;
    if (p.giro) { const w = Math.max(1, Math.round(tam * Math.abs(Math.cos(E.tiempo * 12 + p.x * 9)))); ctx.fillRect(Math.round(x - w / 2), Math.round(y - tam / 2), w, tam); }
    else ctx.fillRect(Math.round(x - tam / 2), Math.round(y - tam / 2), tam, tam);
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const t of E.textos) {
    if (lejos && !t.grande) continue;
    // se ancla en los pies y sube recto en la pantalla: con el mapa girado, «hacia arriba» del mundo se iba a un lado
    const pie = t.pie ?? t.y; const q = aPantalla(cam, t.x, pie); let x = q[0]; const y = q[1] - (pie - t.y) * s;
    const base = (t.grande ? 26 : t.peque ? 11 : Math.max(11, Math.min(18, 8 + s * 0.35))) * dpr, k = rebote(t.t);
    ctx.globalAlpha = Math.min(1, t.vida / 0.35);
    ctx.font = `bold ${Math.round(base * k)}px monospace`;
    ctx.lineWidth = (t.grande ? 5 : 3) * dpr; ctx.strokeStyle = '#1a1208';
    const ie = IC.emojiInicial(t.texto);
    if (ie && IC.iconoDeEmoji(ie[0])) { // v0.99.6: el emoji del principio se dibuja con su icono pixel art
      const tam = Math.round(base * k * 1.1), w = ctx.measureText(ie[1]).width, x0 = x - (tam + 2 * dpr + w) / 2;
      IC.pintarEmoji(ctx, ie[0], x0 + tam / 2, y, tam);
      ctx.textAlign = 'left'; ctx.strokeText(ie[1], x0 + tam + 2 * dpr, y); ctx.fillStyle = t.color; ctx.fillText(ie[1], x0 + tam + 2 * dpr, y); ctx.textAlign = 'center';
      continue;
    }
    if (t.grande) { const w = ctx.measureText(t.texto).width / 2 + 6 * dpr; if (x > -w && x < cam.W + w) x = Math.max(w, Math.min(cam.W - w, x)); } // en el móvil el cartel no se sale por el borde
    ctx.strokeText(t.texto, x, y);
    ctx.fillStyle = t.color; ctx.fillText(t.texto, x, y);
  }
  ctx.restore();
  if (E.destello > 0) { ctx.save(); ctx.globalAlpha = E.destello * 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cam.W, cam.H); ctx.restore(); }
}

// ---------------- Racha de combate: matar seguido sube el multiplicador de experiencia ----------------
export const RACHA_T = 6; // segundos para encadenar la siguiente baja
export const racha = { n: 0, t: 0, mejor: 0 };
/** Multiplicador de experiencia por racha: x1, x1.25 (3), x1.5 (6), x2 (10), x3 (20). */
export function multRacha(n: number) { return n >= 20 ? 3 : n >= 10 ? 2 : n >= 6 ? 1.5 : n >= 3 ? 1.25 : 1; }
export function sumarBaja() { racha.n++; racha.t = RACHA_T; racha.mejor = Math.max(racha.mejor, racha.n); return racha.n; }
export function actualizarRacha(dt: number) { if (racha.t > 0) { racha.t -= dt; if (racha.t <= 0) racha.n = 0; } }
