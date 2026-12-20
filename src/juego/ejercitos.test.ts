import { describe, it, expect } from 'vitest';
import * as EJS from './ejercitos';
import { DEFU } from './combate';
import { IMPERIOS } from './imperios';
import { REINOS } from './reinos';

describe('ejércitos de los reinos NPC', () => {
  it('cada imperio y cada reino del Confín tiene ejército con tropas que existen', () => {
    for (const d of IMPERIOS) expect(EJS.ejercitoDe(d.id), d.id).toBeTruthy();
    for (const r of REINOS) expect(EJS.ejercitoDe('reino:' + r.id), r.id).toBeTruthy();
    for (const e of Object.values(EJS.EJERCITOS)) for (const t of EJS.todos(e)) expect(DEFU[t], t).toBeTruthy();
  });
  it('los soldados nuevos son exclusivos: ninguno se repite entre dos reinos', () => {
    const visto = new Map<string, string>();
    for (const [f, e] of Object.entries(EJS.EJERCITOS)) for (const t of new Set(EJS.todos(e))) {
      if (!(t in EJS.EJ)) continue;
      expect(visto.get(t), `${t} en ${f} y ${visto.get(t)}`).toBeUndefined(); visto.set(t, f);
    }
    expect(visto.size).toBe(EJS.ORDEN_EJ.length - 1); // todos se usan (menos el Emperador Topo, que guarda solo su capital)
  });
  it('las guarniciones de cada reino del Confín son sólo suyas', () => {
    for (const r of REINOS) {
      const suyos = new Set(EJS.todos(EJS.ejercitoDe('reino:' + r.id)!));
      if (r.id === 'corona') ['archimago'].forEach((t) => suyos.add(t as never));
      for (const l of Object.values(r.guardia)) for (const t of l) expect(suyos.has(t), `${r.id}: ${t}`).toBe(true);
    }
  });
  it('tropa: infantería, tiradores y élite; las hordas draconianas siguen siendo los clanes saurios', () => {
    const t = EJS.tropa('marfil', 10, () => 0);
    expect(t.length).toBe(10);
    expect(t.filter((x) => x === 'paladin_marfil').length).toBeGreaterThanOrEqual(1);
    expect(t.filter((x) => x === 'lancero_marfil').length).toBeGreaterThan(t.filter((x) => x === 'ballestero_marfil').length);
    expect(EJS.hordaPropia('draconis')).toBe(false);
    expect(EJS.hordaPropia('tormenta')).toBe(true);
    expect(EJS.hordaPropia(undefined)).toBe(false);
    expect(EJS.escalaEra(1)).toBeLessThan(EJS.escalaEra(5));
  });
});
