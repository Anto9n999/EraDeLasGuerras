import { expect, it } from 'vitest';
import { FORMACIONES, FORMAS3D, MENUDO } from './campo';
import { CUEVAS } from './cuevasModelos';
import { MENUDENCIAS, PAISAJES } from './paisajes';
import * as M from '../mundo/mundo';
import { Escena } from '../render/iso/modelo';

const hay = (m: string) => { const [p, n] = [m.slice(0, 2), m.slice(2)]; return n in ({ a_: FORMAS3D, p_: { ...MENUDO, ...MENUDENCIAS }, f_: { ...FORMACIONES, ...PAISAJES }, z_: CUEVAS } as Record<string, object>)[p]; };

it('todo lo que salpica los biomas tiene su modelo, sin llenar el campo', async () => {
  const { RAROS } = await import('./vista'), { ADORNO3D } = await import('../render/mapa');
  for (const l of Object.values(RAROS)) { let s = 0; for (const [m, p, t] of l) { expect(hay(m), m).toBe(true); s += p; if (t) for (const c of t) expect(c).toMatch(/^#[0-9a-f]{6}$/i); } expect(s).toBeLessThan(0.25); }
  for (const [n, [m]] of Object.entries(ADORNO3D)) expect(hay(m), n).toBe(true);
  const tierra = ['DESIERTO', 'ESTEPA', 'CENIZA', 'CRISTALES', 'BREA', 'CHATARRAL', 'GEISERES', 'TURBERA_HELADA', 'AGUJAS_HIELO', 'ESTEPA_MAMUT', 'GRIETA_DRAGONES', 'GLACIAR', 'CANON', 'BOSQUE_SUMERGIDO', 'PRADO_UNICORNIO', 'HIELO_ROSA', 'ICEBERG', 'MONTANA_HIELO', 'DESIERTO_NEVADO'] as const;
  for (const t of tierra) expect(RAROS[M.T[t]]?.length, t).toBeGreaterThan(0);
});
it('las formaciones son sencillas (el juego va fluido) y no se repite ningún nombre', () => {
  for (const [n, f] of Object.entries({ ...PAISAJES, ...MENUDENCIAS })) for (const k of [0, 1]) { const e = new Escena(); f(e, k); const q = e as unknown as { caras: unknown[]; bolas: unknown[] }; expect(q.caras.length + q.bolas.length, n).toBeGreaterThan(3); expect(q.caras.length + q.bolas.length * 6, n).toBeLessThan(620); }
  for (const n of Object.keys(PAISAJES)) expect(n in FORMACIONES).toBe(false); for (const n of Object.keys(MENUDENCIAS)) expect(n in MENUDO).toBe(false);
});
