import { describe, it, expect } from 'vitest';
import * as DB from './desbloqueos';
const base: DB.Progreso = { ciudad: false, nivelCiudad: 1, edificios: 0, casas: 0, poblacion: 0, era: 1, nivelRey: 1, soldados: 0, imperiosVistos: 0, items: 0, enLinea: false, minerales: 0 };
describe('desbloqueos de interfaz', () => {
  it('al empezar no hay nada desbloqueado', () => { expect(DB.nuevas({}, base)).toEqual([]); });
  it('fundar la ciudad abre construir, caminos, cámara y minimapa', () => { expect(DB.nuevas({}, { ...base, ciudad: true }).sort()).toEqual(['caminos', 'construir', 'minimapa', 'vista']); });
  it('lo ya desbloqueado no se repite', () => { expect(DB.nuevas({ construir: 1, caminos: 1, vista: 1, minimapa: 1 }, { ...base, ciudad: true })).toEqual([]); });
  it('mochila, ciudadanos y rey por progreso', () => {
    const p = { ...base, ciudad: true, edificios: 4, poblacion: 12, nivelRey: 2 };
    const n = DB.nuevas({}, p); for (const i of ['caminos', 'mochila', 'ciudadanos', 'rey']) expect(n).toContain(i);
  });
  it('v0.99.380: los menús llegan poco a poco al crecer, no todos a la vez', () => {
    const cuantos = [6, 10, 14, 17, 24, 32].map((poblacion) => DB.nuevas({}, { ...base, ciudad: true, edificios: Math.floor(poblacion / 4), poblacion }).length);
    for (let i = 1; i < cuantos.length; i++) { expect(cuantos[i]).toBeGreaterThan(cuantos[i - 1]); expect(cuantos[i] - cuantos[i - 1]).toBeLessThanOrEqual(3); }
    for (const p of DB.PIEZAS_380) expect(DB.IDS_PIEZAS).toContain(p);
  });
  it('cada pieza explica cómo conseguirla', () => { for (const i of DB.IDS_PIEZAS) { expect(DB.PIEZAS[i].falta.length).toBeGreaterThan(3); expect(DB.PIEZAS[i].pista.length).toBeGreaterThan(10); } });
});
