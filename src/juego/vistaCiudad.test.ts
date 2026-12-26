import { describe, expect, it } from 'vitest';
import { nuevaEconomia, type Edificio } from './economia';
import { crearVista, empaquetar, firmaDe, GRUPOS, leerGente, leerVista, mover, unir, type Grupo, type Mio } from './vistaCiudad';

const ed = (id: number, tipo: string, x: number, y: number, mas = {}) => ({ id, tipo, x, y, nivel: 1, obra: 0, obraTotal: 10, factor: 1, ...mas }) as Edificio;
const mio = (): Mio => { const eco = nuevaEconomia(); eco.edificios = [ed(1, 'casa', 1005, 1005, { rot: 2, stock: 40 }), ed(2, 'granja', 995, 1000, { campos: [7, 8] }), ed(3, 'casa', 3000, 3000)]; eco.caminos = [11, 12, 13]; eco.muros = [{ k: 5, vida: 100 }]; eco.rec.oro = 999; return { eco, ciudad: { nombre: 'Alba', x: 1000, y: 1000, radio: 20, nivel: 3, tam: 3, rot: 1 }, polar: false, asp: null, horario: undefined, incendios: [], esc: [], talados: [[1001, 1001, 5], [9000, 1, 5]], picadas: [], esposas: ['ana'], tropas: [{ id: 4, tipo: 'lancero', bando: 'rey', x: 1002, y: 1003, vida: 9 }] }; };
const pub = { x: 1000, y: 1000, nombre: 'Alba' };
const vacia = () => Object.fromEntries(Object.keys(GRUPOS).map((k) => [k, []])) as unknown as Record<Grupo, object[]>;

describe('la ciudad de otro jugador', () => {
  it('llega con sus calles, sus muros, sus campos y sus edificios como los dejó', () => {
    const v = leerVista(JSON.parse(JSON.stringify(crearVista(mio()))), pub)!;
    expect(v.eco.caminos).toEqual([11, 12, 13]); expect(v.eco.muros!.length).toBe(1); expect(v.ciudad).toMatchObject({ nivel: 3, tam: 3, rot: 1 });
    expect(v.eco.edificios.map((b) => b.id)).toEqual([1, 2]); expect(v.eco.edificios[0].rot).toBe(2); expect(v.eco.edificios[1].campos).toEqual([7, 8]);
    expect(v.talados).toEqual([[1001, 1001, 5]]); expect(v.esposas).toEqual(['ana']); expect(v.tropas[0]).toMatchObject({ id: 4, tipo: 'lancero', x: 1002, bando: 'rey' });
  });
  it('no cuenta lo que hay en los almacenes', () => { const s = JSON.stringify(crearVista(mio())); expect(s).not.toContain('999'); expect(s).not.toContain('stock'); });
  it('la huella solo cambia cuando cambia algo que se ve', () => {
    const m = mio(), a = firmaDe(crearVista(m)); m.eco.rec.oro = 5; expect(firmaDe(crearVista(m))).toBe(a);
    m.eco.caminos!.push(14); expect(firmaDe(crearVista(m))).not.toBe(a);
  });
  it('no acepta basura ni la ciudad de otro sitio', () => {
    expect(leerVista(null, pub)).toBeNull(); expect(leerVista({ eco: {}, ciudad: {} }, pub)).toBeNull(); expect(leerVista(crearVista(mio()), { ...pub, x: 1500 })).toBeNull();
    const v = crearVista(mio()) as unknown as { eco: { edificios: unknown[]; caminos: unknown } }; v.eco.edificios.push({ id: 9, tipo: 'constructor', x: 1000, y: 1000, nivel: 1 }, null, { id: 1, tipo: 'casa', x: 1000, y: 1000, nivel: 1 }); v.eco.caminos = 'x';
    const l = leerVista(v, pub)!; expect(l.eco.edificios.length).toBe(2); expect(l.eco.caminos).toEqual([]);
  });
});
describe('su gente en directo', () => {
  it('llega cada uno en su sitio, mirando a donde anda', () => {
    const g = vacia(); g.hab = [{ id: 1000, x: 5, y: 6, ruta: [[1, 1], [9, 6]], ri: 1, oficio: 'campo', ropa: 3, estado: 'anda', sobre: null }]; g.dam = [{ clave: 'ana', x: 1, y: 2, nombre: 'Ana', estado: 'pasea' }];
    const r = leerGente(JSON.parse(JSON.stringify(empaquetar(g))));
    expect(r.hab[0]).toMatchObject({ id: 1000, x: 5, y: 6, ruta: [[9, 6]], oficio: 'campo', sobre: null }); expect(r.dam[0]).toMatchObject({ id: 'ana', clave: 'ana', nombre: 'Ana' });
  });
  it('va de un sitio a otro sin saltos', () => {
    const uno = (x: number) => { const g = vacia(); g.hab = [{ id: 1, x, y: 0, estado: 'anda' }]; return leerGente(empaquetar(g)); };
    const a = unir(null, uno(0)), b = unir(a, uno(2)); expect(b.hab[0].x).toBe(0); mover(b, 0.25, 0.5); expect(b.hab[0].x).toBeCloseTo(1); mover(b, 0.25, 0.25); expect(b.hab[0].x).toBeCloseTo(2);
    expect(unir(b, uno(50)).hab[0].x).toBe(50);
  });
  it('lo que no se entiende se descarta', () => { expect(leerGente({ hab: [[1], 'x', [1, NaN, 2], [2, 1, 1, 0, 'campo']] }).hab.length).toBe(1); expect(leerGente(null).uni).toEqual([]); });
});
