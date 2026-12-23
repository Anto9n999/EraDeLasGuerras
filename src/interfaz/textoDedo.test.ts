import { describe, expect, it } from 'vitest';
import { textoDedo as d } from './textoDedo';
describe('textos con el dedo', () => {
  it('quita las teclas entre paréntesis y al final de los botones', () => {
    expect(d('Cerrar · Esc')).toBe('Cerrar'); expect(d('Cerrar · N')).toBe('Cerrar'); expect(d('Entrar en la cueva (E)')).toBe('Entrar en la cueva');
    expect(d('pulsa «Construir» (o Enter). Esc para salir.')).toBe('pulsa «Construir».'); expect(d('un lado · R para girar · Esc para cancelar')).toBe('un lado');
    expect(d('aprendes el grito de guerra (T).')).toBe('aprendes el grito de guerra.');
  });
  it('cambia pulsar y hacer clic por tocar', () => {
    expect(d('Pulsa E junto a un yacimiento')).toBe('Toca el botón de acción junto a un yacimiento'); expect(d('¡Pica! Pulsa E')).toBe('¡Pica! Toca el botón de acción');
    expect(d('Haz clic en la granja y entrena')).toBe('Toca la granja y entrena'); expect(d('Haz clic donde quieras tu castillo')).toBe('Toca donde quieras tu castillo');
    expect(d('Pasa el ratón por encima de cada barco.')).toBe('Toca cada barco.'); expect(d('(pasa el ratón por encima para ver qué hacen)')).toBe('(toca para ver qué hacen)');
    expect(d('¡Domada! Pulsa M para montarlo.')).toBe('¡Domada! Usa su botón para montarlo.');
  });
  it('no toca lo que no son teclas, y repetirlo no cambia nada', () => {
    for (const t of ['Nivel 3 · 40 de vida', 'Pulsa «Construir» para acabar', 'Era del Vapor (3)', 'Vitamina · A punto', 'Rueda de ritmo: golpea a tiempo', 'pulsa para derogar']) expect(d(t)).toBe(t);
    for (const t of ['Cerrar · Esc', 'Haz clic en la granja', 'Pulsa E ya']) expect(d(d(t))).toBe(d(t));
  });
});
