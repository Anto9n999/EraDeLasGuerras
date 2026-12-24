import { describe, it, expect } from 'vitest';
import { coma } from './numeros';
import * as OD from './ofertaDemanda';
import * as AZ from './alcazar';
import { textoMejoraEra } from './mejorasEra';
import { ORDEN_ED } from './economia';

describe('números para leer', () => {
  it('con coma, sin ceros de sobra y sin «-0»', () => {
    expect([coma(1.25), coma(3), coma(0.1 + 0.2), coma(12.345, 1), coma(-0.001), coma(-1.5)]).toEqual(['1,25', '3', '0,3', '12,3', '0', '-1,5']);
  });
  it('mercado, castillo y mejoras de era no enseñan un punto decimal', () => {
    const t = [OD.texto(0.85), OD.texto(1.27), ...Object.values(AZ.ESTANCIAS).map((d) => d.txt(d.da)), ...ORDEN_ED.flatMap((e) => [1, 2, 3, 4, 5].map((era) => textoMejoraEra(e, era) ?? ''))];
    for (const x of t) expect(x).not.toMatch(/\d\.\d/);
  });
});
