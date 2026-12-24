import { describe, it, expect } from 'vitest';
import * as F from './finale';
import { PAPELES } from './hordas';
import { DEFU } from './combate';

const lista: F.FotoFinal = { era: 5, nivelCastillo: 15, maravillas: 1, clanesCaidos: 3 };

describe('final de la partida', () => {
  it('coronarse pide los cuatro requisitos', () => {
    expect(F.puedeCoronarse(lista)).toBe(true);
    expect(F.puedeCoronarse({ ...lista, clanesCaidos: 2 })).toBe(false);
    expect(F.requisitos({ ...lista, era: 4 }).filter((r) => !r.hecho).length).toBe(1);
    const e = F.nuevo();
    expect(F.empezar(e)).toBe(false);
    expect(F.coronar(e, { ...lista, maravillas: 0 }, 1)).toBe(false);
    expect(F.coronar(e, lista, 5)).toBe(true);
    expect(F.coronar(e, lista, 6)).toBe(false);
    expect(e.coronado).toBe(5);
  });
  it('el asedio pasa por sus 3 fases y acaba en victoria', () => {
    const e = F.nuevo(); F.coronar(e, lista, 1);
    expect(F.empezar(e)).toBe(true); expect(F.motivoNoAsedio(e)).toBeTruthy();
    expect(F.tick(e, 0, 0.1, 2)).toEqual({ t: 'fase', fase: 0 });
    F.lanzar(e);
    expect(F.tick(e, 30, 1, 2)).toBeNull();
    expect(F.tick(e, 0, 1, 2)).toBeNull(); // pasa a la fase 1 con pausa
    expect(e.asedio!.fase).toBe(1);
    expect(F.tick(e, 0, F.PAUSA_S - 1, 2)).toBeNull();
    expect(F.tick(e, 0, 2, 2)).toEqual({ t: 'fase', fase: 1 }); F.lanzar(e);
    F.tick(e, 0, 1, 2); F.tick(e, 0, F.PAUSA_S + 1, 2); F.lanzar(e);
    expect(F.tick(e, 0, 1, 99)).toEqual({ t: 'victoria' });
    expect(e.victoria).toBe(99); expect(e.asedio).toBeNull();
  });
  it('dejarse saquear no hace pasar de fase: se repite una vez y luego fracasa (C007)', () => {
    const e = F.nuevo(); F.coronar(e, lista, 1); F.empezar(e); F.tick(e, 0, 1, 2); F.lanzar(e);
    expect(F.tick(e, 10, 1, 2, 22)).toBeNull(); expect(F.tick(e, 0, 1, 2, 10)).toEqual({ t: 'repite' }); expect(e.asedio!.fase).toBe(0);
    F.tick(e, 0, F.PAUSA_S + 1, 2); F.lanzar(e); expect(F.tick(e, 0, 1, 2, 20)).toEqual({ t: 'fracaso' }); expect(e.asedio).toBeNull();
    F.empezar(e); F.tick(e, 0, 1, 2); F.lanzar(e); F.tick(e, 0, 1, 2, 3); expect(e.asedio!.fase).toBe(1); // unos pocos que se cuelan no estropean la defensa
  });
  it('si fracasa se puede reintentar', () => {
    const e = F.nuevo(); F.coronar(e, lista, 1); F.empezar(e); F.fracasar(e);
    expect(F.empezar(e)).toBe(true); expect(e.intentos).toBe(2);
  });
  it('las tropas de las fases existen y sus papeles cuadran con su tipo', () => {
    for (const f of F.FASES) for (const t of f.tropas) {
      expect(DEFU[t.tipo]).toBeTruthy();
      if (t.papel !== undefined) expect(PAPELES[t.papel].base).toBe(t.tipo);
    }
    expect(F.FASES[2].tropas.filter((t) => t.rey).length).toBe(1);
    expect(F.duracion(3 * 3600000 + 25 * 60000)).toBe('3 h 25 min');
  });
});
