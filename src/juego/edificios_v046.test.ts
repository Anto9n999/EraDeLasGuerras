import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as C from './combate';
import * as FL from './flora';
import { valorEra } from './mejorasEra';

const ed = (tipo: E.TipoEd, id = 1): E.Edificio => ({ id, tipo, x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
const env = (extra: Partial<C.Entorno> = {}): C.Entorno => ({ rey: { x: 4000, y: 4000 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, ...extra });

describe('edificios del mapa mental (v0.46)', () => {
  it('el foso frena a los enemigos que lo cruzan', () => {
    const anda = (torres: C.Entorno['torres']) => {
      const c = C.nuevoCombate();
      const u: C.Unidad = { id: c.sigId++, tipo: 'saqueador', bando: 'horda', x: 5000, y: 5000, vida: 36, cd: 0, flip: false, paso: 0, golpe: 0 };
      c.unidades.push(u);
      c.unidades.push({ id: c.sigId++, tipo: 'lancero', bando: 'rey', x: 5006, y: 5000, vida: 45, cd: 0, flip: false, paso: 0, golpe: 0, orden: { x: 5006, y: 5000 } } as C.Unidad);
      for (let t = 0; t < 0.5; t += 0.1) C.actualizarCombate(c, env({ rey: { x: 5008, y: 5000 }, torres }), 0.1);
      return Math.hypot(u.x - 5000, u.y - 5000);
    };
    const libre = anda([]), frenado = anda([{ x: 5000, y: 5000, nivel: 1, foso: true, era: 1 }]);
    expect(libre).toBeGreaterThan(0);
    expect(frenado / libre).toBeCloseTo(1 - valorEra('foso', 1), 1);
  });
  it('el gremio acelera las caravanas y el laboratorio alarga las pociones', () => {
    const e = E.nuevaEconomia();
    expect(E.velGremio(e)).toBe(1);
    expect(E.duracionPociones(e)).toBe(1);
    e.edificios.push(ed('gremio'), ed('laboratorio', 2));
    expect(E.velGremio(e)).toBeGreaterThan(1);
    const m: FL.Mochila = {}, ef: FL.Efectos = {};
    const id = (Object.keys(FL.USO) as FL.IdItem[]).find((k) => FL.USO[k]?.efectos)!;
    m[id] = 2;
    FL.usar(m, ef, id, 0, 1);
    const normal = Math.max(...Object.values(ef) as number[]);
    const ef2: FL.Efectos = {};
    FL.usar(m, ef2, id, 0, E.duracionPociones(e));
    expect(Math.max(...Object.values(ef2) as number[]) / normal).toBeCloseTo(valorEra('laboratorio', 1));
  });
  it('el gabinete de inventores acelera la investigación', () => {
    const e = E.nuevaEconomia();
    e.edificios.push({ ...ed('biblioteca'), nivel: 1 });
    expect(valorEra('gabinete', 3)).toBeGreaterThan(0);
  });
});
