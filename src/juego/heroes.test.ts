import { describe, it, expect } from 'vitest';
import * as H from './heroes';

describe('el Rey y sus héroes (v0.27)', () => {
  it('niveles y títulos', () => {
    expect(H.nivelDe(0)).toBe(1);
    expect(H.nivelDe(H.xpPara(5))).toBe(5);
    expect(H.nivelDe(H.xpPara(5) - 1)).toBe(4);
    expect(H.nivelDe(1e9)).toBe(H.NIVEL_MAX);
    expect(H.tituloDe(1)).toBe('Caudillo');
    expect(H.tituloDe(6)).toBe('Rey');
    expect(H.tituloDe(20)).toBe('Leyenda viva');
    expect(H.bonoNivel(3)).toEqual({ vida: 12, ataque: 2 });
  });
  it('equipo: suma de bonos', () => {
    const r = H.nuevoRey();
    r.equipo = { arma: 'espada_laton', armadura: 'cota', amuleto: 'amuleto_viento' };
    expect(H.bonoEquipo(r)).toEqual({ ataque: 9, vida: 40, vel: 0.12, oro: 0 });
  });
  it('linaje: el heredero sube de generación y hereda el 80 %', () => {
    const r = H.nuevoRey();
    r.xp = 1000;
    expect(H.nombreRey(r.linaje)).toBe('Aldric I de Escama');
    expect(H.heredar(r)).toBe('Aldric II de Escama');
    expect(r.xp).toBe(800);
    expect(H.heredar(r, 'Martín')).toBe('Martín I de Escama'); expect(H.heredar(r)).toBe('Martín II de Escama'); expect(r.linaje.generacion).toBe(4);
    r.linaje.nombre = 'Aldric'; delete r.linaje.orden; r.linaje.generacion = 14;
    expect(H.nombreRey(r.linaje)).toBe('Aldric XIV de Escama');
  });
  it('héroes: activos salvo mientras están heridos', () => {
    const r = H.nuevoRey();
    expect(H.heroeActivo(r, 'general', 1000)).toBe(false);
    r.heroes.push({ tipo: 'general', caido: -1 });
    expect(H.heroeActivo(r, 'general', 1000)).toBe(true);
    r.heroes[0].caido = 5000;
    expect(H.heroeActivo(r, 'general', 1000)).toBe(false);
  });
  it('H027: sabe qué guardas mejor que lo que llevas', () => {
    const r = H.nuevoRey(); r.forjadas = ['espada_hierro', 'espada_laton', 'cota', 'amuleto_viento']; const larga = () => 'larga' as const;
    expect(H.mejorGuardado(r, larga)).toEqual([{ hueco: 'larga', id: 'espada_laton' }, { hueco: 'armadura', id: 'cota' }, { hueco: 'amuleto', id: 'amuleto_viento' }]);
    r.equipo.arma = 'espada_laton'; r.equipo.armadura = 'cota'; r.equipo.amuleto = 'amuleto_viento'; expect(H.mejorGuardado(r, larga)).toEqual([]);
    r.equipo.arma = null; r.equipo.escudo = 'x'; expect(H.mejorGuardado(r, larga)).toEqual([]); // no le quita el escudo
    expect(H.mejorGuardado(r, () => 'corta')[0]).toEqual({ hueco: 'larga', id: 'espada_laton' });
  });
});
