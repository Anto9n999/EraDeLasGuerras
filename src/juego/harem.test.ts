import { describe, expect, it } from 'vitest';
import * as HIS from './historias';
import * as CRT from './cortejo';
import * as HR from './harem';

function harem() {
  const his = HIS.nuevasHistorias(), cor = CRT.nuevaCorte();
  his.esposas = ['marfil', 'jade']; his.reina = 'marfil';
  his.prog.marfil = { cap: 0, t: 0, base: { hordas: 0, abatidos: 0 }, marcas: [], fin: true, final: (Object.keys(HIS.HISTORIAS.marfil.finales) as HIS.IdFinal[]).find((f) => HIS.HISTORIAS.marfil.finales[f].esposa)!, ola: 0, golpes: 0, intento: 0 };
  cor.esposas = [{ origen: 'pueblo', nombre: 'Lía' }];
  return { his, cor };
}

describe('v0.99.136: la familia del Rey', () => {
  it('junta en una fila las esposas de las historias y de la corte, con una sola Reina', () => {
    const { his, cor } = harem(), l = HR.consortes(his, cor, 0);
    expect(l.map((c) => c.clave)).toEqual(['h:marfil', 'h:jade', 'c:pueblo']);
    expect(l.filter((c) => c.reina).map((c) => c.clave)).toEqual(['h:marfil']);
    expect(HR.coronar(his, cor, 'c:pueblo', 0)).toBeNull();
    expect(his.reina).toBeNull(); expect(cor.reina).toBe('pueblo');
    expect(HR.coronar(his, cor, 'h:jade', 10)).toMatch(/Espera/);
    expect(HR.coronar(his, cor, 'h:jade', HIS.ESPERA_REINA + 1)).toBeNull();
    expect(his.reina).toBe('jade'); expect(cor.reina).toBeNull();
  });
  it('al morir el Rey, su Reina guarda luto y el heredero reina con la siguiente de la fila', () => {
    const { his, cor } = harem(), r = HR.alMorirRey(his, cor, 100);
    expect(r.luto?.clave).toBe('h:marfil'); expect(r.nueva?.clave).toBe('h:jade');
    expect(his.reina).toBe('jade');
    expect(HR.coronar(his, cor, 'h:marfil', 200)).toMatch(/luto/);
    expect(HIS.coronar(his, 'marfil', 200)).toMatch(/luto/);
    // de luto no da bono
    expect(HIS.efectos(his, 200)).toEqual(HIS.efectos({ ...his, esposas: ['jade'] }, 200));
    expect(HIS.efectos(his, 100 + HR.LUTO_REINA + 1)).not.toEqual(HIS.efectos(his, 200));
    // vuelve a morir: jade de luto, pasa a la de la corte
    HR.alMorirRey(his, cor, 300); expect(cor.reina).toBe('pueblo'); expect(CRT.efectos(cor, (o) => HR.deLuto(his, HR.claveCorte(o), 300)).oro).toBeGreaterThanOrEqual(0);
    // y otra: la de la corte de luto, nadie libre → sin Reina hasta que acabe el primer luto
    HR.alMorirRey(his, cor, 400); expect(HR.reina(his, cor, 400)).toBeNull();
    expect(HR.revisar(his, cor, 500)).toBeNull();
    expect(HR.revisar(his, cor, 100 + HR.LUTO_REINA + 1)?.clave).toBe('h:marfil');
    expect(his.luto?.['h:marfil']).toBeUndefined();
  });
  it('el luto se guarda en la partida', () => {
    const { his, cor } = harem(); HR.alMorirRey(his, cor, 100);
    const h2 = HIS.normalizarHistorias(JSON.parse(JSON.stringify(his)));
    expect(HR.deLuto(h2, 'h:marfil', 200)).toBe(true);
  });
  it('sin esposas, morir no cambia nada', () => {
    const his = HIS.nuevasHistorias(), cor = CRT.nuevaCorte();
    expect(HR.alMorirRey(his, cor, 1)).toEqual({ luto: null, nueva: null });
  });
  it('v0.99.502 (H079): la madre del Rey nuevo es Reina Madre: ni reina con él ni vuelve a serlo al acabar el luto', () => {
    const { his, cor } = harem(), l = HR.consortes(his, cor, 100), otra = l.find((c) => !c.reina)!, vieja = l.find((c) => c.reina)!;
    HR.anotarMadre(his, otra.clave); expect(HR.anotarMadre(his, otra.clave)).toBe(false);
    expect(HR.alMorirRey(his, cor, 100).nueva?.clave).not.toBe(otra.clave); expect(HR.coronar(his, cor, otra.clave, 1e6)).toContain('Reina Madre');
    for (const c of l) HR.anotarMadre(his, c.clave); HR.revisar(his, cor, 1e6); expect(HR.reina(his, cor, 1e6)).toBeNull(); expect(vieja.madre).toBeUndefined();
    expect(HIS.normalizarHistorias(JSON.parse(JSON.stringify(his))).madres).toEqual(his.madres);
  });
});
