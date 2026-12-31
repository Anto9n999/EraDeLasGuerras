import * as BS from './bestias';
import * as IS from './islas';
import * as MU from '../mundo/mundo';
import * as RN from './reinos';
import * as SAB from './arbolSaber';
import { TEC } from './tecnologia';
import { describe, it, expect } from 'vitest';
import * as GA from './arboles';

describe('Grandes árboles (v0.99.18)', () => {
  it('son enormes: cinco árboles, más de 80 nodos, ids únicos', () => {
    expect(GA.ARBOLES.length).toBe(5);
    expect(GA.NODOS.length).toBeGreaterThan(80);
    expect(new Set(GA.NODOS.map((n) => n.id)).size).toBe(GA.NODOS.length);
    for (const a of GA.ARBOLES) expect(GA.NODOS.filter((n) => n.arbol === a.id).length).toBeGreaterThan(10);
  });
  it('se aprende de abajo arriba y gasta renombre, saberes y materiales', () => {
    const e: GA.ConArboles = {};
    const n0 = GA.NODOS.find((n) => n.arbol === 'rey' && n.fila === 0)!, n1 = GA.NODOS.find((n) => n.arbol === 'rey' && n.rama === n0.rama && n.fila === 1)!;
    expect(GA.motivoNo(e, n1.id, 99)).toContain('Antes');
    expect(GA.aprender(e, n0.id, 0)).toBe(false);
    expect(GA.aprender(e, n0.id, 5)).toBe(true);
    expect(GA.ef(e, 'rey_ataque')).toBeGreaterThan(0);
    const m: GA.ConArboles = { saberes: { arcano: 10, antiguo: 4 } };
    expect(GA.aprender(m, 'po_velo', 99)).toBe(true);
    expect(GA.aprender(m, 'po_mascara', 99)).toBe(true);
    expect(m.saberes!.arcano).toBe(2);
  });
  it('las llaves de las Tierras Reinadas están en el árbol del Poniente y piden saberes', () => {
    const llaves = GA.NODOS.filter((n) => n.llave);
    expect(llaves.map((n) => n.id).sort()).toEqual(['po_escudo', 'po_mascara', 'po_mascara_mayor', 'po_rompesellos']);
    for (const n of llaves) { expect(n.arbol).toBe('poniente'); expect(Object.keys(n.saberes ?? {}).length).toBeGreaterThan(0); }
  });
  it('H111: antes de viajar se dice que el aire mata y con qué se respira', () => {
    expect(GA.avisoAire(0, true)).toBeNull(); const c = GA.avisoAire(0.03, true)!; expect(c.boton).toBe('el aire mata sin la Máscara del archimago'); expect(c.pregunta).toContain('unos 35 segundos');
    expect(GA.avisoAire(0.024, false)!.boton).toContain('Máscara de éter');
  });
  it('miasma, daño y sellos según las llaves', () => {
    const sin: GA.ConArboles = {}, con: GA.ConArboles = { arboles: ['po_mascara', 'po_escudo', 'po_rompesellos'] };
    expect(GA.miasma(sin, 1, false)).toBe(0);
    expect(GA.miasma(sin, 3, false)).toBeGreaterThan(0);
    expect(GA.miasma(con, 3, false)).toBe(0);
    expect(GA.miasma(con, 4, true)).toBeGreaterThan(0);
    expect(GA.miasma({ arboles: ['po_mascara_mayor'] }, 4, true)).toBe(0);
    expect(GA.multDanoConfin(sin)).toBeGreaterThan(1); expect(GA.multDanoConfin(con)).toBe(1);
    expect(GA.sellosRotos(sin)).toBe(false); expect(GA.sellosRotos(con)).toBe(true);
  });
  it('renombre', () => {
    expect(GA.renombre({ nivelRey: 1, islas: 0, capitales: 0, saqueos: 0, tecnologias: 0 })).toBe(0);
    expect(GA.renombre({ nivelRey: 6, islas: 2, capitales: 1, saqueos: 4, tecnologias: 9 })).toBe(10 + 6 + 5 + 2 + 3);
  });
  it('E054: la Llama de llamas pide la Máscara; las demás bestias no; con ella no hay miasma en todo el Claro', () => {
    expect(GA.motivoNoCaptura({}, 'llama_llamas')).toContain('Máscara de éter'); expect(GA.motivoNoCaptura({}, 'grifo')).toBeNull(); expect(GA.motivoNoCaptura({ arboles: ['po_velo'] }, 'llama_llamas')).not.toBeNull();
    const con = { arboles: ['po_mascara'] }; expect(GA.motivoNoCaptura(con, 'llama_llamas')).toBeNull();
    const g = BS.guaridaLlama(MU.tipoEn)!; for (let a = 0; a < 6.28; a += 0.2) for (let r = 0; r <= 150; r += 15) { const x = g.x + Math.cos(a) * r, y = g.y + Math.sin(a) * r; expect(GA.miasma(con, RN.tierEn(x), RN.reinoEn(x, y) === 'corona')).toBe(0); }
  }, 200000);
  it('H090: el Claro cuenta aparte aunque caiga en tierras de la Corona; más allá, no', () => {
    const g = { x: 47800, y: 16000 }; expect(BS.enElClaro(g, 47900, 16040)).toBe(true); expect(BS.enElClaro(g, 47800, 16130)).toBe(false); expect(BS.enElClaro(null, 0, 0)).toBe(false); expect(BS.RADIO_CLARO).toBeGreaterThan(80 + BS.RADIO_GUARIDA); // desde donde deja el guía (la marca) hasta donde sale
  });
  it('E054: la Máscara se puede hacer siempre: antes de la Era del Éter, sin materiales de más allá, y las islas dan saber de sobra una y otra vez', () => {
    for (const id of ['arb:po_velo', 'arb:po_mascara']) { const n = SAB.NODO_S[id]; expect(n.era).toBeLessThanOrEqual(3); expect(n.mat).toBeUndefined(); expect(n.recursos).toBeUndefined(); }
    expect(TEC.casco_vapor.era).toBeLessThanOrEqual(3); expect(SAB.HITOS[SAB.HITO_DE['ed:puerto']].era).toBeLessThanOrEqual(3);
    const st = IS.nuevo(), e: IS.ConSaberes = {}; let t = 1;
    for (let v = 0; v < 2; v++, t += (IS.REARME_MIN + 1) * 60000) for (const l of MU.islas().filter((l) => IS.tierIsla(l) <= 2 && (l.tipo === 'mazmorra' || l.tipo === 'santuario'))) for (const g of IS.gruposDe(l)) { const r = IS.vencer(st, g.clave, t); if (r?.saber) IS.darSaber(e, r.saber, r.n); if (!v) continue; if (r?.completa) expect(r.n).toBeGreaterThan(0); }
    expect(IS.saberes(e, 'arcano')).toBeGreaterThan(8 * 3); expect(IS.saberes(e, 'antiguo')).toBeGreaterThan(2 * 3);
  });
});

it('v0.99.533: mientras se busca el Claro, el sitio de verdad cuenta como posible y los demás no', () => {
  const g = BS.guaridaLlama(MU.tipoEn)!; BS.olvidarGuarida(); for (const [dx, dy] of [[0, 0], [60, 20], [-80, 60], [0, -110]]) expect(BS.puedeSerClaro(MU.tipoEn, g.x + dx, g.y + dy)).toBe(true);
  expect(BS.puedeSerClaro(MU.tipoEn, 59991, 16317)).toBe(false); // a las puertas de la Corona
});
it('v0.99.533: el sitio del Claro se guarda y no se busca otra vez; si es de otro mundo o no cuadra, no vale', () => {
  const caja: Record<string, string> = {}, antes = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k: string) => caja[k] ?? null, setItem: (k: string, v: string) => { caja[k] = v; } } });
  try {
    BS.olvidarGuarida(); const g = BS.guaridaLlama(MU.tipoEn)!, k = Object.keys(caja)[0]; expect(k).toBeTruthy();
    let n = 0; const cuenta = (x: number, y: number) => { n++; return MU.tipoEn(x, y); }; BS.olvidarGuarida(); expect(BS.guaridaLlama(cuenta)).toEqual(g); expect(n).toBeLessThan(30);
    caja[k] = JSON.stringify([MU.SEMILLA, 8000, 8000]); BS.olvidarGuarida(); expect(BS.guaridaLlama(MU.tipoEn)).toEqual(g);
    caja[k] = JSON.stringify([1, 8000, 8000]); BS.olvidarGuarida(); expect(BS.guaridaLlama(MU.tipoEn)).toEqual(g);
  } finally { if (antes) Object.defineProperty(globalThis, 'localStorage', antes); else delete (globalThis as { localStorage?: unknown }).localStorage; BS.olvidarGuarida(); }
});
