import { beforeEach, expect, it } from 'vitest';
import * as AN from './andar';
import * as EC from './esposasCiudad';
import * as CRT from './cortejo';
import * as HIS from './historias';
import { DEF, type Edificio } from './economia';
import type { Consorte } from './harem';

beforeEach(() => { AN.reponer(1e9); });
const esp = (clave: string, mas: Partial<Consorte> = {}): Consorte => ({ clave, tipo: clave[0] === 'h' ? 'historia' : 'corte', id: clave.slice(2), nombre: 'Ana', titulo: 't', reina: false, luto: 0, ...mas });
const ed = (id: number, tipo: string, x: number, y: number) => ({ id, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 }) as unknown as Edificio;
const puerta = { x: 0.5, y: 0.5 }, eds = [ed(1, 'granja', 8, 0), ed(2, 'plaza', -8, 0)];
const ctx = (m: Partial<EC.Ctx> = {}): EC.Ctx => ({ eds, puerta, fase: 'trabajo', alarma: false, pisable: () => true, azar: () => 0.5, ...m });
const pasa = (l: EC.Dama[], seg: number, c = ctx(), luto?: (k: string) => boolean) => { const visto = new Set<string>(); for (let i = 0; i < seg * 5; i++) { EC.actualizar(l, 0.2, c, luto); for (const d of l) visto.add(d.estado); } return visto; };

it('la campesina sale del castillo, trabaja en la granja y al acabar vuelve', () => {
  const l = EC.alinear([], [esp('c:pueblo')], puerta); expect(l[0].estado).toBe('castillo'); expect([l[0].x, l[0].y]).toEqual([0.5, 0.5]);
  pasa(l, 40); expect(l[0].estado).toBe('trabaja'); expect(l[0].meta!.ed).toBe(1);
  pasa(l, 30, ctx({ fase: 'sueno' })); expect(l[0].estado).toBe('castillo'); expect(Math.hypot(l[0].x - 0.5, l[0].y - 0.5)).toBeLessThan(0.2);
});
it('la princesa no trabaja nunca: castillo y paseos', () => {
  const v = pasa(EC.alinear([], [esp('h:marfil')], puerta), 400); expect(v.has('trabaja')).toBe(false); expect(v.has('pasea')).toBe(true); expect(v.has('castillo')).toBe(true);
});
it('de noche, con alarma o de luto no sale; la Reina Madre ya no trabaja', () => {
  const uno = () => EC.alinear([], [esp('c:pueblo')], puerta);
  expect([...pasa(uno(), 200, ctx({ fase: 'sueno' }))]).toEqual(['castillo']); expect([...pasa(uno(), 200, ctx({ alarma: true }))]).toEqual(['castillo']); expect([...pasa(uno(), 200, ctx(), () => true)]).toEqual(['castillo']);
  expect(EC.dePalacio(esp('c:pueblo', { madre: true }))).toBe(true);
});
it('sin camino se queda en casa, y si derriban su edificio vuelve', () => {
  const l = EC.alinear([], [esp('c:pueblo')], puerta); pasa(l, 40, ctx({ pisable: (x) => x < 3 })); expect(l[0].estado).toBe('castillo');
  const k = EC.alinear([], [esp('c:pueblo')], puerta); pasa(k, 40); expect(k[0].estado).toBe('trabaja'); pasa(k, 12, ctx({ eds: [] })); expect(k[0].estado).toBe('castillo');
});
it('princesas y nobles son de palacio, y los oficios existen', () => {
  for (const o of [...CRT.ORIGENES_NORTE, 'noble', 'extranjera', 'arcana']) expect(EC.TRABAJA['c:' + o], o).toBeUndefined();
  for (const id of HIS.IDS) if (/princesa|heredera|baronesa/i.test(HIS.HISTORIAS[id].dama.titulo)) expect(EC.TRABAJA['h:' + id], id).toBeUndefined();
  for (const [k, l] of Object.entries(EC.TRABAJA)) { expect(k[0] === 'h' ? k.slice(2) in HIS.HISTORIAS : k.slice(2) in CRT.DEF, k).toBe(true); for (const t of l) expect(t in DEF, t).toBe(true); }
});
