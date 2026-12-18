import { describe, it, expect } from 'vitest';
import * as IC from './iconos';

describe('v0.99.6 iconos propios en pixel art', () => {
  it('cada icono es de 12×12 y solo usa colores de la paleta', () => {
    for (const [n, arte] of Object.entries(IC._ARTE)) {
      expect(arte.length, n).toBe(12);
      for (const fila of arte) {
        expect(fila.length, `${n}: «${fila}»`).toBe(12);
        for (const ch of fila) expect(ch === '.' || ch in IC._PAL, `${n}: ${ch}`).toBe(true);
      }
    }
  });
  it('todos los emojis llevan a un icono que existe', () => {
    for (const [e, n] of Object.entries(IC._DE_EMOJI)) expect(IC._ARTE[n], e).toBeTruthy();
    expect(Object.keys(IC._ARTE).length).toBeGreaterThanOrEqual(60);
  });
  it('detecta los emojis en un texto', () => {
    expect(IC.tieneEmoji('🔥 ¡Incendio!')).toBe(true);
    expect(IC.tieneEmoji('⚔️ Horda')).toBe(true);
    expect(IC.tieneEmoji('sin nada')).toBe(false);
  });
});
describe('v0.99.264: sin emoticonos', () => {
  it('quita los emojis sin icono propio y deja los símbolos normales', async () => {
    const IC = await import('./iconos');
    expect(IC.quitarEmojis('🐉 Gran Caldera 😡')).toBe('Gran Caldera ');
    expect(IC.quitarEmojis('★★☆ · 50 % © ok')).toBe('★★☆ · 50 % © ok');
    const con = IC.EMOJIS[0];
    expect(IC.quitarSueltos(`${con} sí 🫠 no`)).toBe(`${con} sí no`);
  });
});
