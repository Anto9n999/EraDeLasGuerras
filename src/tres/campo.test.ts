import { expect, it } from 'vitest';
import { Escena } from '../render/iso/modelo';
import { FORMAS3D } from './campo';
import { ESPECIES } from '../mundo/arboles';
import { especie3D } from '../render/arboles';

it('las copas no llevan bolitas: solo la fruta del frutal, los cocos y las puntas del cactus', () => {
  const con = Object.entries(FORMAS3D).filter(([, f]) => [0, 1].some((k) => { const e = new Escena(); f(e, k); return e.bolas.length > 0; })).map(([n]) => n);
  expect(con.sort()).toEqual(['candelabro', 'frutal', 'palmera']);
});
it('la fruta solo sale en los árboles que dan fruta, y no sobre la hoja amarilla del otoño', () => {
  const forma = (n: string, est: 'primavera' | 'otono') => especie3D(ESPECIES.findIndex((e) => e.nombre === n), est).m;
  expect(forma('Manzano', 'primavera')).toBe('a_frutal'); expect(forma('Cerezo en flor', 'primavera')).toBe('a_redondo');
  expect(forma('Peral', 'otono')).toBe('a_redondo');
});
