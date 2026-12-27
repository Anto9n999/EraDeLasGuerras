import { describe, it, expect } from 'vitest';
import * as PRN from './princesasNorte';
import * as CO from './cortejo';
import * as H from './historias';
import { ITEMS } from './flora';
import { MATERIALES } from './confin';
import { DEFU } from './combate';
import * as RH from './reinosHielo';
import * as M from '../mundo/mundo';

const valor = (b: H.Bono) => (b.prod ?? 0) + (b.oro ?? 0) + (b.comida ?? 0) + (b.ataque ?? 0) - (b.consumo ?? 0) + (b.animo ?? 0) * 0.02;
const ctx = (x: Partial<PRN.CtxPN> = {}): PRN.CtxPN => ({ rendido: () => true, esposasHistoria: 2, casada: () => false, pabellon: true, item: () => 99, mat: () => 99, ...x });

describe('princesas del norte', () => {
  it('son las mejores reinas: mejor bono que cualquier esposa de historia', () => {
    let mejor = 0;
    for (const id of H.IDS) for (const f of H.FINALES) if (H.HISTORIAS[id].finales[f].esposa) mejor = Math.max(mejor, valor(H.bonoFinal(id, f)));
    for (const id of PRN.ORDEN_PRINCESAS) expect(valor(PRN.PRINCESAS[id].bono), id).toBeGreaterThan(mejor);
  });
  it('los encargos usan objetos nuevos del norte y piezas de las cuatro zonas; los enemigos existen', () => {
    for (const id of PRN.ORDEN_PRINCESAS) {
      const p = PRN.PRINCESAS[id];
      for (const pz of PRN.PIEZAS) for (const k of Object.keys(p.pedidos[pz].obj ?? {})) expect(PRN.OBJETOS_N[k as PRN.IdObjN]).toBeTruthy();
      for (const k of [...Object.keys(p.pedidos.ramo.item ?? {}), ...Object.keys(p.pedidos.vestido.item ?? {})]) expect(ITEMS[k as keyof typeof ITEMS], k).toBeTruthy();
      for (const k of Object.keys(p.pedidos.vestido.mat ?? {})) expect(MATERIALES[k as keyof typeof MATERIALES], k).toBeTruthy();
      expect(p.pedidos.vestido.item?.perla).toBeGreaterThan(0); // Z2
      // lo que piden de objetos nuevos lo da su jardín o su monstruo
      const da = { ...p.jardin.da, ...p.monstruo.da };
      for (const pz of PRN.PIEZAS) for (const [k, n] of Object.entries(p.pedidos[pz].obj ?? {})) expect(da[k as PRN.IdObjN] ?? 0).toBeGreaterThanOrEqual(n!);
      for (const t of [...p.jardin.guardia, ...p.monstruo.guardia]) expect(DEFU[t]).toBeTruthy();
      expect(DEFU[p.monstruo.jefe].vida).toBeGreaterThan(DEFU.mamut_ancestral.vida);
    }
  });
  it('pedir la mano exige su reino rendido, sangre real y dos princesas de historia', () => {
    const e = PRN.nuevoPN();
    expect(PRN.motivoPedir(e, 'mamut', ctx())).toMatch(/sangre/);
    e.sangre = true;
    expect(PRN.motivoPedir(e, 'mamut', ctx({ esposasHistoria: 1 }))).toMatch(/2 princesas/);
    expect(PRN.motivoPedir(e, 'mamut', ctx({ rendido: () => false }))).toMatch(/rendido/);
    expect(PRN.motivoPedir(e, 'mamut', ctx({ pabellon: false }))).toMatch(/Pabellón/);
    expect(PRN.pedirMano(e, 'mamut', ctx())).toBeNull();
  });
  it('los lugares dan los objetos, se entregan los encargos y acaba en boda en Tu familia', () => {
    const co = CO.nuevaCorte(), e = co.norte!; e.sangre = true;
    PRN.pedirMano(e, 'colmillo', ctx());
    expect(PRN.lugarActivo(e, 'colmillo', 'jardin', false)).toBe(true);
    expect(PRN.puedeEntregar(e, 'colmillo', 'ramo', ctx())).toBeTruthy();
    PRN.vencerLugar(e, PRN.claveLugar('colmillo', 'jardin'));
    expect(PRN.lugarActivo(e, 'colmillo', 'jardin', false)).toBe(false);
    PRN.vencerLugar(e, PRN.claveLugar('colmillo', 'monstruo'));
    expect(PRN.lugarActivo(e, 'colmillo', 'monstruo', false)).toBe(false);
    const gastos: PRN.Pedido[] = [];
    for (const pz of PRN.PIEZAS) expect(PRN.entregar(e, 'colmillo', pz, ctx(), (p) => gastos.push(p))).toBeNull();
    expect(gastos.length).toBe(3); expect(PRN.cuantosObj(e, 'cabeza_lobo_lunas')).toBe(0);
    expect(CO.casarNorte(co, 'mamut')).toBeNull();
    const esp = CO.casarNorte(co, 'colmillo')!; expect(esp.nombre).toBe('Vargha');
    co.reina = esp.origen;
    expect(CO.efectos(co).ataque).toBeCloseTo(0.4);
    const n = CO.normalizarCorte(JSON.parse(JSON.stringify(co)));
    expect(n.reina).toBe('norte_colmillo'); expect(n.norte!.enc.colmillo!.vestido).toBe(true);
  });
  it('el jardín y la guarida de las cuatro princesas existen siempre, en tierra y separados (E114)', () => {
    const pisable = (x: number, y: number) => M.VELOCIDAD[M.tipoEn(x, y)] > 0;
    for (const id of PRN.ORDEN_PRINCESAS) {
      const c = RH.capitalDe(id)!, j = PRN.posLugar(id, 'jardin', c, pisable), m = PRN.posLugar(id, 'monstruo', c, pisable);
      expect(j, id + ' jardín').toBeTruthy(); expect(m, id + ' guarida').toBeTruthy();
      expect(pisable(j!.x, j!.y) && pisable(m!.x, m!.y), id).toBe(true);
      expect(Math.hypot(j!.x - m!.x, j!.y - m!.y), id).toBeGreaterThan(70);
    }
  });
  it('si alrededor del sitio todo es mar, el lugar se busca hacia la capital (E114)', () => {
    const isla = (x: number, y: number) => Math.hypot(x, y) < 180;
    for (const id of PRN.ORDEN_PRINCESAS) for (const q of ['jardin', 'monstruo'] as const) { const p = PRN.posLugar(id, q, { x: 0, y: 0 }, isla)!; expect(p, id + q).toBeTruthy(); expect(isla(p.x, p.y)).toBe(true); }
  });
});
