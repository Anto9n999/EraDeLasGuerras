import { describe, it, expect } from 'vitest';
import * as C from './combate';
import * as BR from './barcoRey';

const mar = (extra: Partial<C.Entorno> = {}): C.Entorno => ({ rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, ...extra });
const nueva = () => { const c = C.nuevoCombate(); c.horda.proxima = 9999; c.navegando = true; c.casco = BR.casco(1, 4); return c; };
const correr = (c: C.Combate, seg: number) => { const s: C.Suceso[] = []; for (let t = 0; t < seg; t += 0.1) s.push(...C.actualizarCombate(c, mar(), 0.1)); return s; };

describe('batallas en el mar', () => {
  it('las armadas y los jefes de mar van a por ti desde lejos (C001)', () => {
    for (const t of ['z2_goleta_sal', 'z3_laton_escolta', 'jefe_z3_laton', 'saga_epitafio'] as C.TipoU[]) {
      const c = nueva(); C.crearFlota(c, 5012, 5000, [t], 'pirata:x'); correr(c, 20);
      expect(Math.hypot(c.unidades[0].x - 5000, c.unidades[0].y - 5000), t).toBeLessThan(C.DEFU[t].alcance + 1);
      expect(c.casco!.vida, t).toBeLessThan(c.casco!.max);
    }
  });
  it('los cañonazos van al casco y no al Rey; al hundirse naufraga una sola vez y sigue vivo (C002)', () => {
    const c = nueva(); const v = c.rey.vida; C.crearFlota(c, 5005, 5000, ['z3_laton_escolta', 'z3_laton_escolta'], 'pirata:x', 6);
    const s = correr(c, 60);
    expect(s.filter((q) => q.tipo === 'naufragio').length).toBe(1);
    expect(s.some((q) => q.tipo === 'rey-muere')).toBe(false);
    expect(c.rey.vida).toBeGreaterThanOrEqual(v);
  });
  it('los barcos enemigos se reparten los blancos entre el Rey y su flota (C002)', () => {
    expect(new Set([0, 1, 2, 3, 4, 5].map((i) => BR.blancoDe(i, 2)))).toEqual(new Set([0, 1, 2]));
    const c = nueva(); C.crearUnidad(c, 'acorazado', 'rey', 5002, 5000); C.crearUnidad(c, 'acorazado', 'rey', 5000, 5002);
    C.crearFlota(c, 5006, 5006, ['z3_laton_escolta', 'z3_laton_escolta', 'z3_laton_escolta'], 'pirata:x'); correr(c, 6);
    expect(c.unidades.filter((u) => u.bando === 'rey' && u.vida < C.vidaMax(u)).length).toBe(2);
    expect(c.casco!.vida).toBeLessThan(c.casco!.max);
  });
  it('el casco crece con la era y conserva la fracción', () => { expect(BR.casco(0.5, 5).vida).toBe(4000); expect(BR.casco(undefined, 1).vida).toBe(800); expect(BR.ahogados(9)).toBe(2); });
});
