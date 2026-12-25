import { expect, it } from 'vitest';
import { medirDuelo } from './jefesBioma';
it('el duelo avisa de lo que viene: suicida al empezar, a tu alcance con buen equipo y escolta', () => {
  const quimera = { vida: 2600, dano: 25 };
  expect(medirDuelo({ vida: 120, dano: 12 }, quimera)).toBe('suicida'); expect(medirDuelo({ vida: 400, dano: 70 }, quimera)).toBe('justo'); expect(medirDuelo({ vida: 250, dano: 60 }, quimera)).not.toBe('suicida');
});
