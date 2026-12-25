import { describe, it, expect, vi } from 'vitest';
import * as C from './combate';

const env = (extra: Partial<C.Entorno> = {}): C.Entorno => ({
  rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, ...extra,
});
const poner = (c: C.Combate, tipo: C.TipoU, bando: C.Bando, x: number, y: number, extra: Partial<C.Unidad> = {}) => {
  const u: C.Unidad = { id: c.sigId++, tipo, bando, x, y, vida: C.DEFU[tipo].vida, cd: 0, flip: false, paso: 0, golpe: 0, ...extra };
  c.unidades.push(u);
  return u;
};
const correr = (c: C.Combate, e: C.Entorno, seg: number) => { const s: C.Suceso[] = []; for (let t = 0; t < seg; t += 0.1) s.push(...C.actualizarCombate(c, e, 0.1)); return s; };

describe('experiencia (v0.41)', () => {
  it('los rangos suben con las victorias y dan más ataque y vida', () => {
    expect(C.rangoDe({})).toBe(0);
    expect(C.rangoDe({ xp: 3 })).toBe(1);
    expect(C.rangoDe({ xp: 8 })).toBe(2);
    expect(C.rangoDe({ xp: 40 })).toBe(3);
    expect(C.bonoRango({ xp: 15 }).ataque).toBeCloseTo(1.36);
    const c = C.nuevoCombate();
    const novato = poner(c, 'lancero', 'rey', 0, 0), vet = poner(c, 'lancero', 'rey', 0, 0, { xp: 8 });
    expect(C.vidaMax(vet) / C.vidaMax(novato)).toBeCloseTo(1.2);
  });
  it('vencer da experiencia y avisa del ascenso', () => {
    const c = C.nuevoCombate();
    const l = poner(c, 'lancero', 'rey', 5000, 5000, { xp: 2 });
    poner(c, 'saqueador', 'horda', 5001, 5000, { vida: 1 });
    const s = correr(c, env({ rey: { x: 4995, y: 5000 } }), 2);
    expect(l.xp).toBe(3);
    expect(s.some((x) => x.tipo === 'ascenso')).toBe(true);
  });
});
describe('moral (v0.41)', () => {
  it('es neutra al empezar y cambia el daño entre 0,85 y 1,15', () => {
    expect(C.factorMoral(C.MORAL_INICIAL)).toBeCloseTo(1);
    expect(C.factorMoral(0)).toBeCloseTo(0.85);
    expect(C.factorMoral(1)).toBeCloseTo(1.15);
  });
  it('sube al vencer, baja al perder soldados y vuelve poco a poco a lo normal', () => {
    const c = C.nuevoCombate();
    for (let i = 0; i < 6; i++) poner(c, 'lancero', 'rey', 5000 + i * 0.4, 5000);
    for (let i = 0; i < 3; i++) poner(c, 'saqueador', 'horda', 5003, 5000 + i * 0.4);
    for (let t = 0; t < 30 && c.unidades.some((u) => u.bando === 'horda'); t += 0.1) C.actualizarCombate(c, env(), 0.1);
    expect(c.unidades.some((u) => u.bando === 'horda')).toBe(false);
    expect(c.moral!).toBeGreaterThan(C.MORAL_INICIAL);
    const c2 = C.nuevoCombate();
    for (let i = 0; i < 3; i++) poner(c2, 'lancero', 'rey', 5000, 5000 + i * 0.4, { vida: 1 });
    poner(c2, 'jefe', 'horda', 5001, 5000);
    correr(c2, env(), 5);
    expect(c2.moral!).toBeLessThan(C.MORAL_INICIAL);
    c2.unidades = [];
    const m = c2.moral!;
    correr(c2, env(), 30);
    expect(c2.moral!).toBeGreaterThan(m);
  });
  it('con la moral por los suelos, los heridos se retiran junto al Rey', () => {
    const c = C.nuevoCombate();
    c.moral = 0.05;
    const l = poner(c, 'lancero', 'rey', 5010, 5000, { vida: 5 });
    poner(c, 'saqueador', 'horda', 5011, 5000, { cd: 99 });
    correr(c, env(), 1.5);
    expect(l.x).toBeLessThan(5009);
  });
});
describe('terreno y altura (v0.41)', () => {
  it('desde arriba se pega más; los disparos contra quien está entre árboles, menos', () => {
    expect(C.factorTerreno(3, 1, false)).toBeCloseTo(1.2);
    expect(C.factorTerreno(1, 3, false)).toBeCloseTo(0.9);
    expect(C.factorTerreno(1, 1, true, 6)).toBeCloseTo(0.8);
    expect(C.factorTerreno(1, 1, false, 6)).toBe(1); // cuerpo a cuerpo: el bosque no protege
  });
  it('se aplica en el combate cuando el mundo da las alturas', () => {
    const pegar = (nivelLancero: number) => {
      const c = C.nuevoCombate();
      poner(c, 'lancero', 'rey', 100, 100);
      const s = poner(c, 'saqueador', 'horda', 100.8, 100, { cd: 99 });
      C.actualizarCombate(c, env({ rey: { x: 90, y: 100 }, nivelEn: (x) => (x < 100.4 ? nivelLancero : 1) }), 0.01);
      return C.DEFU.saqueador.vida - s.vida;
    };
    expect(pegar(2) / pegar(1)).toBeCloseTo(1.2);
  });
});
describe('informes de batalla (v0.41)', () => {
  it('E108: vencer a un jefe con más bajas propias que enemigos no es una derrota', () => {
    const c = C.nuevoCombate();
    for (let i = 0; i < 16; i++) poner(c, 'lancero', 'rey', 5000 + (i % 8) * 0.4, 5000 + Math.floor(i / 8), i < 4 ? { vida: 1, x: 5002.6 } : {});
    poner(c, 'jefe', 'horda', 5003, 5000, { campamento: 'princesa:monstruo:escarcha' });
    let z = 7; const azar = vi.spyOn(Math, 'random').mockImplementation(() => (z = (z * 16807) % 2147483647) / 2147483647); // azar fijo: 1 de cada 12 veces el jefe llamaba refuerzos y ya no había «más bajas que vencidos»
    correr(c, env(), 60); azar.mockRestore(); const inf = c.informes![0], n = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0);
    expect(n(inf.caidos)).toBeGreaterThan(n(inf.vencidos)); expect(n(inf.vencidos)).toBe(1); expect(inf.resultado).toBe('victoria');
  });
  it('al acabar la pelea queda un informe con vencidos y caídos', () => {
    const c = C.nuevoCombate();
    for (let i = 0; i < 6; i++) poner(c, 'lancero', 'rey', 5000 + i * 0.4, 5000);
    for (let i = 0; i < 3; i++) poner(c, 'saqueador', 'horda', 5003, 5000 + i * 0.4);
    const s = correr(c, env(), 40);
    expect(s.some((x) => x.tipo === 'informe')).toBe(true);
    const inf = c.informes![0];
    expect(inf.resultado).toBe('victoria');
    expect(inf.vencidos.saqueador).toBe(3);
    expect(c.batalla).toBeNull();
  });
});

describe('tropas nuevas (v0.42)', () => {
  it('se pueden entrenar y las de bestia piden Criadero', () => {
    for (const t of ['arquero', 'lagarto_explorador', 'caballeria_raptor', 'triceratops_carga', 'ingeniero'] as C.TipoU[]) {
      expect(C.ENTRENABLES).toContain(t);
      expect(C.DEFU[t].coste).toBeTruthy();
    }
    expect(C.NECESITA_CRIADERO.has('caballeria_raptor')).toBe(true);
    expect(C.NECESITA_CRIADERO.has('arquero')).toBe(false);
  });
  it('el ingeniero repara las máquinas cercanas', () => {
    const c = C.nuevoCombate();
    const t = poner(c, 'tanque', 'rey', 5000, 5000, { vida: 100 });
    poner(c, 'ingeniero', 'rey', 5001, 5000);
    correr(c, env({ rey: { x: 5000, y: 5002 } }), 5);
    expect(t.vida).toBeGreaterThan(100 + C.REPARA_POR_S * 4);
  });
  it('el lagarto explorador ve a los enemigos desde más lejos que un lancero', () => {
    const avanza = (tipo: C.TipoU) => {
      const c = C.nuevoCombate();
      const u = poner(c, tipo, 'rey', 5000, 5000);
      poner(c, 'saqueador', 'horda', 5010.5, 5000, { cd: 99 });
      C.actualizarCombate(c, env({ rey: { x: 5000, y: 5000 } }), 0.2);
      return u.x - 5000;
    };
    expect(avanza('lagarto_explorador')).toBeGreaterThan(avanza('lancero') + 0.3);
  });
});
