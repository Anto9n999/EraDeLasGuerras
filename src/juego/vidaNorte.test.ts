import { describe, it, expect } from 'vitest';
import * as VN from './vidaNorte';
import * as TN from './turnos';

const ctx = (o: Partial<VN.CtxPeticion> = {}): VN.CtxPeticion => ({ sobrecargadas: 0, albos: 0, colonias: 1, conCalor: 0, conEnfermeria: 0, maxTrabajo: 10, leyes: [], ...o });

describe('vida en las colonias del norte (v0.99.179)', () => {
  it('facciones: piden, se cumple sola y suben; si no, bajan', () => {
    const e = VN.nuevoNorte(); e.petT = 0;
    const r = VN.tickPeticion(e, 1, ctx(), () => 0.1);
    expect(r.nueva).toBeDefined();
    const f = VN.PETICIONES[e.pet!.id].faccion, antes = e.apoyo[f];
    const ok = VN.resolver(e, true); expect(ok.cumplida).toBeDefined(); expect(e.apoyo[f]).toBe(antes + VN.PREMIO_PET.apoyo);
    e.pet = { id: 'turno_corto', t: 0 };
    expect(VN.tickPeticion(e, 1, ctx({ maxTrabajo: 8 })).cumplida).toBe('turno_corto');
    e.pet = { id: 'carbon', t: 0 };
    expect(VN.tickPeticion(e, VN.PLAZO_PET + 1, ctx()).fallida).toBe('carbon');
    expect(VN.bonoArdientes({ ...e, apoyo: { ardientes: 80, escarchados: 0 } })).toBeGreaterThan(1);
  });
  it('gran ventisca: calma → aviso → ventisca', () => {
    const v = { t: 0 };
    expect(VN.faseVentisca(v).fase).toBe('calma');
    v.t = VN.CADA_VENTISCA - VN.DURA_VENTISCA - 10; expect(VN.faseVentisca(v).fase).toBe('aviso');
    v.t = VN.CADA_VENTISCA - 10; expect(VN.faseVentisca(v).fase).toBe('ventisca');
  });
  it('exploradores pueden morir; refugiados solo entran si caben', () => {
    expect(VN.volver(3, false, () => 0).muertos).toBe(3);
    const b = VN.volver(3, false, () => 0.99); expect(b.muertos).toBe(0); expect(b.vuelven).toBe(3);
    expect(VN.caben({ n: 5, heridos: 1, t: 0 }, 2)).toBe(2);
    expect(VN.caben({ n: 5, heridos: 1, t: 0 }, 0)).toBe(0);
  });
  it('congelación y tratamiento radical dejan mancos en vez de muertos', () => {
    const s = TN.nuevoTurno(); s.acc = 1.5;
    const r = TN.tickTurno(s, 10, 0, 1, () => 0, [], { congela: 1 });
    expect(r.mancos).toBeGreaterThan(0); expect(s.heridos.length).toBe(0);
    const t = { ...TN.nuevoTurno(), heridos: [{ t: TN.MUERE_S }] };
    const r2 = TN.tickTurno(t, 0, 0, 1, () => 0.5, ['tratamiento_radical']);
    expect(r2.muertos).toBe(0); expect(r2.mancos).toBe(1);
  });
  it('normaliza partidas viejas', () => {
    expect(VN.normalizarNorte(undefined).apoyo.ardientes).toBe(50);
    expect(VN.normalizarCol({ dilema: 'raro' }).dilema).toBeNull();
    expect(Object.keys(VN.DILEMAS).length).toBeGreaterThanOrEqual(6);
  });
});
