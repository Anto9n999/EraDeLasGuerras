import { describe, it, expect } from 'vitest';
import * as PB from './pueblo';
const DIA = 1440;
const info = (o: Partial<PB.Info> = {}): PB.Info => ({ pop: 20, viv: 20, animo: 60, dt: 1, diaS: DIA, ...o });

describe('v0.99.4 el pueblo: sin techo, manifestaciones y game over', () => {
  it('a los 2 días sin casa se manifiestan, y paran al darles casa', () => {
    const p = PB.nuevo();
    PB.tick(p, info({ pop: 23, dt: DIA }));
    expect(p.manif).toBe(false);
    expect(PB.tick(p, info({ pop: 23, dt: DIA }))).toContain('manif-empieza');
    expect(PB.animo(p, 3)).toBeLessThan(-15);
    expect(PB.tick(p, info({ pop: 23, viv: 24 }))).toContain('manif-acaba');
    expect(p.sinTechoT).toBe(0);
  });
  it('si el Rey muere muchas veces seguidas, el pueblo lo destrona', () => {
    const p = PB.nuevo();
    expect(PB.reyMuere(p)).toBe(5); // una muerte se perdona
    PB.reyMuere(p); PB.reyMuere(p); PB.reyMuere(p);
    expect(p.paciencia).toBeLessThanOrEqual(5);
    PB.reyMuere(p);
    expect(PB.tick(p, info())).toContain('fin');
  });
  it('H078: caer otra vez en el mismo ataque no cuesta más paciencia ni cuenta como otra muerte', () => {
    const p = PB.nuevo(); PB.reyMuere(p); const antes = p.paciencia;
    expect(PB.reyMuere(p, false, true)).toBe(0); expect(p.paciencia).toBe(antes); expect(PB.muertesRecientes(p)).toBe(1);
    expect(PB.reyMuere(p)).toBe(20); // en otro ataque sí
  });
  it('la despoblación agota la paciencia; si todo va bien se recupera', () => {
    const p = PB.nuevo();
    PB.tick(p, info({ pop: 30 }));
    PB.tick(p, info({ pop: 10, dt: 60 }));
    expect(p.paciencia).toBeLessThan(100);
    expect(PB.causas(p, { pop: 10, animo: 60 })[0].id).toBe('despoblacion');
    let fin = false;
    for (let i = 0; i < 20 && !fin; i++) fin = PB.tick(p, info({ pop: 10, dt: 60 })).includes('fin');
    expect(fin).toBe(true);
    const q = PB.nuevo(); q.paciencia = 50;
    PB.tick(q, info({ dt: 600 }));
    expect(q.paciencia).toBeGreaterThan(50);
  });
  it('avisa al bajar de 75, 50 y 25', () => {
    const p = PB.nuevo();
    PB.tick(p, info({ pop: 30 }));
    const ev: string[] = [];
    for (let i = 0; i < 6; i++) ev.push(...PB.tick(p, info({ pop: 10, dt: 60 })));
    expect(ev.filter((e) => e === 'aviso').length).toBeGreaterThanOrEqual(1);
  });
  it('una dinastía acabada sigue acabada al guardar y recargar (E111)', () => {
    const p = PB.nuevo(); p.fin = 'Ha muerto sin familia.'; expect(PB.normalizar(JSON.parse(JSON.stringify(p))).fin).toBe('Ha muerto sin familia.');
  });
  it('H031: en el asedio final no baja la paciencia ni cuentan las caídas, y al acabar hay margen', () => {
    const p = PB.nuevo(); p.popMax = 640; p.paciencia = 20; p.avisado = 25;
    for (let i = 0; i < 600; i++) expect(PB.tick(p, info({ pop: 100, animo: 5, asedio: true }))).toEqual([]);
    for (let i = 0; i < 5; i++) expect(PB.reyMuere(p, true)).toBe(0);
    expect(p.paciencia).toBe(20); expect(PB.muertesRecientes(p)).toBe(0);
    PB.trasAsedio(p, 100); expect(p.paciencia).toBe(PB.PACIENCIA_TRAS_ASEDIO); expect(PB.causas(p, { pop: 100, animo: 60 })).toEqual([]);
    expect(PB.reyMuere(p)).toBe(5); // fuera del asedio, como siempre
  });
});
