import { describe, it, expect } from 'vitest';
import * as I from './imperios';
import * as M from '../mundo/mundo';

describe('imperios NPC', () => {
  it('hay imperios de todos los tipos y uno solo responsable de las oleadas', () => {
    expect(I.IMPERIOS.length).toBeGreaterThanOrEqual(8);
    for (const v of ['militar', 'comercial'] as const) for (const a of ['hostil', 'neutral', 'amistoso'] as const) {
      if ((v === 'comercial' && a === 'hostil') || (v === 'militar' && a === 'amistoso')) continue; // los comerciales nunca atacan; los militares como mucho son neutrales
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
  }, 600000);
  it('las posiciones guardadas siguen en tierra firme y abierta (v0.99.409: el continente creció y las ciudades no se mueven)', () => {
    for (const d of I.IMPERIOS) for (const p of I.poblados(d)) { let pisable = 0; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (M.VELOCIDAD[M.tipoEn(Math.floor(p.x) + i, Math.floor(p.y) + j)] > 0) pisable++; expect(pisable, d.id + ' ' + p.nombre).toBeGreaterThan(54); }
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
    expect(I.motivoNo('paz', d, r, 0)).toMatch(/hostil por naturaleza/);
    expect(I.motivoNo('regalo', d, r, 0)).toBeTruthy();
    expect(I.actitud(d, { ...r, rel: 90 })).toBe('hostil'); // los hostiles siempre hostiles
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
    while (!f.draconis.treguaHasta && n++ < 30) msg = I.oleadaRepelida(f, 'draconis', 0);
    expect(msg).toContain('tregua de 30'); expect(n).toBe(I.RECHAZOS_TREGUA); const g = I.nuevosImperios(); I.oleadaTriunfa(g, 'draconis'); expect(g.draconis.poder).toBe(90); for (let i = 0; i < 9; i++) I.oleadaTriunfa(g, 'draconis'); expect(g.draconis.poder).toBe(56);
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
  it('un neutral o amistoso se puede convertir en enemigo (guerra) y volver a neutral con regalos y paz; un militar nunca llega a amistoso', () => {
    const e = I.nuevosImperios(), d = I.imperio('marfil'), r = e.marfil;
    expect(I.actitud(d, r)).toBe('neutral');
    r.rel = 90;
    expect(I.actitud(d, r)).toBe('neutral'); // militar: como mucho neutral
    expect(I.actitud(I.imperio('jade'), { ...e.jade, rel: 90 })).toBe('amistoso');
    I.hacer('guerra', d, r, 0);
    expect(I.actitud(d, r)).toBe('hostil');
    expect(I.motivoNo('guerra', d, r, 1)).toBeTruthy();
    let t = 0;
    while (I.motivoNo('paz', d, r, t)) { if (r.rel < 100) I.hacer('regalo', d, r, t); t += 1e6; if (t > 5e7) break; }
    expect(I.motivoNo('paz', d, r, t)).toBeNull();
    I.hacer('paz', d, r, t);
    expect(I.actitud(d, r)).toBe('neutral');
  });
  it('conquista: la plaza entra en tu influencia (no es tuya), da tributo y debilita al imperio; la capital frena sus oleadas', () => {
    const e = I.nuevosImperios(), inf: I.Influencia = {};
    const d = I.RESPONSABLE;
    const cerca = I.capital(d);
    const pl = I.plazasHostiles(e, inf, cerca, 100);
    expect(pl.length).toBeGreaterThan(0);
    expect(pl.find((q) => q.clave === I.claveP(d, 0))!.nivel).toBe(4);
    // un imperio que no está en guerra contigo no defiende sus poblados
    expect(I.plazasHostiles(e, inf, I.capital(I.imperio('jade')), 100)).toHaveLength(0);
    const antes = e.draconis.poder;
    expect(I.tomarPlaza(e, inf, I.claveP(d, 1), 0)).toContain('influencia');
    expect(e.draconis.poder).toBeLessThan(antes);
    expect(I.tributoTotal(inf).oro).toBeGreaterThan(0);
    expect(I.plazasHostiles(e, inf, cerca, 100).some((q) => q.clave === I.claveP(d, 1))).toBe(false);
    expect(I.tomarPlaza(e, inf, I.claveP(d, 1), 0)).toBeNull(); // no se toma dos veces
    expect(I.sometido(inf, d.id)).toBe(false);
    I.tomarPlaza(e, inf, I.claveP(d, 0), 0);
    expect(I.sometido(inf, d.id)).toBe(true);
    const p = I.planOleada(e, { x: 8000, y: 8000 }, 0, 1, 0.1, inf);
    expect(p.imperio).not.toBe('draconis');
  });
});

describe('diplomacia en persona (v0.84)', () => {
  const d = I.IMPERIOS.find((x) => x.actitud !== 'hostil' && x.vocacion === 'comercial')!;
  it('en persona: más barato, menos espera, menos confianza y regalos dobles', () => {
    const r = I.nuevosImperios()[d.id];
    expect(I.costeAccion('regalo', d, 1, r, true)).toBe(Math.round(I.costeAccion('regalo', d, 1, r) * I.REBAJA_PERSONA));
    r.rel = -30;
    expect(I.motivoNo('paz', d, r, 0)).toMatch(/desprecian/);
    expect(I.motivoNo('paz', d, r, 0, true)).toBeNull();
    r.rel = 0; I.hacer('regalo', d, r, 1000, true);
    expect(r.rel).toBe(24);
    expect(I.motivoNo('regalo', d, r, 1000 + I.ESPERA.regalo / 2 + 1, true)).toBeNull();
    expect(I.motivoNo('regalo', d, r, 1000 + I.ESPERA.regalo / 2 + 1)).toMatch(/Espera/);
  });
  it('visita de Estado: sube la relación una vez cada media hora; los hostiles no te reciben', () => {
    const r = I.nuevosImperios()[d.id], antes = r.rel;
    expect(I.visita(d, r, 1000)).toMatch(/Visita/);
    expect(r.rel).toBeGreaterThan(antes);
    expect(I.visita(d, r, 2000)).toBeNull();
    expect(I.visita(d, r, 1000 + I.VISITA_ESPERA)).toMatch(/Visita/);
    const h = I.IMPERIOS.find((x) => x.actitud === 'hostil')!;
    expect(I.visita(h, I.nuevosImperios()[h.id], 0)).toBeNull();
  });
  it('el aviso de horda lleva el artículo de quien la envía', () => {
    expect(I.planOleada(I.nuevosImperios(), { x: 8000, y: 8000 }, 0, 1, 0.1).texto).toBe('el Imperio Draconiano (Draconia Magna)');
    expect(I.IMPERIOS.map((d) => I.conArticulo(d.nombre).split(' ')[0])).toEqual(['el', 'los', 'el', 'el', 'la', 'la', 'la', 'el', 'las']);
    expect(['Señorío de la Brea', 'Legión de Ceniza', 'Clanes del Mamut'].map(I.deArticulo)).toEqual(['del Señorío de la Brea', 'de la Legión de Ceniza', 'de los Clanes del Mamut']);
    expect(['Trono de Escarcha', 'Hegemonía de Latón', 'Cónclave del Éter Velado', 'Clanes del Mamut'].map((n) => I.conArticulo(n).split(' ')[0])).toEqual(['el', 'la', 'el', 'los']);
  });
  it('quien ataca, con su artículo y el verbo que toca', () => {
    expect(I.reinoAtaca('Clanes de la Ceniza')).toBe('Los Clanes de la Ceniza atacan'); expect(I.reinoAtaca('Ciudades de Jade')).toBe('Las Ciudades de Jade atacan');
    expect(I.reinoAtaca('Orden del Escudo')).toBe('La Orden del Escudo ataca'); expect(I.reinoAtaca('Pacto de la Tormenta')).toBe('El Pacto de la Tormenta ataca');
  });
  it('H007: las tres primeras hordas son siempre de saurios; después, a veces manda otro', () => {
    for (let o = 1; o <= I.HORDAS_SAURIAS; o++) for (const a of [0, 0.5, 0.8, 0.95, 0.99]) expect(I.planOleada(I.nuevosImperios(), { x: 8000, y: 8000 }, 0, o, a).imperio).toBe('draconis');
    expect([0.8, 0.9, 0.95, 0.99].some((a) => I.planOleada(I.nuevosImperios(), { x: 8000, y: 8000 }, 0, I.HORDAS_SAURIAS + 1, a).imperio !== 'draconis')).toBe(true);
    const f = I.nuevosImperios(); f.draconis.pacto = 'paz'; expect(I.planOleada(f, { x: 8000, y: 8000 }, 0, 1, 0.1).imperio).not.toBe('draconis');
  });
  it('v0.99.529: el tributo de paz sube con las hordas enviadas hasta un techo', () => {
    const d = I.IMPERIOS[0], c = (n: number) => I.costeAccion('tributo', d, 3, { ...I.nuevosImperios()[d.id], enviadas: n });
    expect(c(5)).toBeGreaterThan(c(0)); expect(c(500)).toBe(c(I.TRIBUTO_HORDAS));
  });
});
