import { describe, expect, it } from 'vitest';
import * as MC from './menuConstruir';
import { ORDEN_ED } from './economia';

describe('menú de construir por apartados (v0.99.9)', () => {
  it('cada edificio está en exactamente un subapartado', () => {
    const todos = MC.APARTADOS.flatMap((a) => a.subs.flatMap((s) => s.eds));
    expect(new Set(todos).size).toBe(todos.length);
    for (const t of ORDEN_ED) expect(MC.dondeEsta(t), t).not.toBeNull();
  });
  it('todo subapartado tiene edificios o una herramienta', () => {
    for (const a of MC.APARTADOS) for (const s of a.subs) expect(s.eds.length > 0 || !!s.herramienta, s.id).toBe(true);
  });
  it('busca sin tildes', () => {
    expect(MC.normal('Panadería')).toBe('panaderia');
    expect(MC.dondeEsta('casa')!.ap.id).toBe('ciudad');
  });
});
