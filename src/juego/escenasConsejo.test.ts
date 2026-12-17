import { describe, expect, it } from 'vitest';
import * as EC from './escenasCastillo';
import * as ECO from './escenasConsejo';
import * as H from './historias';

describe('v0.99.134: sala del consejo (operaciones secretas)', () => {
  it('hay operación en varias historias y su escena es válida: actores, informes alcanzables y acaba dando la orden', () => {
    let n = 0;
    for (const id of H.IDS) H.HISTORIAS[id].caps.forEach((c, k) => {
      if (c.obj.t !== 'operacion') return; n++;
      const e = ECO.consejoDe(id, k, c.obj, c.texto, 'X', 0.5, ['Aduana']);
      expect(e.sinDama).toBe(true);
      expect(e.guion[e.guion.length - 1].t).toBe('cumple');
      for (const p of e.guion) if ('q' in p) expect(EC.nombres(e).has(p.q), p.q).toBe(true);
      const pl = EC.planta('castillo');
      for (const pi of e.pistas) expect(EC.SOLIDOS.has(pl.t[Math.floor(EC.PUNTOS[pi.en].y) * pl.w + Math.floor(EC.PUNTOS[pi.en].x)])).toBe(false);
    });
    expect(n).toBeGreaterThanOrEqual(5);
  });
  it('los informes suben la probabilidad, con tope', () => {
    const s = H.nuevasHistorias(); const id = H.IDS.find((i) => H.HISTORIAS[i].caps.some((c) => c.obj.t === 'operacion'))!;
    s.activa = id; s.prog[id] = { cap: H.HISTORIAS[id].caps.findIndex((c) => c.obj.t === 'operacion'), t: 0, base: { hordas: 0, abatidos: 0 }, marcas: [], fin: false, ola: 0, golpes: 0, intento: 0 } as unknown as H.Prog;
    const c = { rec: { oro: 9999, madera: 9999, hierro: 9999, piedra: 9999, comida: 9999, eter: 9999, acero: 9999, carbon: 9999, laton: 9999, cobre: 9999 } } as unknown as H.Ctx;
    expect(H.lanzarOperacion(s, c, 0.9).no).toBeUndefined();
    expect(s.prog[id]!.opExtra).toBe(0.15);
  });
});
