import { describe, expect, it } from 'vitest';
import * as DI from './dioses';
import { IDS_DOGMAS, DOGMAS } from './dogmas';

const ctx = (x: Partial<DI.CtxRitual> = {}): DI.CtxRitual => ({ rec: {}, items: {}, enTemplo: true, bestias: [], ...x });

describe('v0.99.137: el panteón', () => {
  it('cada dogma tiene exactamente un patrón y cada mayor pide dogmas que existen', () => {
    for (const d of IDS_DOGMAS) expect(DI.PATRONES.filter((p) => DI.def(p).dogmas!.includes(d)).length, d).toBe(1);
    for (const m of DI.MAYORES) { const inv = DI.def(m).invoca!; expect(inv.length).toBeGreaterThanOrEqual(2); for (const d of inv) expect(DOGMAS[d], m).toBeTruthy(); }
    expect(DOGMAS.sin_dulce.nombre).toBe('Nada dulce');
  });
  it('TODAS las combinaciones de 0 a 3 dogmas dan al menos un dios (sin repetir), y hay variedad', () => {
    let n = 0, multi = 0; const vistos = new Set<string>(), maxN = { v: 0 };
    for (const c of DI.combinaciones()) {
      const p = DI.panteonDe(c); n++;
      expect(p.length, c.join('+')).toBeGreaterThan(0);
      expect(new Set(p.map((x) => x.id)).size).toBe(p.length);
      if (p.length > 1) multi++; maxN.v = Math.max(maxN.v, p.length);
      p.forEach((x) => vistos.add(x.id));
    }
    expect(n).toBe(1 + 45 + 990 + 14190);
    expect(vistos.size).toBe(DI.IDS_DIOSES.length); // todos los dioses salen en alguna
    expect(multi).toBeGreaterThan(10000);
    expect(maxN.v).toBeLessThanOrEqual(4);
  });
  it('0 dogmas = Áxion; nada dulce = Totehl; los mayores gastan sus dogmas', () => {
    expect(DI.panteonDe([]).map((x) => x.id)).toEqual(['axion']);
    expect(DI.panteonDe(['sin_dulce']).map((x) => x.id)).toEqual(['totehl']);
    expect(DI.panteonDe(['sin_dulce', 'ayuno'])).toEqual([{ id: 'totehl', doble: true }]);
    expect(DI.panteonDe(['militarista', 'reptil_sagrado', 'tatuajes']).map((x) => x.id)).toEqual(['zarkhaal', 'ulkhan']);
    expect(DI.panteonDe(['devota', 'astral', 'reliquias']).map((x) => x.id)).toEqual(['helior']);
    expect(DI.panteonDe(['sin_dulce', 'vegetariana']).map((x) => x.id)).toEqual(['totehl', 'ixhara']);
  });
  it('Totehl: el pueblo convertido se enfada con la carne; al principio no cuenta tanto', () => {
    const p = DI.nuevoPanteon(); DI.sincronizar(p, ['sin_dulce']);
    expect(p.dioses.totehl!.favor).toBe(DI.FAVOR_INI);
    DI.hecho(p, ['comer', 'carne'], 0.1); const poco = DI.FAVOR_INI - p.dioses.totehl!.favor;
    p.dioses.totehl!.favor = DI.FAVOR_INI; DI.hecho(p, ['comer', 'carne'], 0.8); const mucho = DI.FAVOR_INI - p.dioses.totehl!.favor;
    expect(mucho).toBeGreaterThan(poco * 3);
    // descontento de adaptación sólo con poca fe
    expect(DI.efectos(p, 0).animo).toBeLessThan(DI.efectos(p, 1).animo);
  });
  it('rituales: sacrificio de bestia cebada cada 3 h activas; el retraso cuesta favor', () => {
    const p = DI.nuevoPanteon(); DI.sincronizar(p, ['sin_dulce']);
    const bes = [{ id: 7, nombre: 'Rex' }];
    expect(DI.motivoNoRitual(p, 'totehl', ctx({ bestias: bes }))).toMatch(/Todavía no/);
    DI.tick(p, 1.6 * 3600);
    expect(DI.motivoNoRitual(p, 'totehl', ctx({ bestias: bes, enTemplo: false }))).toMatch(/Templo/);
    expect(DI.motivoNoRitual(p, 'totehl', ctx({ bestias: bes }))).toMatch(/ceba/);
    expect(DI.cebar(p, 'totehl', 7, { comida: 10 }).no).toBeTruthy();
    expect(DI.cebar(p, 'totehl', 7, { comida: 100 }).coste).toEqual({ comida: 60 });
    DI.tick(p, 2 * 3600); // vencido 0,6 h
    expect(p.dioses.totehl!.favor).toBeLessThan(DI.FAVOR_INI);
    const f0 = p.dioses.totehl!.favor, r = DI.celebrar(p, 'totehl', ctx({ bestias: bes }));
    expect(r.bestia).toBe(7); expect(p.dioses.totehl!.favor).toBeCloseTo(f0 + DI.FAVOR_RITUAL);
    expect(DI.faltaRitual(p, 'totehl')).toBe(3 * 3600);
  });
  it('caza, batalla y vigilia cuentan desde el último ritual', () => {
    const p = DI.nuevoPanteon(); DI.sincronizar(p, ['cazadora', 'militarista', 'pacifista', 'color_rojo']);
    expect(Object.keys(p.dioses).sort()).toEqual(['elune', 'fenrakh', 'kragmor'].sort());
    DI.tick(p, 3 * 3600);
    for (let i = 0; i < 5; i++) DI.hecho(p, ['cazar'], 1);
    expect(DI.motivoNoRitual(p, 'fenrakh', ctx())).toBeNull();
    expect(DI.motivoNoRitual(p, 'kragmor', ctx())).toMatch(/0 de 30/);
    DI.abatir(p, 30); expect(DI.motivoNoRitual(p, 'kragmor', ctx())).toBeNull();
    expect(DI.motivoNoRitual(p, 'elune', ctx())).toBeNull();
    DI.hecho(p, ['matar'], 1); expect(DI.motivoNoRitual(p, 'elune', ctx())).toMatch(/sin derramar/);
    DI.tick(p, 3601); expect(DI.motivoNoRitual(p, 'elune', ctx())).toBeNull();
  });
  it('bendice con favor alto, castiga con favor bajo; se guarda en la partida', () => {
    const p = DI.nuevoPanteon(); DI.sincronizar(p, ['sin_dulce']);
    expect(DI.efectos(p, 1).comida).toBeCloseTo(0.15);
    p.dioses.totehl!.favor = 10; expect(DI.efectos(p, 1).comida).toBeCloseTo(-0.12);
    const q = DI.normalizarPanteon(JSON.parse(JSON.stringify(p))); expect(q.dioses.totehl!.favor).toBe(10);
    DI.sincronizar(q, ['sin_dulce']); expect(q.dioses.totehl!.favor).toBe(10); // misma religión: no se reinicia
    DI.sincronizar(q, null); expect(Object.keys(q.dioses)).toEqual([]);
  });
  it('E097: lo que falta para el ritual se dice con el nombre del objeto, no con su identificador', () => {
    const p = DI.nuevoPanteon(); DI.sincronizar(p, ['vegetariana']);
    for (const c of Object.values(p.dioses)) c!.ultimo = -1e6;
    expect(DI.motivoNoRitual(p, 'ixhara', ctx())).toBe('Te falta en la mochila: 3 × margarita.');
  });
});
