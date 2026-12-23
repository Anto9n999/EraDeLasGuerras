import { describe, it, expect } from 'vitest';
import * as PB from './pueblo';
import * as CJ from './cortejo';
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
  it('morir soltero no acaba la dinastía hasta que se ha podido casar', () => {
    const p = PB.nuevo(); PB.tick(p, info({ pop: 60, viv: 90, dt: 7000 })); expect(PB.finGracia(p)).toBe(Infinity);
    PB.tick(p, info({ pop: 80, viv: 90 })); expect(PB.finGracia(p)).toBe(7001 + 900);
    PB.tick(p, info({ pop: 40, viv: 90, dt: 1000 })); expect(PB.finGracia(p)).toBeLessThan(p.reloj);
    const r = PB.nuevo(); PB.tick(r, info({ pop: 80, viv: 90, dt: 60 })); expect(PB.finGracia(r)).toBe(5700);
    expect(CJ.DEF.pueblo.cond({ pob: PB.VECINOS_BODA, felicidad: 60, eds: () => 0, nivel: 1, abatidos: 0, oro: 0, extranjera: null })).toBe(true);
  });
});
