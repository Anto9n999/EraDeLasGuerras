import { describe, it, expect } from 'vitest';
import * as PI from './pistas';

const base: PI.CtxPista = { comida: 500, comidaMin: 10, poblacion: 10, vivienda: 20, parados: 0, hordaEn: 300, soldados: 5, fuegos: 0, animo: 70, era: 1, eraLista: false, faltaLlama: false, sinBarda: 0, lealtadMin: 70, puedeCoronar: false, castilloListo: false, murallas: 0, reliquias: 0, madera: 500 };

/** quien ya ha visto las dos lecciones del principio (recursos y trabajadores) */
const yaEnsenado = (): PI.EstadoPistas => { const e = PI.nuevo(); for (const id of ['recursos', 'trabajadores']) e.vistas['p:' + id] = 1; return e; };

describe('consejos contextuales', () => {
  it('las lecciones que antes daba el tutorial salen cuando ya hay gente, y nunca antes que un problema (I061)', () => {
    const e = PI.nuevo(); expect(PI.elegir(e, { ...base, poblacion: 2 }, 100)).toBeNull();
    expect(PI.elegir(e, { ...base, fuegos: 1 }, 0)!.id).toBe('fuego');
    expect(PI.elegir(e, { ...base, poblacion: 5 }, 0)!.id).toBe('recursos'); PI.vista(e, 'recursos');
    expect(PI.elegir(e, { ...base, poblacion: 5 }, 100)).toBeNull(); expect(PI.elegir(e, base, 0)!.id).toBe('trabajadores');
  });
  it('sin problemas no sale ninguno', () => {
    const e = yaEnsenado();
    expect(PI.elegir(e, base, 100)).toBeNull();
  });
  it('espera un rato al empezar y entre consejos', () => {
    const e = PI.nuevo(), c = { ...base, comida: 10, comidaMin: -5 };
    expect(PI.elegir(e, c, 5)).toBeNull();
    const p = PI.elegir(e, c, 60)!;
    expect(p.id).toBe('hambre');
    expect(p.texto(c)).toContain('5');
    PI.vista(e, p.id);
    expect(PI.elegir(e, { ...c, parados: 9, poblacion: 20, vivienda: 30 }, 10)).toBeNull();
    expect(PI.elegir(e, { ...c, parados: 9, poblacion: 20, vivienda: 30 }, PI.RESPIRO_S)!.id).toBe('parados');
  });
  it('cada consejo sale una sola vez y se guarda con prefijo', () => {
    const e = yaEnsenado(), c = { ...base, fuegos: 1 };
    PI.vista(e, PI.elegir(e, c, 100)!.id);
    expect(e.vistas['p:fuego']).toBe(1);
    expect(PI.elegir(e, c, 1000)).toBeNull();
  });
  it('avisa de la Llama de llamas y de la horda sin tropas', () => {
    expect(PI.elegir(PI.nuevo(), { ...base, faltaLlama: true }, 100)!.id).toBe('llama');
    expect(PI.PISTAS.find((p) => p.id === 'llama')!.texto(base)).toContain('Claro de las Llamas Rosas'); // E051: el mismo sitio que dice la Biblioteca
    expect(PI.elegir(PI.nuevo(), { ...base, hordaEn: 40, soldados: 0 }, 100)!.texto({ ...base, hordaEn: 40, soldados: 0 })).toContain('no tienes soldados');
  });
  it('todos los ids son distintos', () => {
    expect(new Set(PI.PISTAS.map((p) => p.id)).size).toBe(PI.PISTAS.length);
  });
  it('el aviso de la horda cuenta los segundos y se quita al llegar', () => {
    const p = PI.PISTAS.find((x) => x.id === 'horda')!;
    expect(p.sigue!({ ...base, hordaEn: 12, soldados: 0 })).toBe(true); expect(p.sigue!({ ...base, hordaEn: 0, soldados: 0 })).toBe(false); expect(p.sigue!({ ...base, hordaEn: 400, soldados: 0 })).toBe(false);
    expect(p.cuando({ ...base, hordaEn: 0, soldados: 0 })).toBe(false);
  });
});
