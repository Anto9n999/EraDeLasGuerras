import { describe, it, expect, afterEach } from 'vitest';
import * as E from './economia';
import * as BA from './bosqueAserradero';
import { desglose } from './desglose';
import { produccionDe } from './produccionFicha';

const c: E.Ciudad = { nombre: 'P', x: 0, y: 0, radio: 14, nivel: 1 };
const pon = (e: E.Economia, tipo: E.TipoEd, factor = 1) => { const b = { id: e.sigId++, tipo, x: 3, y: 3, nivel: 1, obra: 0, obraTotal: 1, factor } as E.Edificio; e.edificios.push(b); return b; };
afterEach(() => E.ponerClima(1));
describe('H005: la ficha, la barra y el desglose dicen lo mismo', () => {
  it('en invierno, con los trabajadores a medias', () => {
    const e = E.nuevaEconomia(), g = pon(e, 'granja', 0.8); pon(e, 'casa'); E.repartirAuto(e); g.asig = 2; E.ponerClima(0.6);
    const p = produccionDe(e, c, g)!, l = desglose(e, c).comida, suma = (q: string) => l.filter((x) => x.causa === q).reduce((s, x) => s + x.v, 0);
    expect(p.v).toBeGreaterThan(5); expect(p.v).toBeCloseTo(suma('ed:granja') + suma('bonos') + suma('clima'), 0);
    expect(p.notas.join()).toMatch(/Terreno 80 %.*trabajadores \d+ %.*estación −40 %/);
  });
  it('el aserradero dice cuándo cae el próximo árbol, y acierta', () => {
    const e = E.nuevaEconomia(), b = pon(e, 'aserradero'); b.arboles = [1, 2].map((k) => ({ k, t: BA.CRECE, m: 1 as const }));
    expect(BA.proximoCorte(b, 0.5)).toBe(300); expect(BA.avanzar(b, 299, 0.5)).toHaveLength(0); expect(BA.proximoCorte(b, 0.5)).toBeCloseTo(1); expect(BA.avanzar(b, 1.1, 0.5)).toHaveLength(1);
    expect(BA.proximoCorte(b, 0)).toBeNull(); expect(produccionDe(e, c, b)!.notas.join()).toContain('próximo árbol en');
  });
  it('lo que no produce no dice nada', () => { const e = E.nuevaEconomia(); expect(produccionDe(e, c, pon(e, 'casa'))).toBeNull(); });
});
