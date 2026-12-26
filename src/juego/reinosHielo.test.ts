import { describe, it, expect } from 'vitest';
import * as RH from './reinosHielo';
import * as M from '../mundo/mundo';
import { DEFU } from './combate';
import * as IG from './confin';

describe('v0.99.150: reinos del hielo (Z4)', () => {
  it('cada reino tiene su capital en tierra firme del continente helado', () => {
    for (const id of RH.ORDEN_HIELO) {
      const c = RH.capitalDe(id);
      expect(c, id).not.toBeNull();
      expect(c!.rango).toBe('capital'); expect(c!.reino).toBe(id);
      expect(c!.y).toBeLessThan(-M.BANQUISA);
      expect(M.esAgua(M.tipoEn(Math.floor(c!.x), Math.floor(c!.y)))).toBe(false);
      expect(RH.ciudadHieloDe(c!.clave)).toEqual(c);
    }
  }, 600000);
  it('hay ciudades repartidas y sus guarniciones son soldados del hielo', () => {
    const cs = RH.ciudadesHieloEn(M.X_MIN, -M.NORTE, M.ANCHO, -M.BANQUISA);
    expect(cs.length).toBeGreaterThan(30);
    for (const c of cs.slice(0, 20)) for (const t of RH.guarnicionHielo(c)) expect(DEFU[t], t).toBeTruthy();
    expect(RH.ciudadesHieloEn(0, 100, 5000, 5000)).toEqual([]);
  }, 600000);
  it('al rendirse los cuatro reinos se aprende el vuelo polar (una sola vez)', () => {
    const e = RH.nuevoHielo();
    const vs = RH.ORDEN_HIELO.map((id) => RH.saquearHielo(e, RH.capitalDe(id)!, 0).vuelo);
    expect(vs).toEqual([false, false, false, true]);
    expect(RH.todosVencidos(e)).toBe(true);
    expect(RH.saquearHielo(e, RH.capitalDe('mamut')!, 0).vuelo).toBe(false);
    expect(RH.normalizarHielo(JSON.parse(JSON.stringify(e)))).toEqual(e);
  }, 600000);

  it('v0.99.152: un reino rendido ya no ataca y deja fundar una colonia (una por reino)', () => {
    const e = RH.nuevoHielo(), cap = RH.capitalDe('aurora')!;
    expect(RH.hostilesHielo(e, cap, 5, 0).length).toBeGreaterThan(0);
    expect(RH.motivoColonia(e, cap.x + 40, cap.y, true)).toMatch(/rendirse/);
    const r = RH.saquearHielo(e, cap, 0);
    expect(r.texto).toMatch(/rinde/);
    expect(RH.recompensa(e, 1)).toBe(true); expect(RH.recompensa(e, 2)).toBe(false);
    expect(RH.hostilesHielo(e, cap, 5, 1e15)).toEqual([]); // ni cuando se rearma
    expect(RH.motivoColonia(e, cap.x, cap.y, true)).toMatch(/cerca/);
    expect(RH.motivoColonia(e, cap.x + 40, cap.y, false)).toMatch(/firme/);
    const c = RH.fundarColonia(e, cap.x + 40, cap.y, 0);
    expect(c.reino).toBe('aurora');
    expect(RH.motivoColonia(e, cap.x + 60, cap.y, true)).toMatch(/Ya tienes/);
    RH.producirColonia(c, RH.PERIODO_COLONIA * 1000 * 3 + 5);
    for (const m of RH.MAT_HIELO.aurora) expect(c.alm[m]).toBe(3);
    RH.producirColonia(c, 1e12);
    for (const m of RH.MAT_HIELO.aurora) expect(c.alm[m]).toBe(RH.TOPE_COLONIA);
    expect(Object.values(RH.recogerColonia(c))).toEqual([30, 30, 30, 30, 30]);
    expect(c.alm).toEqual({});
    expect(RH.normalizarHielo(JSON.parse(JSON.stringify(e)))).toEqual(e);
  }, 600000);
  it('v0.99.152: cuatro reinos × cinco materiales = los 20 materiales del norte, sin repetir', () => {
    const todos = RH.ORDEN_HIELO.flatMap((id) => RH.MAT_HIELO[id]);
    expect(RH.ORDEN_HIELO.length).toBe(4);
    expect(new Set(todos).size).toBe(20);
    for (const m of todos) expect(IG.MATERIALES[m], m).toBeTruthy();
    expect(todos).toContain('petroleo');
    expect(RH.RECOMPENSAS.length).toBe(4);
  });
});
it('v0.99.496 (H038): asaltar un puesto del Mamut da para un puesto con hoguera y sobra', async () => {
  const FP = await import('./faunaPolar'), m = RH.materialesHielo({ reino: 'mamut', rango: 'puesto', tier: 3 } as RH.CiudadHielo);
  expect(m.marfil!).toBeGreaterThan(FP.COSTE_PUESTO.mat.marfil); expect(m.marfil!).toBeLessThanOrEqual(6);
});
