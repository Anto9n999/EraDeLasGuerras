import { describe, it, expect } from 'vitest';
import * as CZ from './calabozo';

const r0 = () => 0.1;
describe('v0.99.253: calabozo e interrogatorios', () => {
  it('captura hasta llenar las celdas', () => {
    const e = CZ.nuevo(), cap = CZ.capacidad(1);
    for (let i = 0; i < cap; i++) expect(CZ.capturar(e, 'Isla', cap, Math.random)).not.toBeNull();
    expect(CZ.capturar(e, 'Isla', cap, Math.random)).toBeNull();
    expect(CZ.capacidad(3.2)).toBeGreaterThan(cap);
  });
  it('los tres minijuegos se ganan con la respuesta buena y se pierden con la mala', () => {
    const a = CZ.reto('aguante', 1, Math.random) as CZ.Aguante;
    expect(CZ.acierta(a, a.desde + a.ancho / 2)).toBe(true); expect(CZ.acierta(a, a.desde + a.ancho + 0.05)).toBe(false);
    const m = CZ.reto('mentira', 0, Math.random) as CZ.Mentira;
    expect(m.frases).toHaveLength(3); expect(CZ.acierta(m, m.falsa)).toBe(true); expect(CZ.acierta(m, (m.falsa + 1) % 3)).toBe(false);
    const s = CZ.reto('secuencia', 2, Math.random) as CZ.Secuencia;
    expect(s.serie).toHaveLength(6); expect(CZ.acierta(s, s.serie)).toBe(true); expect(CZ.acierta(s, [...s.serie].reverse().concat(9))).toBe(false);
    for (let t = 0; t < 5; t += 0.37) { const p = CZ.aguja(a, t); expect(p).toBeGreaterThanOrEqual(0); expect(p).toBeLessThanOrEqual(1); }
  });
  it('con menos de 2 aciertos no habla; a los 3 fallos va a galeras', () => {
    const e = CZ.nuevo(), p = CZ.capturar(e, 'Isla', 3, Math.random)!;
    for (let i = 0; i < CZ.MAX_FALLOS; i++) expect(CZ.confesar(e, p, 1, 3, [], Math.random)).toEqual([]);
    expect(p.espera).toBeGreaterThan(0);
    expect(CZ.aGaleras(e, p)).toBe(true); expect(e.presos).toHaveLength(0);
  });
  it('si habla da carta, mapas o pistas y libera la celda; con 3 aciertos, dos cosas', () => {
    const e = CZ.nuevo(), p = CZ.capturar(e, 'Isla', 3, Math.random)!;
    const rec = CZ.confesar(e, p, 3, 3, ['laton', 'eter'], r0);
    expect(rec).toHaveLength(2); expect(rec[0].tipo).toBe('carta'); expect(e.presos).toHaveLength(0);
    const q = CZ.capturar(e, 'Isla', 3, Math.random)!;
    const r2 = CZ.confesar(e, q, 2, 0, ['laton'], () => 0.6);
    expect(r2[0]).toEqual({ tipo: 'mapa', reino: 'laton' }); expect(e.mapas).toContain('laton');
  });
  it('el pez gordo de una misión es blando y siempre suelta un fragmento si falta', () => {
    const e = CZ.nuevo(), p = CZ.capturar(e, 'Isla', 3, Math.random, true)!;
    expect(p.rudeza).toBe(0);
    expect(CZ.confesar(e, p, 2, 1, [], () => 0.95)[0].tipo).toBe('carta');
  });
});
