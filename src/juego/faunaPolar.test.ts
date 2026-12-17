import { describe, it, expect } from 'vitest';
import * as FP from './faunaPolar';
import * as M from '../mundo/mundo';
import { DEFU } from './combate';

const firme = (x: number, y: number) => M.VELOCIDAD[M.tipoEn(x, y)] > 0 && !M.esAgua(M.tipoEn(x, y));
describe('v0.99.151: la vida del norte (Z4 fase 3)', () => {
  it('hay fauna polar en el continente helado y ninguna en el mundo de antes', () => {
    const g = FP.faunaPolarEn(20000, -9000, 24000, -6000, M.tipoEn, firme);
    expect(g.length).toBeGreaterThan(20);
    for (const k of g) { expect(k.y).toBeLessThan(0); for (const t of k.guardia) expect(DEFU[t], t).toBeTruthy(); expect(FP.grupoDe(k.clave, M.tipoEn)).toBe(k.guardia[0]); }
    expect(FP.faunaPolarEn(20000, 100, 24000, 4000, M.tipoEn, firme)).toEqual([]);
  }, 120000);
  it('hay jefes legendarios repartidos por el norte', () => {
    const j = FP.jefesEn(M.X_MIN, -M.NORTE, M.ANCHO, -M.BANQUISA, firme);
    expect(j.length).toBeGreaterThan(5);
    expect(new Set(j.map((g) => g.tipo)).size).toBe(2);
    expect(FP.jefeDeClave(j[0].clave, firme)).toEqual(j[0]);
  }, 120000);
  it('la ventisca avisa antes, sopla un rato y vuelve la calma', () => {
    const fases = new Set<string>();
    let avisoAntes = false, ult = '';
    for (let t = 0; t < FP.CICLO_VENTISCA * 2; t++) { const v = FP.ventisca(t); fases.add(v.fase); if (v.fase === 'ventisca' && ult === 'calma') avisoAntes = true; ult = v.fase; }
    expect([...fases].sort()).toEqual(['aviso', 'calma', 'ventisca']);
    expect(avisoAntes).toBe(false); // nunca llega sin aviso
    expect(FP.zonaVentisca(-50)).toBe(false); expect(FP.zonaVentisca(-3000)).toBe(true);
  });
  it('puestos avanzados: sólo en el norte, en tierra, separados y como mucho 3', () => {
    expect(FP.motivoPuesto([], 100, 200, true)).toMatch(/norte/);
    expect(FP.motivoPuesto([], 100, -7000, false)).toMatch(/tierra/);
    expect(FP.motivoPuesto([], 100, -7000, true)).toBeNull();
    expect(FP.motivoPuesto([{ x: 110, y: -7000 }], 100, -7000, true)).toMatch(/cerca/);
    expect(FP.motivoPuesto([{ x: 0, y: -9000 }, { x: 500, y: -9000 }, { x: 900, y: -9000 }], 100, -7000, true)).toMatch(/3/);
    expect(FP.enPuesto([{ x: 0, y: -7000 }], 5, -7005)).toBe(true);
    expect(FP.enPuesto([{ x: 0, y: -7000 }], 50, -7000)).toBe(false);
  });
});
