import { describe, it, expect } from 'vitest';
import * as HJ from './hijos';
import * as PD from './padres';
import * as HB from './habilidades';
import * as H from './heroes';

const madre = (id: string, tipo: 'historia' | 'corte' = 'corte'): HJ.Madre => ({ clave: (tipo === 'historia' ? 'h:' : 'c:') + id, tipo, id, nombre: 'Madre ' + id });
describe('v0.99.256: hijos del Rey', () => {
  it('cada esposa da como mucho un hijo y una hija', () => {
    const e = HJ.nuevo(), m = [madre('pueblo')];
    expect(HJ.tick(e, m, 9999, Math.random)).toHaveLength(0); // sin noche en el Dormitorio no hay hijos
    expect(HJ.concebir(e, m[0].clave)).toBeNull(); expect(HJ.concebir(e, m[0].clave)).toContain('espera');
    expect(HJ.tick(e, m, HJ.EMBARAZO - 1, Math.random)).toHaveLength(0);
    expect(HJ.tick(e, m, 1, Math.random)).toHaveLength(1);
    HJ.concebir(e, m[0].clave); HJ.tick(e, m, HJ.EMBARAZO, Math.random);
    expect(HJ.concebir(e, m[0].clave)).toContain('hija');
    expect(e.lista).toHaveLength(2); expect(e.lista[0].mujer).not.toBe(e.lista[1].mujer);
  });
  it('v0.99.257: es bebé una hora de juego y no se puede usar; luego tiene 18 años', () => {
    const e = HJ.nuevo(), m = [madre('noble')]; HJ.concebir(e, m[0].clave);
    const [h] = HJ.tick(e, m, HJ.EMBARAZO, Math.random);
    expect(HJ.esBebe(h)).toBe(true); expect(HJ.motivoNo(e, h, 'nobles', null)).toContain('bebé');
    HJ.tick(e, m, HJ.BEBE_S - 1, Math.random); expect(HJ.esBebe(h)).toBe(true);
    HJ.tick(e, m, 1, Math.random); expect(HJ.esBebe(h)).toBe(false); expect(HJ.motivoNo(e, h, 'nobles', null)).toBeNull();
  });
  it('la calidad depende de la madre: princesas de la Z3 y la Z4, las mejores', () => {
    expect(HJ.nivelMadre('corte', 'pueblo')).toBe(1); expect(HJ.nivelMadre('corte', 'noble')).toBe(2);
    expect(HJ.nivelMadre('corte', 'cautiva_ondina')).toBe(3); expect(HJ.nivelMadre('historia', 'x')).toBe(4); expect(HJ.nivelMadre('corte', 'norte_mamut')).toBe(5);
  });
  it('los hijos de madre plebeya no van a la guerra; las chicas no son oficiales', () => {
    const e = HJ.nuevo();
    const ple: HJ.Hijo = { id: 1, nombre: 'A', mujer: false, madre: 'c:pueblo', madreNombre: 'M', nivel: 1 };
    const nob: HJ.Hijo = { id: 2, nombre: 'B', mujer: true, madre: 'c:noble', madreNombre: 'M', nivel: 2 };
    e.lista.push(ple, nob);
    expect(HJ.motivoNo(e, ple, 'oficial', null)).toContain('no es noble');
    expect(HJ.motivoNo(e, nob, 'oficial', null)).toContain('chicos');
    expect(HJ.motivoNo(e, ple, 'mercaderes', null)).toBeNull();
    expect(HJ.motivoNo(e, nob, 'jugador', null)).toContain('jugador');
    expect(HJ.asignar(e, nob, 'reino', null).dote).toBe(300);
    expect(HJ.asignar(e, ple, 'mercaderes', null).dote).toBe(0);
    const ef = HJ.efectos(e); expect(ef.obras).toBeCloseTo(0.02); expect(ef.impuestos).toBeCloseTo(0.005);
  });
  it('un solo héroe por esposa, con bonos según la madre', () => {
    const e = HJ.nuevo(), h: HJ.Hijo = { id: 1, nombre: 'C', mujer: false, madre: 'c:norte_mamut', madreNombre: 'M', nivel: 5 };
    e.lista.push(h); HJ.asignar(e, h, 'heroe', null);
    expect(HJ.efectos(e).ataqueRey).toBe(10); expect(HJ.efectos(e).vidaRey).toBe(75);
    const h2: HJ.Hijo = { id: 2, nombre: 'D', mujer: false, madre: 'c:norte_mamut', madreNombre: 'M', nivel: 5 };
    e.lista.push(h2); expect(HJ.motivoNo(e, h2, 'heroe', null)).toContain('solo héroe');
  });
});
describe('textos del destino', () => { it('los decimales van con coma', () => { expect(HJ.DESTINOS.mercaderes.texto(0.5)).toBe('+0,5 % de impuestos'); }); });
describe('herencia', () => {
  it('hereda el mayor de los chicos crecidos sin destino', () => {
    const e = HJ.nuevo(), h = (id: number, x: Partial<HJ.Hijo>): HJ.Hijo => ({ id, nombre: 'N' + id, mujer: false, madre: 'c:p' + id, madreNombre: 'M', nivel: 1, ...x });
    expect(HJ.heredero(e)).toBeNull();
    e.lista.push(h(1, { mujer: true }), h(2, { destino: 'reino' }), h(3, { bebe: 50 }), h(4, { virrey: 7 }), h(5, {}), h(6, {}));
    expect(HJ.heredero(e)?.id).toBe(5);
  });
  it('H021: la dote crece con los impuestos, nunca baja de la de antes y lo escrito es lo que se cobra', () => {
    const h = { nivel: 2, madre: 'x', madreNombre: 'X', nombre: 'A', mujer: false, id: 1 } as HJ.Hijo;
    if (!HJ.esNoble(h)) h.nivel = 3; const n = HJ.fuerza(h);
    expect(HJ.dote(h, 'reino', 0)).toBe(150 * n); expect(HJ.dote(h, 'reino', -50)).toBe(150 * n); expect(HJ.dote(h, 'jugador', 260)).toBeGreaterThan(HJ.dote(h, 'reino', 260));
    expect(HJ.dote(h, 'reino', 260)).toBeGreaterThan(260 * 10); expect(HJ.dote(h, 'mercaderes', 260)).toBe(0);
    expect(HJ.DESTINOS.reino.texto(n, 3100)).toContain('3100'); expect(HJ.DESTINOS.reino.texto(n)).not.toContain('dote');
  });
});
describe('v0.99.496 (H506): el don del heredero', () => {
  const hijo = (id: number, nivel: number, don: PD.ClaveBono, x: Partial<HJ.Hijo> = {}): HJ.Hijo => ({ id, nombre: 'H' + id, mujer: false, madre: 'c:' + id, madreNombre: 'M', nivel, don, ...x });
  it('nacen con un don distinto al de sus hermanos, y las partidas de antes lo reciben al cargar', () => {
    const e = HJ.nuevo(), m = ['noble', 'aldeana', 'norte_x', 'cautiva_y'].map((i) => madre(i)); for (const q of m) HJ.concebir(e, q.clave); HJ.tick(e, m, HJ.EMBARAZO, Math.random);
    expect(new Set(e.lista.map((h) => h.don)).size).toBe(4);
    const v = HJ.normalizar({ lista: [{ id: 3, nombre: 'Ciro', mujer: false, madre: 'c:x', madreNombre: 'X', nivel: 2 }], sig: 4 }); expect(PD.CLAVES_DON).toContain(v.lista[0].don); expect(HJ.normalizar(JSON.parse(JSON.stringify(v))).lista[0].don).toBe(v.lista[0].don);
  });
  it('cuanto más noble la madre, más fuerte: +2, +4 y +6 de ataque', () => {
    expect([1, 2, 3, 4, 5].map((n) => HB.reyExtra({ donRey: HJ.donDe(hijo(1, n, 'ataque')) }).ataque)).toEqual([2, 2, 4, 4, 6]);
  });
  it('hereda el nombrado; si no puede, el mayor', () => {
    const e = { ...HJ.nuevo(), lista: [hijo(1, 1, 'vida'), hijo(2, 5, 'ataque'), hijo(3, 5, 'obras', { mujer: true })] };
    expect(HJ.heredero(e)!.id).toBe(1); expect(HJ.nombrar(e, 3)).toBe(false); expect(HJ.nombrar(e, 2)).toBe(true); expect(HJ.heredero(e)!.id).toBe(2);
    e.lista[1].destino = 'oficial'; expect(HJ.heredero(e)!.id).toBe(1);
  });
  it('en un segundo relevo el don nuevo sustituye al anterior', () => {
    const r = H.nuevoRey(); H.heredar(r, 'Ciro', HJ.donDe(hijo(1, 5, 'ataque'))); H.heredar(r, 'León', HJ.donDe(hijo(2, 1, 'vida')));
    const x = HB.reyExtra({ donRey: r.don }); expect(x.ataque).toBe(0); expect(x.vida).toBe(20); H.heredar(r); expect(r.don).toBeUndefined();
  });
});
