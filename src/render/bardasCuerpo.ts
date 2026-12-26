// Las ARMADURAS DE LOS ANIMALES: piezas con volumen puestas sobre el mismo modelo del cuerpo (`cuerpos.ts`), así que siguen el lomo, el cuello,
// la cabeza y las patas de cada especie, y la luz, los pliegues y el contorno salen igual que en el animal. Cinco oficios bien distintos:
// cuero cosido, malla con faldón de paño, placas de acero con ribete de oro, latón a vapor con caldera y paño de éter con runas.
import { tono } from './criaturas';
import { BARDAS, type IdBarda } from '../juego/bardas';
import type { Modelo, Op, P2 } from './cuerpos';

type Pinta = NonNullable<Op['pinta']>;
type Punto = (x: number, y: number, col: string, w?: number, h?: number) => void;
export interface Cuello { p: P2[]; r0: number; r1: number; z: number }
export interface Craneo { x: number; y: number; C: number; H: number; z: number; pico: boolean; /** ya lleva cuernos o cresta en la frente */ adorno: boolean }
export interface Cana { a: P2; b: P2; r: number; z: number; lejos: boolean }
export interface Tronco { p: P2[]; r0: number; r1: number; z: number; /** alto del lomo y grueso del cuerpo */ by: number; A: number; x0: number; x1: number; bip: boolean; ave: boolean; lomoLibre: boolean }
export interface Cuerpo { tronco: Tronco; cuellos: Cuello[]; craneos: Craneo[]; canas: Cana[]; muslo?: Cana }

const mz = (a: number, b: number, t: number) => a + (b - a) * t, fr = (v: number) => v - Math.floor(v);
const enCurva = (p: P2[], t: number): P2 => { let v = p; while (v.length > 1) v = v.slice(1).map((q, i): P2 => [mz(v[i][0], q[0], t), mz(v[i][1], q[1], t)]); return v[0]; };
/** runas de 3×4 píxeles */
const RUNAS = ['101010010010', '010101010010', '110010011001', '111101010010'];

export function vestir(m: Modelo, id: IdBarda, { tronco: T, cuellos, craneos, canas, muslo }: Cuerpo): (p: Punto) => void {
  const [base, sombra, brillo, adorno] = BARDAS[id].col, { by, A, x0, x1 } = T, largo = x1 - x0, medio = (x0 + x1) / 2, chico = A < 6;
  const op = (parte: string, z: number, pinta: Pinta, corta?: Op['corta'], suave = 0.8): Op => ({ z, suave, pinta, corta, clave: `${id}/${parte}` });
  // ---- el borde de abajo, con la forma de cada oficio
  const caida = T.ave ? 0.66 : T.bip ? 0.72 : 0.7, baja = (x: number) => by + A * (caida + 0.1 * ((x - medio) / (largo / 2)) ** 2);
  const paso = id === 'cuero' ? 2.5 : id === 'malla' ? 3 : id === 'eter' ? 4 : Math.max(2.5, A * 0.34), u = (x: number) => fr((x - x0) / paso);
  const borde = (x: number) => { const t = u(x), y = baja(x), k = Math.min(1.6, A * 0.14);
    return id === 'cuero' ? y + k * 0.5 - (t < 0.2 ? k : 0) : id === 'malla' ? y + Math.sin(t * Math.PI) * k * 0.9 : id === 'eter' ? y + (1 - Math.abs(t - 0.5) * 2) * k * 1.5 : id === 'placas' ? y + Math.sqrt(Math.max(0, t * (2 - t))) * k * 0.6 : y; };
  const dentro = (x: number, y: number) => y < borde(x);
  // ---- el material
  const telaMalla = (x: number, y: number, l: number): [string, number] => { const i = Math.round(x * 2), j = Math.round(y * 2); return (i + (j % 2) * 1) % 2 ? [base, l + 0.14] : [sombra, l - 0.06]; };
  const pTronco: Pinta = (x, y, l) => {
    const e = borde(x) - y, i = Math.round(x * 2), j = Math.round(y * 2), t = u(x) * paso;
    if (id === 'cuero') { if (e < 0.55) return [sombra, l + 0.1]; if (t < 0.5) return [sombra, l - 0.15]; if (t < 1 && j % 3 === 0) return [adorno, l + 0.1]; if (!chico && Math.abs(y - (by + A * 0.4)) < 0.3) return [sombra, l]; return [base, l]; }
    if (id === 'malla') { const f = Math.max(0.6, A * 0.17); if (e < 0.5) return [brillo, l + 0.15]; if (e < f) return [adorno, l + 0.12]; if (e < f + 0.5) return [sombra, l - 0.2]; return telaMalla(x, y, l); }
    if (id === 'placas') { if (e < 0.55) return [adorno, l + 0.25]; if (t < 0.5) return [brillo, l + 0.35]; if (t > paso - 0.55) return [sombra, l - 0.25]; if (!chico && e > 1.1 && e < 1.6 && t > 1 && t < 1.5) return [sombra, l - 0.4]; return [base, l * 1.15]; }
    if (id === 'vapor') { if (e < 0.55) return [sombra, l + 0.05]; if (e < 1.05 && !chico) return i % 4 === 0 ? [brillo, 0.9] : [base, l + 0.1]; if (t < 0.5) return [sombra, l - 0.12]; if (t < 1 && j % 4 === 0) return [brillo, 0.9]; return [base, l * 1.15]; }
    if (e < 0.55) return [adorno, 0.75]; if (!chico && e > 1.5 && e < 2.05) return [brillo, l + 0.1]; // éter
    const n = Math.floor((x - x0) / 3), q = Math.floor((x - x0 - n * 3) * 2) - 1, f = Math.floor((y - (by + A * 0.24)) * 2);
    if (A >= 7 && q >= 0 && q < 3 && f >= 0 && f < 4 && RUNAS[((n % 4) + 4) % 4][f * 3 + q] === '1') return [adorno, 0.8]; return [base, l * 0.8];
  };
  const r = T.r0 * 1.07 + 0.15, r2 = T.r1 * 1.07 + 0.15;
  m.curva(T.p, r, r2, base, op('tronco', T.z, pTronco, dentro, 1.6), 9);
  // grupera y pechera: dos piezas redondas encima, en las armaduras rígidas
  if ((id === 'placas' || id === 'vapor') && !T.ave && A >= 6) for (const [q, rr] of [[T.p[0], r], [T.p[T.p.length - 1], r2]] as const) {
    if (T.bip && q === T.p[0]) continue; const cy = q[1] - A * 0.03, R = rr * 0.72;
    m.bola(q[0], cy, R, base, op(`disco${q[0] | 0}`, T.z + 1.1 + A * 0.05, (x, y, l) => { const d = Math.hypot(x - q[0], y - cy); if (d > R - 0.55) return [id === 'placas' ? adorno : sombra, l + 0.22]; if (d > R - 1.1 && R > 2.4) return [sombra, l]; return d < 0.6 ? [id === 'placas' ? adorno : brillo, 0.9] : [id === 'placas' ? brillo : base, l * 1.15 + (id === 'placas' ? -0.12 : 0.05)]; }));
  }
  // ---- cuello: láminas que se solapan
  cuellos.forEach((c, n) => {
    const N = 24, P = Array.from({ length: N + 1 }, (_, i) => enCurva(c.p, i / N)), lon = P.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - P[i][0], q[1] - P[i][1]), 0), hasta = Math.min(0.84, Math.max(0.4, 1 - c.r1 * 1.05 / Math.max(1, lon))), k = Math.max(1, Math.round((lon * hasta) / Math.max(1.5, c.r0 * 0.6)));
    for (let i = 0; i < k; i++) {
      const a = mz(0.06, hasta, i / k), b = mz(0.06, hasta, (i + 1) / k), A0 = enCurva(c.p, a), B0 = enCurva(c.p, b), dx = B0[0] - A0[0], dy = B0[1] - A0[1], l2 = dx * dx + dy * dy || 1, L = Math.sqrt(l2), ult = i === k - 1;
      const s = (x: number, y: number) => ((x - A0[0]) * dx + (y - A0[1]) * dy) / l2;
      const pinta: Pinta = (x, y, l) => { const t = s(x, y), d = (1 - t) * L; if (id === 'malla') return ult && d < 0.6 ? [adorno, l + 0.15] : telaMalla(x, y, l); if (ult && d < 0.55) return [adorno, id === 'eter' ? 0.75 : l + 0.2];
        if (id === 'cuero') return d < 0.5 ? [sombra, l] : d < 1 && Math.round(y * 2) % 3 === 0 ? [adorno, l] : [base, l]; if (d < 0.5) return [id === 'placas' ? brillo : id === 'eter' ? brillo : sombra, l + 0.2]; if (t * L < 0.5) return [sombra, l - 0.15]; return [base, l * 1.1]; };
      m.cap(A0[0], A0[1], mz(c.r0, c.r1, a) * 1.09 + 0.12, B0[0], B0[1], mz(c.r0, c.r1, b) * 1.09 + 0.12, base, op(`cuello${n}.${i}`, c.z + 0.45, pinta, (x, y) => { const t = s(x, y); return t > -0.02 && t < 1.02; }));
    }
  });
  // ---- testera: del cráneo a la nariz, dejando libres el ojo y la boca
  craneos.forEach(({ x, y, C, H, z, pico, adorno: lleva }, n) => {
    if (C < 3.5) return; const cx = x + C * 0.46, cy = y + C * 0.46, fin = pico ? cx + C * 0.3 : x + C + H - C * 0.32, bajo = (xx: number) => cy + (xx < cx + C * 0.05 ? C * 0.24 : xx < cx + C * 0.5 ? -C * 0.02 : C * 0.06);
    const pinta: Pinta = (xx, yy, l) => { const e = bajo(xx) - yy; if (e < 0.5) return [id === 'cuero' || id === 'vapor' ? sombra : adorno, id === 'eter' ? 0.75 : l + 0.2]; return id === 'malla' ? [base, l * 1.1] : id === 'cuero' ? [base, l] : [id === 'placas' ? brillo : base, l * 1.1 - (id === 'placas' ? 0.1 : 0)]; };
    const o = op(`testa${n}`, z + 0.3, pinta, (xx, yy) => yy < bajo(xx));
    m.cap(cx - C * 0.04, cy - C * 0.03, C * 0.5, cx + C * 0.16, cy, C * 0.45, base, o); if (!pico && H > 0) m.cap(cx + C * 0.2, cy + C * 0.06, C * 0.38, fin, cy + C * 0.12, C * 0.25, base, o);
    if (!lleva && C >= 4.5 && (id === 'placas' || id === 'eter')) { const ax = cx + C * 0.02, ay = cy - C * 0.42, k = id === 'eter' ? 0.62 : 0.4; m.tri([ax - C * 0.15, ay + 0.3], [ax + C * 0.15, ay + 0.3], [ax - C * 0.16, ay - C * k], adorno, z + 0.6, 0.4); m.tri([ax + C * 0.02, ay + 0.3], [ax + C * 0.15, ay + 0.3], [ax - C * 0.16, ay - C * k], tono(adorno, -0.3), z + 0.65, 0); }
  });
  // ---- patas: muslera (en los que andan a dos patas) y espinilleras
  if (muslo && A >= 5) { const { a, b, r: rr, z } = muslo, h = a[1] + rr * 0.72; m.cap(a[0], a[1], rr * 1.06 + 0.1, b[0], b[1], rr * 0.8, base, op('muslo', z + 0.3, (x, y, l) => (h - y < 0.55 ? [adorno, id === 'eter' ? 0.75 : l + 0.2] : id === 'malla' ? telaMalla(x, y, l) : id === 'placas' || id === 'vapor' ? (fr((y - a[1]) / 2) < 0.25 ? [sombra, l] : [base, l * 1.15]) : [base, l]), (_x, y) => y < h)); }
  if (id !== 'malla' && !chico) for (const [i, c] of canas.entries()) { if (c.r < 0.8) continue; const t0 = id === 'cuero' ? 0.45 : 0.12, a: P2 = [mz(c.a[0], c.b[0], t0), mz(c.a[1], c.b[1], t0)], o = c.lejos ? -0.45 : 0;
    m.cap(a[0], a[1], c.r * 1.28, c.b[0], c.b[1], c.r * 1.2, base, op(`cana${i}`, c.z + 0.35, (_x, y, l) => (y < a[1] + 0.1 ? [id === 'placas' || id === 'eter' ? adorno : id === 'vapor' ? brillo : sombra, l + 0.1 + o] : [id === 'eter' ? brillo : base, l + o]), (_x, y) => y > a[1] - 0.45 && y < c.b[1] + 0.3)); }
  // ---- la caldera del latón: ventanilla con fuego en el costado, tubo hacia el cuello y chimenea en la grupa
  if (id === 'vapor' && A >= 6 && !T.ave) {
    const g = Math.max(1.3, A * 0.15), px = T.bip ? mz(x0, x1, 0.74) : medio, py = by + A * 0.36, zz = T.z + 1.5 + A * 0.08, fin = T.p[T.p.length - 1];
    m.curva([[px, py], [mz(px, fin[0], 0.6), py - A * 0.3], [fin[0], by + A * 0.2]], 0.55, 0.5, '#b86a3a', { z: zz - 0.4 }, 7); m.bola(px, py, g + 0.7, brillo, { z: zz });
    if (T.lomoLibre) { const hx = mz(x0, x1, 0.12); m.cap(hx, by + 0.8, 0.95, hx - 0.5, by - A * 0.24, 0.85, sombra, { z: 0.6 }); m.cap(hx - 0.5 - 0.35, by - A * 0.26, 0.6, hx + 0.1, by - A * 0.26, 0.6, brillo, { z: 0.8 }); }
    return (p) => { for (let y = -g; y <= g; y += 0.5) for (let x = -g; x <= g; x += 0.5) { const d = x * x + y * y; if (d <= g * g) p(px + x - 0.25, py + y - 0.25, d < g * g * 0.25 ? '#fff0a0' : d < g * g * 0.6 ? '#ffb83a' : '#e0561e'); } p(px - 0.25, py - g, '#5a3010', 0.5, g * 2); };
  }
  return () => { /* sin detalles sueltos */ };
}

/** Las serpientes no llevan modelo: anillos de armadura sobre el cuerpo ya dibujado, con su contorno y su luz. */
export function anillar(g: CanvasRenderingContext2D, w: number, h: number, id: IdBarda) {
  const im = g.getImageData(0, 0, w, h), D = im.data, T = BARDAS[id].col.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  let a = w, b = 0; for (let i = 3; i < D.length; i += 4) if (D[i] > 200) { const x = (i >> 2) % w; a = Math.min(a, x); b = Math.max(b, x); }
  for (let x = Math.round(a + (b - a) * 0.26); x < a + (b - a) * 0.66; x++) {
    const ys: number[] = []; for (let y = 0; y < h; y++) if (D[(y * w + x) * 4 + 3] > 200) ys.push(y);
    const k = x % 7; if (k === 6 || ys.length < 4) continue;
    ys.slice(1, -1).forEach((y, i, l) => { const o = (y * w + x) * 4; if (D[o] + D[o + 1] + D[o + 2] < 110) return; const c = i === l.length - 1 ? T[1] : k === 5 ? T[3] : i === 0 || k === 0 ? T[2] : id === 'malla' && (x + y) % 2 ? T[1] : T[0]; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; });
  }
  g.putImageData(im, 0, 0);
}
