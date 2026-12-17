import { describe, it, expect } from 'vitest';
import * as CN from './ciudadesNpc';
import { IMPERIOS } from './imperios';
import { REINOS } from './reinos';

describe('ciudades de los reinos NPC', () => {
  it('cada imperio y cada reino del Confín tiene su estilo y su edificio emblemático (distintos)', () => {
    const fs = [...IMPERIOS.map((d) => d.id), ...REINOS.map((r) => 'reino:' + r.id)];
    for (const f of fs) expect(CN.ESTILOS[f], f).toBeTruthy();
    expect(new Set(fs.map((f) => CN.ESTILOS[f].firma)).size).toBe(fs.length);
  });
  it('una capital tiene castillo, muralla con puerta y torres, plaza, taberna, mercado, emblema y casas', () => {
    const t = CN.trazado('capital', 1234);
    for (const p of ['castillo', 'muralla', 'puerta', 'torre', 'plaza', 'taberna', 'mercado', 'firma'] as const) expect(t.some((x) => x.t === p), p).toBe(true);
    expect(t.filter((x) => x.t === 'casa').length).toBeGreaterThanOrEqual(10);
    expect(t.some((x) => x.t === 'puerto')).toBe(false);
    expect(JSON.stringify(CN.trazado('capital', 1234))).toBe(JSON.stringify(t)); // siempre igual
  });
  it('todo queda dentro de la muralla (salvo el puerto) y fuera del alcance de las batallas de historia (14 casillas)', () => {
    for (const r of ['capital', 'ciudad', 'aldea', 'puesto'] as const) for (let s = 1; s < 30; s++) {
      for (const p of CN.trazado(r, s * 7919, { dx: 1, dy: 0 })) {
        const R = CN.RADIO[r] || 3, lim = p.t === 'puerto' ? R + 3 : R;
        expect(Math.abs(p.x), `${r} ${p.t}`).toBeLessThanOrEqual(lim); expect(Math.abs(p.y)).toBeLessThanOrEqual(lim);
        expect(Math.hypot(p.x, p.y)).toBeLessThan(14);
      }
    }
  });
  it('las casas no se pisan con los edificios grandes ni con la calle mayor', () => {
    const t = CN.trazado('capital', 99);
    for (const c of t.filter((x) => x.t === 'casa')) {
      expect(Math.abs(c.x) < 1.2 && c.y > 1).toBe(false);
      const cas = t.find((x) => x.t === 'castillo')!;
      expect(Math.abs(c.x - cas.x) < 4 && c.y > cas.y - 5 && c.y < cas.y + 1.2).toBe(false);
    }
  });
  it('puerto sólo si hay costa; los puestos son una torre y dos casas', () => {
    expect(CN.trazado('aldea', 5, { dx: 0, dy: 1 }).some((x) => x.t === 'puerto')).toBe(true);
    expect(CN.trazado('puesto', 5).map((x) => x.t).sort()).toEqual(['casa', 'casa', 'torre']);
  });
});
