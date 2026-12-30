import { describe, expect, it } from 'vitest';
import * as E from './economia';
import * as H from './hogares';
import * as C from './combate';
const c = { x: 0, y: 0, nivel: 3, radio: 18, nombre: 'P' } as unknown as E.Ciudad;
const ciudad = (stock: number) => { const e = E.nuevaEconomia(); e.porteo = true; e.poblacion = 40; e.ninos = 18; e.rec.comida = 0;
  for (let i = 0; i < 6; i++) e.edificios.push({ id: e.sigId++, tipo: 'casa', x: 5 * i, y: 9, obra: 0, obraTotal: 1, nivel: 1, factor: 1 } as unknown as E.Edificio);
  e.edificios.push({ id: e.sigId++, tipo: 'granja', x: 4, y: 4, obra: 0, obraTotal: 1, nivel: 1, factor: 1, asig: 0, stock } as unknown as E.Edificio); return e; };
describe('hambre', () => {
  it('con el almacén vacío comen de la puerta de la granja y nadie se marcha', () => {
    const e = ciudad(60); const av: string[] = []; for (let i = 0; i < 300; i++) av.push(...E.simular(e, c, 0.2));
    expect(av.join()).not.toContain('Hambre'); expect(e.poblacion).toBe(40); expect(e.edificios.at(-1)!.stock!).toBeLessThan(60); expect(e.edificios.at(-1)!.stock!).toBeGreaterThan(20);
  });
  it('sin nada que comer se marchan, y quedan adultos para trabajar', () => {
    const e = ciudad(0); for (let i = 0; i < 1200; i++) E.simular(e, c, 1); // veinte minutos de invierno sin nada: se va casi la mitad, no todos
    expect(e.poblacion).toBeLessThan(25); expect(e.poblacion).toBeGreaterThan(12); expect(H.ninos(e)).toBeLessThanOrEqual(H.adultos(e));
  });
  it('un enemigo atascado o que no acaba de huir se marcha; el que pega, avanza o es un jefe con nombre, no', () => {
    const u = (o: Partial<C.Unidad>) => ({ x: 9, y: 9, golpe: 0, vida: 5, horda: true, ...o }) as C.Unidad;
    const dura = (q: C.Unidad, paso = (_: C.Unidad) => {}) => { for (let t = 0; t < 90; t++) { paso(q); if (C.seCansa(q, 1)) return t; } return -1; };
    expect(dura(u({}))).toBeGreaterThan(50); expect(dura(u({ huye: true }), (q) => { q.x += 0.2; })).toBeGreaterThan(50);
    expect(dura(u({}), (q) => { q.x += 0.2; })).toBe(-1); expect(dura(u({}), (q) => { q.golpe = 0.1; })).toBe(-1); expect(dura(u({ nombre: 'Kragg' }))).toBe(-1);
  });
});
