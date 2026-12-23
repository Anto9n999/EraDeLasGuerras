import { describe, it, expect } from 'vitest';
import * as H from './hogueras';

const base: H.Situacion = { quietoS: 4, madera: 10, distCiudad: 60, vida: 50, vidaMax: 100, noche: false, enAgua: false, x: 0, y: 0 };
describe('hogueras de campamento', () => {
  it('se enciende si está quieto, herido y lejos', () => { expect(H.motivoNo(base, [])).toBeNull(); });
  it('no se enciende en los casos que no toca', () => {
    expect(H.motivoNo({ ...base, quietoS: 1 }, [])).toBe('se mueve');
    expect(H.motivoNo({ ...base, distCiudad: 5 }, [])).toBe('cerca de la ciudad');
    expect(H.motivoNo({ ...base, madera: 1 }, [])).toBe('sin madera');
    expect(H.motivoNo({ ...base, vida: 100 }, [])).toBe('no lo necesita');
    expect(H.motivoNo({ ...base, vida: 100, noche: true }, [])).toBeNull();
    expect(H.motivoNo(base, [{ x: 3, y: 0, t: 50 }])).toBe('ya hay una cerca');
    expect(H.motivoNo({ ...base, enAgua: true }, [])).toBe('agua');
    expect(H.motivoNo({ ...base, bajoTecho: true }, [])).toBe('dentro de casa');
    expect(H.motivoNo({ ...base, peligro: true }, [])).toBe('hay enemigos cerca');
  });
  it('cura cerca, nada lejos, y se apaga con el tiempo', () => {
    const h = [{ x: 0, y: 0, t: 10 }];
    expect(H.cura(h, 1, 1, 100, 2)).toBeCloseTo(5);
    expect(H.cura(h, 9, 0, 100, 2)).toBe(0);
    expect(H.tick(h, 11)).toHaveLength(0);
  });
});
