import { describe, it, expect } from 'vitest';
import * as MZ from './mazmorras';
import * as CU from './cuevas';
import { T } from '../mundo/mundo';

const pradera = () => T.PRADERA;
describe('E104: cerrar el juego dentro de una mazmorra no pierde lo ganado', () => {
  const z = { clave: 'z:1', x: 1, y: 1, tema: 'cripta', nivel: 2, semilla: 3 } as MZ.Mazmorra, g = { oro: 120, cofres: 2, bajas: 4, jefe: false, victoria: false };
  it('vuelve igual del guardado', () => { expect(MZ.normalizarDentro(JSON.parse(JSON.stringify({ z, ...g })))).toEqual({ z, ...g }); });
  it('sin nada ganado, con datos rotos o sin saber de dónde, nada', () => {
    for (const d of [undefined, null, { z, ...g, oro: 0, cofres: 0 }, { ...g }, { z: { ...z, tema: 'nada' as MZ.Tema }, ...g }, { mina: 3, ...g }]) expect(MZ.normalizarDentro(d)).toBeNull();
    expect(MZ.normalizarDentro({ mina: 3, ...g, victoria: true })?.mina).toBe(3);
  });
});
function alcanzables(i: MZ.Interior, pasar: (t: number) => boolean) {
  const vis = new Uint8Array(i.w * i.h), ini = Math.floor(i.ini.y) * i.w + Math.floor(i.ini.x), cola = [ini]; vis[ini] = 1;
  while (cola.length) { const k = cola.pop()!; for (const d of [1, -1, i.w, -i.w]) { const j = k + d; if (!vis[j] && pasar(i.t[j])) { vis[j] = 1; cola.push(j); } } }
  return vis;
}
describe('mazmorras', () => {
  it('hay entradas repartidas por el mapa, deterministas', () => {
    const a = MZ.mazmorrasEn(0, 0, 3000, 3000, pradera), b = MZ.mazmorrasEn(0, 0, 3000, 3000, pradera);
    expect(a.length).toBeGreaterThan(20);
    expect(a).toEqual(b);
    for (const m of a) { expect(m.nivel).toBeGreaterThanOrEqual(1); expect(m.nivel).toBeLessThanOrEqual(5); expect(MZ.mazmorraPorClave(m.clave, pradera)).toEqual(m); }
    expect(MZ.mazmorrasEn(0, 0, 3000, 3000, () => T.PROFUNDO)).toHaveLength(0);
  });
  it('el interior: llave alcanzable, jefe tras la puerta, se abre con la llave', () => {
    for (const m of MZ.mazmorrasEn(0, 0, 2500, 2500, pradera).slice(0, 12)) for (const nivel of [1, 4, 9]) {
      const i = MZ.generar(m, nivel);
      const sinPuerta = alcanzables(i, (t) => t !== CU.Pared && t !== MZ.Puerta && t !== MZ.Antorcha);
      const llave = i.t.indexOf(MZ.Llave); expect(llave).toBeGreaterThan(0); expect(sinPuerta[llave]).toBe(1);
      const jefe = i.bichos.find((b) => b.id === i.jefeId)!; const kj = Math.floor(jefe.y) * i.w + Math.floor(jefe.x);
      expect(sinPuerta[kj]).toBe(0);
      expect(i.t.includes(CU.Salida)).toBe(true);
      expect(MZ.abrirPuertas(i)).toBeGreaterThan(0);
      expect(alcanzables(i, (t) => t !== CU.Pared && t !== MZ.Antorcha)[kj]).toBe(1);
      expect(CU.CRIATURAS[jefe.tipo]).toBeTruthy();
      expect(MZ.generar(m, nivel).t).toEqual(MZ.generar(m, nivel).t);
    }
  });
  it('las primeras son suaves y cada nivel aprieta más que el anterior', () => { expect(MZ.multNivel(1)).toBeLessThan(0.7); for (let n = 1; n < 15; n++) expect(MZ.multNivel(n + 1)).toBeGreaterThan(MZ.multNivel(n)); expect(MZ.multNivel(4)).toBeCloseTo(1.66); });
  it('vencer al jefe sube el nivel y da mejor botín', () => {
    const e = MZ.nuevo(), m = MZ.mazmorrasEn(0, 0, 2000, 2000, pradera)[0];
    const n0 = MZ.nivelDe(e, m); MZ.vencerJefe(e, m.clave);
    expect(MZ.nivelDe(e, m)).toBe(n0 + 1); expect(e.jefes).toBe(1);
    expect(MZ.oroJefe(5)).toBeGreaterThan(MZ.oroJefe(1));
    expect(MZ.multNivel(6)).toBeGreaterThan(MZ.multNivel(1));
    expect(MZ.piezaJefe(['a', 'b'], ['a'], 7)).toBe('b');
    expect(MZ.piezaJefe(['a'], ['a'], 7)).toBeNull();
    expect(MZ.normalizar(undefined)).toEqual(MZ.nuevo());
  });
});
it('v0.99.496 (H037): la cripta y el templo dan los dos saberes que pide la Máscara de éter, sin barco', () => {
  expect(MZ.ORDEN_TEMAS.map(MZ.saberDe).filter(Boolean).sort()).toEqual(['antiguo', 'arcano']);
  let n = 0, v = 0; while (n < 8) n += MZ.cuantoSaber(1 + v++); expect(v).toBeLessThanOrEqual(5); // la misma cripta, cada vez un nivel más
});
