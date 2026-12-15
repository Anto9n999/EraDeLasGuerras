import { describe, it, expect } from 'vitest';
import * as NG from './legado';

describe('Partida nueva+ (legado)', () => {
  it('solo tras la victoria', () => {
    expect(NG.motivoNo(null)).toMatch(/Rey Saurio/);
    expect(NG.motivoNo(Date.now())).toBeNull();
  });
  it('cada ciclo sube la dificultad y el empujón', () => {
    expect(NG.multHorda(0)).toBe(1);
    expect(NG.multHorda(2)).toBeCloseTo(1.7);
    expect(NG.multVidaHorda(1)).toBeCloseTo(1.2);
    expect(NG.bonoProd(10)).toBe(0.25);
    expect(NG.oroInicial(1)).toBe(250);
  });
  it('el siguiente legado suma victorias, guarda el mejor tiempo y el nombre del reino', () => {
    let l = NG.siguiente(NG.nuevo(), 'Escamia', 5000);
    expect(l).toMatchObject({ ciclo: 1, victorias: 1, mejor: 5000, reinos: ['Escamia'] });
    l = NG.siguiente(l, 'Ceniza', 9000);
    expect(l.mejor).toBe(5000);
    expect(l.ciclo).toBe(2);
  });
  it('normaliza datos raros y respeta el tope de ciclos', () => {
    expect(NG.normalizar({ ciclo: 99, reinos: [1 as unknown as string, 'a'] })).toMatchObject({ ciclo: NG.MAX_CICLO, reinos: ['a'] });
    expect(NG.normalizar(null).ciclo).toBe(0);
  });
  it('nombres de ciclo', () => {
    expect(NG.nombreCiclo(0)).toBe('Primera partida');
    expect(NG.nombreCiclo(2)).toBe('Partida nueva++');
  });
});
