import { describe, expect, it } from 'vitest';
import * as EC from './escenasCastillo';
import * as EL from './escenasLugares';
import * as H from './historias';

function alcanzables(l: EC.Lugar) {
  const pl = EC.planta(l), PT = EC.puntos(l), idx = (p: { x: number; y: number }) => Math.floor(p.y) * pl.w + Math.floor(p.x);
  const vis = new Set<number>(), cola = [idx(PT.puerta)];
  while (cola.length) {
    const i = cola.pop()!; if (vis.has(i)) continue; vis.add(i);
    const x = i % pl.w, y = Math.floor(i / pl.w);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= pl.w || ny >= pl.h) continue; const j = ny * pl.w + nx; if (!EC.SOLIDOS.has(pl.t[j]) && !vis.has(j)) cola.push(j); }
  }
  return { pl, PT, idx, vis };
}
/** Historia puesta en el primer capítulo de ese tipo. */
function en(t: string) {
  for (const id of H.IDS) { const k = H.HISTORIAS[id].caps.findIndex((c) => c.obj.t === t); if (k >= 0) return { id, k, s: H.normalizarHistorias({ prog: { [id]: { cap: k } as H.Prog }, activa: id }) }; }
  throw new Error(t);
}

describe('v0.99.135: tienda de campaña, almacén y templo', () => {
  it('en cada interior se llega andando desde la puerta a todos los puntos, y la puerta está justo debajo de la entrada', () => {
    for (const l of ['castillo', 'taberna', 'tienda', 'almacen', 'templo'] as EC.Lugar[]) {
      const { pl, PT, idx, vis } = alcanzables(l);
      expect(pl.t[(Math.floor(PT.puerta.y) + 1) * pl.w + Math.floor(PT.puerta.x)], `${l} puerta`).toBe(EC.PUERTA);
      for (const [n, p] of Object.entries(PT)) { if (l === 'castillo' && n === 'trono') continue; // el Rey se sienta en el trono
        expect(EC.SOLIDOS.has(pl.t[idx(p)]), `${l} sólido ${n}`).toBe(false); expect(vis.has(idx(p)), `${l} ${n}`).toBe(true); }
      for (const [x, y] of EC.VENTANAS[l]) expect(pl.t[y * pl.w + x], `${l} ventana`).toBe(EC.VENTANA);
    }
  });
  it('las escenas sólo usan actores que existen y acaban cumpliendo', () => {
    const es = [EL.tiendaDe('marfil', 0, { nombre: 'Fuerte', reino: 'X', oleadas: 2, tropas: ['Lancero'], solo: false }, 0),
      EL.almacenDe('marfil', 0, 'X', '100 oro', null, true), EL.almacenDe('marfil', 0, 'X', '100 oro', '50 oro', false),
      EL.temploDe('marfil', 0, 'X', 10, 40, 5), EL.temploLibre('marfil', 'Templo', 'X', true, []), ...H.IDS.map((id) => EL.bodaDe(id, 'Ciudad', 'Dama'))];
    for (const e of es) {
      const n = EC.nombres(e);
      for (const p of e.guion) if ('q' in p) expect(n.has(p.q), `${e.sala}: ${p.q}`).toBe(true);
      expect(e.guion[e.guion.length - 1].t).toBe('cumple');
      expect(e.pistas.length).toBeGreaterThan(1);
      expect(new Set(e.pistas.map((p) => p.en)).size).toBe(e.pistas.length);
      for (const p of e.pistas) expect(e.actores.some((a) => a.en === p.en), `${e.sala}: pista ${p.en} encima de un actor`).toBe(false);
    }
  });
  it('el plan de batalla de la tienda debilita al enemigo (máx. 15 %), sólo en ese capítulo, y se guarda', () => {
    const { s, id } = en('batalla'), m0 = H.batallaActiva(s)!.mult;
    expect(H.planear(s, 2)).toBe(true);
    expect(H.batallaActiva(s)!.mult).toBeCloseTo(m0 * 0.9);
    H.planear(s, 9); expect(H.planBatalla(s)).toBeCloseTo(H.PLAN_MAX);
    H.planear(s, 0); expect(H.planBatalla(s)).toBeCloseTo(H.PLAN_MAX); // repetir no empeora
    const s2 = H.normalizarHistorias(JSON.parse(JSON.stringify(s)));
    expect(H.planBatalla(s2)).toBeCloseTo(H.PLAN_MAX);
    s2.prog[id]!.cap++; expect(H.planBatalla(s2)).toBe(0);
    const { s: s3 } = en('rel'); expect(H.planear(s3, 3)).toBe(false);
  });
  it('la ofrenda del templo vale una vez por capítulo de relación', () => {
    const { s, id } = en('rel');
    expect(H.puedeOfrenda(s)).toBe(true); expect(H.hacerOfrenda(s)).toBe(true);
    expect(H.puedeOfrenda(s)).toBe(false); expect(H.hacerOfrenda(s)).toBe(false);
    const s2 = H.normalizarHistorias(JSON.parse(JSON.stringify(s))); expect(H.puedeOfrenda(s2)).toBe(false);
    s2.prog[id]!.cap++; s2.prog[id]!.ofrenda = 0;
    const { s: b } = en('batalla'); expect(H.puedeOfrenda(b)).toBe(false);
  });
  it('H019: en la boda hay gente en los bancos y flores, sin tapar el pasillo', () => {
    const e = EL.bodaDe(H.IDS[0], 'C', 'D'), pl = EC.planta('templo'); expect(e.publico!.length).toBeGreaterThan(15); expect(e.flores!.length).toBeGreaterThan(5);
    for (const q of e.publico!) expect(pl.t[Math.floor(q.y) * pl.w + Math.floor(q.x)]).toBe(EC.BANCO); for (const q of [...e.publico!, ...e.flores!]) expect(Math.floor(q.x)).not.toBe(9);
  });
  it('v0.99.143: cada protagonista tiene sus votos de boda y la boda va por puntos alcanzables', () => {
    const { PT, idx, vis } = alcanzables('templo');
    for (const id of H.IDS) {
      expect(EL.VOTOS[id].length, id).toBeGreaterThan(20);
      const e = EL.bodaDe(id, 'C', 'D');
      for (const p of e.guion) if (p.t === 'ir' || p.t === 'mueve') expect(vis.has(idx(PT[p.a])), `${id} ${p.a}`).toBe(true);
      expect(e.guion.some((p) => p.t === 'dice' && p.x === EL.VOTOS[id])).toBe(true);
    }
  });
});
