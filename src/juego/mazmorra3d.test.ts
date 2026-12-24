import { describe, expect, it } from 'vitest';
import * as M3 from './mazmorra3d';
import * as MZ from './mazmorras';
import * as CU from './cuevas';
import { ANCHO } from '../mundo/hueco';
const TODOS = Object.keys(MZ.TEMAS) as MZ.Tema[];
const maz = (tema: MZ.Tema, semilla: number, tam?: [number, number]): MZ.Mazmorra => ({ clave: 'z:1:1', x: 0, y: 0, tema, nivel: 1, semilla, tam });
const tapadas = (l: M3.Lugar) => new Set([...l.muebles.flatMap(M3.casillasDe), ...l.cofres.map((c): [number, number] => [Math.floor(c.x), Math.floor(c.y)])].map(([x, y]) => y * l.capa.w + x));
describe('mazmorras en el mundo', () => {
  it('se puede acabar: a la llave se llega sin abrir puertas, y al jefe solo abriéndolas', () => {
    for (const tema of TODOS) for (let s = 1; s < 7; s++) {
      const l = M3.deMazmorra(maz(tema, s * 7717, s % 3 ? undefined : [7, 5]), 1 + s * 2), { w, h, t } = l.capa, q = tapadas(l), puertas = new Set(l.puertas.flatMap((p) => p.c.map(([x, y]) => y * w + x))), k = (c: M3.Cosa) => Math.floor(c.y) * w + Math.floor(c.x), id = `${tema} ${s}`;
      expect(w, id).toBeLessThan(ANCHO - 70); expect(h).toBeLessThan(1200);
      const abierta = M3.alcanza(t, w, l.ini, q), cerrada = M3.alcanza(t, w, l.ini, new Set([...q, ...puertas])), jefe = l.bichos.find((b) => b.jefe)!;
      expect(l.puertas.length, id).toBeGreaterThan(0); expect(cerrada[k(l.llave!)], id + ' llave').toBe(1); expect(abierta[k(l.salida)], id + ' salida').toBe(1); expect(abierta[k(jefe)], id + ' jefe').toBe(1); expect(cerrada[k(jefe)], id + ' jefe cerrado').toBe(0);
      for (const c of l.cofres) expect([1, -1, w, -w].some((d) => abierta[k(c) + d]), id + ' cofre').toBe(true);
      for (const b of l.bichos) expect(abierta[k(b)], id + ' bicho ' + b.tipo).toBe(1);
      expect(l.bichos.length, id).toBeGreaterThan(5); expect(l.muebles.length, id).toBeGreaterThan(10);
    }
  }, 600000);
  it('las cuevas tienen salida, vetas al alcance y criaturas', () => {
    for (let s = 1; s < 11; s++) { const l = M3.deCueva({ clave: 'c:1:1', x: 0, y: 0, prof: 1 + (s % 5), semilla: s * 991 }), { w, t } = l.capa, v = M3.alcanza(t, w, l.ini), k = (c: M3.Cosa) => Math.floor(c.y) * w + Math.floor(c.x); expect(w).toBeLessThan(ANCHO - 70); expect(v[k(l.salida)]).toBe(1); expect(l.menas.length).toBeGreaterThan(5); expect(l.bichos.length).toBeGreaterThan(3); for (const m of l.menas) expect(v[k(m)]).toBe(1); }
  }, 600000);
  it('cada criatura tiene ficha de combate con sentido', () => { const f = M3.fichas(); for (const c of Object.keys(CU.CRIATURAS)) { const d = f[M3.PREFIJO + c]; expect(d.vida).toBeGreaterThan(3); expect(d.vuela).toBeUndefined(); expect(d.ataque).toBeLessThan(40); } });
});
