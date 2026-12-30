import { expect, it } from 'vitest';
import * as V from './verReinos';
const c = { x: 1000, y: 1000, radio: 20 }, lejos = { rey: { x: 0, y: 0 }, tropas: [] };
it('U042: la ciudad de otro solo se ve con alianza, con tropa allí o yendo el Rey', () => {
  expect(V.seVeCiudad(false, lejos, c)).toBe(false); expect(V.seVeCiudad(true, lejos, c)).toBe(true);
  expect(V.seVeCiudad(false, { rey: null, tropas: [{ x: 1030, y: 1000 }] }, c)).toBe(true); expect(V.seVeCiudad(false, { rey: { x: 1000, y: 1040 }, tropas: [] }, c)).toBe(true);
  expect(V.seVeRey(false, { rey: { x: 0, y: 0 }, tropas: [] }, { x: 60, y: 0 })).toBe(false); expect(V.seVeRey(false, lejos, { x: 20, y: 0 })).toBe(true);
});
it('de los que no se ven solo se sabe por dónde caen', () => { expect(V.rumores({ x: 0, y: 0 }, { x: 0, y: -930 })).toBe('a unas 900 casillas al norte'); expect(V.rumores({ x: 0, y: 0 }, { x: 500, y: 500 })).toBe('a unas 700 casillas al sureste'); });
