import { describe, it, expect } from 'vitest';
import { familia, timbre } from './sonidosArmas';
import { TIPOS_GUERRA, MATS_GUERRA } from './armasGuerra';
import { TIPOS_ARMA, MATERIALES_ARS } from './arsenalRey';

describe('sonidos de las armas (v0.99.77)', () => {
  it('todos los tipos de arma tienen su familia de sonido', () => {
    const src = (t: string) => familia(t);
    for (const t of [...Object.keys(TIPOS_GUERRA), ...Object.keys(TIPOS_ARMA)]) expect(src(t)).toBeTruthy();
    for (const t of Object.keys(TIPOS_GUERRA)) if (familia(t) === 'espada') expect(t).toMatch(/espada/);
    expect(familia('canon_vapor')).toBe('canon');
    expect(familia('florete')).toBe('fina');
    expect(familia('vara_eter')).toBe('vara');
  });
  it('cada material suena distinto', () => {
    for (const m of [...Object.keys(MATS_GUERRA), ...Object.keys(MATERIALES_ARS)]) { const t = timbre(m); expect(t.agudo).toBeGreaterThan(0); }
    expect(timbre('mithril').metal).toBeGreaterThan(timbre('hueso').metal);
    expect(timbre('meteorito').cuerpo).toBeGreaterThan(timbre('eter').cuerpo);
  });
});
