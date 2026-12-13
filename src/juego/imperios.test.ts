import { describe, it, expect } from 'vitest';
import * as I from './imperios';
import * as M from '../mundo/mundo';

describe('imperios NPC', () => {
  it('hay imperios de todos los tipos y uno solo responsable de las oleadas', () => {
    expect(I.IMPERIOS.length).toBeGreaterThanOrEqual(8);
    for (const v of ['militar', 'comercial'] as const) for (const a of ['hostil', 'neutral', 'amistoso'] as const) {
      if (v === 'comercial' && a === 'hostil') continue;
      expect(I.IMPERIOS.some((d) => d.vocacion === v && d.actitud === a), `${v} ${a}`).toBe(true);
    }
    expect(I.IMPERIOS.filter((d) => d.oleadas)).toHaveLength(1);
    expect(I.RESPONSABLE.actitud).toBe('hostil');
  });
  it('cada imperio vive en tierra firme del mundo nuevo, lejos del inicio, con capital y aldeas', () => {
    const [ix, iy] = M.inicio();
    for (const d of I.IMPERIOS) {
      const p = I.poblados(d);
      expect(p[0].capital).toBe(true);
      expect(p.length, d.id).toBeGreaterThanOrEqual(3);
      for (const q of p) {
        expect(M.VELOCIDAD[M.tipoEn(Math.floor(q.x), Math.floor(q.y))], `${d.id} ${q.nombre}`).toBeGreaterThan(0);
        expect(q.x >= M.BASE || q.y >= M.BASE, `${d.id} fuera del mundo original`).toBe(true);
      }
      expect(Math.hypot(p[0].x - ix, p[0].y - iy)).toBeGreaterThan(2000);
    }
  }, 120000);
  it('las posiciones guardadas coinciden con la búsqueda sobre el mundo (si el mapa cambia, hay que regenerarlas)', () => {
    for (const d of I.IMPERIOS) expect(I.poblados(d).map((p) => [p.x, p.y]), d.id).toEqual(I.buscarPoblados(d).map((p) => [p.x, p.y]));
  }, 300000);
  it('diplomacia: de la paz al comercio y la alianza, con requisitos', () => {
    const e = I.nuevosImperios(), d = I.imperio('ambar'), r = e.ambar;
    expect(I.motivoNo('comercio', d, r, 0)).toBeTruthy(); // sin paz
    expect(I.motivoNo('paz', d, r, 0)).toBeNull(); // neutral: rel 0
    I.hacer('paz', d, r, 0);
    expect(I.motivoNo('comercio', d, r, 1e6)).toBeTruthy(); // falta confianza
    for (let t = 0; t < 4; t++) I.hacer('regalo', d, r, t * 1e6);
    expect(I.motivoNo('comercio', d, r, 1e7)).toBeNull();
    I.hacer('comercio', d, r, 1e7);
    expect(I.ingresoComercio(e, 1)).toBeGreaterThan(0);
    r.rel = 80;
    expect(I.motivoNo('alianza', d, r, 2e7)).toBeNull();
    I.hacer('alianza', d, r, 2e7);
    expect(I.defensaAliados(e, 1)).toBeGreaterThan(0);
    I.hacer('romper', d, r, 3e7);
    expect(r.pacto).toBe('ninguno');
    expect(r.rel).toBeLessThan(80);
  });
  it('un hostil no acepta la paz hasta que se le aplaca con regalos; el tributo da tregua', () => {
    const e = I.nuevosImperios(), d = I.RESPONSABLE, r = e[d.id];
    expect(I.motivoNo('paz', d, r, 0)).toMatch(/desprecian/);
    expect(I.motivoNo('tributo', d, r, 0)).toBeNull();
    expect(I.costeAccion('tributo', d, 3, r)).toBeGreaterThan(I.costeAccion('regalo', d, 3, r));
    I.hacer('tributo', d, r, 1000);
    const p = I.planOleada(e, { x: 8000, y: 8000 }, 2000, 1);
    expect(p.imperio).not.toBe('draconis'); // con tregua del responsable, atacan otros hostiles sin apaciguar
  });
  it('las oleadas las envía el imperio responsable y salen de su capital', () => {
    const e = I.nuevosImperios();
    const p = I.planOleada(e, { x: 8000, y: 8000 }, 0, 1, 0.1);
    expect(p.imperio).toBe(I.RESPONSABLE.id);
    expect(p.pospone).toBeUndefined();
    const cap = I.capital(I.RESPONSABLE);
    expect(p.origen.x).toBe(cap.x);
    expect(e.draconis.enviadas).toBe(1);
  });
  it('si todos los hostiles están apaciguados no hay oleada; rechazar hordas debilita y acaba en tregua', () => {
    const e = I.nuevosImperios();
    for (const d of I.IMPERIOS) if (d.actitud === 'hostil') e[d.id].pacto = 'paz';
    expect(I.planOleada(e, { x: 1, y: 1 }, 0, 1).pospone).toBeGreaterThan(0);
    const f = I.nuevosImperios();
    let msg: string | null = null, n = 0;
    while (!msg?.includes('tregua') && n++ < 30) msg = I.oleadaRepelida(f, 'draconis', 0);
    expect(msg).toContain('tregua');
    expect(f.draconis.treguaHasta).toBeGreaterThan(0);
    const pl = I.planOleada({ ...f, ceniza: { ...f.ceniza, pacto: 'paz' }, tormenta: { ...f.tormenta, pacto: 'paz' } }, { x: 1, y: 1 }, 1000, 1);
    expect(pl.pospone).toBeGreaterThan(0);
  });
  it('la fuerza de la oleada sigue al poder del imperio', () => {
    const e = I.nuevosImperios();
    const a = I.planOleada(e, { x: 1, y: 1 }, 0, 1, 0.1).mult;
    e.draconis.poder = 50;
    expect(I.planOleada(e, { x: 1, y: 1 }, 0, 2, 0.1).mult).toBeLessThan(a);
  });
  it('normalizar completa partidas antiguas', () => {
    const n = I.normalizar(undefined);
    expect(Object.keys(n)).toHaveLength(I.IMPERIOS.length);
    expect(I.normalizar({ draconis: { ...n.draconis, rel: 5 } } as I.EstadoImperios).draconis.rel).toBe(5);
  });
});
