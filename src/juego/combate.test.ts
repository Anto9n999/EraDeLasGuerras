import { describe, it, expect } from 'vitest';
import * as C from './combate';

const llano = () => true;
const env = (extra: Partial<C.Entorno> = {}): C.Entorno => ({
  rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: llano, ahora: 0, ...extra,
});
const poner = (c: C.Combate, tipo: C.TipoU, bando: C.Bando, x: number, y: number, extra: Partial<C.Unidad> = {}) =>
  c.unidades.push({ id: c.sigId++, tipo, bando, x, y, vida: C.DEFU[tipo].vida, cd: 0, flip: false, paso: 0, golpe: 0, ...extra });
const correr = (c: C.Combate, e: C.Entorno, seg: number) => {
  const s: C.Suceso[] = [];
  for (let t = 0; t < seg; t += 0.1) s.push(...C.actualizarCombate(c, e, 0.1));
  return s;
};

describe('combate', () => {
  it('seis lanceros con su Rey vencen a tres saqueadores', () => {
    const c = C.nuevoCombate();
    for (let i = 0; i < 6; i++) poner(c, 'lancero', 'rey', 5000 + i * 0.5, 5000);
    for (let i = 0; i < 3; i++) poner(c, 'saqueador', 'horda', 5004 + i * 0.5, 5000);
    correr(c, env(), 30);
    expect(c.unidades.filter((u) => u.bando === 'horda')).toHaveLength(0);
    expect(c.unidades.filter((u) => u.bando === 'rey').length).toBeGreaterThan(3);
  });

  it('los lanceros pegan más fuerte a las monturas', () => {
    const c = C.nuevoCombate();
    poner(c, 'lancero', 'rey', 100, 100);
    poner(c, 'raptor', 'horda', 100.8, 100);
    C.actualizarCombate(c, env({ rey: { x: 99, y: 100 } }), 0.01);
    const raptor = c.unidades.find((u) => u.tipo === 'raptor')!;
    expect(C.DEFU.raptor.vida - raptor.vida).toBeCloseTo(6 * 1.6);
  });

  it('la horda llega cuando toca y saquea si nadie defiende', () => {
    const c = C.nuevoCombate();
    c.horda.proxima = 0.05;
    const ciudad = { x: 5000, y: 5000, radio: 14, nivel: 1 };
    const s = correr(c, env({ rey: { x: 0, y: 0 }, ciudad }), 60);
    expect(s.some((x) => x.tipo === 'horda')).toBe(true);
    expect(s.some((x) => x.tipo === 'saqueo')).toBe(true);
  });

  it('las torres frenan a la horda', () => {
    const c = C.nuevoCombate();
    c.horda.proxima = 0.05;
    const ciudad = { x: 5000, y: 5000, radio: 14, nivel: 1 };
    const torres = [0, 1, 2, 3].map((i) => ({ x: 5000 + Math.cos(i * 1.57) * 6, y: 5000 + Math.sin(i * 1.57) * 6, nivel: 2 }));
    const s = correr(c, env({ rey: { x: 0, y: 0 }, ciudad, torres }), 60);
    expect(s.filter((x) => x.tipo === 'saqueo').length).toBeLessThan(2);
  });

  it('la trampa hiere a los enemigos que la pisan y tarda en rearmarse', () => {
    const c = C.nuevoCombate();
    poner(c, 'bruto', 'horda', 5000.5, 5000);
    poner(c, 'bruto', 'horda', 5030, 5000); // lejos: no le afecta
    const e = env({ rey: { x: 0, y: 0 }, torres: [{ x: 5000, y: 5000, nivel: 1, trampa: true }] });
    C.actualizarCombate(c, e, 0.01);
    const [cerca, lejos] = c.unidades;
    const max = C.DEFU.bruto.vida;
    expect(cerca.vida).toBeCloseTo(max - 45);
    expect(lejos.vida).toBe(max);
    C.actualizarCombate(c, e, 1); // aún rearmándose (7 s): no repite el golpe
    expect(cerca.vida).toBeCloseTo(max - 45);
  });

  it('arrasar un campamento da botín', () => {
    const c = C.nuevoCombate();
    const k = C.campamentosEn(0, 0, 1500, 1500, llano)[0];
    expect(k).toBeTruthy();
    const e = env({ rey: { x: k.x, y: k.y + 6 } });
    C.actualizarCombate(c, e, 0.01); // aparecen los guardias
    expect(c.unidades.some((u) => u.campamento === k.clave)).toBe(true);
    for (const u of c.unidades) if (u.campamento) u.vida = 0;
    const s = C.actualizarCombate(c, e, 0.01);
    expect(s.some((x) => x.tipo === 'botin')).toBe(true);
    expect(c.arrasados[k.clave]).toBeGreaterThan(0);
  });
});
