import { describe, expect, it } from 'vitest';
import * as EC from './escenasCastillo';
import * as ET from './escenasTaberna';
import * as H from './historias';

const pl = EC.planta('taberna'), PT = EC.puntos('taberna');
const idx = (p: { x: number; y: number }) => Math.floor(p.y) * pl.w + Math.floor(p.x);
function alcanzables() {
  const vis = new Set<number>(), cola = [idx(PT.puerta)];
  while (cola.length) {
    const i = cola.pop()!; if (vis.has(i)) continue; vis.add(i);
    const x = i % pl.w, y = Math.floor(i / pl.w);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= pl.w || ny >= pl.h) continue; const j = ny * pl.w + nx; if (!EC.SOLIDOS.has(pl.t[j]) && !vis.has(j)) cola.push(j); }
  }
  return vis;
}

describe('v0.99.133: interiores de taberna', () => {
  it('cada capítulo de incógnito (estancia) tiene su taberna, y sólo esos', () => {
    let n = 0;
    for (const id of H.IDS) H.HISTORIAS[id].caps.forEach((c, k) => { const e = ET.tabernaDe(id, k); if (c.obj.t === 'estancia') { n++; expect(e, `${id}:${k}`).toBeTruthy(); } else expect(e, `${id}:${k}`).toBeNull(); });
    expect(ET.TABERNAS.length).toBe(n);
  });
  it('guiones: actores que existen, se habla con alguien y acaban cumpliendo el capítulo', () => {
    for (const e of ET.TABERNAS) {
      const k = `${e.id}:${e.cap}`, ns = EC.nombres(e);
      expect(e.lugar, k).toBe('taberna');
      expect(e.guion[e.guion.length - 1].t, k).toBe('cumple');
      expect(e.guion.some((p) => p.t === 'elige'), k).toBe(false);
      expect(e.guion.filter((p) => p.t === 'habla').length, k).toBeGreaterThanOrEqual(2);
      for (const p of e.guion) if ('q' in p) expect(ns.has(p.q), `${k}: ${p.q}`).toBe(true);
      expect(e.pistas.length, k).toBe(3);
    }
  });
  it('se llega andando a todos los puntos, actores y pistas; nadie empieza dentro de un mueble', () => {
    const ok = alcanzables();
    for (const [n, p] of Object.entries(PT)) { expect(EC.SOLIDOS.has(pl.t[idx(p)]), `sólido ${n}`).toBe(false); expect(ok.has(idx(p)), n).toBe(true); }
    expect(pl.t[idx(PT.puerta) + pl.w]).toBe(EC.PUERTA);
    for (const e of ET.TABERNAS) for (const pi of e.pistas) expect(ok.has(idx(PT[pi.en])), `${e.id} ${pi.en}`).toBe(true);
  });
});
describe('v0.99.133: visita libre', () => {
  it('siempre tiene cinco rumores (rellena con los sueltos), sin protagonista, y acaba cumpliendo', () => {
    const e = ET.tabernaLibre('marfil', ET.nombreTaberna(123), 'Humo.', ['uno']);
    expect(e.sinDama).toBe(true);
    expect(e.guion.some((p) => p.t === 'dice' && p.x === 'uno')).toBe(true);
    expect(e.pistas.every((p) => p.x.length > 10)).toBe(true);
    expect(e.guion[e.guion.length - 1].t).toBe('cumple');
    for (const p of e.guion) if ('q' in p) expect(EC.nombres(e).has(p.q), p.q).toBe(true);
  });
});
