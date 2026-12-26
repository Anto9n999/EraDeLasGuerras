import { describe, it, expect } from 'vitest';
import * as RN from './reinos';
import { ANCHO_VIEJO, ALTO, tipoEn, esAgua } from '../mundo/mundo';
import { DEFU } from './combate';

describe('Reinos del Confín (v0.99.14)', () => {
  const todas = RN.ciudadesEn(ANCHO_VIEJO, 0, ANCHO_VIEJO * 2 - 1, ALTO - 1);
  it('hay muchas ciudades, todas en las Tierras Reinadas y en tierra firme', () => {
    expect(todas.length).toBeGreaterThan(120);
    for (const c of todas) { expect(c.x).toBeGreaterThanOrEqual(ANCHO_VIEJO); expect(esAgua(tipoEn(Math.floor(c.x), Math.floor(c.y)))).toBe(false); }
  });
  it('cada reino tiene ciudades y como mucho una capital por reino', () => {
    for (const r of RN.REINOS) {
      expect(todas.filter((c) => c.reino === r.id).length).toBeGreaterThan(5);
      expect(todas.filter((c) => c.reino === r.id && c.rango === 'capital').length).toBe(1);
    }
  });
  it('las claves se resuelven y es determinista', () => {
    const c = todas[7];
    expect(RN.ciudadDe(c.clave)).toEqual(c);
    expect(RN.ciudadDe('reino:laton:1,1')).toBeNull();
  });
  it('más al este, más duro; guarniciones con tropas que existen', () => {
    expect(RN.tierEn(ANCHO_VIEJO + 10)).toBe(1);
    expect(RN.tierEn(ANCHO_VIEJO * 2 - 10)).toBe(4);
    for (const c of todas.slice(0, 40)) for (const t of RN.guarnicion(c)) expect(DEFU[t]).toBeDefined();
    const cap = todas.find((c) => c.rango === 'capital')!;
    expect(RN.guarnicion(cap).length).toBeGreaterThan(8);
  });
  it('saquear: botín, rearme y capital contada una vez', () => {
    const e = RN.nuevoEstado(), c = todas.find((q) => q.rango === 'capital')!;
    expect(RN.saquear(e, c, 0)).toContain('capital');
    expect(RN.arrasada(e, c.clave, 60_000)).toBe(true);
    expect(RN.arrasada(e, c.clave, 200 * 60_000)).toBe(false);
    RN.saquear(e, c, 0);
    expect(e.capitales).toEqual([c.reino]);
    expect(RN.botinCiudad(c).oro).toBeGreaterThan(RN.botinCiudad({ ...c, rango: 'puesto' }).oro);
    expect(RN.hostilesCerca(e, c, 30, 60_000).some((h) => h.clave === c.clave)).toBe(false);
    expect(RN.hostilesCerca(RN.nuevoEstado(), c, 30, 0).some((h) => h.clave === c.clave)).toBe(true);
  });
  it('H017: el botín de una ciudad vale 4-10 minutos de tus ingresos, nunca menos que antes', () => {
    const c = todas.find((q) => q.rango === 'ciudad')!, antes = RN.botinCiudad(c), rico = RN.botinCiudad(c, { oro: 450, madera: -20 });
    expect(rico.oro).toBe(450 * RN.MINUTOS_BOTIN.ciudad); expect(rico.madera).toBe(antes.madera); expect(RN.botinCiudad(c, { oro: 5 })).toEqual(antes);
    expect(RN.saquear(RN.nuevoEstado(), c, 0)).toContain('saqueada!'); expect(RN.saquear(RN.nuevoEstado(), todas.find((q) => q.rango === 'puesto')!, 0)).toContain('saqueado!');
  });
  it('descubrir un reino solo avisa la primera vez y nunca en el mapa viejo', () => {
    const e = RN.nuevoEstado(), c = todas[0];
    expect(RN.pisar(e, 100, 100)).toBeNull();
    expect(RN.pisar(e, c.x, c.y)).toContain(RN.DEF_REINO[c.reino].nombre);
    expect(RN.pisar(e, c.x, c.y)).toBeNull();
  });
  it('fauna de los biomas nuevos', () => {
    let n = 0;
    for (const c of todas.slice(0, 30)) n += RN.faunaEn(c.x - 200, c.y - 200, c.x + 200, c.y + 200, () => true).length;
    expect(n).toBeGreaterThan(0);
    const c = todas.map((q) => RN.faunaEn(q.x - 200, q.y - 200, q.x + 200, q.y + 200, () => true)).find((l) => l.length)![0];
    expect(RN.faunaDe(c.clave)?.tipo).toBe(c.guardia[0]);
    expect(RN.faunaEn(100, 100, 400, 400, () => true)).toEqual([]);
  }, 120000);
});
