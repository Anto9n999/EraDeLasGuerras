/** v0.99.465 (E100): REPASO DE TODO EL CONTENIDO. Recorre historias, sagas, campañas, rituales, encargos, ofertas, bandas, princesas,
 *  cofres y botines, y comprueba que cada recurso, objeto, tropa, edificio, rareza, imagen y sitio EXISTE y que ningún texto enseña
 *  «undefined» o «NaN». Si añades contenido con un identificador mal escrito, falla aquí y no en la partida de nadie. */
import { describe, expect, it } from 'vitest';
import * as AM from './armasMazmorra';
import * as AS from './asaltadores';
import * as AR from './arsenalRey';
import * as BE from './barcosEnemigos';
import * as CP from './campanas';
import { DEFU } from './combate';
import * as CON from './confin';
import * as DR from './diario';
import * as DIO from './dioses';
import * as E from './economia';
import * as EF from './efectos';
import * as EAU from './escenasAudiencia';
import * as EC from './escenasCastillo';
import * as EEP from './escenasEpilogo';
import * as ESL from './escenasLugares';
import * as EST from './escenasTaberna';
import * as EM from './eventosMapa';
import { FAUNA } from './fauna';
import * as FL from './flora';
import * as FV from './favores';
import * as HIS from './historias';
import * as HO from './hordas';
import * as IM from './imperios';
import * as LL from './llaves';
import * as MZ from './mazmorras';
import * as MI from './minerales';
import * as NF from './naufragios';
import * as OF from './ofertas';
import * as PDI from './pedidos';
import * as SAB from './arbolSaber';
import * as PN from './princesasNorte';
import * as RH from './reinosHielo';
import * as RN from './reinos';
import * as RNM from './renombre';
import * as SG from './sagas';
import * as SGD from './sagasDatos';
import * as TOPO from './imperioTopo';
import * as VZ from './vidaZonas';
import INDICE from '../render/arteIndice.json';
import { DAMAS } from '../render/retratos';
import { ACTORES_SAGA } from '../render/retratosSaga';

/** Todo lo que hay en public/ (sin leerlo) y el código del juego como texto. */
const PUB = new Set(Object.keys(import.meta.glob('../../public/**/*', { query: '?url' })).map((k) => k.replace('../../public/', '')));
const FUENTES = import.meta.glob(['../main.ts', '../audio.ts', '../escenaCastillo.ts'], { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
const malo = /\bundefined\b|\bNaN\b|\bnull\b|\[object|\bInfinity\b/;
/** Junta los fallos para verlos todos de golpe. */
function repaso(f: (mal: (que: string) => void) => void) { const l: string[] = []; f((q) => { if (l.length < 60 && !l.includes(q)) l.push(q); }); expect(l).toEqual([]); }
const esRec = (k: string) => k in E.NOMBRE_RECURSO, esItem = (k: string) => k in FL.ITEMS, esTropa = (k: string) => k in DEFU, esEd = (k: string) => k in E.DEF, esMat = (k: string) => k in CON.MATERIALES;
const num = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0;
type Mal = (que: string) => void;
function rec(mal: Mal, donde: string, r: object | undefined, vale: (k: string) => boolean = esRec) { for (const [k, v] of Object.entries(r ?? {})) { if (!vale(k)) mal(`${donde}: no existe «${k}»`); if (!num(v)) mal(`${donde}: ${k} vale ${v}`); } }
function txt(mal: Mal, donde: string, t: unknown) { if (typeof t !== 'string' || !t.trim()) mal(`${donde}: sin texto`); else if (malo.test(t)) mal(`${donde}: ${t}`); }
/** Todos los textos de un objeto, a cualquier profundidad. */
function textos(mal: Mal, donde: string, x: unknown, vis = new Set<unknown>()) {
  if (typeof x === 'string') { if (malo.test(x)) mal(`${donde}: ${x}`); return; }
  if (typeof x === 'number') { if (Number.isNaN(x)) mal(`${donde}: NaN`); return; }
  if (!x || typeof x !== 'object' || vis.has(x)) return; vis.add(x);
  for (const [k, v] of Object.entries(x)) textos(mal, `${donde}.${k}`, v, vis);
}
const AZARES = Array.from({ length: 200 }, (_, i) => i / 200).concat(0.9999999);
/** Azar que recorre valores repartidos, para tocar todas las casillas de una lista. */
const dado = (a: number) => { let i = 0; return () => (a + i++ * 0.618034) % 1; };

const ctx = (x: Partial<HIS.Ctx> = {}): HIS.Ctx => ({ pob: 300, soldados: 10, eds: () => 0, rel: () => 10, pacto: () => 'ninguno', hordas: 5, abatidos: 50, era: 1, rec: {}, enPersona: () => false, hostil: () => false,
  reyCerca: () => false, tropasEn: () => 0, reySoloEn: () => false, victorias: () => 0, capitalReino: () => false, plazas: () => 0, sometido: () => false, capitales: 0, ...x });
const LAMINAS = new Set(INDICE.laminas as string[]), RETRATOS = new Set(INDICE.retratos as string[]);

describe('repaso de contenidos: nada pide algo que no existe', () => {
  it('historias: objetivos, premios, tropas, edificios, reinos y retratos', () => repaso((mal) => {
    for (const id of HIS.IDS) {
      const h = HIS.HISTORIAS[id], reino = h.imperio.startsWith('reino:') ? h.imperio.slice(6) : null;
      if (reino ? !(reino in RN.DEF_REINO) : !IM.IMPERIOS.some((d) => d.id === h.imperio)) mal(`${id}: reino ${h.imperio}`);
      if (!DAMAS[id]) mal(`${id}: sin retrato`); if (!LAMINAS.has(`esc_rei_${id}`)) mal(`${id}: sin lámina de reino`);
      for (const f of HIS.FINALES) { txt(mal, `${id} final ${f}`, h.finales[f]?.titulo); txt(mal, `${id} final ${f}`, h.finales[f]?.texto); if (h.finales[f].esposa && !HIS.textoBono(HIS.bonoFinal(id, f))) mal(`${id} ${f}: boda sin bono`); }
      textos(mal, id, h);
      h.caps.forEach((c, i) => {
        const d = `${id}.${i + 1}`, o = c.obj; txt(mal, d, c.titulo); txt(mal, d, c.texto); rec(mal, `${d} premio`, c.premio);
        if (o.t === 'batalla') { for (const g of o.guardia) if (!esTropa(g)) mal(`${d}: tropa ${g}`); if (!o.guardia.length || !num(o.mult) || !num(o.oleadas)) mal(`${d}: batalla vacía`); }
        if (o.t === 'asalto') { for (const g of o.tropas) if (!esTropa(g)) mal(`${d}: tropa ${g}`); if (!o.tropas.length || !num(o.mult)) mal(`${d}: asalto vacío`); }
        if (o.t === 'edificio') for (const t of [o, ...(o.alt ? [o.alt] : [])]) if (!esEd(t.tipo)) mal(`${d}: edificio ${t.tipo}`);
        if (o.t === 'operacion') { rec(mal, d, o.coste); for (const a of o.ayuda) if (!esEd(a.tipo)) mal(`${d}: ayuda ${a.tipo}`); if (!(o.prob > 0 && o.prob <= 1)) mal(`${d}: probabilidad ${o.prob}`); }
        if (o.t === 'entregar') rec(mal, d, o.rec);
        if (o.t === 'decidir') { for (const q of [o.a, o.b]) { txt(mal, d, q.texto); txt(mal, d, q.efecto); if (q.rel !== undefined && !Number.isFinite(q.rel)) mal(`${d}: relación`); for (const [k, v] of Object.entries(q.rec ?? {})) if (!esRec(k) || !Number.isFinite(v)) mal(`${d}: ${k} ${v}`); } }
        if (o.t === 'pacto' && o.con && !IM.IMPERIOS.some((q) => q.id === o.con)) mal(`${d}: pacto con ${o.con}`);
        if (o.t === 'era' && !E.ERAS[o.n - 1]) mal(`${d}: era ${o.n}`);
        for (let era = 1; era <= E.ERAS.length; era++) for (const p of [{ t: 0 }, { t: 9, op: 5 }, { t: 50, ola: 1 }]) txt(mal, `${d} objetivo`, HIS.progreso(o, { cap: i, base: { hordas: 0, abatidos: 0 }, marcas: [], fin: false, ola: 0, golpes: 0, intento: 0, ...p }, h.imperio, ctx({ era })).texto);
      });
    }
  }));

  it('escenas de historia (castillo, audiencia, boda y epílogos): hablan personas que existen y nada sale sin texto', () => repaso((mal) => {
    const mira = (d: string, e: EC.Escena | null) => {
      if (!e) return; textos(mal, d, e); txt(mal, d, e.sala);
      const quien = new Set(['narr', 'rey', 'dama', ...e.actores.map((a) => a.id)]);
      for (const p of e.guion as { t: string; q?: string }[]) if (p.q && !quien.has(p.q)) mal(`${d}: habla «${p.q}», que no está`);
    };
    for (const id of HIS.IDS) { const h = HIS.HISTORIAS[id];
      h.caps.forEach((_, i) => { mira(`${id}.${i + 1} castillo`, EC.escenaDe(id, i)); mira(`${id}.${i + 1} audiencia`, EAU.audienciaDe(id, i)); });
      mira(`${id} boda`, ESL.bodaDe(id, 'Altoforno', h.dama.nombre)); mira(`${id} templo`, ESL.temploDe(id, 0, h.titulo, 10, 60, 5));
      for (const f of HIS.FINALES) mira(`${id} epílogo ${f}`, EEP.epilogoDe(id, f, 'Altoforno'));
      for (const reina of [true, false]) mira(`${id} visita`, EEP.visitaDe(id, reina, 'Hola.', 0.99)); }
    for (const e of EST.TABERNAS) mira(`taberna ${e.id}.${e.cap + 1}`, e);
  }));

  it('sagas: guardias, flotas, premios, sitios, actores, láminas y epílogos para cada camino', () => repaso((mal) => {
    const sitios = /^(puerto|isla|refugio|mar|cerca|capital|(ciudad|fuera):(escarcha|mamut|aurora|colmillo)|(fuera|pueblo):\d)$/;
    for (const id of SG.IDS_SAGA) { const s = SGD.SAGAS[id]; textos(mal, id, s);
      s.pasos.forEach((ps, i) => {
        const d = `${id}.${i + 1}`, o = ps.obj; rec(mal, d, ps.premio); if (!LAMINAS.has(`lam_${id}${i}`)) mal(`${d}: sin lámina`);
        if (o.t !== 'confesiones' && !sitios.test(o.sitio)) mal(`${d}: sitio ${o.sitio}`);
        for (const t of o.t === 'caza' ? [...o.guardia, ...(o.jefe ? [o.jefe.tipo] : [])] : o.t === 'naval' ? o.flota : []) if (!esTropa(t)) mal(`${d}: tropa ${t}`);
        for (const l of [...ps.escena.lineas, ...(ps.escena.opciones ?? []).flatMap((q) => q.respuesta)]) { txt(mal, d, l.t); if (!(l.q in SGD.NOMBRE_ACTOR)) mal(`${d}: habla ${l.q}`); if (l.q !== 'rey' && l.q !== 'nar' && !ACTORES_SAGA[l.q]) mal(`${d}: ${l.q} sin retrato`); }
        for (const q of ps.escena.opciones ?? []) { rec(mal, d, q.coste); rec(mal, d, q.premio); }
        for (const nombre of [null, 'Santuario de Prueba']) { const p: SG.Prog = { paso: i, n: 0, marcas: [], sitio: nombre ? { x: 1, y: 1, nombre, r: 5 } : null, vistas: [], usados: [] }; txt(mal, d, SG.queHacer(id, ps, p)); txt(mal, d, SG.objetivo(ps, p)); }
      });
      const marcas = new Set(s.pasos.flatMap((p) => (p.escena.opciones ?? []).map((q) => q.marca)));
      for (const l of s.pasos.flatMap((p) => p.escena.lineas)) if (l.si && !marcas.has(l.si)) mal(`${id}: la línea pide la marca ${l.si}, que nadie da`);
      // todos los caminos de decisiones terminan con epílogo
      let caminos: string[][] = [[]]; for (const p of s.pasos) if (p.escena.opciones) caminos = caminos.flatMap((c) => p.escena.opciones!.map((q) => [...c, q.marca]));
      for (const c of caminos) if (!s.epilogos.some((x) => c.includes(x.si))) mal(`${id}: sin epílogo con ${c.join('+')}`);
    }
  }));

  it('campañas, bandas, princesas del norte, rituales y ofertas de imperios', () => repaso((mal) => {
    for (const c of CP.CAMPANAS) { textos(mal, c.id, c); for (const p of c.pasos) if (p.t === 'jefe') for (const g of p.guardia) if (!esTropa(g)) mal(`${c.id}: tropa ${g}`); if (!num(CP.oroPaso(c))) mal(`${c.id}: oro`); }
    for (const b of AS.BANDAS) { rec(mal, b.id, b.rec); for (const [t] of b.tropa) if (!esTropa(t)) mal(`${b.id}: tropa ${t}`);
      for (let era = 1; era <= 6; era++) for (const a of AZARES) { const q = AS.botin(b, era, a); rec(mal, `${b.id} botín`, q.rec); if (!num(q.oro) || !MI.MINERALES[q.mineral]) mal(`${b.id}: ${q.oro} ${q.mineral}`); } }
    for (const id of PN.ORDEN_PRINCESAS) { const p = PN.PRINCESAS[id]; textos(mal, id, p);
      const ver = (x: unknown): void => { if (!x || typeof x !== 'object') return; for (const [k, v] of Object.entries(x)) {
        if (k === 'obj' || k === 'da') rec(mal, `${id}.${k}`, v as object, (q) => q in PN.OBJETOS_N); else if (k === 'item') rec(mal, id, v as object, esItem); else if (k === 'mat') rec(mal, id, v as object, esMat);
        else if (k === 'guardia') { for (const t of v as string[]) if (!esTropa(t)) mal(`${id}: tropa ${t}`); } else ver(v); } };
      ver(p); }
    for (const id of [...DIO.PATRONES, ...DIO.MAYORES]) { const d = DIO.def(id), r = d.ritual; txt(mal, id, d.textoRitual); textos(mal, id, d);
      if (r.t === 'objetos') rec(mal, id, r.items, esItem); if (r.t === 'ofrenda' || r.t === 'fiesta') rec(mal, id, r.rec); if (r.t === 'vigilia') rec(mal, id, r.rec); if ((r.t === 'caza' || r.t === 'batalla') && !num(r.n)) mal(`${id}: ${r.n}`);
      const p = DIO.nuevoPanteon(); p.tActivo = 1e6; p.dioses[id] = { favor: 50, ultimo: 0, caza0: 0, abat0: 0 } as never; const no = DIO.motivoNoRitual(p, id, { rec: {}, items: {}, enTemplo: true, bestias: [] }); if (no) { txt(mal, id, no); if (/_/.test(no)) mal(`${id}: identificador a la vista: ${no}`); } }
    for (const d of IM.IMPERIOS) for (const o of OF.ofertasDe(d)) { textos(mal, d.id, o); if (o.item && !esItem(o.item)) mal(`${d.id}: ${o.item}`); }
  }));

  it('cofres y botines: con cualquier tirada, premios que existen y números de verdad', () => repaso((mal) => {
    for (const a of AZARES) {
      for (let r = 0; r <= 3; r++) for (let tier = 1; tier <= 6; tier++) { const p = DR.premioCofre(r as DR.Rareza, tier, dado(a)); rec(mal, `cofre ${r}`, p.rec); for (const [k, n] of p.items) if (!esItem(k) || !num(n)) mal(`cofre ${r} con ${a}: objeto ${k}`); if (!num(p.xp)) mal('xp');
        const q = DR.premioCofre(r as DR.Rareza, tier, () => a); for (const [k] of q.items) if (!esItem(k)) mal(`cofre ${r}, tirada ${a}: objeto ${k}`); }
      for (const o of ['campamento', 'jefe', 'ruina', 'xp', 'botin'] as never[]) for (let n = 1; n <= 9; n++) if (!DR.COLOR_RAREZA[DR.rarezaCofre(o, n, a)]) mal(`rareza de ${o} ${n}`);
      for (let r = 0; r <= 3; r++) { const p = AR.piezaDeCofre(r, [], dado(a)); if (p && !AR.PIEZA_REY[p.id]) mal(`pieza ${p.id}`); }
      for (const z of new Set(AM.ORDEN_TIPOS_MAZ.map((t) => AM.TIPOS_MAZ[t].zona))) for (let n = 1; n <= 15; n += 2) for (const j of [true, false]) if (!AM.botin(z, n, j, a, (a * 7) % 1, (a * 3) % 1)) mal(`arma de mazmorra ${z} ${n}`);
      if (!num(MZ.oroCofre(3, a))) mal('oro de mazmorra');
      for (const tipo of Object.keys(EM.INFO) as EM.TipoEv[]) for (let era = 1; era <= 6; era++) { const c = EM.cobrar({ id: 1, tipo, x: 0, y: 0, fin: 0 }, era, 1e6, dado(a)); txt(mal, tipo, c.aviso); rec(mal, tipo, c.da); rec(mal, tipo, c.cuesta); if (/\beter\b/.test(c.aviso)) mal(`${tipo}: «eter» sin tilde`); }
      const b = NF.botin({ id: 1, x: -5000, y: 100, nombre: 'x' }, dado(a)); if (![b.oro, b.coral, b.pasta].every(Number.isFinite)) mal('pecio');
      for (const e of VZ.ENCANTADOS) { const p = VZ.premioEncanto(e.id, a); if (!p || !MI.MINERALES[p.mineral] || !FL.MULT) mal(`encanto ${e.id}: ${p?.mineral}`); }
      for (let z = 1; z <= 5; z++) { const l = LL.tirar(LL.nuevo(), z, 1, a); if (l !== null && !LL.LLAVES[l]) mal(`llave ${z}`); }
    }
    for (const id of Object.keys(FAUNA) as (keyof typeof FAUNA)[]) for (const [k, n] of FL.botinFauna(id, true)) if (!esItem(k) || !num(n)) mal(`caza ${id}: ${k}`);
    for (const id of FL.IDS_PLANTAS) for (const a of [0, 0.99]) for (const [k, n] of FL.recoger(id, a)) if (!esItem(k) || !num(n)) mal(`planta ${id}: ${k}`);
    for (const t of Object.keys(BE.JEFES_MAR) as BE.TipoJefeMar[]) rec(mal, t, BE.botinJefe(t));
    for (const p of [{ capital: true }, { capital: false }]) rec(mal, 'plaza topo', TOPO.premio({ x: 0, y: 0, anillo: 1, clave: 'topo:0', nombre: 'x', ...p } as never));
    for (let o = 1; o < 60; o += 3) for (const racha of [0, 4, 20]) if (!DR.NOMBRE_RAREZA[HO.rarezaCaudillo(o, racha)]) mal(`caudillo ${o}/${racha}`);
    for (const r of FL.RECETAS) { if (!esItem(r.id)) mal(`receta ${r.id}`); rec(mal, r.id, r.ingredientes, esItem); }
    for (const [r, ms] of Object.entries(RH.MAT_HIELO)) for (const m of ms) if (!esMat(m)) mal(`${r}: ${m}`);
  }));

  it('encargos del día, de comarca y favores: textos enteros', () => repaso((mal) => {
    for (let d = 1; d <= 28; d++) for (let tier = 1; tier <= 6; tier++) { const l = DR.encargosDe(`2026-03-${String(d).padStart(2, '0')}`, tier); if (l.length !== 3) mal(`día ${d}: ${l.length} encargos`); for (const e of l) txt(mal, e.tipo, DR.ENCARGOS[e.tipo].texto(e.meta)); }
    for (const a of AZARES) for (const pts of [30, 70, 150, 300, 9999]) for (const punto of [() => null, () => [5, 5] as [number, number]]) { const e = RNM.nuevoEncargo({ c: { '0,0': pts }, enc: {} }, '0,0', 6, dado(a), punto); if (!e || !num(e.oro) || !num(e.fama)) mal(`comarca ${pts}`); else txt(mal, 'comarca', RNM.textoEncargo(e)); }
    for (const [k, d] of Object.entries(FV.DEF)) textos(mal, k, d);
  }));

  it('láminas, retratos, sonidos y música que pide el código: el archivo está', () => repaso((mal) => {
    for (const l of LAMINAS) if (!PUB.has(`arte/${l}.webp`)) mal(`lámina ${l}`);
    if (!RETRATOS.size) mal('sin retratos');
    const src = Object.values(FUENTES).join('\n');
    const usa = (re: RegExp) => new Set([...src.matchAll(re)].map((m) => m[1]));
    for (const k of usa(/\bA\.sonar\('([^']+)'/g)) if (!(k in EF.RECETAS)) mal(`sonido ${k}`);
    for (const k of usa(/\bA\.tintineo\('([^']+)'/g)) if (!(k in EF.TINTINEOS)) mal(`tintineo ${k}`);
    for (const k of usa(/'([\w-]+\.(?:mp3|ogg|wav))'/g)) if (![...PUB].some((f) => f.endsWith('/' + k))) mal(`audio ${k}`);
    for (const k of usa(/'((?:esc|lam)_[a-z_0-9]*[a-z0-9])'/g)) if (!LAMINAS.has(k)) mal(`lámina ${k}`);
  }));

  it('todos los módulos: ningún dato con NaN ni textos rotos, y toda guardia, flota o edificio citado existe', () => repaso((mal) => {
    const mods = import.meta.glob(['./*.ts', '!./*.test.ts'], { eager: true }) as Record<string, Record<string, unknown>>;
    const TROPAS = /^(guardia|guarnicion|flota|escolta|GUARNICION)$/, vis = new Set<unknown>();
    const mira = (x: unknown, d: string, prop: string, n: number): void => {
      if (typeof x === 'number' && Number.isNaN(x)) mal(`${d}: NaN`);
      if (typeof x === 'string' && /\bundefined\b|\bNaN\b|\[object/.test(x)) mal(`${d}: ${x}`);
      if (!x || typeof x !== 'object' || n > 9 || vis.has(x) || x instanceof Map || x instanceof Set || ArrayBuffer.isView(x)) return; vis.add(x);
      if (Array.isArray(x) && TROPAS.test(prop)) for (const t of x) if (typeof t === 'string' && !esTropa(t)) mal(`${d}: tropa ${t}`);
      const es = Object.entries(x); if (es.length > 3000) return;
      for (const [k, v] of es) mira(v, `${d}.${k}`, Array.isArray(x) ? prop : k, n + 1);
    };
    for (const [f, m] of Object.entries(mods)) for (const [k, v] of Object.entries(m)) mira(v, `${f}:${k}`, k, 0);
    for (const t of Object.values(PDI.EDIFICIO_DE)) if (!esEd(t)) mal(`tutorial: ${t}`);
    for (const h of Object.values(SAB.NODO_S)) if (h.id.startsWith('ed:') && !esEd(h.ref as string)) mal(`Saber: ${h.id}`);
  }));
});

describe('código atrapado en un comentario', () => {
  it('E110: ninguna instrucción se queda detrás de // al juntar líneas (así dejó de robar la horda)', () => {
    const todo = import.meta.glob(['../**/*.ts', '!../**/*.test.ts'], { eager: true, query: '?raw', import: 'default' }) as Record<string, string>, mal: string[] = [];
    for (const [f, t] of Object.entries(todo)) t.split('\n').forEach((l, i) => { if (/[^:]\/\/ .*\b(for|if|while|const|let|return)\b.*[=(].*;\s*$/.test(l)) mal.push(`${f}:${i + 1}`); });
    expect(Object.keys(todo).length).toBeGreaterThan(100); expect(mal).toEqual([]);
  });
});
