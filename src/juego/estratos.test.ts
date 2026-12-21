import { describe, it, expect } from 'vitest';
import * as ES from './estratos';
const base: ES.Foto = { felicidad: 60, lujos: 0, conciencia: 0, paro: 0, hambre: false, infantil: false, esclavos: 0, servicios: 0.5, presuMedio: 1, vocacion: null, mansiones: 1 };
describe('clases sociales', () => {
  it('cada clase se enfada por cosas distintas', () => {
    expect(ES.animo('ricos', { ...base, lujos: 3 })).toBeGreaterThan(ES.animo('ricos', base));
    expect(ES.animo('obreros', { ...base, paro: 0.3, hambre: true })).toBeLessThan(ES.UMBRAL_HUELGA + 10);
    expect(ES.animo('media', { ...base, servicios: 1 })).toBeGreaterThan(ES.animo('media', { ...base, servicios: 0, presuMedio: 0.6 }));
    expect(ES.animo('obreros', { ...base, conciencia: 50 })).toBeGreaterThan(ES.animo('ricos', { ...base, conciencia: 70 }) - 20);
  });
  it('huelga solo si los trabajadores pesan y están muy enfadados', () => {
    const p = { ricos: 0.1, media: 0.3, obreros: 0.6 };
    expect(ES.efectos({ ricos: 50, media: 50, obreros: 10 }, p).huelga).toBe(true);
    expect(ES.efectos({ ricos: 50, media: 50, obreros: 10 }, { ...p, obreros: 0.1 }).huelga).toBe(false);
    expect(ES.efectos({ ricos: 20, media: 20, obreros: 80 }, p)).toEqual({ oro: -0.08, prod: 0.04, animo: -3, huelga: false });
    expect(ES.frase('ricos', 90)).toContain('Brindemos');
  });
});
