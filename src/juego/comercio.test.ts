import { describe, it, expect } from 'vitest';
import * as K from './comercio';

const rec = { comida: 500, madera: 500, piedra: 500, hierro: 100, oro: 300 };
const car = (o: Partial<K.Caravana> = {}): K.Caravana => ({ id: 1, de: 'a', para: 'b', deNombre: 'A', paraNombre: 'B', x0: 0, y0: 0, x1: 100, y1: 0, salida: 0, llegada: 100000, carga: { madera: 100 }, asaltada: false, ...o });

describe('comercio y tratados (v0.20)', () => {
  it('la caravana avanza en línea recta y llega', () => {
    expect(K.posicionCaravana(car(), 50000)).toMatchObject({ x: 50, y: 0, llegada: false });
    expect(K.posicionCaravana(car(), 200000)).toMatchObject({ x: 100, llegada: true });
    expect(K.duracionViaje(10)).toBe(60);
    expect(K.duracionViaje(1000)).toBe(1200);
  });
  it('carga válida', () => {
    expect(K.motivoNoCarga(rec, { madera: 200 })).toBeNull();
    expect(K.motivoNoCarga(rec, { madera: 900 })).toMatch(/tanto/);
    expect(K.motivoNoCarga(rec, {})).toMatch(/vacía/);
    expect(K.motivoNoCarga({ ...rec, madera: 9000 }, { madera: 4000 })).toMatch(/como mucho/);
  });
  it('asaltar caravanas: solo ajenas, por el camino, cerca y sin tratado', () => {
    const k = car();
    expect(K.motivoNoAsaltarCaravana(k, 'c', { x: 50, y: 1 }, 50000, () => false)).toBeNull();
    expect(K.motivoNoAsaltarCaravana(k, 'a', { x: 50, y: 1 }, 50000, () => false)).toMatch(/Es tu caravana/);
    expect(K.motivoNoAsaltarCaravana(k, 'c', { x: 80, y: 1 }, 50000, () => false)).toMatch(/Acércate/);
    expect(K.motivoNoAsaltarCaravana(k, 'c', { x: 50, y: 1 }, 50000, () => true)).toMatch(/no agresión/);
    expect(K.motivoNoAsaltarCaravana(car({ asaltada: true }), 'c', { x: 50, y: 1 }, 50000, () => false)).toMatch(/ya fue/);
  });
  it('texto de los tratados', () => {
    const t: K.Tratado = { id: 1, a: 'yo', b: 'el', tipo: 'tributo', estado: 'activo', datos: { paga: 'el', recurso: 'oro', cantidad: 20 }, creado: 0, ultimoPago: 0 };
    expect(K.textoTratado(t, 'yo', () => 'Beto')).toMatch(/te paga Beto 20 de oro/);
  });
});

describe('alianzas (v0.20b)', () => {
  it('permisos por rango', () => {
    expect(K.puedeInvitar('miembro')).toBe(false);
    expect(K.puedeInvitar('oficial')).toBe(true);
    expect(K.puedeExpulsar('oficial', 'miembro')).toBe(true);
    expect(K.puedeExpulsar('oficial', 'oficial')).toBe(false);
    expect(K.puedeExpulsar('lider', 'oficial')).toBe(true);
    expect(K.puedeCambiarRango('oficial')).toBe(false);
  });
  it('nombre y etiqueta', () => {
    expect(K.motivoNoAlianza('Escamas', 'ESC')).toBeNull();
    expect(K.motivoNoAlianza('Es', 'ESC')).toMatch(/nombre/);
    expect(K.motivoNoAlianza('Escamas', 'ESCAMAS')).toMatch(/etiqueta/);
  });
});
