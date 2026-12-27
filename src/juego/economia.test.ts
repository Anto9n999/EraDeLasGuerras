import { describe, it, expect } from 'vitest';
import * as E from './economia';

const ciudad = (): E.Ciudad => ({ nombre: 'Prueba', x: 0, y: 0, radio: 14, nivel: 1 });
const ed = (eco: E.Economia, tipo: E.TipoEd, factor = 1, obra = 0): E.Edificio => {
  const b = { id: eco.sigId++, tipo, x: 0, y: 0, nivel: 1, obra, obraTotal: 1, factor };
  eco.edificios.push(b);
  return b;
};
const correr = (eco: E.Economia, c: E.Ciudad, seg: number) => { for (let t = 0; t < seg; t++) E.simular(eco, c, 1); };

describe('economía de la ciudad', () => {
  it('la granja da comida y los ciudadanos comen', () => {
    const eco = E.nuevaEconomia(), c = ciudad();
    const sin = E.tasas(eco, c).comida;
    expect(sin).toBeLessThan(0);
    ed(eco, 'granja');
    expect(E.tasas(eco, c).comida).toBeGreaterThan(10);
  });

  it('las casas hacen crecer la población hasta llenarse', () => {
    const eco = E.nuevaEconomia(), c = ciudad();
    ed(eco, 'granja'); ed(eco, 'granja'); ed(eco, 'casa');
    correr(eco, c, 1100); // 84 s por vecino al principio (principio alargado)
    // v0.99.4: se llena y, si la ciudad atrae, llegan unos pocos más sin casa (a la puerta del castillo)
    const viv = E.vivienda(eco, c);
    expect(eco.poblacion).toBeGreaterThanOrEqual(viv);
    expect(eco.poblacion).toBeLessThanOrEqual(viv + Math.max(2, Math.ceil(viv * 0.15)));
  });

  it('sin comida la gente se marcha', () => {
    const eco = E.nuevaEconomia(), c = ciudad();
    eco.poblacion = 10; eco.rec.comida = 0;
    correr(eco, c, 200); // se van poco a poco: uno cada minuto y medio en una aldea
    expect(eco.poblacion).toBeLessThan(10);
  });

  it('las obras tardan y no producen hasta terminar', () => {
    const eco = E.nuevaEconomia(), c = ciudad();
    const b = ed(eco, 'aserradero', 1, 10);
    expect(E.produccionEd(b)).toBe(0);
    correr(eco, c, 11);
    expect(E.produccionEd(b)).toBeGreaterThan(0);
  });

  it('sin trabajadores suficientes baja la eficiencia', () => {
    const eco = E.nuevaEconomia();
    eco.poblacion = 4;
    ed(eco, 'granja'); ed(eco, 'cantera');
    expect(E.eficiencia(eco)).toBe(4 / E.trabajadoresNecesarios(eco)); expect(E.trabajadoresNecesarios(eco)).toBeGreaterThan(4);
  });

  it('el almacén limita y amplía los recursos', () => {
    const eco = E.nuevaEconomia(), c = ciudad();
    eco.rec.madera = 10000;
    correr(eco, c, 1);
    expect(eco.rec.madera).toBe(10000); // lo que ya había no se pierde
    const antes = E.capacidad(eco, c);
    ed(eco, 'almacen');
    expect(E.capacidad(eco, c)).toBe(antes + 400);
  });

  it('el mercado compra y vende', () => {
    const eco = E.nuevaEconomia(), c = ciudad();
    eco.rec.oro = 200;
    expect(E.comerciar(eco, c, 'hierro', 50, true)).toBe(true);
    expect(eco.rec.oro).toBe(50);
    expect(E.comerciar(eco, c, 'hierro', 50, false)).toBe(true);
    expect(eco.rec.oro).toBe(125);
  });

  it('mejorar cuesta más y produce más', () => {
    expect(E.costeMejora('granja', 1).madera).toBe(64);
    expect(E.multNivel(3)).toBeCloseTo(2.2);
  });
});

describe('Embajada (v0.20c)', () => {
  it('sube el máximo de tratados y da la defensa exacta', () => {
    const eco = E.nuevaEconomia();
    expect(E.maxTratados(eco)).toBe(2);
    expect(E.defensaVista(eco, 47)).toBe('~50');
    eco.edificios.push({ id: 99, tipo: 'embajada', x: 0, y: 0, nivel: 2, obra: 0, obraTotal: 18, factor: 1 });
    expect(E.maxTratados(eco)).toBe(6);
    expect(E.defensaVista(eco, 47)).toBe('47');
  });
  it('se desbloquea con el mercado', () => {
    const eco = E.nuevaEconomia(); eco.era = 2;
    expect(E.desbloqueado(eco, 'embajada')).toBe(false);
    eco.edificios.push({ id: 98, tipo: 'mercado', x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 18, factor: 1 });
    expect(E.desbloqueado(eco, 'embajada')).toBe(true);
  });
});

describe('invierno: las casas piden madera (v1.9)', () => {
  it('en invierno las casas gastan leña y sin ella cae el ánimo', () => {
    const eco = E.nuevaEconomia(), c = ciudad();
    ed(eco, 'casa'); ed(eco, 'casa');
    E.ponerEstacion(0);
    const sinFrio = E.tasas(eco, c).madera, feliz = E.felicidad(eco);
    E.ponerEstacion(1);
    try {
      expect(E.lenaInvierno(eco)).toBeCloseTo(2 * E.LENA_POR_CASA, 5);
      expect(E.tasas(eco, c).madera).toBeLessThan(sinFrio);
      eco.rec.madera = 0;
      expect(E.sinLena(eco)).toBe(true);
      expect(E.felicidad(eco)).toBeLessThan(feliz);
      eco.rec.madera = 50;
      expect(E.sinLena(eco)).toBe(false);
    } finally { E.ponerEstacion(0); }
    expect(E.lenaInvierno(eco)).toBe(0);
  });
  it('el ritmo por minuto nunca se enseña como «-0»', () => {
    expect([-0.3, -0.02, 0, -0, 0.4, -0.97, 1.4, -2.6, 19.7].map(E.textoRitmo)).toEqual(['-0,3', '+0', '+0', '+0', '+0,4', '-1', '+1', '-3', '+20']);
  });
});

describe('casas de varias plantas (v0.99.53)', () => {
  it('una familia por planta; la cuarta planta llega con la Era del Vapor', () => {
    expect(E.nivelMax('casa', 1)).toBe(3);
    expect(E.nivelMax('casa', 3)).toBe(4);
    expect(E.nivelMax('granja', 5)).toBe(3);
  });
});

describe('v0.99.344: ánimo según la vivienda', () => {
  it('las casas alegran y los bloques de pisos entristecen', async () => {
    const E = await import('./economia');
    const ed = (id: number, tipo: string) => ({ id, tipo, x: id * 4, y: 0, nivel: 1, obra: 0, obraTotal: 1 }) as unknown as import('./economia').Edificio;
    const e = E.nuevaEconomia();
    e.edificios = [ed(1, 'casa')];
    expect(E.animoVivienda(e)).toBe(6);
    e.edificios = [ed(1, 'casa'), ed(2, 'bloque_pisos')];
    expect(E.animoVivienda(e)).toBeLessThan(0);
    e.edificios = [ed(1, 'mansion')];
    expect(E.animoVivienda(e)).toBe(12);
  });
});

/** v0.99.494 (H006): el usuario pidió un poco más de gente en el primer rato. La curva de antes, para comparar */
describe('más vecinos en la primera media hora', () => {
  const antes = (p: number) => Math.min(118, 17 + 101 * Math.exp((20 - p) / 130));
  const enMin = (f: (p: number) => number, m: number) => { let p = 4, s = 0; while ((s += f(p)) <= m * 60) p++; return p; };
  it('v0.99.523: de media, la mitad más del minuto 5 al 30, y lo mismo que antes desde los 100 vecinos', () => {
    for (const m of [5, 10, 15, 20, 25, 30]) { const x = enMin(E.ritmoLlegada, m) / enMin(antes, m); expect(x, `min ${m}`).toBeGreaterThanOrEqual(1.4); expect(x, `min ${m}`).toBeLessThanOrEqual(1.75); }
    expect(enMin(E.ritmoLlegada, 45) / enMin(antes, 45)).toBeLessThan(1.35); expect(enMin(E.ritmoLlegada, 60) / enMin(antes, 60)).toBeLessThan(1.25);
    let s = 0; for (let p = 4; p < 100; p++) s += antes(p); expect(Math.abs(E.segundosHasta(100) - s)).toBeLessThan(20);
    for (const p of [100, 200, 640]) expect(E.ritmoLlegada(p)).toBeCloseTo(antes(p), 6);
  });
  it('sin saltos bruscos: de un vecino al siguiente cambia menos de 6 segundos', () => {
    for (let p = 5; p < 120; p++) expect(Math.abs(E.ritmoLlegada(p) - E.ritmoLlegada(p - 1)), `${p}`).toBeLessThan(6);
  });
  it('con una granja y casas, media hora de juego no deja sin comida ni con descontento', () => {
    const eco = E.nuevaEconomia(), c = ciudad(); ed(eco, 'granja', 0.8); ed(eco, 'aserradero', 0.8); ed(eco, 'casa');
    let comida = 1e9, animo = 100;
    for (let t = 1; t <= 1800; t++) { E.simular(eco, c, 1); if (t % 10 === 0 && E.vivienda(eco, c) - eco.poblacion < 3) ed(eco, 'casa'); comida = Math.min(comida, eco.rec.comida); if (t > 60) animo = Math.min(animo, E.felicidad(eco)); }
    expect(eco.poblacion).toBeGreaterThanOrEqual(24); expect(comida).toBeGreaterThan(100); expect(animo).toBeGreaterThan(65);
  });
});
