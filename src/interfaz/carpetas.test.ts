import { describe, it, expect } from 'vitest';
import { apartados } from './carpetas';
import * as MPI from '../juego/mapasInfo';
import * as FAM from '../juego/familias';

describe('v0.99.415: menús por apartados, números en el suelo y árbol de la familia real', () => {
  it('solo pinta el apartado elegido (o el primero)', () => {
    const l = [{ id: 'a', ico: '', nombre: 'A', html: () => 'uno' }, { id: 'b', ico: '', nombre: 'B', dato: '3', ojo: true, html: () => 'dos' }];
    expect(apartados('m', l, 'b')).toContain('<section>dos</section>'); expect(apartados('m', l, 'zz')).toContain('<section>uno</section>'); expect(apartados('m', l, 'b')).toContain('data-apt="m:a"');
  });
  it('los números van por bloques alineados al mapa y uno por casa', () => {
    const w = 8, v = new Float32Array(64).fill(4), l = MPI.numeros('belleza', v, 3, 3, w, 8, 4); expect(l).toEqual([{ x: 6, y: 6, v: 4 }]);
    const g = new Float32Array(64).fill(NaN); for (const k of [18, 19, 26, 27]) g[k] = 5; const q = MPI.numeros('gente', g, 0, 0, w, 8, 1); expect(q).toEqual([{ x: 3, y: 3, v: 5 }]);
  });
  it('en el árbol real solo salen los reyes, sus parejas y su descendencia', () => {
    const f = { gente: [], hist: [], t: 0, sig: 1 } as unknown as FAM.Familias; f.gente = [
      { id: 1, nombre: 'Aldric', familia: 'Escama', sexo: 'm', edad: 50, oficio: '', vivo: false, fama: 0, realeza: true, fueRey: true, pareja: 2 }, { id: 2, nombre: 'Iris', familia: 'Sal', sexo: 'f', edad: 48, oficio: '', vivo: true, fama: 0, realeza: true, pareja: 1 },
      { id: 3, nombre: 'Bran', familia: 'Escama', sexo: 'm', edad: 20, oficio: '', vivo: true, fama: 0, realeza: true, esRey: true, padres: [1, 2] }, { id: 4, nombre: 'Pía', familia: 'Trigo', sexo: 'f', edad: 20, oficio: '', vivo: true, fama: 90 }] as FAM.Persona[];
    const a = FAM.arbolReal(f); expect(a.n).toBe(3); expect(a.gen).toBe(2); expect(a.raices.length).toBe(1); expect(a.raices[0].hijos[0].p.nombre).toBe('Bran'); expect(a.gente.some((p) => p.familia === 'Trigo')).toBe(false);
  });
});
