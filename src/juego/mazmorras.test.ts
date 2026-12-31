import { describe, it, expect } from 'vitest';
import * as MZ from './mazmorras';
import * as CU from './cuevas';
import { T } from '../mundo/mundo';

const pradera = () => T.PRADERA;
describe('E104: cerrar el juego dentro de una mazmorra no pierde lo ganado', () => {
  const z = { clave: 'z:1', x: 1, y: 1, tema: 'cripta', nivel: 2, semilla: 3 } as MZ.Mazmorra, g = { oro: 120, cofres: 2, bajas: 4, jefe: false, victoria: false };
  it('vuelve igual del guardado', () => { expect(MZ.normalizarDentro(JSON.parse(JSON.stringify({ z, ...g })))).toEqual({ z, ...g }); });
  it('sin nada ganado, con datos rotos o sin saber de dónde, nada', () => {
    for (const d of [undefined, null, { z, ...g, oro: 0, cofres: 0 }, { ...g }, { z: { ...z, tema: 'nada' as MZ.Tema }, ...g }, { mina: 3, ...g }]) expect(MZ.normalizarDentro(d)).toBeNull();
    expect(MZ.normalizarDentro({ mina: 3, ...g, victoria: true })?.mina).toBe(3);
  });
});
function alcanzables(i: MZ.Interior, pasar: (t: number) => boolean) {
  const vis = new Uint8Array(i.w * i.h), ini = Math.floor(i.ini.y) * i.w + Math.floor(i.ini.x), cola = [ini]; vis[ini] = 1;
  while (cola.length) { const k = cola.pop()!; for (const d of [1, -1, i.w, -i.w]) { const j = k + d; if (!vis[j] && pasar(i.t[j])) { vis[j] = 1; cola.push(j); } } }
  return vis;
}
describe('mazmorras', () => {
  it('hay entradas repartidas por el mapa, deterministas', () => {
    const a = MZ.mazmorrasEn(0, 0, 3000, 3000, pradera), b = MZ.mazmorrasEn(0, 0, 3000, 3000, pradera);
    expect(a.length).toBeGreaterThan(20);
    expect(a).toEqual(b);
    for (const m of a) { expect(m.nivel).toBeGreaterThanOrEqual(1); expect(m.nivel).toBeLessThanOrEqual(5); expect(MZ.mazmorraPorClave(m.clave, pradera)).toEqual(m); }
    expect(MZ.mazmorrasEn(0, 0, 3000, 3000, () => T.PROFUNDO)).toHaveLength(0);
  });
  it('el interior: llave alcanzable, jefe tras la puerta, se abre con la llave', () => {
    for (const m of MZ.mazmorrasEn(0, 0, 2500, 2500, pradera).slice(0, 12)) for (const nivel of [1, 4, 9]) {
      const i = MZ.generar(m, nivel);
      const sinPuerta = alcanzables(i, (t) => t !== CU.Pared && t !== MZ.Puerta && t !== MZ.Antorcha);
      const llave = i.t.indexOf(MZ.Llave); expect(llave).toBeGreaterThan(0); expect(sinPuerta[llave]).toBe(1);
      const jefe = i.bichos.find((b) => b.id === i.jefeId)!; const kj = Math.floor(jefe.y) * i.w + Math.floor(jefe.x);
      expect(sinPuerta[kj]).toBe(0);
      expect(i.t.includes(CU.Salida)).toBe(true);
      expect(MZ.abrirPuertas(i)).toBeGreaterThan(0);
      expect(alcanzables(i, (t) => t !== CU.Pared && t !== MZ.Antorcha)[kj]).toBe(1);
      expect(CU.CRIATURAS[jefe.tipo]).toBeTruthy();
      expect(MZ.generar(m, nivel).t).toEqual(MZ.generar(m, nivel).t);
    }
  });
  it('las primeras son suaves y cada nivel aprieta más que el anterior', () => { expect(MZ.multNivel(1)).toBeLessThan(0.7); for (let n = 1; n < 15; n++) expect(MZ.multNivel(n + 1)).toBeGreaterThan(MZ.multNivel(n)); expect(MZ.multNivel(4)).toBeCloseTo(1.66); });
  it('vencer al jefe sube el nivel y da mejor botín', () => {
    const e = MZ.nuevo(), m = MZ.mazmorrasEn(0, 0, 2000, 2000, pradera)[0];
    const n0 = MZ.nivelDe(e, m); MZ.vencerJefe(e, m.clave);
    expect(MZ.nivelDe(e, m)).toBe(n0 + 1); expect(e.jefes).toBe(1);
    expect(MZ.oroJefe(5)).toBeGreaterThan(MZ.oroJefe(1));
    expect(MZ.multNivel(6)).toBeGreaterThan(MZ.multNivel(1));
    expect(MZ.piezaJefe(['a', 'b'], ['a'], 7)).toBe('b');
    expect(MZ.piezaJefe(['a'], ['a'], 7)).toBeNull();
    expect(MZ.normalizar(undefined)).toEqual(MZ.nuevo());
  });
});
it('v0.99.496 (H037): la cripta y el templo dan los dos saberes que pide la Máscara de éter, sin barco', () => {
  expect(MZ.ORDEN_TEMAS.map(MZ.saberDe).filter(Boolean).sort()).toEqual(['antiguo', 'arcano']);
  let n = 0, v = 0; while (n < 8) n += MZ.cuantoSaber(1 + v++); expect(v).toBeLessThanOrEqual(5); // la misma cripta, cada vez un nivel más
});
it('v0.99.530 (H107): el tesoro tarda un día del juego en rehacerse; repetir antes casi no da oro, y se guarda', () => {
  let e = MZ.nuevo(); const k = 'm:1:1'; expect(MZ.parteOro(e, k, 'j', 1000)).toBe(1); expect(MZ.textoTesoro(e, k, 1000)).toBe('');
  MZ.vaciar(e, k, 'j', 1000); MZ.vaciar(e, k, 'j', 1500); e = MZ.normalizar(JSON.parse(JSON.stringify(e))); // repetir no alarga la espera
  expect(MZ.parteOro(e, k, 'j', 2000)).toBeLessThan(0.2); expect(MZ.parteOro(e, k, 'c', 2000)).toBe(1); expect(MZ.parteOro(e, 'm:2:1', 'j', 2000)).toBe(1);
  expect(MZ.textoTesoro(e, k, 1000)).toContain('24 min'); expect(MZ.parteOro(e, k, 'j', 1000 + MZ.TESORO_S)).toBe(1); expect(MZ.faltaTesoro(e, k, 'j', -1e9)).toBe(MZ.TESORO_S); // reloj cambiado
  let oro = 0; const f = MZ.nuevo(); for (let i = 0; i < 10; i++) { oro += MZ.oroJefe(Math.min(15, 5 + i)) * MZ.parteOro(f, k, 'j', i * 210); MZ.vaciar(f, k, 'j', i * 210); }
  expect(oro).toBeLessThan(6000); // diez seguidas en 35 min; antes, 17.000 solo de los jefes
});
it('v0.99.531 (H110): la primera vuelta da toda la experiencia; repetirla sin tesoro, casi nada; al día siguiente, otra vez entera', () => {
  const e = MZ.nuevo(), k = 'm:1:1'; expect(MZ.parteXp(e, k, 0)).toEqual({ jefe: 1, bichos: 1 });
  MZ.vaciar(e, k, 'x', 100); expect(MZ.parteXp(e, k, 200)).toEqual({ jefe: 1, bichos: MZ.ORO_VACIA }); // salió sin vencer al jefe: el jefe sigue entero
  const v = MZ.nuevo(); MZ.vaciar(v, k, 'j', 100); expect(MZ.parteXp(v, k, 200)).toEqual({ jefe: MZ.ORO_VACIA, bichos: MZ.ORO_VACIA }); // guardada de la .530, sin 'x'
  expect(MZ.parteXp(v, 'm:2:1', 200).jefe).toBe(1); expect(MZ.parteXp(e, k, 100 + MZ.TESORO_S)).toEqual({ jefe: 1, bichos: 1 });
});
describe('v0.99.496 (H508): elegir el premio del jefe', () => {
  const T = ['a', 'b', 'c', 'd'];
  it('dos piezas distintas que no tienes, o el doble de oro; con una sola, dos cosas; sin ninguna, nada que elegir', () => {
    const e = MZ.nuevo(); for (let s = 0; s < 300; s++) { const p = MZ.premioDe(e, T, ['a'], s, 2, 'cripta')!; expect(new Set(p.piezas).size).toBe(2); expect(p.piezas).not.toContain('a'); expect(p.oro).toBe(MZ.oroJefe(2) * 2); }
    expect(MZ.premioDe(e, T, ['a', 'b', 'c'], 5, 1, 'cripta')!.piezas).toEqual(['d']); expect(MZ.premioDe(e, T, T, 5, 1, 'cripta')).toBeNull();
  });
  it('salen piezas de tu era o la siguiente, y el oro vale al menos un tercio de lo que cuesta forjarlas', () => {
    const era = (p: string) => +p[1], todas = ['a1', 'b1', 'a2', 'b2', 'a3', 'a5']; expect(MZ.apetecen(todas, [], era, 2)).toEqual(['a2', 'b2', 'a3']);
    expect(MZ.apetecen(todas, ['a2', 'b2'], era, 2)).toEqual(['a1', 'b1', 'a3']); expect(MZ.apetecen(todas, ['a1', 'b1', 'a2', 'b2', 'a3'], era, 2)).toEqual(['a5']); expect(MZ.apetecen(todas, todas, era, 2)).toEqual([]);
    const p = MZ.premioDe(MZ.nuevo(), ['a5', 'b5'], [], 1, 1, 'cripta', 100, () => 6000)!; expect(p.oro).toBe(2000); expect(MZ.premioDe(MZ.nuevo(), ['a5', 'b5'], [], 1, 1, 'cripta', 1000)!.oro).toBe(4000);
  });
  it('se cobra una vez, aunque se guarde y se cargue antes o después de elegir', () => {
    let e = MZ.nuevo(); const f: string[] = []; e.premios = [MZ.premioDe(e, T, f, 1, 1, 'cripta')!]; e = MZ.normalizar(JSON.parse(JSON.stringify(e))); expect(e.premios).toHaveLength(1);
    expect(MZ.elegirPremio(e, 5, f)).toBeNull(); const r = MZ.elegirPremio(e, 1, f)!; expect(f).toEqual([r.pieza]);
    e = MZ.normalizar(JSON.parse(JSON.stringify(e))); expect(MZ.elegirPremio(e, 1, f)).toBeNull(); expect(f).toHaveLength(1);
    e.premios = [MZ.premioDe(e, T, f, 1, 3, 'cripta')!]; expect(MZ.elegirPremio(e, 2, f)).toEqual({ oro: MZ.oroJefe(3) * 2 }); expect(f).toHaveLength(1);
  });
});
it('v0.99.530: si el reloj del equipo se echa atrás, el tesoro no tarda más de un día', () => {
  const e = MZ.nuevo(); MZ.vaciar(e, 'm', 'j', 1e6); MZ.ajustarReloj(e, 1e6); expect(MZ.faltaTesoro(e, 'm', 'j', 1e6)).toBe(MZ.TESORO_S);
  MZ.ajustarReloj(e, 1e6 - 864000); expect(MZ.faltaTesoro(e, 'm', 'j', 1e6 - 864000 + MZ.TESORO_S)).toBe(0);
});
it('v0.99.531 (H110): vencer al jefe y caer después no deja su experiencia entera para la vuelta siguiente, y la puerta lo dice', () => {
  const e = MZ.nuevo(), k = 'm:1:1'; MZ.vaciar(e, k, 'x', 100); expect(MZ.textoTesoro(e, k, 100)).toMatch(/^poca experiencia/);
  MZ.vaciar(e, k, 'b', 100); expect(MZ.parteXp(e, k, 200).jefe).toBe(MZ.ORO_VACIA); expect(MZ.parteOro(e, k, 'j', 200)).toBe(1); // su tesoro, que no se llevó, sigue ahí
});
