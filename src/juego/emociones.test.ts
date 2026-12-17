import { describe, expect, it } from 'vitest';
import { emocionDe } from './emociones';
describe('emociones (v0.99.148)', () => {
  it('adivina la emoción de una frase', () => {
    expect(emocionDe('Corvan nos traicionó')).toBe('enfadada');
    expect(emocionDe('Lo siento, tuve miedo')).toBe('triste');
    expect(emocionDe('¡Viva el Rey! Gracias por todo')).toBe('alegre');
    expect(emocionDe('¿Qué? No puede ser')).toBe('sorpresa');
    expect(emocionDe('Las tropas esperan en la puerta')).toBe('normal');
  });
});
