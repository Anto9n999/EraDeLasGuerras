import { describe, it, expect } from 'vitest';
import * as LY from './leyendas';

const vmax = (u: { tipo: string }) => (u.tipo === 'kraken' ? 1000 : 100);
describe('jefes de mundo compartidos (v0.40)', () => {
  const nuevo = () => [
    { tipo: 'kraken', campamento: 'jefe:1', vida: 1000 },
    { tipo: 'pirata', campamento: 'jefe:1', vida: 100 },
    { tipo: 'kraken', campamento: 'jefe:2', vida: 1000 },
  ];
  it('el daño de otro rey baja mi copia del jefe (y solo la de esa guarida)', () => {
    const u = nuevo();
    expect(LY.aplicarVidaJefe(u, 'jefe:1', 0.4, vmax)).toBe(true);
    expect(u[0].vida).toBeCloseTo(400);
    expect(u[1].vida).toBe(100); // la escolta no
    expect(u[2].vida).toBe(1000);
  });
  it('nunca le sube la vida (cada uno se queda con la menor)', () => {
    const u = nuevo();
    u[0].vida = 200;
    expect(LY.aplicarVidaJefe(u, 'jefe:1', 0.5, vmax)).toBe(false);
    expect(u[0].vida).toBe(200);
  });
  it('si lo vence otro y yo estaba peleando, cae aquí con sus escoltas', () => {
    const u = nuevo();
    expect(LY.jefeVencidoFuera(u, 'jefe:1')).toBe(true);
    expect(u[0].vida).toBe(0); expect(u[1].vida).toBe(0); expect(u[2].vida).toBe(1000);
    expect(LY.jefeVencidoFuera(u, 'jefe:9')).toBe(false); // no estaba allí: no hay botín
  });
  it('solo se avisa por la red cuando la vida baja de verdad', () => {
    expect(LY.avisarVidaJefe(undefined, 1)).toBe(false);
    expect(LY.avisarVidaJefe(undefined, 0.98)).toBe(true);
    expect(LY.avisarVidaJefe(0.98, 0.975)).toBe(false);
    expect(LY.avisarVidaJefe(0.98, 0.96)).toBe(true);
    expect(LY.avisarVidaJefe(0.005, 0)).toBe(true);
  });
});
