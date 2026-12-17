import { describe, it, expect } from 'vitest';
import * as PN from './panteonesNorte';
import { ORDEN_HIELO, MAT_HIELO } from './reinosHielo';

describe('panteones del norte', () => {
  it('uno por reino, en grupo (varios dioses) y con ofrenda de SUS materiales', () => {
    for (const id of ORDEN_HIELO) {
      const p = PN.PANTEONES[id];
      expect(p.miembros.length).toBeGreaterThanOrEqual(3);
      for (const m of PN.materialesOfrenda(id)) expect(MAT_HIELO[id]).toContain(m);
    }
  });
  it('sin nombres de dioses reales', () => {
    const reales = /\b(odin|thor|loki|freya|frigg|zeus|hera|ares|apolo|ra|anubis|tyr|baldur|heimdall|skadi|njord)\b/i;
    for (const id of ORDEN_HIELO) { const p = PN.PANTEONES[id]; expect(reales.test(p.nombre + p.desc + p.miembros.map((m) => m.titulo).join(' '))).toBe(false); }
  });
  it('la bendición se paga con ofrendas y se pausa sin castigo si faltan', () => {
    const s: PN.Santuario = { panteon: 'mamut' };
    expect(PN.bendice(s, 0)).toBe(false);
    expect(PN.renovar(s, 0, () => false)).toBe(null);
    const h = PN.renovar(s, 0, () => true)!; s.hasta = h;
    expect(PN.bendice(s, 1000)).toBe(true);
    expect(PN.efectos([s], 1000).colonias).toBe(0.5);
    expect(PN.efectos([s, { ...s }], 1000).colonias).toBe(0.5); // no suma dos veces
    expect(PN.efectos([s], h + 1)).toEqual({ consumo: 0, colonias: 0, prod: 0, ataque: 0 });
  });
});
