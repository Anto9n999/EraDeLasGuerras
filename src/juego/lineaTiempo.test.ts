import { describe, it, expect } from 'vitest';
import * as LT from './lineaTiempo';
import { HITOS, HITO_DE, NODOS_S, antepasados } from './arbolSaber';
import { CASTILLO, DEF, ORDEN_ED, eraDe, type TipoEd } from './economia';
import { ENTRENABLES } from './combate';
import { RITMO } from './ritmo';
import { IDS_PIEZAS } from './desbloqueos';

describe('Línea del tiempo', () => {
  const n = LT.TRAMOS.map((t) => t.nov.length), tabla = n.join(' ');
  it('está todo una sola vez: edificios, tropas, menús y sucesos', () => {
    const L = [...LT.TRAMOS.flatMap((t) => t.nov), ...LT.AL_DESCUBRIR, ...LT.POLAR], ids = L.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of ORDEN_ED) expect(ids, t).toContain('ed:' + t);
    for (const r of RITMO) expect(ids, r.id).toContain('su:' + r.id);
    for (const p of IDS_PIEZAS) expect(ids, p).toContain('me:' + p);
    expect(L.reduce((a, v) => a + (v.tropas?.length ?? 0), 0)).toBe(ENTRENABLES.length);
    for (const v of L) { expect(v.nombre.length, v.id).toBeGreaterThan(2); expect(v.desc.length, v.id).toBeGreaterThan(8); expect(v.como.length, v.id).toBeGreaterThan(8); }
  });
  // Si este test falla al añadir contenido: mira LT.forma() y mueve edificios de hito en LISTA_HITOS (arbolSaber.ts) o sucesos en RITMO.
  it('tiene forma de triángulo suave: empieza con muy poco, crece despacio, sin picos ni bajones, y no se abre mucho', () => {
    expect(n[0], tabla).toBeLessThanOrEqual(7); for (const k of [1, 2]) expect(n[k], tabla).toBeLessThanOrEqual(9);
    for (let i = 1; i < n.length; i++) { expect(n[i], `rato ${i}: ${tabla}`).toBeLessThanOrEqual(n[i - 1] + 4); expect(n[i], `rato ${i}: ${tabla}`).toBeGreaterThanOrEqual(n[i - 1] - 3); }
    expect(Math.max(...n), tabla).toBeLessThanOrEqual(18); // que no se abra mucho
    const media = (a: number, b: number) => n.slice(a, b).reduce((x, y) => x + y, 0) / (b - a), k = Math.floor(n.length / 4);
    const cuartos = [media(0, k), media(k, 2 * k), media(2 * k, 3 * k), media(3 * k, n.length)];
    for (let i = 1; i < 4; i++) expect(cuartos[i], cuartos.join(' ')).toBeGreaterThanOrEqual(cuartos[i - 1]);
  });
  // Pedido por el usuario (23-12-2026): que el triángulo salga también por reloj y la primera media hora sea de las más ligeras.
  it('por reloj también: la primera media hora no va cargada y después sigue suave, sin abrirse mucho', () => {
    const h = LT.mediasHoras(), t = h.join(' '), llenas = h.slice(0, -1), media = (a: number, b: number) => llenas.slice(a, b).reduce((x, y) => x + y, 0) / (b - a);
    expect(h[0], t).toBeLessThanOrEqual(17); expect(h[1], t).toBeLessThanOrEqual(17); // v0.99.523: antes 14; el usuario notaba lento el principio
    expect(h[0], t).toBeLessThanOrEqual(media(1, llenas.length) + 2);
    for (let i = 1; i < llenas.length; i++) { expect(llenas[i], `media hora ${i}: ${t}`).toBeLessThanOrEqual(llenas[i - 1] + 4); expect(llenas[i], `media hora ${i}: ${t}`).toBeGreaterThanOrEqual(llenas[i - 1] - 5); }
    expect(Math.max(...h), t).toBeLessThanOrEqual(18);
    const m = Math.floor(llenas.length / 2); expect(media(m, llenas.length), t).toBeGreaterThanOrEqual(media(0, m) - 0.5);
    expect(LT.salidaTribal()).toBeGreaterThan(60); expect(LT.salidaTribal()).toBeLessThan(90);
  });
  it('lo que piden los primeros objetivos llega a tiempo: aserradero casi al empezar, cuartel antes de la horda y Plaza y castillo antes de salir de la Tribal', () => {
    const min = (t: string) => LT.minutosDe(HITOS[HITO_DE['ed:' + t]]?.pob ?? 0);
    expect(min('aserradero')).toBeLessThan(3); expect(min('cuartel')).toBeLessThan(15);
    for (const t of ['plaza', 'torre', 'criadero', 'mercado', 'almacen', 'cantera']) expect(min(t), t).toBeLessThan(LT.salidaTribal() - 10);
    for (const t of CASTILLO.filter((c) => c.era === 1).flatMap((c) => c.req?.ed ?? [])) expect(HITOS[HITO_DE['ed:' + t]]?.era ?? 1, t).toBe(1);
  });
  it('no hay ratos vacíos: siempre llega algo antes de una hora, y al principio antes de cinco minutos', () => {
    const m = [...new Set(LT.TRAMOS.flatMap((t) => t.nov.map((v) => v.min)))].sort((a, b) => a - b);
    for (let i = 1; i < m.length; i++) expect(m[i] - m[i - 1], `tras el minuto ${Math.round(m[i - 1])}`).toBeLessThanOrEqual(m[i] < 60 ? 6 : 60);
  });
  it('nada llega antes que lo que pide, ni que aquello de lo que cuelga en el árbol; ni en una era anterior a la suya', () => {
    expect(LT.pideDespues()).toEqual([]);
    for (const [id, k] of Object.entries(HITO_DE)) {
      for (const a of antepasados(id)) if (a.startsWith('ed:')) expect(HITO_DE[a] ?? -1, `${id} cuelga de ${a}`).toBeLessThanOrEqual(k);
      expect(HITOS[k].era, id).toBeGreaterThanOrEqual(DEF[id.slice(3) as TipoEd].era ?? 1);
    }
    for (const x of NODOS_S) if (x.tipo === 'ed') expect(HITOS.filter((h) => h.eds.includes(x.id)).length, x.id).toBeLessThanOrEqual(1);
    CASTILLO.forEach((c, i) => { for (const t of c.req?.ed ?? []) expect(HITOS[HITO_DE['ed:' + t]]?.era ?? 1, `castillo ${i + 1} pide ${t}`).toBeLessThanOrEqual(c.era); });
    expect(eraDe({} as never)).toBe(1);
  });
  it('los edificios que previenen un mal llegan antes que ese mal', () => {
    for (const r of RITMO) for (const t of r.antes ?? []) { const h = HITOS[HITO_DE['ed:' + t]]; expect(h.pob, `${r.id} antes que ${t}`).toBeLessThanOrEqual(r.pob); expect(h.era, `${r.id}: ${t}`).toBeLessThanOrEqual(r.era ?? 1); }
  });
  it('sabe en qué rato va la partida', () => {
    expect(LT.tramoActual(false, 0)).toBe(-1); expect(LT.tramoActual(true, 0)).toBe(0); expect(LT.tramoActual(true, 1)).toBe(1); expect(LT.tramoActual(true, HITOS.length)).toBe(LT.TRAMOS.length - 1);
    expect(LT.poblacionA(LT.minutosDe(50))).toBe(50); expect(LT.textoMin(125)).toBe('2 h 5 min');
  });
});
