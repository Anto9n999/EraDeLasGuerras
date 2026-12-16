import { describe, it, expect } from 'vitest';
import * as H from './historias';
import { DEF } from './economia';
import { IMPERIOS } from './imperios';
const ctx = (x: Partial<H.Ctx> = {}): H.Ctx => ({ pob: 0, soldados: 0, eds: () => 0, rel: () => 0, pacto: () => 'ninguno', hordas: 0, abatidos: 0, era: 1, rec: {}, enPersona: () => false, hostil: () => false, ...x });
const todo = (x: Partial<H.Ctx> = {}) => ctx({ pob: 999, soldados: 99, eds: () => 9, rel: () => 99, pacto: () => 'alianza', era: 5, rec: { oro: 9999, madera: 9999, piedra: 9999, hierro: 9999, comida: 9999 }, enPersona: () => true, ...x });
function jugar(id: H.IdHist, eleccion: ('a' | 'b')[]) {
  const s = H.nuevasHistorias(); let c = todo(); expect(H.empezar(s, id, c)).toBeNull();
  let k = 0, vueltas = 0;
  while (s.activa && vueltas++ < 50) {
    const cap = H.capituloDe(s, id)!;
    c = todo({ hordas: vueltas * 10, abatidos: vueltas * 100 });
    if (cap.obj.t === 'decidir') H.decidir(s, c, eleccion[k++]);
    else if (cap.obj.t === 'entregar') H.entregar(s, c);
    else H.tick(s, c, 1000);
  }
  return s;
}
describe('modos historia', () => {
  it('cinco historias, cada una con 5 finales y exactamente 3 bodas; reinos y edificios existen', () => {
    expect(H.IDS.length).toBe(5);
    for (const id of H.IDS) {
      const h = H.HISTORIAS[id];
      expect(IMPERIOS.some((d) => d.id === h.imperio && d.actitud !== 'hostil')).toBe(true);
      expect(H.FINALES.filter((f) => h.finales[f].esposa).length).toBe(3);
      expect(h.finales.tragico.esposa).toBe(false);
      expect(h.caps.filter((c) => c.obj.t === 'decidir').length).toBe(2);
      for (const c of h.caps) if (c.obj.t === 'edificio') expect(DEF[c.obj.tipo as keyof typeof DEF]).toBeTruthy();
    }
  });
  it('cada combinación de decisiones lleva a su final', () => {
    for (const id of H.IDS) for (const e of [['a', 'a'], ['a', 'b'], ['b', 'a'], ['b', 'b']] as ('a' | 'b')[][]) {
      const s = jugar(id, e); const p = s.prog[id]!;
      expect(p.fin).toBe(true); expect(p.final).toBe(e.join(''));
      expect(s.esposas.includes(id)).toBe(H.HISTORIAS[id].finales[p.final!].esposa);
    }
  });
  it('si el reino se vuelve hostil a mitad, final trágico sin boda', () => {
    const s = H.nuevasHistorias(); H.empezar(s, 'jade', ctx());
    const r = H.tick(s, ctx({ hostil: () => true }), 1);
    expect(s.prog.jade!.final).toBe('tragico'); expect(s.esposas).toEqual([]); expect(r.avisos[0].tipo).toBe('mal');
  });
  it('la Reina da el bono entero, las demás un tercio; se puede cambiar de Reina con espera', () => {
    const s = jugar('ambar', ['b', 'b']); const s2 = jugar('vapor', ['b', 'a']);
    s.prog.vapor = s2.prog.vapor; s.esposas.push('vapor');
    expect(s.reina).toBe('ambar');
    const e = H.efectos(s); expect(e.oro).toBeCloseTo(0.18); expect(e.prod).toBeCloseTo(0.06);
    expect(H.coronar(s, 'vapor', 100)).toBeNull(); expect(H.efectos(s).prod).toBeCloseTo(0.18);
    expect(H.coronar(s, 'ambar', 200)).toMatch(/Espera/);
  });
  it('vigilia: el tiempo sólo cuenta con suficientes soldados; capítulos por objetivo', () => {
    const s = H.nuevasHistorias(); H.empezar(s, 'escudo', ctx());
    H.tick(s, ctx(), 10); expect(s.prog.escudo!.cap).toBe(0);
    H.tick(s, ctx({ eds: (t) => (t === 'cuartel' ? 1 : 0) }), 1); expect(s.prog.escudo!.cap).toBe(1);
    expect(H.decidir(s, ctx(), 'a').no).toBeTruthy();
  });
});
