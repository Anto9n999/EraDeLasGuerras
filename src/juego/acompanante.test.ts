import { describe, expect, it } from 'vitest';
import * as AC from './acompanante';
import { IDS } from './historias';

describe('la protagonista te acompaña (v0.99.140)', () => {
  it('cada historia tiene frases para todo', () => {
    for (const id of IDS) {
      const f = AC.FRASES[id];
      expect(f.charla.length, id).toBeGreaterThanOrEqual(5);
      for (const k of ['llegar', 'ola', 'herido', 'capitulo', 'horda', 'noche'] as const) expect(f[k].length, `${id}.${k}`).toBeGreaterThan(3);
    }
  });
  it('sigue al Rey por detrás y aparece a su lado si se queda muy lejos', () => {
    const c = AC.nueva(0, 0);
    for (let i = 0; i < 200; i++) AC.seguir(c, 5, 5, 0, 3, 0.05);
    expect(Math.hypot(c.x - 5, c.y - 5)).toBeLessThan(2);
    expect(c.y).toBeLessThan(5); // mira hacia abajo: ella va detrás (arriba)
    AC.seguir(c, 100, 100, 2, 3, 0.05);
    expect(Math.hypot(c.x - 100, c.y - 100)).toBeLessThan(2);
  });
  it('no pisa casillas imposibles si puede evitarlo', () => {
    const c = AC.nueva(10, 10);
    for (let i = 0; i < 100; i++) AC.seguir(c, 10, 10, 0, 3, 0.05, (x, y) => y >= 10);
    expect(c.y).toBeGreaterThanOrEqual(10);
  });
  it('habla con calma: la charla espera, los avisos tienen su propia espera, el capítulo siempre se dice', () => {
    const c = AC.nueva(0, 0); c.tCharla = 0;
    expect(AC.decir(c, 'marfil', 'charla', 0, 0.1)).toBeTruthy();
    AC.tick(c, 10, 10);
    expect(AC.decir(c, 'marfil', 'charla', 10, 0.1)).toBeNull();
    expect(AC.decir(c, 'marfil', 'herido', 10)).toBe(AC.FRASES.marfil.herido);
    expect(AC.decir(c, 'marfil', 'ola', 11)).toBeNull();
    expect(AC.decir(c, 'marfil', 'capitulo', 12)).toBe(AC.FRASES.marfil.capitulo);
    AC.tick(c, AC.ESPERA_CHARLA, 200);
    expect(c.texto).toBeNull();
  });
  it('no repite la misma frase dos veces seguidas', () => {
    const c = AC.nueva(0, 0); c.tCharla = 0;
    const a = AC.decir(c, 'jade', 'charla', 0, 0.1); AC.tick(c, 1000, 1000);
    const b = AC.decir(c, 'jade', 'charla', 1000, 0.1);
    expect(a).not.toBe(b);
  });
});
