import { describe, it, expect } from 'vitest';
import * as H from './historias';
import { DEF } from './economia';
import { IMPERIOS } from './imperios';
import { DEFU } from './combate';
import { REINOS } from './reinos';
const ctx = (x: Partial<H.Ctx> = {}): H.Ctx => ({ pob: 0, soldados: 0, eds: () => 0, rel: () => 0, pacto: () => 'ninguno', hordas: 0, abatidos: 0, era: 1, rec: {}, enPersona: () => false, hostil: () => false, reyCerca: () => false, tropasEn: () => 0, reySoloEn: () => false, victorias: () => 0, capitalReino: () => false, plazas: () => 0, sometido: () => false, capitales: 0, ...x });
const todo = (x: Partial<H.Ctx> = {}) => ctx({ pob: 999, soldados: 99, eds: () => 9, rel: () => 99, pacto: () => 'alianza', era: 5, rec: { oro: 9999, madera: 9999, piedra: 9999, hierro: 9999, comida: 9999, laton: 9999, cobre: 9999, eter: 9999, acero: 9999, carbon: 9999 }, enPersona: () => true, tropasEn: () => 99, reySoloEn: () => true, victorias: () => 99, capitalReino: () => true, plazas: () => 99, sometido: () => true, capitales: 99, ...x });
function descubrir(s: H.Historias) { H.tick(s, ctx({ reyCerca: () => true }), 0); }
function jugar(id: H.IdHist, eleccion: ('a' | 'b')[]) {
  const s = H.nuevasHistorias(); descubrir(s); let c = todo(); expect(H.empezar(s, id, c)).toBeNull();
  let k = 0, vueltas = 0;
  while (s.activa && vueltas++ < 80) {
    const cap = H.capituloDe(s, id)!;
    c = todo({ hordas: vueltas * 10, abatidos: vueltas * 100, azar: () => 0 });
    if (cap.obj.t === 'decidir') H.decidir(s, c, eleccion[k++]);
    else if (cap.obj.t === 'entregar') H.entregar(s, c);
    else if (cap.obj.t === 'batalla') H.campamentoVencido(s, H.batallaActiva(s)!.clave, cap.obj.solo ? { ...c, tropasEn: () => 0 } : c);
    else if (cap.obj.t === 'operacion') { H.lanzarOperacion(s, c); H.tick(s, c, 1000); }
    else if (cap.obj.t === 'asalto') { H.tick(s, c, 1000); if (H.asaltoPendiente(s)) { H.asaltoLanzado(s); H.asaltoAcabado(s, false, c); } }
    else H.tick(s, c, 1000);
  }
  return s;
}
describe('modos historia', () => {
  it('cada historia: reino real, 5 finales con exactamente 3 bodas, 2 decisiones; edificios y tropas existen', () => {
    for (const id of H.IDS) {
      const h = H.HISTORIAS[id];
      expect(h.imperio.startsWith('reino:') ? REINOS.some((r) => 'reino:' + r.id === h.imperio) : IMPERIOS.some((d) => d.id === h.imperio)).toBe(true);
      expect(H.FINALES.filter((f) => h.finales[f].esposa).length).toBe(3);
      expect(h.finales.tragico.esposa).toBe(false);
      expect(h.caps.filter((c) => c.obj.t === 'decidir').length).toBe(2);
      expect(h.encuentro.length).toBeGreaterThan(40);
      for (const c of h.caps) {
        if (c.obj.t === 'edificio') expect(DEF[c.obj.tipo as keyof typeof DEF]).toBeTruthy();
        if (c.obj.t === 'batalla') for (const t of c.obj.guardia) expect(DEFU[t as keyof typeof DEFU], t).toBeTruthy();
        if (c.obj.t === 'asalto') for (const t of c.obj.tropas) expect(DEFU[t as keyof typeof DEFU], t).toBeTruthy();
        if (c.obj.t === 'operacion') for (const a of c.obj.ayuda) expect(DEF[a.tipo as keyof typeof DEF], a.tipo).toBeTruthy();
        if (c.obj.t === 'pacto' && c.obj.con) expect(IMPERIOS.some((d) => d.id === (c.obj as { con: string }).con)).toBe(true);
      }
    }
  });
  it('las de ayuda militar tienen batallas y guarniciones en su reino', () => {
    for (const id of H.IDS.filter((i) => H.HISTORIAS[i].dinamica === 'ayuda')) {
      const cs = H.HISTORIAS[id].caps;
      expect(cs.filter((c) => c.obj.t === 'batalla').length).toBeGreaterThanOrEqual(2);
      expect(cs.some((c) => c.obj.t === 'guarnicion')).toBe(true);
    }
  });
  it('Rey aventurero: estancias y peleas sólo con el Rey solo', () => {
    for (const id of H.IDS.filter((i) => H.HISTORIAS[i].dinamica === 'rpg')) {
      const cs = H.HISTORIAS[id].caps;
      expect(cs.filter((c) => c.obj.t === 'estancia').length).toBeGreaterThanOrEqual(2);
      expect(cs.filter((c) => c.obj.t === 'batalla' && c.obj.solo).length).toBeGreaterThanOrEqual(2);
      expect(H.HISTORIAS[id].hostil).toBe(true); expect(cs.length).toBe(10);
    }
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'brea', todo());
    const b = H.batallaActiva(s)!; expect(b.solo).toBe(true);
    const r = H.campamentoVencido(s, b.clave, todo()); // con tropas cerca: no cuenta y cambia la clave
    expect(r.avisos[0].tipo).toBe('mal'); expect(s.prog.brea!.cap).toBe(0); expect(H.batallaActiva(s)!.clave).not.toBe(b.clave);
    H.campamentoVencido(s, H.batallaActiva(s)!.clave, todo({ tropasEn: () => 0 })); expect(s.prog.brea!.cap).toBe(1);
    H.tick(s, todo({ reySoloEn: () => false }), 500); expect(s.prog.brea!.t).toBe(0);
    H.tick(s, todo({ reySoloEn: () => true }), 500); expect(s.prog.brea!.cap).toBe(2);
  });
  it('enemistad desde casa: operaciones, asaltos a tu ciudad y un gran choque final', () => {
    const ids = H.IDS.filter((i) => H.HISTORIAS[i].dinamica === 'enemistad');
    expect(ids.sort()).toEqual(['draconis', 'legion', 'tormenta']);
    for (const id of ids) {
      const cs = H.HISTORIAS[id].caps, ult = cs[cs.length - 1].obj.t;
      expect(H.HISTORIAS[id].hostil).toBe(true);
      expect(cs.filter((c) => c.obj.t === 'operacion').length).toBeGreaterThanOrEqual(2);
      expect(cs.filter((c) => c.obj.t === 'asalto').length).toBeGreaterThanOrEqual(2);
      expect(cs.some((c) => c.obj.t === 'asalto' && c.obj.asesinos)).toBe(true);
      expect(cs.some((c) => c.obj.t === 'pacto' && c.obj.con)).toBe(true);
      expect(['batalla', 'capitalReino', 'sometido']).toContain(ult);
    }
    expect(H.HISTORIAS.draconis.caps.length).toBeGreaterThan(Math.max(...H.IDS.filter((i) => i !== 'draconis' && i !== 'corona').map((i) => H.HISTORIAS[i].caps.length)));
  });
  it('mixtas (Ámbar y Corona): incógnito, ejército en su reino y enemistad desde casa; la Corona es el gran final', () => {
    for (const id of ['ambar', 'corona'] as const) {
      const cs = H.HISTORIAS[id].caps, ts = cs.map((c) => c.obj);
      expect(H.HISTORIAS[id].dinamica).toBe('mixta');
      expect(ts.some((o) => o.t === 'estancia')).toBe(true);
      expect(ts.some((o) => o.t === 'batalla' && o.solo)).toBe(true);
      expect(ts.some((o) => (o.t === 'batalla' && !o.solo) || o.t === 'guarnicion')).toBe(true);
      expect(ts.some((o) => o.t === 'operacion')).toBe(true);
      expect(ts.some((o) => o.t === 'asalto')).toBe(true);
    }
    const c = H.HISTORIAS.corona;
    expect(c.hostil).toBe(true); expect(c.tam).toBe('imperio');
    expect(c.caps.length).toBeGreaterThanOrEqual(Math.max(...H.IDS.map((i) => H.HISTORIAS[i].caps.length)));
    expect(c.caps.some((k) => k.obj.t === 'era' && k.obj.n === 5)).toBe(true);
  });
  it('operación secreta: se paga, tarda, y si falla se pierde y se reintenta', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'tormenta', todo());
    s.prog.tormenta!.cap = 2; // «Ojos en la Ciudadela»
    const pobre = ctx({ rec: { oro: 10 } });
    expect(H.lanzarOperacion(s, pobre).no).toBeTruthy();
    const c = todo({ azar: () => 0.99, eds: () => 0 });
    expect(H.lanzarOperacion(s, c).coste).toEqual({ oro: 150 });
    expect(H.lanzarOperacion(s, c).no).toBeTruthy(); // ya en marcha
    H.tick(s, c, 30); expect(s.prog.tormenta!.op).toBeGreaterThan(0);
    const r = H.tick(s, c, 100); expect(r.rel).toBe(-5); expect(s.prog.tormenta!.cap).toBe(2); expect(s.prog.tormenta!.op).toBeUndefined();
    H.lanzarOperacion(s, c); H.tick(s, { ...c, azar: () => 0 }, 100); expect(s.prog.tormenta!.cap).toBe(3);
    // los edificios que ayudan suben la probabilidad
    const o = H.HISTORIAS.tormenta.caps[2].obj as Extract<H.Obj, { t: 'operacion' }>;
    expect(H.probOperacion(o, ctx({ eds: () => 1 }))).toBeCloseTo(o.prob + 0.12 * o.ayuda.length);
  });
  it('asalto a tu ciudad: avisa, se lanza una vez; si te saquean vuelve; rechazado avanza', () => {
    const s = H.nuevasHistorias(); descubrir(s); const c = todo(); H.empezar(s, 'tormenta', c);
    s.prog.tormenta!.cap = 4; // «Rayos sobre tu costa»: 2 oleadas
    expect(H.asaltoPendiente(s)).toBeNull(); // aún avisando
    H.tick(s, c, H.AVISO_ASALTO); expect(H.asaltoPendiente(s)?.tropas.length).toBeGreaterThan(3);
    H.asaltoLanzado(s); expect(H.asaltoPendiente(s)).toBeNull();
    H.asaltoAcabado(s, true, c); expect(s.prog.tormenta!.ola).toBe(0); // saqueo: vuelven
    expect(H.asaltoPendiente(s)).toBeNull(); H.tick(s, c, H.AVISO_ASALTO); H.asaltoLanzado(s);
    H.asaltoAcabado(s, false, c); expect(s.prog.tormenta!.ola).toBe(1);
    H.tick(s, c, H.AVISO_ASALTO); H.asaltoLanzado(s);
    H.asaltoPerdido(s); expect(H.asaltoPendiente(s)).toBeNull(); // recarga: se vuelve a lanzar tras un aviso corto
    H.tick(s, c, 20); H.asaltoLanzado(s); H.asaltoAcabado(s, false, c); expect(s.prog.tormenta!.cap).toBe(5);
  });
  it('reinos hostiles: dos golpes = final trágico', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'laton', todo());
    expect(H.golpe(s, 'Saqueo').avisos[0].tipo).toBe('mal'); H.golpe(s, 'Saqueo');
    expect(s.prog.laton!.final).toBe('tragico'); expect(s.activa).toBeNull();
  });
  it('se descubren yendo con el Rey a su reino, no antes', () => {
    const s = H.nuevasHistorias();
    expect(H.empezar(s, 'marfil', todo({ reyCerca: () => false }))).toMatch(/Ve con el Rey/);
    const r = H.tick(s, ctx({ reyCerca: (i) => i === 'marfil' }), 1);
    expect(s.ofrecidas).toEqual(['marfil']); expect(r.avisos[0].texto).toMatch(/Torre Blanca/);
  });
  it('cada combinación de decisiones lleva a su final', () => {
    for (const id of H.IDS) for (const e of [['a', 'a'], ['a', 'b'], ['b', 'a'], ['b', 'b']] as ('a' | 'b')[][]) {
      const s = jugar(id, e); const p = s.prog[id]!;
      expect(p.fin).toBe(true); expect(p.final).toBe(e.join(''));
      expect(s.esposas.includes(id)).toBe(H.HISTORIAS[id].finales[p.final!].esposa);
    }
  });
  it('batalla por oleadas: cada campamento vencido cuenta, una clave vieja no', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'marfil', todo());
    const b1 = H.batallaActiva(s)!; expect(b1.donde).toBe('capital');
    H.campamentoVencido(s, b1.clave, todo()); expect(s.prog.marfil!.ola).toBe(1);
    H.campamentoVencido(s, b1.clave, todo()); expect(s.prog.marfil!.ola).toBe(1);
    H.campamentoVencido(s, H.batallaActiva(s)!.clave, todo()); expect(s.prog.marfil!.cap).toBe(1);
  });
  it('guarnición: el reloj sólo corre con tus tropas allí', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'escudo', todo());
    H.campamentoVencido(s, H.batallaActiva(s)!.clave, todo()); expect(H.capituloDe(s, 'escudo')!.obj.t).toBe('guarnicion');
    H.tick(s, todo({ tropasEn: () => 3 }), 500); expect(s.prog.escudo!.t).toBe(0);
    H.tick(s, todo({ tropasEn: () => 10 }), 500); expect(s.prog.escudo!.cap).toBe(2);
  });
  it('si un reino amistoso se vuelve hostil a mitad, final trágico sin boda', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'jade', todo());
    const r = H.tick(s, ctx({ hostil: () => true }), 1);
    expect(s.prog.jade!.final).toBe('tragico'); expect(s.esposas).toEqual([]); expect(r.avisos.some((a) => a.tipo === 'mal')).toBe(true);
  });
  it('los golpes sólo cuentan en reinos hostiles', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'jade', todo());
    expect(H.golpe(s, 'x').avisos.length).toBe(0); expect(s.prog.jade!.golpes).toBe(0);
  });
  it('la Reina da el bono entero (escalado por el tamaño del reino), las demás un tercio', () => {
    const s = jugar('ambar', ['b', 'b']); const s2 = jugar('vapor', ['b', 'a']);
    s.prog.vapor = s2.prog.vapor; s.esposas.push('vapor');
    expect(s.reina).toBe('ambar');
    const e = H.efectos(s); expect(e.oro).toBeCloseTo(0.18 * 1.6); expect(e.prod).toBeCloseTo((0.18 * 1.3) / 3);
    expect(H.coronar(s, 'vapor', 100)).toBeNull(); expect(H.efectos(s).prod).toBeCloseTo(0.18 * 1.3);
    expect(H.coronar(s, 'ambar', 200)).toMatch(/Espera/);
  });
  it('v0.99.131: el puerto que pide Tormenta se cambia por un cuartel si tu ciudad no da al mar', () => {
    const cap = H.HISTORIAS.tormenta.caps.find((c) => c.obj.t === 'edificio')!, o = cap.obj, p = { cap: 0, t: 0, base: { hordas: 0, abatidos: 0 }, marcas: [], fin: false, ola: 0, golpes: 0 } as unknown as H.Prog;
    const eds = (t: string) => (t === 'cuartel' ? 1 : 0);
    expect(H.cumplido(o, p, 'tormenta', ctx({ eds }))).toBe(false);
    expect(H.cumplido(o, p, 'tormenta', ctx({ eds, sinCosta: true }))).toBe(true);
    expect(H.progreso(o, p, 'tormenta', ctx({ eds, sinCosta: true })).texto).toContain('Cuartel');
  });
});
