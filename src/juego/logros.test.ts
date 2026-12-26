import { describe, it, expect } from 'vitest';
import * as LG from './logros';

const base = (): LG.Stats => ({ hordas: 0, campamentos: 0, capturas: 0, crias: 0, abatidos: 0, jefes: 0, ruinas: 0, tesoros: 0, pasos: 0, nivelRey: 1, era: 1, reliquias: 0, edificios: 0, poblacion: 6, maravillas: 0, viajes: 0, esposas: 0, generacion: 1, mazmorras: 0, historias: 0, clanes: 0, coronado: false, victoria: false });

describe('logros y temporadas (v0.28)', () => {
  it('los logros se cumplen una sola vez', () => {
    const s = base();
    expect(LG.nuevosLogros(s, [])).toEqual([]);
    s.hordas = 1; s.abatidos = 150;
    const n = LG.nuevosLogros(s, []);
    expect(n).toContain('primera_horda');
    expect(n).toContain('cien');
    expect(LG.nuevosLogros(s, n)).toEqual([]);
  });
  it('H510: cada logro nuevo se da justo al cumplirlo, y Metrópoli pide 500 vecinos', () => {
    const casos: [string, Partial<LG.Stats>, Partial<LG.Stats>][] = [['metropoli', { poblacion: 499 }, { poblacion: 500 }], ['industrial', { era: 3 }, { era: 4 }], ['boda', { esposas: 0 }, { esposas: 1 }], ['relevo', { generacion: 1 }, { generacion: 2 }],
      ['mazmorras', { mazmorras: 4 }, { mazmorras: 5 }], ['cuentista', { historias: 0 }, { historias: 1 }], ['rompeclanes', { clanes: 2 }, { clanes: 3 }], ['emperador', {}, { coronado: true }], ['victoria', {}, { victoria: true }]];
    for (const [id, no, si] of casos) { expect(LG.LOGROS[id].cumple({ ...base(), ...no }), id).toBe(false); expect(LG.LOGROS[id].cumple({ ...base(), ...si }), id).toBe(true); }
  });
  it('temporadas de 14 días', () => {
    expect(LG.temporadaDe(LG.INICIO_TEMPORADAS + 1)).toBe(1);
    expect(LG.temporadaDe(LG.INICIO_TEMPORADAS + LG.DURACION_TEMPORADA + 1)).toBe(2);
    expect(LG.finTemporada(1)).toBe(LG.INICIO_TEMPORADAS + LG.DURACION_TEMPORADA);
    expect(LG.temporadaDe(0)).toBe(1);
  });
  it('clasificación por alianzas: suma de miembros', () => {
    const r = LG.rankingAlianzas([{ uid: 'a', puntos: 10 }, { uid: 'b', puntos: 5 }, { uid: 'c', puntos: 50 }], [{ uid: 'a', alianza: 1 }, { uid: 'b', alianza: 1 }, { uid: 'c', alianza: 2 }], new Map([[1, 'Uno'], [2, 'Dos']]));
    expect(r).toEqual([{ id: 2, nombre: 'Dos', puntos: 50 }, { id: 1, nombre: 'Uno', puntos: 15 }]);
  });
});
