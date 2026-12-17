import { describe, expect, it } from 'vitest';
import * as V from './villanos';
import { HISTORIAS, IDS } from './historias';
import { DEFU } from './combate';

describe('villanos en persona (v0.99.141)', () => {
  it('cada villano está en una batalla de su historia y es una tropa que existe', () => {
    let n = 0;
    for (const id of IDS) {
      const v = V.VILLANOS[id]; if (!v) continue; n++;
      const o = HISTORIAS[id].caps[v.cap].obj;
      expect(['batalla', 'asalto'].includes(o.t), id).toBe(true);
      expect(DEFU[v.tipo], `${id}: ${v.tipo}`).toBeTruthy();
      expect(v.fuerza).toBeGreaterThan(1);
      expect(v.entra.length && v.cae.length).toBeTruthy();
      for (const x of V.villanosDe(id)) { const ox = HISTORIAS[id].caps[x.cap].obj; expect(['batalla', 'asalto'].includes(ox.t), id + x.nombre).toBe(true); expect(DEFU[x.tipo]).toBeTruthy(); }
    }
    expect(n).toBe(IDS.length);
  });
  it('Legión tiene batalla final con el Legado', () => {
    const v = V.villanosDe('legion')[1]; expect(HISTORIAS.legion.caps[v.cap].obj.t).toBe('batalla');
    expect(V.villanoAhora('legion', v.cap, 2)).toBe(v); expect(V.villanoAhora('legion', v.cap, 0)).toBeNull();
  });
  it('sólo sale en la última oleada de su capítulo', () => {
    const v = V.VILLANOS.marfil!, ol = (HISTORIAS.marfil.caps[v.cap].obj as { oleadas: number }).oleadas;
    expect(V.villanoAhora('marfil', v.cap, ol - 1)).toBe(v);
    expect(V.villanoAhora('marfil', v.cap, 0)).toBeNull();
    expect(V.villanoAhora('marfil', v.cap - 1, ol - 1)).toBeNull();
    expect(V.villanoAhora(null, 0, 0)).toBeNull();
  });
});
