import { describe, it, expect } from 'vitest';
import * as NV from './nieve';
import * as FP from './faunaPolar';
import { DEFU } from './combate';
import { T, BANQUISA, tipoEn } from '../mundo/mundo';

describe('v0.99.152: nieve y hielo del norte', () => {
  it('lo pesado se hunde en la nieve y rompe el hielo; lo ligero y lo local pasan', () => {
    expect(NV.pesoTropa(DEFU.tanque_pesado, false)).toBe('pesado');
    expect(NV.pesoTropa(DEFU.triceratops, false)).toBe('pesado');
    expect(NV.pesoTropa(DEFU.lancero, false)).toBe('ligero');
    expect(NV.pesoTropa(DEFU.raptor, false)).toBe('ligero');
    expect(NV.pesoTropa(DEFU.pterodactilo, false)).toBe('local');
    expect(NV.pesoTropa(DEFU.tanque_pesado, true)).toBe('local');
    const y = -(BANQUISA + 2000);
    expect(NV.velEn('pesado', y, T.TUNDRA, false)).toBeLessThan(0.5);
    expect(NV.velEn('pesado', y, T.TUNDRA, true)).toBe(1); // carretera, puente o senda
    expect(NV.velEn('pesado', 500, T.PRADERA, false)).toBe(1); // en el sur, nada
    expect(NV.rompeHielo('pesado', y, T.MAR_HELADO, false)).toBe(true);
    expect(NV.rompeHielo('pesado', y, T.MAR_HELADO, true)).toBe(false);
    expect(NV.rompeHielo('ligero', y, T.MAR_HELADO, false)).toBe(false);
    expect(NV.hieloPisable(-BANQUISA + 100, T.MAR_HELADO)).toBe(false); // la banquisa abierta sigue pidiendo rompehielos
  });
  it('la trompapala abre sendas que la nieve tapa a los 20 minutos', () => {
    const s: NV.Sendas = new Map();
    NV.abrirSenda(s, 100.5, -9000.5);
    expect(NV.enSenda(s, 100.5, -9000.5)).toBe(true);
    expect(NV.enSenda(s, 101.5, -9000.5)).toBe(true);
    NV.taparSendas(s, NV.DURA_SENDA - 1);
    expect(NV.enSenda(s, 100.5, -9000.5)).toBe(true);
    NV.taparSendas(s, 2);
    expect(s.size).toBe(0);
  });
  it('hay trompapalas salvajes (pocas) en la tundra y la taiga', () => {
    const l = FP.trompapalasEn(-16000, -12000, 48000, -BANQUISA, tipoEn);
    expect(l.length).toBeGreaterThan(5);
    for (const p of l.slice(0, 10)) expect([T.TUNDRA, T.TAIGA, T.ESTEPA_MAMUT, T.BOSQUE_ESCARCHA]).toContain(tipoEn(Math.floor(p.x), Math.floor(p.y)));
  }, 600000);
  it('los puestos avanzados se apagan a los 20 minutos', () => {
    const ps: FP.Puesto[] = [{ x: 1, y: -9000 }, { x: 50, y: -9000, fin: 1000 }];
    const r = FP.caducarPuestos(ps, 2000);
    expect(r.apagados.length).toBe(1);
    expect(r.siguen[0].fin).toBe(2000 + FP.DURA_PUESTO * 1000);
  });
});
