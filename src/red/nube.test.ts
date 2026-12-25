import { describe, expect, it } from 'vitest';
import { pideSinRed } from './nube';

describe('?sinred (pruebas sin tocar el servidor real)', () => {
  it('apaga la nube solo en el ordenador de desarrollo', () => {
    expect(pideSinRed('localhost', '?sinred')).toBe(true);
    expect(pideSinRed('127.0.0.1', '?modo=x&sinred=1')).toBe(true);
    expect(pideSinRed('localhost', '')).toBe(false);
    expect(pideSinRed('anto9n999.github.io', '?sinred')).toBe(false);
  });
});
