import { describe, it, expect } from 'vitest';
import * as VM from './viveresMar';
describe('víveres en el mar', () => {
  it('los barcos grandes aguantan 24 h; sin ellos, 6 h', () => {
    expect(VM.esGrande('transporte')).toBe(true);
    expect(VM.esGrande('patrulla')).toBe(false);
    expect(VM.capacidadMar(['patrulla', 'acorazado'])).toBe(24 * 3600);
    expect(VM.capacidadMar(['corbeta'])).toBe(6 * 3600);
  });
  it('sin víveres aguantan 1 h y luego mueren; el puerto avanzado rellena', () => {
    const tr = { viv: 10, hambre: 0 };
    expect(VM.actualizarMar(tr, 10, 100, false)).toBe(0);
    expect(VM.actualizarMar(tr, 3600, 100, false)).toBe(0);
    expect(VM.actualizarMar(tr, 120, 100, false)).toBe(2);
    VM.actualizarMar(tr, 1, 100, true);
    expect(tr).toEqual({ viv: 100, hambre: 0 });
    expect(VM.comidaLlenar(0, 3600, 10)).toBe(10);
  });
});
