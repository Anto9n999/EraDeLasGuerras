import { describe, expect, it } from 'vitest';
import * as IA from './ia';
import * as HO from './hordas';

const arquero = { distancia: true, montada: false, maquina: false }, lancero = { distancia: false, montada: false, maquina: false };

describe('IA con cabeza (v0.99.246)', () => {
  it('los enemigos aprenden que usas muchos tiradores y traen escuderos y rastreadores', () => {
    const m = IA.nuevaMemoria();
    expect(IA.pesosPapel(m).escudero).toBe(1);
    for (let i = 0; i < 6; i++) IA.observarEjercito(m, [arquero, arquero, arquero, lancero]);
    expect(m.distancia).toBeGreaterThan(0.6);
    expect(IA.pesosPapel(m).escudero).toBeGreaterThan(2);
    expect(IA.lecciones(m).join(' ')).toMatch(/escuderos/);
    // y lo olvidan si cambias de costumbre
    for (let i = 0; i < 8; i++) IA.observarEjercito(m, [lancero, lancero]);
    expect(m.distancia).toBeLessThan(IA.UMBRAL);
  });
  it('la horda con lo aprendido trae más escuderos', () => {
    const m = IA.nuevaMemoria(); m.distancia = 1;
    let rnd = 1; const r = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
    const cuenta = (pesos?: Record<string, number>) => { let n = 0; for (let k = 0; k < 40; k++) n += HO.planHorda(2, 1, 20, r, undefined, pesos).variantes.filter((v) => HO.VARIANTES[v].papel.id === 'escudero').length; return n; };
    expect(cuenta(IA.pesosPapel(m))).toBeGreaterThan(cuenta() * 2);
  });
  it('atacan por el lado más flojo y recuerdan dónde perdieron', () => {
    const m = IA.nuevaMemoria(); m.vistas = 5;
    let veces = 0; for (let i = 0; i < 200; i++) if (IA.elegirLado(m, [4, 0, 5, 6], Math.random) === 1) veces++;
    expect(veces).toBeGreaterThan(120); // el este no tiene torres (y un 30 % al azar)
    m.ultimoLado = 1; m.saqueo = false; IA.asentarHorda(m); IA.asentarHorda(m); m.ultimoLado = 1; IA.asentarHorda(m);
    expect(m.fallos[1]).toBeGreaterThan(1);
  });
  it('el Rey en primera fila se convierte en objetivo', () => {
    const m = IA.nuevaMemoria();
    const a: IA.InfoAtacante = { bando: 'enemigo', distancia: false, aggro: 10 };
    const rey = { dist: 5, vida: 1, distancia: false, montada: false, maquina: false, juntoRey: false, esRey: true }, soldado = { ...rey, dist: 3, esRey: false };
    expect(IA.puntuar(a, soldado, m)).toBeGreaterThan(IA.puntuar(a, rey, m));
    for (let i = 0; i < 400; i++) IA.notarRey(m, true, 1);
    expect(IA.puntuar(a, rey, m)).toBeGreaterThan(IA.puntuar(a, soldado, m));
  });
  it('tu ejército protege al Rey, remata heridos y los rápidos enemigos van a por tus tiradores', () => {
    const yo: IA.InfoAtacante = { bando: 'rey', distancia: false, aggro: 8 };
    const base = { dist: 3, vida: 1, distancia: false, montada: false, maquina: false, juntoRey: false };
    expect(IA.puntuar(yo, { ...base, dist: 6, juntoRey: true })).toBeGreaterThan(IA.puntuar(yo, base));
    expect(IA.puntuar(yo, { ...base, vida: 0.1 })).toBeGreaterThan(IA.puntuar(yo, base));
    const rapido: IA.InfoAtacante = { bando: 'enemigo', distancia: false, papel: 'rastreador', aggro: 10 };
    expect(IA.puntuar(rapido, { ...base, dist: 6, distancia: true })).toBeGreaterThan(IA.puntuar(rapido, base));
  });
  it('heridos que se retiran, tiradores que se apartan, persecuciones con cabeza y formación por clase', () => {
    expect(IA.debeRetirarse(0.2, 1, false)).toBe(true);
    expect(IA.debeRetirarse(0.2, 0, false)).toBe(false);
    expect(IA.debeRetirarse(0.5, 0, true)).toBe(true);
    expect(IA.debeRetirarse(0.7, 0, true)).toBe(false);
    expect(IA.debeApartarse(5, 1)).toBe(true); expect(IA.debeApartarse(1.2, 1)).toBe(false);
    expect(IA.persecucionSegura(6, 1)).toBe(false); expect(IA.persecucionSegura(2, 1)).toBe(true);
    const f = IA.formacion(4, 3, { x: 0, y: 0 }, { x: 10, y: 0 });
    expect(f.cuerpo.every((p) => p.x > 0)).toBe(true); // delante, hacia el peligro
    expect(f.dist.every((p) => p.x < 0)).toBe(true); // detrás
  });
  it('segunda capa (v0.99.247): fuego concentrado, marcha en bloque, flanqueo, desbandada y bestias con instinto', () => {
    expect(IA.bonoFoco(2)).toBeGreaterThan(IA.bonoFoco(0)); expect(IA.bonoFoco(10)).toBe(IA.bonoFoco(3));
    expect(IA.debeEsperar(10, 20)).toBe(true); expect(IA.debeEsperar(18, 20)).toBe(false);
    const c = { x: 0, y: 0, radio: 10 }, f = IA.puntoFlanco(c, { x: 30, y: 0 }, 1);
    expect(Math.hypot(f.x, f.y)).toBeCloseTo(16); expect(f.y).toBeGreaterThan(5); // a un lado, no de frente
    expect(IA.seDesbanda(3, 10, false)).toBe(true); expect(IA.seDesbanda(3, 10, true)).toBe(false); expect(IA.seDesbanda(5, 10, false)).toBe(false);
    expect(IA.huyeBestia(0.2, false)).toBe(true); expect(IA.huyeBestia(0.2, true)).toBe(false);
  });
  it('tercera capa (v0.99.248): aprenden que confías en las torres', () => {
    const m = IA.nuevaMemoria();
    for (let i = 0; i < 6; i++) IA.observarTorres(m, 20, 10);
    expect(IA.pesosPapel(m).coloso).toBeGreaterThan(1.8);
    expect(IA.lecciones(m).join(' ')).toMatch(/torres/);
  });
});
