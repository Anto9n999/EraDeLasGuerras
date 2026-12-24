import { describe, it, expect } from 'vitest';
import * as JG from './jugo';

describe('v0.94 jugo', () => {
  it('la sacudida y el parón se apagan solos', () => {
    JG.sacudir(0.8); JG.paron(0.1);
    expect(JG.escalaTiempo()).toBeLessThan(1);
    for (let i = 0; i < 60; i++) JG.actualizar(1 / 60);
    expect(JG.estado.trauma).toBeLessThan(0.1);
    expect(JG.escalaTiempo()).toBe(1);
  });
  it('las partículas y los textos desaparecen y no pasan del tope', () => {
    for (let i = 0; i < 100; i++) JG.confeti(0, 0, 40);
    expect(JG.estado.particulas.length).toBeLessThanOrEqual(700);
    JG.flotar(0, 0, '+5');
    for (let i = 0; i < 200; i++) JG.actualizar(1 / 30);
    expect(JG.estado.particulas.length).toBe(0);
    expect(JG.estado.textos.length).toBe(0);
  });
  it('el oro por descubrir sale una sola vez, sumado, y en pelea más arriba y pequeño', () => {
    JG.estado.textos.length = 0; for (let i = 0; i < 4; i++) JG.flotarOro(5, 5, 6, false); expect(JG.estado.textos.map((t) => t.texto)).toEqual(['+24 oro por descubrir']);
    JG.flotarOro(5, 5, 6, true); expect(JG.estado.textos.length).toBe(1); expect(JG.estado.textos[0].y).toBeLessThan(3); expect(JG.estado.textos[0].peque).toBe(true); JG.estado.textos.length = 0;
  });
  it('los carteles grandes del mismo sitio salen de uno en uno y sin repetirse', () => {
    JG.estado.textos.length = 0; for (const t of ['A', 'B', 'B', 'C']) JG.flotar(5, 5, t, '#fff', true); JG.flotar(60, 5, 'LEJOS', '#fff', true); JG.flotar(5, 5, '-7');
    const vistos = new Set<string>(); let max = 0;
    for (let i = 0; i < 400; i++) { const g = JG.estado.textos.filter((o) => o.grande && o.x < 20 && o.vida > 0.4); max = Math.max(max, g.length); g.forEach((o) => vistos.add(o.texto)); JG.actualizar(1 / 30); }
    expect(max).toBe(1); expect([...vistos]).toEqual(['A', 'B', 'C']); expect(JG.estado.textos.length + JG.estado.turno.length).toBe(0);
  });
  it('lo que recogen edificios juntos se suma en un número, sin mezclar recursos', () => {
    JG.estado.textos.length = 0; for (const n of [14, 18, 15]) JG.flotar(5 + n / 10, 5, `+${n} madera`, '#fff'); JG.flotar(5, 5, '+3 piedra', '#fff'); JG.flotar(40, 5, '+9 madera', '#fff');
    expect(JG.estado.textos.map((o) => o.texto)).toEqual(['+47 madera', '+3 piedra', '+9 madera']); JG.estado.textos.length = 0;
  });
  it('la racha multiplica la experiencia y se corta si dejas de matar', () => {
    for (let i = 0; i < 6; i++) JG.sumarBaja();
    expect(JG.multRacha(JG.racha.n)).toBe(1.5);
    expect(JG.multRacha(10)).toBe(2);
    JG.actualizarRacha(JG.RACHA_T + 0.1);
    expect(JG.racha.n).toBe(0);
    expect(JG.racha.mejor).toBeGreaterThanOrEqual(6);
  });
  it('los ajustes apagan cada efecto', () => {
    JG.ponerAjuste('sacudida', false); JG.ponerAjuste('particulas', false); JG.ponerAjuste('textos', false); JG.ponerAjuste('paron', false);
    JG.estado.trauma = 0; JG.sacudir(1); JG.confeti(0, 0, 20); JG.flotar(0, 0, 'x'); JG.paron(1);
    expect(JG.estado.trauma).toBe(0); expect(JG.estado.particulas.length).toBe(0); expect(JG.estado.textos.length).toBe(0); expect(JG.escalaTiempo()).toBe(1);
    for (const a of ['sacudida', 'particulas', 'textos', 'paron'] as const) JG.ponerAjuste(a, true);
    JG.confeti(0, 0, 5); expect(JG.estado.particulas.length).toBe(5);
  });
});
