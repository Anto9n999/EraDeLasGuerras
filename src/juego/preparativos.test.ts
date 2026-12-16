import { describe, it, expect } from 'vitest';
import * as PR from './preparativos';

describe('preparativos de defensa', () => {
  it('se compran entre hordas, se gastan en la siguiente y requieren era y murallas', () => {
    const e = PR.nuevo();
    expect(PR.motivoNo(e, 'canon_vapor', 2, false, true)).toMatch(/era 3/);
    expect(PR.motivoNo(e, 'aceite', 2, false, false)).toMatch(/murallas/);
    expect(PR.motivoNo(e, 'estacas', 1, true, false)).toMatch(/horda/);
    expect(PR.motivoNo(e, 'estacas', 1, false, false)).toBeNull();
    PR.comprar(e, 'estacas'); PR.comprar(e, 'estacas');
    expect(e.listos).toEqual(['estacas']);
    expect(PR.motivoNo(e, 'estacas', 1, false, false)).toMatch(/listo/);
    expect(PR.empezar(e)).toEqual(['estacas']);
    expect(PR.activo(e, 'estacas')).toBe(true);
    expect(e.listos).toEqual([]);
    PR.acabar(e);
    expect(PR.activo(e, 'estacas')).toBe(false);
    expect(PR.ESTACAS_DANO(3)).toBeGreaterThan(PR.ESTACAS_DANO(1));
  });
});
