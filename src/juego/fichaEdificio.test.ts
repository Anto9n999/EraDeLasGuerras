import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as F from './fichaEdificio';
import * as MCO from './menuConstruir';

describe('ficha de edificio del menú (v0.99.195)', () => {
  it('todo edificio del menú tiene ficha con tamaño, obra y coste coherente', () => {
    const eco = E.nuevaEconomia();
    for (const t of MCO.APARTADOS.flatMap((a) => a.subs.flatMap((s) => s.eds))) {
      const f = F.fichaEdificio(t, eco);
      expect(f.nombre).toBe(E.DEF[t].nombre);
      expect(f.datos.some((d) => d.etiqueta === 'Tamaño')).toBe(true);
      expect(f.datos.some((d) => d.etiqueta === 'Obra')).toBe(true);
      for (const c of f.coste) expect(c.falta).toBe(Math.max(0, c.n - c.tienes));
      if (f.estado !== 'ok') expect(f.motivo).toBeTruthy();
    }
  });
  it('dice qué falta, en qué era se abre y qué mejora con la era', () => {
    const eco = E.nuevaEconomia();
    const casa = F.fichaEdificio('casa', eco);
    expect(casa.datos.find((d) => d.etiqueta === 'Vivienda')).toBeTruthy();
    const fut = (Object.keys(E.DEF) as E.TipoEd[]).find((t) => (E.DEF[t].era ?? 1) > 1)!;
    const f = F.fichaEdificio(fut, eco);
    expect(f.estado).toBe('era');
    expect(f.motivo).toContain('era');
    eco.rec.madera = 0;
    expect(F.fichaEdificio('casa', eco).estado).toBe('caro');
    expect(F.textoRequisitos('cuartel')).toContain('Necesita');
  });
});
