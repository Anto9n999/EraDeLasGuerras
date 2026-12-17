import { describe, expect, it } from 'vitest';
import * as EC from './escenasCastillo';
import * as H from './historias';

const pl = EC.planta();
const casilla = (p: { x: number; y: number }) => pl.t[Math.floor(p.y) * pl.w + Math.floor(p.x)];
/** Casillas alcanzables andando desde la puerta. */
function alcanzables() {
  const ini = EC.PUNTOS.puerta, vis = new Set<number>(), cola = [Math.floor(ini.y) * pl.w + Math.floor(ini.x)];
  while (cola.length) {
    const i = cola.pop()!; if (vis.has(i)) continue; vis.add(i);
    const x = i % pl.w, y = Math.floor(i / pl.w);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= pl.w || ny >= pl.h) continue; const j = ny * pl.w + nx; if (!EC.SOLIDOS.has(pl.t[j]) && !vis.has(j)) cola.push(j); }
  }
  return vis;
}

describe('interiores de castillo', () => {
  it('cada historia tiene su escena, en un capítulo de decisión', () => {
    for (const id of H.IDS) {
      const e = EC.ESCENAS[id], cap = H.HISTORIAS[id].caps[e.cap];
      expect(cap, id).toBeTruthy();
      expect(cap.obj.t, `${id}:${e.cap}`).toBe('decidir');
      expect(EC.escenaDe(id, e.cap)).toBe(e);
      expect(EC.escenaDe(id, e.cap - 1)).toBeNull();
    }
  });
  it('los guiones sólo nombran actores que existen y acaban eligiendo', () => {
    for (const id of H.IDS) {
      const e = EC.ESCENAS[id], ns = EC.nombres(e);
      expect(new Set(e.actores.map((a) => a.id)).size, id).toBe(e.actores.length);
      expect(e.guion.filter((p) => p.t === 'elige').length, id).toBe(1);
      expect(e.guion[e.guion.length - 1].t, id).toBe('elige');
      expect(e.guion.some((p) => p.t === 'habla'), id).toBe(true);
      for (const p of [...e.guion, ...e.tras.a, ...e.tras.b]) if ('q' in p) expect(ns.has(p.q), `${id}: ${p.q}`).toBe(true);
      expect(e.tras.a.length && e.tras.b.length, id).toBeTruthy();
      expect(e.pistas.length, id).toBe(3);
    }
  });
  it('se puede llegar andando a todos los objetivos y pistas', () => {
    const ok = alcanzables();
    const llega = (p: { x: number; y: number }) => ok.has(Math.floor(p.y) * pl.w + Math.floor(p.x));
    for (const [n, p] of Object.entries(EC.PUNTOS)) if (!['trono', 'g3', 'g4'].includes(n)) expect(llega(p), n).toBe(true);
    for (const id of H.IDS) {
      const e = EC.ESCENAS[id];
      for (const p of e.guion) if (p.t === 'ir') expect(llega(EC.PUNTOS[p.a]), `${id} ir ${p.a}`).toBe(true);
      for (const pi of e.pistas) expect(llega(EC.PUNTOS[pi.en]), `${id} pista ${pi.en}`).toBe(true);
    }
    expect(casilla(EC.PUNTOS.trono)).toBe(EC.TRONO);
  });
  it('decidir en persona da algo más de relación (con tope por pistas)', () => {
    expect(EC.relExtra(0)).toBe(EC.REL_PRESENCIA);
    expect(EC.relExtra(9)).toBe(EC.REL_PRESENCIA + 3);
  });
});
