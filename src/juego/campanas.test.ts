import { describe, it, expect } from 'vitest';
import * as CA from './campanas';
import * as C from './combate';
describe('campañas', () => {
  it('todas acaban en un jefe con tropas que existen', () => {
    for (const c of CA.CAMPANAS) { const ult = c.pasos[c.pasos.length - 1]; expect(ult.t).toBe('jefe'); if (ult.t === 'jefe') for (const t of ult.guardia) expect(C.DEFU[t], t).toBeTruthy(); }
  });
  it('se abren en orden y avanzan con los contadores', () => {
    const e = CA.nuevo(), v: Record<string, number> = { abatidos: 100, hordas: 3, campamentos: 0, mazmorras: 0, lunas: 0, fortalezas: 0 };
    const val = (c: CA.Contador) => v[c];
    expect(CA.disponible(e, 'tuneles', 5)).toMatch(/Antes/);
    expect(CA.disponible(e, 'barro', 1)).toBeNull();
    CA.empezar(e, 'barro', { x: 0, y: 0 }, val);
    expect(CA.progreso(e, val, false)).toEqual([0, 25]);
    v.abatidos = 130; expect(CA.comprobar(e, val, false)).toEqual({ tipo: 'paso', texto: 'Abate 25 enemigos' });
    v.campamentos = 2; CA.comprobar(e, val, false);
    v.hordas = 5; CA.comprobar(e, val, false);
    expect(CA.comprobar(e, val, false)).toBeNull(); // ir: lejos
    expect(CA.comprobar(e, val, true)?.tipo).toBe('paso');
    expect(CA.comprobar(e, val, true)).toBeNull(); // jefe sin vencer
    const fin = CA.comprobar(e, val, false, true); expect(fin?.tipo).toBe('fin');
    expect(e.hechas).toEqual(['barro']); expect(e.activa).toBeNull();
    expect(CA.disponible(e, 'tuneles', 1)).toBeNull();
    expect(CA.lugarDe(CA.CAMPANAS[0], { x: 0, y: 0 }, () => true).x).toBeGreaterThan(50);
  });
});
