// EFECTOS DE COMBATE, la versión sencilla: unos pocos cuadrados en el sitio justo mientras llega el dibujo bueno del otro hilo. Cuesta casi nada.
import type { Obra } from './obras';
import { PECHO, radioFilo, tajoCorto, type Vista } from './formas';
import { RAMPA, type Rampa } from './tablas';

/** x, y: dónde va en la pantalla; px: tamaño de un punto de los efectos */
export function sencillo(c: CanvasRenderingContext2D, o: Obra, p: number, V: Vista, px: number, x: number, y: number) {
  const pt = (X: number, Y: number, n: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x + (X - n / 2) * px), Math.round(y + (Y - n / 2) * px), n * px, n * px); };
  const en = (a: number, d: number): [number, number] => [(V.ux * Math.cos(a) + V.vx * Math.sin(a)) * d, (V.uy * Math.cos(a) + V.vy * Math.sin(a)) * d];
  const aro = (r: number, n: number, g: number, col: string) => { for (let k = 0; k < n; k++) { const [X, Y] = en((k / n) * Math.PI * 2, r); pt(X, Y, g, col); } };
  /** media luna de a0 a a1, más gorda por el medio */
  const luna = (r: number | ((u: number) => number), a0: number, a1: number, R: Rampa) => { for (const [d, g, col] of [[0, 5, R[0]], [0, 3, R[3]]] as const) for (let k = 0; k <= 22; k++) { const u = k / 22, [X, Y] = en(a0 + (a1 - a0) * u, typeof r === 'number' ? r : r(u)), w = Math.max(1, Math.round(g * Math.sin(u * Math.PI))); pt(X, Y - PECHO + d, w, col); } };
  const f = Math.min(1, p / 0.45);
  switch (o[0]) {
    case 'tajo': {
      const a = o[1], s = a.espejo ? -1 : 1; if (p > (tajoCorto(a) ? 0.46 : 0.85)) return;
      if (a.forma === 'arco' || a.forma === 'barrido' || a.forma === 'tajo_corto' || a.forma === 'guadana' || a.forma === 'giro') { const h = a.forma === 'giro' ? Math.PI : Math.acos(Math.max(-0.9, Math.min(0.95, a.ancho))); const d0 = Math.max(0, p - 0.3); luna((u) => radioFilo(a.alcance * 0.92, a.min, d0 + (f - d0) * u, p), a.dir - s * h + s * h * 2 * d0, a.dir - s * h + s * h * 2 * f, a.R); }
      else if (a.forma === 'aplastar') { const [X, Y] = en(a.dir, a.alcance); pt(X, Y - (1 - f) * 24, 6, a.R[0]); pt(X, Y - (1 - f) * 24, 4, a.R[3]); }
      else { const l = a.forma === 'disparo' ? 0.6 : a.alcance; for (let k = 0; k <= 10; k++) { const [X, Y] = en(a.dir, l * f * (0.35 + 0.065 * k)); pt(X, Y - PECHO, k < 9 ? 2 : 1, a.R[3]); } } return;
    }
    case 'especial': { const [, que, dir, al, R] = o; if (que === 'dardos' || que === 'carga' || que === 'nube') { for (let k = -2; k <= 2; k++) { const [X, Y] = en(dir + (que === 'carga' ? 0 : k * 0.3), al * f * (que === 'carga' ? 1 - Math.abs(k) * 0.08 : 1)); pt(X, Y - PECHO, 3, R[0]); pt(X, Y - PECHO, 2, R[3]); } } else aro(al * (0.2 + 0.8 * f), 40, 2, R[3]); return; }
    case 'aviso': aro(o[1], 56, 3, '#3c0608'); aro(o[1], 56, 2, '#e83428'); aro(o[1] * Math.max(0.1, p), 32, 2, '#ff8a4c'); return;
    case 'golpazo': aro(o[2] * (0.3 + 0.7 * f), 48, 2, o[3][3]); return;
    case 'cifra': c.font = `bold ${14 * px * 0.8}px monospace`; c.textAlign = 'center'; c.lineWidth = px * 2; c.strokeStyle = '#3a1c08'; c.fillStyle = '#ffe680'; c.strokeText(o[1], x, y - 12 * px); c.fillText(o[1], x, y - 12 * px); return;
    case 'union': for (let k = 0; k <= 24; k++) pt((o[2] * k) / 24, (o[3] * k) / 24 + (k % 2 && o[1] === 'rayo' ? 2 : 0), 2, o[4][3]); return;
    case 'proyectil': { const cx = Math.cos(o[2]), cy = Math.sin(o[2]); pt(0, 0, 4, o[3][0]); for (let k = 0; k < 4; k++) pt(-cx * k * 2, -cy * k * 2, k ? 1 : 2, o[3][3]); return; }
    case 'aura': return;
    default: { if (p > 0.6) return; const R = o[0] === 'remate' ? RAMPA[o[2]] : o[0] === 'garra' ? RAMPA[o[3]] : RAMPA.fisico, z = o[0] === 'garra' || o[0] === 'boca' || o[0] === 'llegada' ? 0 : 9, n = Math.round(3 + p * 5); for (const [g, col] of [[2, R[0]], [0, R[3]]] as const) for (let k = -n; k <= n; k++) { const w = (Math.abs(k) < n / 2 ? 2 : 1) + g; pt(k, -z, w, col); pt(0, k - z, w, col); } pt(0, -z, 3, R[4]); }
  }
}
