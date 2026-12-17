import { describe, expect, it } from 'vitest';
import * as CN from './ciudadesNpc';

const FACC = Object.keys(CN.ESTILOS);
/** Mar al este a partir de x ≥ 13. */
const costaEste: CN.Terreno = (x) => (x >= 13 ? 'agua' : 'tierra');
const cuenta = (c: CN.Ciudad, t: CN.TipoPieza) => c.piezas.filter((p) => p.t === t).length;

describe('ciudades de los reinos NPC', () => {
  it('cada reino tiene estilo, emblema único y trazado propio', () => {
    expect(FACC.length).toBe(14);
    expect(new Set(FACC.map((f) => CN.ESTILOS[f].firma)).size).toBe(14);
    for (const f of FACC) expect(CN.TRAZAS[f], f).toBeTruthy();
    expect(new Set(FACC.map((f) => CN.TRAZAS[f][0])).size).toBe(5);
    expect(new Set(FACC.map((f) => CN.TRAZAS[f][1])).size).toBe(5);
  });
  it('una capital tiene castillo, plaza, taberna, mercado, emblema, puertas, calles y muchas casas', () => {
    for (const f of FACC) {
      const c = CN.ciudad('capital', 12345, f);
      expect(cuenta(c, 'castillo'), f).toBe(1);
      for (const t of ['plaza', 'taberna', 'mercado', 'firma'] as CN.TipoPieza[]) expect(cuenta(c, t), `${f} ${t}`).toBe(1);
      expect(cuenta(c, 'casa'), f).toBeGreaterThanOrEqual(20);
      expect(cuenta(c, 'torre'), f).toBeGreaterThanOrEqual(6);
      expect(c.suelo.filter((b) => b.s === 'calle').length, f).toBeGreaterThan(40);
      expect(cuenta(c, 'puerto'), f).toBe(0);
    }
  });
  it('las piezas caben en la ciudad y los edificios no se pisan', () => {
    for (const f of FACC) for (const rango of ['capital', 'ciudad', 'aldea'] as CN.Rango[]) {
      const c = CN.ciudad(rango, 777, f), lim = c.R + 10;
      for (const p of c.piezas) { expect(Math.abs(p.x), `${f} ${rango}`).toBeLessThanOrEqual(lim); expect(Math.abs(p.y), `${f} ${rango}`).toBeLessThanOrEqual(lim); }
      const casas = c.piezas.filter((p) => p.t === 'casa');
      for (let i = 0; i < casas.length; i++) for (let j = i + 1; j < casas.length; j++) expect(Math.abs(casas[i].x - casas[j].x) >= (casas[i].v === 4 || casas[j].v === 4 ? 1 : 2) || Math.abs(casas[i].y - casas[j].y) >= 2, `${f} ${rango} casas`).toBe(true);
    }
  });
  it('variedad: trazados distintos dan calles distintas', () => {
    const firma = (f: string) => CN.ciudad('capital', 99, f).suelo.filter((b) => b.s === 'calle').map((b) => `${b.x},${b.y}`).sort().join(';');
    expect(new Set(['marfil', 'ceniza', 'jade', 'sal', 'vapor'].map(firma)).size).toBe(5);
  });
  it('puerto con muelles y barcos sólo en la costa, y la muralla no se mete en el agua', () => {
    for (const f of FACC) {
      const c = CN.ciudad('ciudad', 4242, f, costaEste);
      expect(c.costa, f).toBe(true);
      expect(c.suelo.some((b) => b.s === 'muelle'), f).toBe(true);
      expect(c.suelo.filter((b) => b.s === 'muelle').every((b) => b.x >= 13), f).toBe(true);
      for (const p of c.piezas) if (p.t === 'muralla' || p.t === 'torre' || p.t === 'casa') expect(Math.floor(p.x), `${f} ${p.t}`).toBeLessThan(13);
    }
  });
  it('la muralla rodea las montañas', () => {
    const roca: CN.Terreno = (x, y) => (x > 3 && y < -2 ? 'roca' : 'tierra');
    const c = CN.ciudad('capital', 5, 'marfil', roca);
    for (const p of c.piezas) if (p.t !== 'barco') expect(Math.floor(p.x) > 3 && Math.floor(p.y - 1) < -2, `${p.t} ${p.x},${p.y}`).toBe(false);
  });
  it('un puesto es una torre con dos casas', () => {
    const c = CN.ciudad('puesto', 1, 'sal');
    expect(c.piezas.map((p) => p.t).sort()).toEqual(['casa', 'casa', 'torre']);
  });
});
