import { describe, it, expect } from 'vitest';
import * as MD from './modulos';
import { DEFU, ENTRENABLES } from './combate';

describe('cuartel modular', () => {
  const delCuartel = ENTRENABLES.filter((t) => (DEFU[t].en ?? 'cuartel') === 'cuartel');
  it('toda tropa del cuartel es base o tiene su módulo, y el módulo no llega después que la tropa', () => {
    for (const t of delCuartel) {
      const m = MD.moduloDe(t);
      expect(MD.BASE_CUARTEL.has(t) || !!m, `${t} sin módulo`).toBe(true);
      if (m) expect(MD.MODULOS[m].era, `${t}: el módulo ${m} llega tarde`).toBeLessThanOrEqual(DEFU[t].era ?? 1);
    }
  });
  it('v0.99.165: cada vehículo de un taller modular es su máquina base o pide un módulo DE ESE taller', () => {
    for (const t of ENTRENABLES) {
      const en = DEFU[t].en ?? 'cuartel', m = MD.moduloDe(t);
      if (m) { expect(MD.MODULOS[m].ed, `${t}`).toBe(en); expect(MD.MODULOS[m].era, `${t}`).toBeLessThanOrEqual(DEFU[t].era ?? 1); }
    }
    for (const ed of ['taller', 'fabrica_automatas', 'taller_zepelines', 'garaje']) expect(ENTRENABLES.some((t) => DEFU[t].en === ed && !MD.moduloDe(t)), `${ed} sin máquina base`).toBe(true);
    expect(DEFU.tanque.en).toBe('garaje'); expect(DEFU.ariete.en).toBe('taller'); expect(DEFU.automata.en).toBe('fabrica_automatas');
  });
  it('al principio solo hay guerreros normales (nada a distancia ni montado sin módulo)', () => {
    for (const t of MD.BASE_CUARTEL) { expect(DEFU[t as keyof typeof DEFU].distancia).toBeFalsy(); expect(DEFU[t as keyof typeof DEFU].montura).toBeFalsy(); }
  });
  it('los huecos no pisan el edificio ni su puerta, ni se pisan entre ellos', () => {
    for (const [w, h] of [[4, 3], [3, 4]]) {
      const b = { x: 50, y: 50 }, rs = Array.from({ length: MD.N_SLOTS }, (_, i) => MD.slotRect(b, w, h, i)!);
      const dentro = (r: MD.Rect, x: number, y: number) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
      for (const r of rs) for (let j = 0; j < h + 1; j++) for (let i = 0; i < w; i++) expect(dentro(r, b.x + i, b.y + j)).toBe(false);
      for (let a = 0; a < rs.length; a++) for (let c = a + 1; c < rs.length; c++) {
        const p = rs[a], q = rs[c]; expect(p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h, `${w}x${h} huecos ${a} y ${c}`).toBe(false);
      }
    }
  });
  it('partidas viejas: se regalan los módulos de las tropas que ya tienes', () => {
    expect(MD.modulosRegalo(['lancero', 'arquero', 'mosquetero', 'arquero'])).toEqual(['arqueria', 'polvorin']);
    const h = MD.modulosHechos([{ tipo: 'cuartel', obra: 0, modulos: [{ id: 'arqueria', slot: 0 }] }]);
    expect(MD.tieneModulo('arquero', h)).toBe(true); expect(MD.tieneModulo('mosquetero', h)).toBe(false); expect(MD.tieneModulo('lancero', h)).toBe(true);
  });
  it('cada módulo sabe qué tropas abre', () => {
    expect(MD.tropasDe('arqueria')).toContain('hondero'); expect(MD.tropasDe('arqueria')).not.toContain('lancero');
  });
});
