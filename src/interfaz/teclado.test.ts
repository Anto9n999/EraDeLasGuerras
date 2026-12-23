import { describe, expect, it } from 'vitest';
import { campoTapado } from './teclado';
describe('teclado del móvil', () => {
  it('sabe si el campo queda debajo del teclado', () => {
    expect(campoTapado(244, 284, 170)).toBe(true);
    expect(campoTapado(48, 88, 170)).toBe(false);
    expect(campoTapado(-10, 30, 170)).toBe(true);
    expect(campoTapado(244, 284, 170, 130)).toBe(false);
  });
});
