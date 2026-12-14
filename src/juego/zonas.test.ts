import { describe, it, expect } from 'vitest';
import * as Z from './zonas';

const b = (u: string) => (u === 'a' || u === 'b' ? 'alianza1' : u);
describe('zonas en disputa', () => {
  it('agrupa pasos por comarca y da el control a la mayoría aliada', () => {
    const zs = Z.control([{ clave: 'paso:0,0', dueno: 'a' }, { clave: 'paso:1,2', dueno: 'b' }, { clave: 'paso:3,3', dueno: 'c' }, { clave: 'paso:4,0', dueno: 'c' }], b);
    const z = zs.get('0,0')!;
    expect(z.bando).toBe('alianza1');
    expect(z.total).toBe(3);
    expect(Z.multRenta('paso:0,0', 'a', zs, b)).toBe(Z.MULT_RENTA);
    expect(Z.multRenta('paso:3,3', 'c', zs, b)).toBe(1);
    // un solo paso no basta para controlar
    expect(zs.get('1,0')!.bando).toBeNull();
  });
  it('empate = comarca en disputa', () => {
    const zs = Z.control([{ clave: 'paso:0,0,isla', dueno: 'a' }, { clave: 'paso:1,1', dueno: 'c' }], b);
    expect(zs.get('0,0')!.disputa).toBe(true);
    expect(zs.get('0,0')!.bando).toBeNull();
    expect(Z.nombreZona('0,0')).toMatch(/^Comarca de /);
  });
});
