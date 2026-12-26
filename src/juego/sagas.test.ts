import { describe, expect, it } from 'vitest';
import * as SG from './sagas';
import { NOMBRE_ACTOR, SAGAS } from './sagasDatos';
import { ACTORES_SAGA, RECORTES } from '../render/retratosSaga';
import { hayLamina } from '../render/arte';
import { DEFU } from './combate';
import * as BE from './barcosEnemigos';
import { LAMINAS } from '../render/laminasSaga';
import { unicaDe } from './arsenalRey';
import * as SGS from './sagasSitios';
import * as M from '../mundo/mundo';
import * as TOPO from './imperioTopo';
import { subterraneo } from '../mundo/subterraneo';
import * as MAR from './mar';
import { velFlota } from './vehiculosZ4';

const completar = (e: SG.EstadoSagas, id: SG.IdSaga, op = 0) => { SG.empezar(e, id); for (let k = 0; k < 40 && !e.prog[id]!.fin; k++) expect(SG.avanzar(e, id, op)).not.toBeNull(); };
describe('sagas v0.99.376', () => {
  it('el objetivo nombra las islas con su artículo (E089)', () => {
    const paso = SAGAS.mar.pasos.find((p) => p.obj.t === 'charla')!, prog = (nombre: string) => ({ sitio: { x: 0, y: 0, nombre, r: 5 }, n: 0, vistas: [] }) as unknown as SG.Prog;
    expect(SG.objetivo(paso, prog('Santuario de Anclbla'))).toBe('Ve al Santuario de Anclbla y pulsa E.');
    expect(SG.objetivo(paso, prog('un campamento en la nieve'))).toBe('Ve a un campamento en la nieve y pulsa E.');
  });
  it('los datos cuadran: personajes con cara, tropas que existen, marcas y epílogos', () => {
    for (const id of SG.IDS_SAGA) {
      const s = SAGAS[id], marcas = new Set(s.pasos.flatMap((p) => p.escena.opciones?.map((o) => o.marca) ?? []));
      expect(s.pasos.length).toBeGreaterThanOrEqual(8);
      for (const p of s.pasos) {
        for (const l of [...p.escena.lineas, ...(p.escena.opciones ?? []).flatMap((o) => o.respuesta)]) { expect(l.q in NOMBRE_ACTOR, l.q).toBe(true); if (l.q !== 'nar' && l.q !== 'rey') expect(ACTORES_SAGA[l.q], l.q).toBeTruthy(); if (l.si) expect(marcas.has(l.si)).toBe(true); expect(l.t).not.toMatch(/\p{Extended_Pictographic}/u); }
        const o = p.obj; if (o.t === 'caza') { for (const g of [...o.guardia, ...(o.jefe ? [o.jefe.tipo] : [])]) expect(DEFU[g]).toBeTruthy(); } if (o.t === 'naval') for (const g of o.flota) expect(BE.esBarcoSaga(g) && !!DEFU[g]).toBe(true); if (o.t === 'confesiones') expect(o.rumores).toHaveLength(o.n);
      }
      const fin = s.pasos.at(-1)!.escena.opciones!; for (const op of fin) expect(s.epilogos.some((x) => x.si === op.marca)).toBe(true);
    }
    for (const id of ['hielo', 'topo'] as const) expect(SAGAS[id].pasos.filter((p) => p.obj.t === 'infiltra').length).toBeGreaterThanOrEqual(3);
  });
  it('cada capítulo tiene su ilustración y cada saga su pieza única', () => { for (const id of SG.IDS_SAGA) { expect(LAMINAS[id]).toHaveLength(SAGAS[id].pasos.length); expect(unicaDe('saga_' + id)?.rareza).toBe(5); } });
  it('H045: los topos de la saga hablan con la cara de su escena, y el recorte cabe en el dibujo', () => {
    for (const q of ['rezongo', 'madre', 'obrero', 'voz']) { const [l, x, y] = RECORTES[q]; expect(q in ACTORES_SAGA).toBe(true); expect(hayLamina(l)).toBe(true); expect(x >= 0 && x + 128 <= 576 && y >= 0 && y + 128 <= 228).toBe(true); }
  });
  it('H046: el dibujo del último capítulo no enseña el final antes de elegir, y el nombre de los túneles es el de la plaza más cercana', () => {
    const u = SAGAS.topo.pasos.at(-1)!; expect(u.escena.lam).not.toBe(7); expect(u.escena.opciones!.find((o) => o.marca === 'topo_verdad')!.lam).toBe(7); expect(u.escena.opciones!.find((o) => o.marca === 'topo_oro')!.lam).not.toBe(7);
    const topo = TOPO.plazas(subterraneo(M.SEMILLA).imperio, M.Y_SUP); let n = 3; const azar = () => ((n = (n * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 12; k++) { const s = SGS.resolver(`fuera:${2 + (k % 2)}`, { rey: topo[k % topo.length], usados: [], pisable: () => true, navega: () => false, topo: () => topo, azar })!, c = [...topo].sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0]; expect(s.nombre).toContain(c.nombre); }
  });
  it('la de piratas avanza interrogando', () => {
    const e = SG.nuevo(), a = SG.confesion(e)!; expect(a.empieza).toBe(true); expect(a.cumple).toBe(false);
    expect(SG.confesion(e)!.cumple).toBe(true); expect(SG.confesionesListas(e)).toBe(true);
    SG.avanzar(e, 'mar'); expect(SG.confesion(e)).toBeNull(); // ahora toca hablar con Tadeo
    expect(SG.avanzar(e, 'mar')).toBeNull(); // hay que elegir
    expect(SG.avanzar(e, 'mar', 0)!.coste.oro).toBe(200);
  });
  it('recompensas: la Gaviota Negra es la más rápida, y sólo se tiene al acabar', () => {
    const e = SG.nuevo(); expect(SG.enGaviota(e, true)).toBe(false); completar(e, 'mar', 0);
    expect(SG.enGaviota(e, true)).toBe(true); expect(SG.enGaviota(e, false)).toBe(false); expect(SG.esperaIsaura(e)).toBe(2);
    for (const f of [[], ['balandra'], ['acorazado', 'galeon']]) expect(SG.GAVIOTA.vel).toBeGreaterThan(velFlota(f, false));
    completar(e, 'topo', 0); expect(SG.tributoTopo(e)).toBe(0.2); completar(e, 'hielo', 1); expect(SG.tieneCapa(e)).toBe(true); expect(e.seguida).toBeNull();
    for (const id of SG.IDS_SAGA) expect(SG.epilogo(e, id)).not.toBe('');
  });
  it('se guarda y se recupera; lo raro no rompe', () => {
    const e = SG.nuevo(); SG.confesion(e); e.prog.mar!.sitio = { x: 1, y: 2, nombre: 'a', r: 5 };
    expect(SG.normalizar(JSON.parse(JSON.stringify(e)))).toEqual(e);
    expect(SG.normalizar(null)).toEqual(SG.nuevo()); expect(SG.normalizar({ reglas: true }).reglas).toBe(true); expect(SG.normalizar({}).reglas).toBeUndefined(); expect(SG.normalizar({ gaviota: true }).gaviota).toBe(false);
  });
  it('todos los sitios existen de verdad en el mapa', () => {
    const topo = TOPO.plazas(subterraneo(M.SEMILLA).imperio, M.Y_SUP); let n = 7; const azar = () => ((n = (n * 16807) % 2147483647) / 2147483647);
    const pisable = (x: number, y: number) => { const t = M.tipoEn(x, y); return M.VELOCIDAD[t] > 0 && !M.esAgua(t); };
    const rey = { mar: { x: -4000, y: 9000 }, hielo: { x: 9000, y: -7000 }, topo: { x: topo[0].x + 300, y: topo[0].y } };
    for (const id of SG.IDS_SAGA) { const usados: string[] = [];
      for (const p of SAGAS[id].pasos) { if (p.obj.t === 'confesiones') continue;
        const s = SGS.resolver(p.obj.sitio, { rey: rey[id], usados, pisable, navega: (x, y) => MAR.navegablePara(M.tipoEn(x, y), true, false, false), topo: () => topo, azar });
        expect(s, `${id}: ${p.titulo}`).not.toBeNull(); if (p.obj.t === 'infiltra') expect(SGS.plazaDe(s!.clave, () => topo)).not.toBeNull();
        if (p.obj.t === 'caza' || (p.obj.t === 'charla' && p.obj.sitio !== 'puerto')) expect(pisable(s!.x, s!.y)).toBe(true);
        if (s!.clave) usados.push(s!.clave); }
      if (id === 'mar') { const ref = usados.filter((u) => u.startsWith('refugio:')); expect(ref).toHaveLength(2); expect(new Set(ref).size).toBe(1); } }
  });
});
it('H042: nadie se infiltra en una plaza ya conquistada: se elige otra, y si son todas tuyas se cumple preguntando', () => {
  const topo = TOPO.plazas(subterraneo(M.SEMILLA).imperio, M.Y_SUP), a3 = topo.filter((q) => q.anillo === 3), mias = new Set<string>([a3[0].clave]);
  const ir = (sitio: string) => SGS.resolver(sitio, { rey: a3[0], usados: [], pisable: () => true, navega: () => false, topo: () => topo, azar: () => 0.5, tomada: (c) => mias.has(c) })!;
  expect(a3.length).toBeGreaterThan(1); let s = ir('pueblo:3'); expect(s.clave).not.toBe(a3[0].clave); expect(s.mia).toBeUndefined();
  a3.forEach((q) => mias.add(q.clave)); s = ir('pueblo:3'); expect(s.clave).toBe(a3[0].clave); expect(s.mia).toBe(true);
  const e = SG.nuevo(); SG.empezar(e, 'topo'); const p = e.prog.topo!; p.paso = SAGAS.topo.pasos.findIndex((x) => x.obj.t === 'infiltra'); p.sitio = s;
  expect(SG.objetivo(SG.pasoDe(e, 'topo')!, p)).toMatch(/pregunta \(E\)/); expect(SG.normalizar(JSON.parse(JSON.stringify(e))).prog.topo!.sitio!.mia).toBe(true);
  expect(ir('capital').mia).toBeUndefined(); mias.add(topo[0].clave); expect(ir('capital').mia).toBe(true);
});
describe('objetivo de una saga lejos de su tierra', () => {
  it('dice adónde volver en vez de «un sitio por descubrir»', () => {
    for (const id of SG.IDS_SAGA) {
      const e = SG.nuevo(); SG.empezar(e, id); const p = e.prog[id]!;
      SAGAS[id].pasos.forEach((ps) => { p.sitio = null; expect(SG.queHacer(id, ps, p)).not.toContain('por descubrir'); });
      const ps = SAGAS[id].pasos.find((x) => x.obj.t === 'charla')!; p.sitio = { x: 1, y: 1, r: 5, nombre: 'Brumlia' }; expect(SG.queHacer(id, ps, p)).toContain('Brumlia');
    }
  });
});
describe('v0.99.499: la Voz del Emperador es dura, pero se puede', () => {
  it('su golpe normal no tumba a un Rey de la Era 5 (unos 380 de vida) en menos de cinco, y sigue siendo la que más aguanta', () => {
    const o = SAGAS.topo.pasos.find((p) => p.titulo === 'La Voz sin nadie')!.obj; if (o.t !== 'caza' || !o.jefe) throw new Error('sin jefe');
    const d = DEFU[o.jefe.tipo], golpe = d.ataque * o.jefe.mult * 1.2; expect(golpe * 5).toBeLessThan(380); expect(d.vida * o.jefe.mult * o.jefe.aguante! * 1.2).toBeGreaterThan(2000);
  });
});
describe('v0.99.501: el Quinto Sello, igual de duro de tumbar, pero sus golpes se aguantan', () => {
  it('hacen falta más de cinco golpes suyos para tumbar a un Rey de unos 380 de vida, y conserva su vida de siempre', () => {
    const o = SAGAS.hielo.pasos.find((p) => p.titulo === 'El Quinto Sello')!.obj; if (o.t !== 'caza' || !o.jefe) throw new Error('sin jefe');
    const d = DEFU[o.jefe.tipo]; expect(d.ataque * o.jefe.mult * 1.2 * 5).toBeLessThan(380); expect(d.vida * o.jefe.mult * o.jefe.aguante! * 1.2).toBeGreaterThan(2150);
  });
});
