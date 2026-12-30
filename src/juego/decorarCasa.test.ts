import { describe, it, expect } from 'vitest';
import * as IC from './interiorCastillo';
import * as DC from './decorarCasa';
import * as DCO from './decoracion';
import * as S3 from './salon3d';

const CTX = { nivel: 6, era: 5, jefes: 9, capturas: 30, tesoros: 9, ruinas: 9, hordas: 30, reinas: 4, dragones: 1, reinosHielo: 3, barcos: 1, historias: 3 } as DCO.CtxDeco;
const taller = (nivel = 6, era = 2, deco = DCO.nuevaDeco()): DC.Taller => ({ deco, ctx: { ...CTX, nivel }, nivel, montar: (d) => IC.interior(era, nivel, 0, 'B', d.piezas, d.casa) });
const ver = (t: DC.Taller) => t.montar(t.deco), de = (l: IC.Interior, k: string) => l.muebles.find((m) => m.k === k);
const hueco = (l: IC.Interior, id: string, n = 0) => { const q = l.cuartos.find((c) => c.id === id)!, o: [number, number][] = []; for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (l.capa.t[y * l.capa.w + x] === 1 || l.capa.t[y * l.capa.w + x] === l.capa.t[Math.floor(l.ini.y) * l.capa.w + Math.floor(l.ini.x)]) if (!l.tapas.includes(y * l.capa.w + x)) o.push([x, y]); return o[n]; };

describe('decorar todo el castillo (U029)', () => {
  it('sin tocar nada se llega a todo, en todas las eras y niveles, y las claves no se repiten', () => {
    for (let era = 1; era <= 6; era++) for (const n of [1, 2, 4, 6, 9, 12]) { const l = ver(taller(n, era)); expect(DC.conectado(l), `era ${era} nivel ${n}`).toBe(true); expect(l.sobran).toEqual([]); const k = l.muebles.filter((m) => m.k && !m.k.endsWith('tira:0')).map((m) => m.k); expect(new Set(k).size).toBe(k.length); }
  });
  it('todos los muebles de fuera del salón del trono se pueden recoger; el trono y las ventanas, no', () => {
    const l = ver(taller()), z = l.zonas.find((q) => q.id === 'trono')!; const obra = new Set(['porton', 'arco', 'ventana', 'haz', 'trono', 'ad_cesped', 'ad_estanque', 'ad_bordillo']);
    for (const m of l.muebles) { if (m.m[0] === '!') continue; const enTrono = S3.aPlano([z], Math.floor(m.x), Math.floor(m.y)); if (enTrono) expect(m.k, m.m).toBeUndefined(); else if (!obra.has(m.m) && m.m !== 'chimenea') expect(m.k, m.m).toBeTruthy(); }
  });
  it('se recoge la cama y deja de poderse descansar; al volver a ponerla en otra sala, se descansa allí', () => {
    const t = taller(); expect(DC.recoger(t, 'alcoba:cama:0')).toBeNull(); let l = ver(t); expect(de(l, 'alcoba:cama:0')).toBeUndefined(); expect(l.puntos.some((p) => p.id === 'descansar')).toBe(false);
    const [x, y] = hueco(l, 'cocina'); expect(DC.poner(t, 'casa:cama', x, y, 0)).toBeNull(); l = ver(t); const c = de(l, 'alcoba:cama:0')!; expect([Math.floor(c.x), Math.floor(c.y)]).toEqual([x, y]); expect(l.puntos.find((p) => p.id === 'descansar')!.x).toBe(c.x); expect(t.deco.casa.fuera).toEqual([]);
  });
  it('recoger algo no mueve lo demás', () => { const t = taller(), a = ver(t).muebles.filter((m) => m.m[0] !== '!'); DC.recoger(t, 'cocina:barriles:0'); const b = ver(t).muebles.filter((m) => m.m[0] !== '!'); expect(b.length).toBe(a.length - 1); expect(b.every((m) => a.some((n) => n.m === m.m && n.x === m.x && n.y === m.y && n.k === m.k))).toBe(true); });
  it('se mueve, se gira y no se puede poner encima de otro ni en el salón del trono', () => {
    const t = taller(), l = ver(t), cama = de(l, 'alcoba:cama:0')!; expect(DC.mover(t, 'alcoba:armario:0', Math.floor(cama.x), Math.floor(cama.y), 0)).toMatch(/cabe/); expect(t.deco.casa.fuera).toEqual([]);
    const z = l.zonas[0]; expect(DC.mover(t, 'alcoba:armario:0', z.x0 + 2 + z.dx, z.y0 + 4 + z.dy, 0)).toMatch(/historias/);
    const r = de(l, 'alcoba:armario:0')!.r; expect(DC.girar(t, 'alcoba:armario:0')).toBeNull(); expect(de(ver(t), 'alcoba:armario:0')!.r).toBe((r + 1) % 4);
  });
  it('no deja cerrar una sala', () => { const t = taller(1), l = ver(t), p = l.pasos[l.pasos.length - 1]; expect(DC.mover(t, 'alcoba:baul:0', Math.floor(p.x) + 1, Math.floor(p.y), 0)).toMatch(/paso/); expect(t.deco).toEqual(DCO.nuevaDeco()); });
  it('los adornos van en cualquier sala, cuentan y se recogen', () => {
    const t = taller(), [x, y] = hueco(ver(t), 'biblioteca'); expect(DC.poner(t, 'maceta', x, y, 0)).toBeNull(); expect(DCO.libres(t.deco, t.ctx).maceta).toBe(2); const k = DC.enPunto(ver(t), x + 0.5, y + 0.5)!; expect(k).toBe('p:0'); expect(DC.girar(t, k)).toBeNull(); expect(DC.recoger(t, k)).toBeNull(); expect(DCO.libres(t.deco, t.ctx).maceta).toBe(3);
  });
  it('los del salón del trono siguen como siempre y también se recogen', () => {
    const t = taller(), l = ver(t), z = l.zonas[0]; let ok = false; for (let y = z.y0; y <= z.y1 && !ok; y++) for (let x = z.x0; x <= z.x1 && !ok; x++) ok = DC.poner(t, 'maceta', x + z.dx, y + z.dy, 0) === null;
    expect(ok).toBe(true); expect(t.deco.piezas.length).toBe(1); const p = t.deco.piezas[0]; expect(DC.recoger(t, `v:${p.x},${p.y}`)).toBeNull(); expect(t.deco.piezas).toEqual([]);
  });
  it('un tapiz se cuelga en otro muro y una pared sin hueco no lo admite', () => {
    const t = taller(), l = ver(t), m = l.muebles.find((q) => q.m === 'tapiz' && q.k)!; expect(DC.recoger(t, m.k!)).toBeNull(); const c = DC.casilla(ver(t), 'pared', m.x, m.y); expect(DC.poner(t, 'casa:tapiz', c.x, c.y, c.r)).toBeNull(); expect(DC.poner(t, 'casa:tapiz', c.x, c.y, c.r)).toMatch(/recogido/); expect(ver(t).sobran).toEqual([]);
  });
  it('la alfombra larga se recoge entera y vuelve a su sitio', () => { const t = taller(), n = (l: IC.Interior) => l.muebles.filter((m) => m.k === 'salon:tira:0').length, a = n(ver(t)); expect(a).toBeGreaterThan(3); DC.recoger(t, 'salon:tira:0'); expect(n(ver(t))).toBe(0); const [x, y] = hueco(ver(t), 'salon', 4); expect(DC.poner(t, 'casa:tira', x, y, 0)).toBeNull(); expect(n(ver(t))).toBe(a); });
  it('al crecer el castillo, lo que ya no cabe se avisa; una partida vieja o rota se lee bien', () => {
    const t = taller(6); DC.recoger(t, 'alcoba:planta:0'); const [x, y] = hueco(ver(t), 'taller'); expect(DC.poner(t, 'casa:planta', x, y, 0)).toBeNull(); expect(IC.interior(2, 1, 0, 'B', [], t.deco.casa).sobran).toEqual(['alcoba:planta:0']);
    expect(DCO.normalizarDeco({ piezas: [], hechos: {} }).casa).toEqual({ mov: {}, fuera: [], piezas: [] }); expect(DCO.normalizarDeco({ casa: { mov: { 'x:nada:0': { s: 'a', x: 1, y: 1, r: 0 } }, fuera: ['alcoba:cama:0', 3], piezas: [{ id: 'no', s: 'a', x: 1, y: 1, r: 0 }] } } as never).casa).toEqual({ mov: {}, fuera: ['alcoba:cama:0'], piezas: [] });
  });
  it('devolver todo a su sitio', () => { const t = taller(); DC.recoger(t, 'alcoba:cama:0'); DC.girar(t, 'alcoba:armario:0'); expect(DC.comoAlPrincipio(t)).toBeNull(); expect(t.deco).toEqual(DCO.nuevaDeco()); });
});
