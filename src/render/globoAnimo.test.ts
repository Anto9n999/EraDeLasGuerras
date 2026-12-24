import { expect, it } from 'vitest';
import { SIGNOS } from './globoAnimo';
it('los cuatro signos son de 11x11 y solo usan sus cuatro tonos', () => { for (const [k, f] of Object.entries(SIGNOS)) { expect(f.length, k).toBe(11); for (const l of f) expect(l, k).toMatch(/^[.oscb]{11}$/); } });
