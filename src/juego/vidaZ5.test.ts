import { describe, it, expect } from 'vitest';
import { LISTA_Z5, FAUNA_Z5, PLANTAS_Z5, IDS_Z5 } from './vidaZ5';
import { FAUNA, FIERAS } from './fauna';
import { PLANTAS } from './flora';
import { FICHAS_Z5 } from '../render/vidaZ5';
import { SUELO_SUBT } from '../mundo/mundo';

describe('vida de las cuevas de la Z5', () => {
  it('100 criaturas (60 animales y 40 monstruos) con ids unicos', () => {
    expect(LISTA_Z5.length).toBe(100);
    expect(LISTA_Z5.filter((e) => e.monstruo).length).toBe(40);
    expect(new Set(IDS_Z5).size).toBe(100);
  });
  it('viven solo en suelos subterraneos de su bioma', () => {
    for (const e of LISTA_Z5) expect(FAUNA_Z5[e.id].terreno).toEqual([SUELO_SUBT + e.bioma]);
    for (const p of Object.entries(PLANTAS_Z5).filter(([k]) => !k.startsWith('z5s_')).map(([, v]) => v)) for (const t of p.terreno as number[]) expect(t).toBeGreaterThanOrEqual(SUELO_SUBT);
  });
  it('todas tienen dibujo y estan registradas', () => {
    for (const id of IDS_Z5) { expect(FICHAS_Z5[id]).toBeTruthy(); expect((FAUNA as Record<string, unknown>)[id]).toBeTruthy(); }
    expect(Object.keys(PLANTAS_Z5).length).toBeGreaterThan(40);
    for (const id of Object.keys(PLANTAS_Z5)) expect(PLANTAS[id]).toBeTruthy();
  });
  it('los monstruos de tierra son fieras', () => {
    for (const e of LISTA_Z5.filter((x) => x.monstruo && FAUNA_Z5[x.id].hab === 'tierra')) expect((FIERAS as Set<string>).has(e.id)).toBe(true);
  });
});

import { LISTA_SUP_Z5 } from './vidaZ5';
import { T } from '../mundo/mundo';
describe('vida de la superficie del sur (v0.99.316)', () => {
  it('hay bichos y plantas del desierto nevado y los monstruos son fieras', () => {
    expect(LISTA_SUP_Z5.length).toBeGreaterThanOrEqual(10);
    for (const e of LISTA_SUP_Z5) { expect(FAUNA_Z5[e.id].terreno).toEqual([T.DESIERTO_NEVADO]); expect(FICHAS_Z5[e.id]).toBeTruthy(); }
    expect(Object.keys(PLANTAS_Z5).some((k) => k.startsWith('z5s_'))).toBe(true);
    for (const e of LISTA_SUP_Z5.filter((x) => x.monstruo && FAUNA_Z5[x.id].hab === 'tierra')) expect((FIERAS as Set<string>).has(e.id)).toBe(true);
  });
});
