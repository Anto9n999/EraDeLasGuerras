import { describe, expect, it } from 'vitest';
import * as EA from './escenasAudiencia';
import * as EC from './escenasCastillo';
import * as H from './historias';

const pl = EC.planta();
function alcanzables() {
  const ini = EC.PUNTOS.puerta, vis = new Set<number>(), cola = [Math.floor(ini.y) * pl.w + Math.floor(ini.x)];
  while (cola.length) {
    const i = cola.pop()!; if (vis.has(i)) continue; vis.add(i);
    const x = i % pl.w, y = Math.floor(i / pl.w);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= pl.w || ny >= pl.h) continue; const j = ny * pl.w + nx; if (!EC.SOLIDOS.has(pl.t[j]) && !vis.has(j)) cola.push(j); }
  }
  return vis;
}

describe('audiencias en tu salón del trono (v0.99.138)', () => {
  it('cada gran decisión tiene escena en persona: una en el castillo de su reino y la otra en tu salón del trono', () => {
    for (const id of H.IDS) {
      const caps = H.HISTORIAS[id].caps, decis = caps.map((c, i) => (c.obj.t === 'decidir' ? i : -1)).filter((i) => i >= 0);
      const a = EA.AUDIENCIAS[id];
      expect(decis.length, id).toBe(2);
      expect(a.enCasa, id).toBe(true);
      expect(decis.includes(a.cap), id).toBe(true);
      expect(EA.audienciaDe(id, a.cap)).toBe(a);
      const otra = decis.find((d) => d !== a.cap)!;
      expect(EA.audienciaDe(id, otra)).toBeNull();
      expect(EC.escenaDe(id, otra), id).toBeTruthy();
    }
  });
  it('guiones: actores que existen, se habla con la protagonista y se acaba eligiendo', () => {
    for (const id of H.IDS) {
      const e = EA.AUDIENCIAS[id], ns = EC.nombres(e);
      expect(new Set(e.actores.map((a) => a.id)).size, id).toBe(e.actores.length);
      expect(e.guion.filter((p) => p.t === 'elige').length, id).toBe(1);
      expect(e.guion[e.guion.length - 1].t, id).toBe('elige');
      expect(e.guion.some((p) => p.t === 'habla' && p.q === 'dama'), id).toBe(true);
      for (const p of [...e.guion, ...e.tras.a, ...e.tras.b]) if ('q' in p) expect(ns.has(p.q), `${id}: ${p.q}`).toBe(true);
      expect(e.tras.a.length && e.tras.b.length, id).toBeTruthy();
      expect(e.pistas.length, id).toBe(3);
    }
  });
  it('se llega andando a cada objetivo, actor y pista', () => {
    const ok = alcanzables(), llega = (p: { x: number; y: number }) => ok.has(Math.floor(p.y) * pl.w + Math.floor(p.x));
    for (const id of H.IDS) {
      const e = EA.AUDIENCIAS[id];
      for (const p of e.guion) if (p.t === 'ir') expect(llega(EC.PUNTOS[p.a]), `${id} ir ${p.a}`).toBe(true);
      for (const a of e.actores) expect(llega(EC.PUNTOS[a.en]), `${id} actor ${a.id}`).toBe(true);
      for (const pi of e.pistas) expect(llega(EC.PUNTOS[pi.en]), `${id} pista ${pi.en}`).toBe(true);
    }
  });
});
