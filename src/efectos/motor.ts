// EFECTOS DE COMBATE, el motor: decide qué efecto sale, cuándo y dónde, y lo pinta encima del mapa (en 2D y en 3D).
// Solo aspecto: mira lo que ha pasado en el combate (golpes, estados, proyectiles, avisos de jefe) y no toca nada de él.
// Los dibujos (formas.ts) los hace otro hilo una sola vez y se guardan (taller.ts): mientras llega uno, se pinta una versión sencilla; cada uno va a su tamaño justo, así que nunca
// sale cortado, y se pinta en la capa de pantalla, no en las casillas de los personajes (que sí tienen borde).
import type { Unidad, Proyectil, Combate } from '../juego/combate';
import { DEFU, hostiles } from '../juego/combate';
import type { Golpe, EfectoArma } from '../juego/armasGuerra';
import type { PiezaRey } from '../juego/arsenalRey';
import { PIEZA_REY, COLOR_RAREZA_ARS, colorMat } from '../juego/arsenalRey';
import type { IdEstado } from '../juego/estadosAlterados';
import type { TipoArmaMaz } from '../juego/armasMazmorra';
import type { IdClase } from '../juego/clasesRey';
import { ATAQUES, familiaDe, type IdAtaque } from '../juego/ataquesJefe';
import * as HO from '../juego/hordas';
import * as JG from '../render/jugo';
import * as T from './tablas';
import * as F from './formas';
import { rampaDe } from './trama';
import * as TA from './taller';
import type { Foto } from './taller';
import type { Obra } from './obras';
import { sencillo } from './sencillo';

type P2 = { x: number; y: number };
/** lo que el motor necesita saber de la pantalla en este fotograma */
export interface Pantalla { ctx: CanvasRenderingContext2D; W: number; H: number; /** del mapa a la pantalla */ a: (x: number, y: number) => [number, number]; /** tamaño de un píxel de los efectos */ px: number; /** estatura en píxeles de dibujo de una unidad */ alto: (u: Unidad) => number; /** cuánto se ve corrida una unidad que retrocede (se dibuja deslizándose) */ corre?: (id: number) => [number, number] | null }

const PRIO = { tropa: 0, golpe: 1, jefe: 2, rey: 3 } as const;
/** tope de efectos vivos a la vez, y de los corrientes (los del Rey y los jefes siempre entran) */
export const TOPE = 96, TOPE_TROPA = 44, TOPE_AURAS = 40;
const cuenta = { fotogramas: 0, msPintar: 0, maxVivos: 0, maxMs: 0, maxTic: 0, sencillos: 0, dibujos: 0 };

// ---------------- Efectos vivos ----------------
interface Vivo { x: number; y: number; /** se mueve con esto */ con?: P2; /** píxeles por encima del suelo */ sube: number; t: number; dur: number; n: number; clave: string; obra: Obra; prio: number; /** depende de cómo se ve el suelo */ suelo: boolean; ult?: Foto }
const vivos: Vivo[] = [];
let V: F.Vista = { ...F.VISTA_PLANA }, claveV = '', ver: Pantalla | null = null;
const q16 = (a: number) => ((Math.round((a / Math.PI) * 8) % 16) + 16) % 16, de16 = (n: number) => (n * Math.PI) / 8;
const semilla = (n = 2) => Math.floor(Math.random() * n);

function lanza(e: Omit<Vivo, 't' | 'sube' | 'suelo'> & { sube?: number; suelo?: boolean; espera?: number }) {
  if (vivos.length >= TOPE || (e.prio === PRIO.tropa && vivos.length >= TOPE_TROPA)) { let peor = -1; for (let i = 0; i < vivos.length; i++) if (vivos[i].prio < e.prio && (peor < 0 || vivos[i].prio < vivos[peor].prio)) peor = i; if (peor < 0) return; vivos.splice(peor, 1); }
  vivos.push({ ...e, t: -(e.espera ?? 0), sube: e.sube ?? 0, suelo: e.suelo ?? false }); encarga(e, e.prio, e.espera ?? 0);
}
/** pide todos sus fotogramas de una vez, cada uno para cuando toca */
function encarga(e: { clave: string; obra: Obra; n: number; dur: number; suelo?: boolean }, prio: number, espera = 0, de = 0) { const t = performance.now() + espera * 1000; for (let i = de; i < e.n; i++) TA.foto(claveDe(e, i), e.obra, (i + 0.35) / e.n, i, V, prio, e.suelo ? claveV : '', t + ((e.dur * i) / e.n) * 1000); }
/** dirección en el mapa -> dirección en la pantalla */
function mira(dx: number, dy: number): [number, number] { const x = V.ux * dx + V.vx * dy, y = V.uy * dx + V.vy * dy, n = Math.hypot(x, y) || 1; return [x / n, y / n]; }
const enPantalla = (x: number, y: number, m = 60) => { if (!ver) return false; const [X, Y] = ver.a(x, y); return X > -m && Y > -m && X < ver.W + m && Y < ver.H + m; };
const adornos = () => JG.ajustes.particulas;
const talla = (S: number) => Math.max(8, Math.round(S / 6) * 6);
const alto = (u: Unidad) => (ver ? ver.alto(u) : 20);

/** cómo pega y de qué está hecha una unidad, con el elemento de su clan si es de la horda */
const perfiles = new Map<string, T.Perfil>();
function perfil(u: Unidad): T.Perfil {
  const k = u.tipo + (u.var ?? ''); let p = perfiles.get(k); if (p) return p;
  p = { ...T.perfil(u.tipo, DEFU[u.tipo]) }; const v = HO.variante(u.var); if (v) { Object.assign(p, T.PAPEL[v.papel.id]); p.elem = T.CLAN[v.clan.id] ?? p.elem; }
  perfiles.set(k, p); return p;
}
const esJefe = (u: Unidad) => u.tipo === 'jefe' || !!u.nombre || !!u.jusados || !!u.jcast || /^jefe_|^rey_|reina_/.test(u.tipo) || HO.variante(u.var)?.papel.id === 'caudillo';

// ---------------- El Rey ----------------
export interface GolpeDelRey { rey: P2; ang: number; pieza?: PiezaRey; golpe: Golpe; efectos?: readonly EfectoArma[]; espejo: boolean; /** tercer golpe del combo */ fuerte: boolean; clase?: IdClase; /** montado: a qué altura va sentado (píxeles del dibujo) */ silla?: number; /** arma de mazmorra que lleva además: tiñe y sube el gesto */ reliquia?: { tipo: TipoArmaMaz; calidad: number } | null }
let grandes = 0; let ultimo: { cal: number; efectos: readonly EfectoArma[]; ang: number; umbral: number; G?: T.Rampa } = { cal: 0, efectos: [], ang: 0, umbral: Infinity };
/** el gesto del arma del Rey (o el golpe especial de su clase) */
export function golpeRey(g: GolpeDelRey) { lanza(gestoRey(g, true)); }
/** deja encargados los fotogramas del próximo golpe: así, cuando sale, ya están */
let preparado = '';
export function prepara(g: GolpeDelRey) { if (!ver) return; const e = gestoRey(g, false), k = e.clave + claveV; if (k === preparado) return; preparado = k; encarga(e, PRIO.golpe, 0.3); }
const claveDe = (e: { clave: string; suelo?: boolean }, i: number) => `${e.clave}|${i}${e.suelo ? '|' + claveV : ''}`;
function gestoRey(g: GolpeDelRey, vale: boolean): Parameters<typeof lanza>[0] {
  const pz = g.pieza, rq = g.reliquia, cal = Math.max(pz ? pz.rareza : 0, rq ? Math.min(5, rq.calidad) : 0), d16 = q16(g.ang), dir = de16(d16), ef = g.efectos ?? [];
  if (vale) ultimo = { cal, efectos: ef, ang: g.ang, umbral: Infinity };
  if (g.clase) { const e = T.ESPECIAL[g.clase], R = T.RAMPA[e.elem]; if (vale) ultimo.G = R; return { ...g.rey, con: g.rey, dur: 0.62, n: 13, prio: PRIO.rey, suelo: true, clave: `C${e.que}${d16}`, obra: ['especial', e.que, dir, g.golpe.alcance, R] }; }
  const tipo = pz?.tipo ?? 'espada_larga', gesto = T.gestoArma(tipo) ?? T.GESTO_ARMA.espada_larga, elem = ef.length ? T.REMATE[ef[0]].elem : gesto.elem ?? (rq ? T.RELIQUIA[rq.tipo] : undefined);
  const mat = pz ? colorMat(pz.material) : { color: '#c4ccd8', luz: '#ffffff' }, R = rampaDe(mat.color, mat.luz), E = elem ? T.RAMPA[elem] : pz && pz.rareza ? rampaDe(COLOR_RAREZA_ARS[pz.rareza], '#ffffff') : T.RAMPA.fisico, C = T.calidad(cal), ver = Math.min(5, cal + (g.fuerte ? 1 : 0));
  if (vale) ultimo.G = elem ? E : undefined;
  return { ...g.rey, con: g.rey, sube: g.silla ?? 0, dur: C.dura * (g.fuerte ? 1.15 : 1), n: C.dibujos, prio: PRIO.rey, suelo: true, clave: `T${tipo}|${pz?.material ?? ''}|${cal}${g.fuerte ? 'f' : ''}|${elem ?? pz?.rareza ?? ''}|${d16}${g.espejo ? 'e' : ''}|${g.golpe.forma}${g.golpe.alcance.toFixed(2)}`,
    obra: ['tajo', { forma: g.golpe.forma, alcance: g.golpe.alcance, min: g.golpe.min, ancho: g.golpe.ancho, dir, espejo: g.espejo, gesto, cal: ver, R, E, elem, hayElem: !!elem }] };
}
/** los `n` golpes más fuertes de este ataque son los críticos: se ven distintos */
export function criticos(n: number, danos: number[]) { grandes = 0; ultimo.umbral = n > 0 && danos.length ? danos.sort((a, b) => b - a)[Math.min(n, danos.length) - 1] - 0.01 : Infinity; }

/** una unidad ha perdido vida. Devuelve true si el número ya lo pone el efecto (golpe crítico) */
export function herido(u: Unidad, dano: number, delRey: boolean): boolean {
  if (!ver || !enPantalla(u.x, u.y)) return false;
  const p = perfil(u), S = talla(alto(u)), crit = delRey && dano >= ultimo.umbral, s = delRey ? semilla() : 0;
  const [dx, dy] = delRey ? mira(Math.cos(ultimo.ang), Math.sin(ultimo.ang)) : [1, 0], fu = delRey ? 0.45 + ultimo.cal * 0.13 : 0.2, d8 = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8, a8 = (d8 * Math.PI) / 4;
  if (adornos()) {
    const G = delRey ? ultimo.G : undefined, brilla = crit && JG.ajustes.destellos; // sin destellos, el crítico no estalla en blanco
    lanza({ x: u.x, y: u.y, con: u, dur: crit ? 0.42 : delRey ? 0.3 : 0.22, n: crit ? 9 : delRey ? 7 : 5, prio: delRey ? PRIO.jefe : PRIO.tropa, clave: `I${p.hecho}|${S}|${fu.toFixed(2)}${brilla ? 'c' : ''}|${s}|${d8}|${G ? G[2] : ''}`, obra: ['impacto', p.hecho, S, fu, brilla, s, a8, G] });
    if (delRey) ultimo.efectos.slice(0, vivos.length > 24 ? 1 : 3).forEach((e, k) => { const r = T.REMATE[e], c = T.calidad(ultimo.cal).remate; lanza({ x: u.x, y: u.y, con: u, espera: 0.05 + k * 0.07, dur: 0.34 + ultimo.cal * 0.03, n: 8 + ultimo.cal, prio: PRIO.golpe, clave: `R${r.remate}${r.elem}|${S}|${c}|${s}|${d8}`, obra: ['remate', r.remate, r.elem, S, c, s, a8] }); });
  }
  if (crit && JG.ajustes.textos && grandes < 2) { const g = grandes++; const n = String(Math.round(dano)); lanza({ x: u.x, y: u.y, dur: 0.95, n: 16, sube: S + 6 + g * 20, prio: PRIO.rey, clave: `N${n}`, obra: ['cifra', n] }); return true; }
  return false;
}
/** al Rey le han dado: unas gotas, sin taparlo */
export function reyHerido(rey: P2, dano: number) { if (!adornos()) return; const s = semilla(), fu = dano > 25 ? 0.6 : 0.3; lanza({ x: rey.x, y: rey.y, con: rey, dur: 0.3, n: 7, prio: PRIO.jefe, clave: `Irey${fu}|${s}`, obra: ['impacto', 'carne', 20, fu, false, s, 0] }); }
function muerteDeJefe(u: Unidad, S: number, s: number): { dur: number; n: number; clave: string; obra: Obra } { const p = perfil(u), m = T.MUERTE_JEFE[familiaDe(u.tipo, HO.variante(u.var)?.papel.id)], R = T.RAMPA[p.elem === 'fisico' ? m.elem : p.elem], tr = p.hecho === 'carne' ? m.trozos : p.hecho; return { dur: 1.5, n: 24, clave: `J${m.trozos}${p.elem}${tr}|${S}|${s}`, obra: ['muerteJefe', S, R, tr, s] }; }
/** ha caído: soplo y restos de lo que está hecho; los jefes, a lo grande */
export function muere(u: Unidad) {
  if (!ver || !enPantalla(u.x, u.y, 120)) return;
  const p = perfil(u), S = talla(alto(u)), s = semilla();
  if (esJefe(u)) { lanza({ x: u.x, y: u.y, prio: PRIO.rey, ...muerteDeJefe(u, S, s) }); JG.sacudir(0.4); return; }
  if (adornos()) lanza({ x: u.x, y: u.y, dur: 0.6, n: 9, prio: PRIO.golpe, clave: `M${p.hecho}${p.elem}|${S}|${s}`, obra: ['muerte', S, T.RAMPA[p.elem], p.hecho, s] });
}
/** le entra un estado (al Rey o a quien sea) */
export function estado(id: IdEstado, donde: P2, S = 20, fuerte = false) { if (!adornos()) return; const e = T.ESTADO[id], s = semilla(), k = fuerte ? 1.5 : 1; S = talla(S); lanza({ x: donde.x, y: donde.y, con: donde, dur: 0.5, n: 10, prio: PRIO.jefe, clave: `E${id}|${S}|${k}|${s}`, obra: ['remate', e.remate, e.elem, S, k, s, 0] }); }
/** parar, esquivar, gritar, curarse… `x`,`y`: hacia dónde, en el mapa */
export function gesto(que: T.Gesto, donde: P2, x = 0, y = 1, sigue = true) {
  if (!adornos() && que !== 'guardia_rota' && que !== 'escudo_roto') return; const d16 = q16(Math.atan2(y, x)), a = de16(d16), largo = que === 'explosion' || que === 'grito' || que === 'furia' ? 0.65 : que === 'cura' ? 0.8 : 0.38;
  lanza({ x: donde.x, y: donde.y, con: sigue ? donde : undefined, dur: largo, n: Math.round(largo * 20), prio: PRIO.jefe, suelo: true, clave: `G${que}|${d16}`, obra: ['gesto', que, a] });
}

// ---------------- Lo que se ve venir solo: ataques de los demás, estados, proyectiles y avisos ----------------
interface Antes { golpe: number; e: number; furia: boolean; v: number }
const antes = new Map<number, Antes>(); let vuelta = 0;
const bits = (u: Unidad) => (u.arde ? (u.ardeTipo === 'veneno' ? 2 : u.ardeTipo === 'sangrado' ? 4 : 1) : 0) | (u.frio ? 8 : 0) | ((u.aturde ?? 0) > 0.3 ? 16 : 0);
const BIT: [number, IdEstado][] = [[1, 'quemadura'], [2, 'veneno'], [4, 'sangrado'], [8, 'congelar'], [16, 'aturdir']];
interface Bala { p: Proyectil; que: T.Proy; R: T.Rampa; cal: number; S: number; union?: 'rayo' | 'haz' | 'lengua'; ult?: Foto }
let balas: Bala[] = [];
interface Marca { m: NonNullable<Combate['marcas']>[number]; id: IdAtaque | null; u?: Unidad; hecho: boolean }
let marcas: Marca[] = [];

/** quién dispara: el Rey, una defensa de la ciudad o una unidad (p.de) */
function balaDe(p: Proyectil, reyPz?: PiezaRey): Bala {
  const de = p.de ?? '', tr = (T.TORRE as Record<string, (typeof T.TORRE)[keyof typeof T.TORRE] | undefined>)[de];
  if (de === 'rey') { const g = reyPz ? T.gestoArma(reyPz.tipo) : null, el = reyPz?.efectos?.length ? T.REMATE[reyPz.efectos[0]].elem : g?.elem, mat = reyPz ? colorMat(reyPz.material) : null, que = p.rayo ? 'rayo' : g?.proy ?? 'flecha'; return { p, que, cal: reyPz?.rareza ?? 0, S: 20, R: p.rayo ? T.RAMPA.rayo : el ? T.RAMPA[el] : mat ? rampaDe(mat.color, mat.luz) : T.RAMPA.fisico, union: p.rayo ? 'rayo' : undefined }; }
  if (tr) return { p, que: tr.proy ?? 'virote', cal: tr.calidad, S: 24, R: T.RAMPA[tr.elem], union: p.rayo ? 'rayo' : undefined };
  const f = de && de in DEFU ? T.perfil(de, DEFU[de as keyof typeof DEFU]) : null, que = f?.lejos ?? (p.rayo ? 'rayo' : p.veneno ? 'escupitajo' : p.lanza ? 'jabalina' : 'flecha');
  return { p, que, cal: f ? Math.min(3, Math.round(f.talla)) : 1, S: 16 + (f ? f.talla * 5 : 0), R: T.RAMPA[p.veneno ? 'veneno' : f?.elem ?? 'fisico'], union: p.rayo || que === 'rayo' ? 'rayo' : que === 'haz' ? 'haz' : undefined };
}
function boca(b: Bala) {
  const q = T.PROY[b.que].boca, d = mira(b.p.tx - b.p.x, b.p.ty - b.p.y), k = Math.round(Math.atan2(d[1], d[0]) / (Math.PI / 8)), a = (k * Math.PI) / 8;
  if (b.p.de === 'rey' && !b.p.rayo) return; // el gesto del Rey ya trae su fogonazo
  if (adornos() && q !== 'mano') lanza({ x: b.p.x, y: b.p.y + (b.p.h ?? 0.5), sube: Math.round((b.p.h ?? 0.5) * 16), dur: 0.24, n: 6, prio: PRIO.tropa, clave: `B${q}|${b.R[2]}|${b.cal}|${k}`, obra: ['boca', q, a, b.R, b.cal] });
}
function llega(b: Bala) { if (!adornos()) return; const q = T.PROY[b.que].llega, S = talla(b.S * (q === 'explosion' ? 1.4 : q === 'clavada' || q === 'chispa' ? 0.6 : 0.85)), s = semilla(), rey = b.p.de === 'rey'; lanza({ x: b.p.tx, y: b.p.ty + 0.5, sube: q === 'explosion' ? 0 : 8, dur: q === 'explosion' ? 0.6 : 0.34, n: q === 'explosion' ? 11 : 7, prio: rey ? PRIO.jefe : q === 'explosion' ? PRIO.golpe : PRIO.tropa, suelo: true, clave: `L${q}${b.R[2]}|${S}|${s}`, obra: ['llegada', q, S, b.R, s] }); }

/** los pinchos de una trampa saltan del suelo */
export function trampa(x: number, y: number) { if (!enPantalla(x, y)) return; const s = semilla(); lanza({ x, y, dur: 0.6, n: 12, prio: PRIO.golpe, suelo: true, clave: `X${s}`, obra: ['pinchos', 1.8, s] }); }
/** el golpe cuerpo a cuerpo de una unidad: un gesto encima de quien lo recibe (o el tajo de su arma, si empuña una) */
function ataque(u: Unidad, us: readonly Unidad[], rey: P2, reyVivo: boolean) {
  const d = DEFU[u.tipo]; if (d.distancia || !enPantalla(u.x, u.y)) return;
  let ob: P2 | null = null, dm = (d.alcance + 1.6) ** 2, S = 20;
  if (reyVivo && u.bando !== 'rey') { const q = (rey.x - u.x) ** 2 + (rey.y - u.y) ** 2; if (q < dm) { dm = q * 0.6; ob = rey; } }
  for (const o of us) { if (o === u || Math.abs(o.x - u.x) > 4 || o.vida <= 0) continue; const q = (o.x - u.x) ** 2 + (o.y - u.y) ** 2; if (q < dm && hostiles(u.bando, o)) { dm = q; ob = o; } }
  const p = perfil(u), jefe = esJefe(u), pz = u.arma ? PIEZA_REY[u.arma] : undefined;
  const tx = ob?.x ?? u.x + (u.flip ? -0.8 : 0.8), ty = ob?.y ?? u.y, a = Math.atan2(ty - u.y, tx - u.x), d16 = jefe || pz ? q16(a) : Math.round(q16(a) / 2) * 2 % 16, prio = jefe ? PRIO.jefe : ob === rey ? PRIO.golpe : PRIO.tropa;
  if (ob && ob !== rey) S = alto(ob as Unidad);
  if (pz) { const g = T.gestoArma(pz.tipo), m = colorMat(pz.material); if (g && pz.golpe && pz.golpe.forma !== 'disparo') { const el = pz.efectos?.length ? T.REMATE[pz.efectos[0]].elem : g.elem, C = T.calidad(pz.rareza), al = Math.min(pz.golpe.alcance, d.alcance + 0.9), esp = u.id % 2 > 0; lanza({ x: u.x, y: u.y, con: u, dur: C.dura, n: C.dibujos, prio, suelo: true, clave: `U${pz.id}|${d16}${esp ? 'e' : ''}|${al.toFixed(1)}`, obra: ['tajo', { forma: pz.golpe.forma, alcance: al, min: pz.golpe.min, ancho: pz.golpe.ancho, dir: de16(d16), espejo: esp, gesto: g, cal: pz.rareza, R: rampaDe(m.color, m.luz), E: el ? T.RAMPA[el] : T.RAMPA.fisico, elem: el, hayElem: !!el }] }); return; } }
  const ta = tamGolpe(p, jefe);
  lanza({ x: tx, y: ty, con: ob ?? undefined, sube: Math.round(S * 0.42), dur: 0.26 + ta * 0.05, n: 8, prio, suelo: true, clave: `A${p.cerca}|${p.elem}|${ta}|${d16}`, obra: ['garra', p.cerca, de16(d16), p.elem, ta] });
}

/** la primera vez que aparece una clase de unidad se van encargando sus dibujos más corrientes, sin prisa y una clase por fotograma */
const vistas = new Set<string>();
function adelanta(u: Unidad): boolean {
  const k = `${u.tipo}${u.var ?? ''}${u.nombre ? 'n' : ''}|${claveV}`; if (vistas.has(k) || !adornos() || !enPantalla(u.x, u.y, 400)) return false; if (vistas.size > 400) vistas.clear(); vistas.add(k); const p = perfil(u), S = talla(alto(u)), jefe = esJefe(u);
  if (jefe) for (let s = 0; s < 2; s++) encarga(muerteDeJefe(u, S, s), -1, 3);
  else for (let s = 0; s < 2; s++) encarga({ dur: 0.6, n: 9, clave: `M${p.hecho}${p.elem}|${S}|${s}`, obra: ['muerte', S, T.RAMPA[p.elem], p.hecho, s] }, -1, 2);
  if (!DEFU[u.tipo].distancia && !u.arma) { const ta = tamGolpe(p, jefe); for (let d = 0; d < 16; d += jefe ? 1 : 2) encarga({ dur: 0.3, n: 8, suelo: true, clave: `A${p.cerca}|${p.elem}|${ta}|${d}`, obra: ['garra', p.cerca, de16(d), p.elem, ta] }, -1, 1); }
  return true;
}
const tamGolpe = (p: T.Perfil, jefe: boolean) => Math.round(Math.min(2.6, p.talla * (jefe ? 1.25 : 1)) * 4) / 4;

/** una vez por fotograma, después de mover el combate */
export function tic(dt: number, c: Combate, rey: P2, reyPz?: PiezaRey) { const t0 = performance.now(); mueve(dt, c, rey, reyPz); if (ver) TA.trabaja(claveV); cuenta.maxTic = Math.max(cuenta.maxTic, performance.now() - t0); }
function mueve(dt: number, c: Combate, rey: P2, reyPz?: PiezaRey) {
  let j = 0; for (const e of vivos) { e.t += dt; if (e.t < e.dur) vivos[j++] = e; } vivos.length = j;
  if (!ver) return;
  let adelantado = false; vuelta++; const us = c.unidades, vivo = c.rey.muerto <= 0;
  for (const u of us) {
    const e = bits(u), a = antes.get(u.id); if (!a) { antes.set(u.id, { golpe: u.golpe, e, furia: !!u.furia, v: vuelta }); continue; }
    a.v = vuelta; if (!adelantado) adelantado = adelanta(u);
    if (u.golpe > a.golpe + 0.01 && u.golpe > 0.12) ataque(u, us, rey, vivo); a.golpe = u.golpe;
    if (e & ~a.e && enPantalla(u.x, u.y)) for (const [b, id] of BIT) if (e & b && !(a.e & b)) estado(id, u, alto(u)); a.e = e;
    if (u.furia && !a.furia) { gesto('furia', u); JG.sacudir(0.2); } a.furia = !!u.furia;
  }
  if (antes.size > us.length + 200) for (const [k, a] of antes) if (a.v !== vuelta) antes.delete(k);
  // proyectiles: fogonazo al salir, golpe al llegar
  const ps = c.proyectiles, sigue = new Set(ps); const quedan: Bala[] = [], ya = new Set<Proyectil>();
  for (const b of balas) if (sigue.has(b.p)) { quedan.push(b); ya.add(b.p); } else if (enPantalla(b.p.tx, b.p.ty)) llega(b);
  for (const p of ps) if (!ya.has(p)) { const b = balaDe(p, reyPz); quedan.push(b); if (enPantalla(p.x, p.y)) boca(b); } balas = quedan;
  // avisos de los jefes: al acabar el aviso, el golpe
  const ms = c.marcas ?? [], quedanM: Marca[] = [];
  for (const m of ms) {
    let q = marcas.find((z) => z.m === m); if (!q) { const u = us.find((z) => z.jcast?.zs === m.zs); q = { m, u, id: u?.jcast?.id ?? (Object.keys(ATAQUES) as IdAtaque[]).find((k) => ATAQUES[k].nombre === m.nombre) ?? null, hecho: false }; }
    if (m.t <= 0 && !q.hecho) { q.hecho = true; if (q.id && (!q.u || q.u.vida > 0)) golpeJefe(q); } quedanM.push(q);
  }
  marcas = quedanM;
}
function golpeJefe(q: Marca) {
  const g = T.ATAQUE_JEFE[q.id!], p = q.u ? perfil(q.u) : null, el = g.elem ?? (p && p.elem !== 'fisico' ? p.elem : 'fuego'), R = T.RAMPA[el], zs = q.m.zs.length ? q.m.zs : [{ x: q.m.x, y: q.m.y, r: q.id === 'rugido' ? 4 : 2.2 }];
  zs.forEach((z, i) => { const r = Math.round(z.r * 5) / 5, s = i % 3, d = Math.round(Math.atan2(z.y - q.m.y, z.x - q.m.x) * 2) / 2; if (enPantalla(z.x, z.y, 200)) lanza({ x: z.x, y: z.y, espera: zs.length > 1 ? i * 0.045 : 0, dur: zs.length > 1 ? 0.6 : 0.8, n: zs.length > 1 ? 11 : 16, prio: PRIO.jefe, suelo: true, clave: `Z${g.golpe}${el}|${r}|${s}|${d}`, obra: ['golpazo', g.golpe, r, R, s, d] }); });
  JG.sacudir(g.sacude);
}

// ---------------- Pintar ----------------
const ultAura = new Map<string, Foto>(), ultAviso = new Map<string, Foto>();
function pon(f: Foto, x: number, y: number) { if (!f.c || !ver) return; const px = ver.px, w = f.w * px, h = f.h * px, X = Math.round(x) + f.x * px, Y = Math.round(y) + f.y * px; if (X > ver.W || Y > ver.H || X + w < 0 || Y + h < 0) return; ver.ctx.drawImage(f.c, X, Y, w, h); }
/** prepara la vista del fotograma (se llama antes de `tic` y de `pintar`) */
export function mirar(p: Pantalla | null, x: number, y: number) {
  ver = p; if (!p) { vivos.length = 0; return; }
  const [a, b] = p.a(x, y), [c, d] = p.a(x + 1, y), [e, f] = p.a(x, y + 1), r = (v: number, era: number) => { const n = v / p.px; return Math.abs(n - era) < 0.45 ? era : Math.round(n * 2) / 2; }, antes = claveV;
  // si solo ha temblado medio punto (en 3D, al andar), sigue siendo la misma vista: con cada cambio hay que dibujar otra vez los golpes, y el que estaba a medias se quedaba parado
  V = { ux: r(c - a, V.ux), uy: r(d - b, V.uy), vx: r(e - a, V.vx), vy: r(f - b, V.vy) }; claveV = `${V.ux},${V.uy},${V.vx},${V.vy}`;
  if (claveV !== antes) for (const q of vivos) if (q.suelo) encarga(q, q.prio, -Math.max(0, q.t), Math.max(0, Math.floor((q.t / q.dur) * q.n))); // la vista ha girado de verdad: lo que queda de cada golpe, para la nueva
}
/** dónde se ve en la pantalla (una unidad que retrocede se dibuja todavía de camino) */
function donde(o: P2 & { id?: number }): [number, number] { const c = o.id !== undefined ? ver!.corre?.(o.id) : null; return c ? ver!.a(o.x + c[0], o.y + c[1]) : ver!.a(o.x, o.y); }
export const activo = () => !!ver;
/** auras de los estados, avisos, disparos y golpes, de menos a más importante. `reyEst`: estados del Rey, y su aura especial */
export function pintar(c: Combate, rey: P2, reyEst: readonly string[]) {
  if (!ver) return; const t0 = performance.now(), px = ver.px, ctx = ver.ctx, ahora = t0 / 1000; ctx.save(); ctx.imageSmoothingEnabled = false;
  // auras: mientras dura el estado
  if (adornos()) {
    const i = Math.floor(ahora * 9) % 8; let n = 0;
    const au = (que: string, el: T.Elem, x: number, y: number, S: number, m: number, siempre: boolean) => { S = talla(S); const W = Math.round(S * 0.8), k = (i + m) % 8, c = `H${que}${el}|${S}|`, f = TA.foto(c + k, ['aura', que, S, W, el], 0, k, V, siempre ? PRIO.jefe : PRIO.golpe) ?? ultAura.get(c); if (f) { ultAura.set(c, f); pon(f, x, y); } };
    for (const u of c.unidades) { const e = bits(u); if ((!e && !u.furia) || n >= TOPE_AURAS || !enPantalla(u.x, u.y)) continue; n++; const [x, y] = donde(u), S = alto(u); for (const [b, id] of BIT) if (e & b) au(T.ESTADO[id].aura, T.ESTADO[id].elem, x, y, S, u.id, false); if (u.furia) au('furia', 'sangre', x, y, S, u.id, true); }
    if (c.rey.muerto <= 0 && reyEst.length) { const [x, y] = ver.a(rey.x, rey.y); for (const id of reyEst) { const e = T.ESTADO[id as IdEstado]; au(e?.aura ?? id, e?.elem ?? (id === 'furia' ? 'fuego' : 'luz'), x, y, 20, 0, true); } }
  }
  for (const pr of [0, 1, 2]) for (const e of vivos) if (e.prio === pr) uno(e);
  for (const b of balas) bala(b, px, ahora);
  // el aviso del suelo va por encima de los golpes corrientes: el peligro siempre se ve
  for (const q of marcas) if (q.m.t > 0) { const f = Math.floor((1 - q.m.t / q.m.dur) * 14) / 14, i = Math.floor(ahora * 8) % 4, g = q.id ? T.ATAQUE_JEFE[q.id] : null, el = g?.elem ?? 'fuego'; for (const z of q.m.zs) { const r = Math.round(z.r * 5) / 5, kz = `W${el}|${r}|`, t = TA.foto(`${kz}${f.toFixed(2)}|${i}|${claveV}`, ['aviso', r, el], f, i, V, PRIO.rey, claveV) ?? ultAviso.get(kz + claveV), [x, y] = ver.a(z.x, z.y); if (t) { ultAviso.set(kz + claveV, t); pon(t, x, y); } else sencillo(ctx, ['aviso', r, el], f, V, px, x, y); } }
  for (const e of vivos) if (e.prio === 3) uno(e);
  ctx.restore(); const ms = performance.now() - t0; cuenta.fotogramas++; cuenta.msPintar += ms; cuenta.maxVivos = Math.max(cuenta.maxVivos, vivos.length); cuenta.maxMs = Math.max(cuenta.maxMs, ms);
}
/** de dónde sale y a dónde llega un disparo en la pantalla: la altura (que en el mapa va restada a la «y») se pasa a píxeles hacia arriba */
const sale = (p: Proyectil): [number, number] => { const h = p.h ?? 0.5, [x, y] = ver!.a(p.x, p.y + h); return [x, y - h * 16 * ver!.px]; };
const entra = (p: Proyectil): [number, number] => { const [x, y] = ver!.a(p.tx, p.ty + 0.5); return [x, y - 8 * ver!.px]; };
function uno(e: Vivo) {
  if (e.t < 0) return; const i = Math.min(e.n - 1, Math.floor((e.t / e.dur) * e.n)), m = e.con; if (m) { e.x = m.x; e.y = m.y; }
  const f = TA.foto(claveDe(e, i), e.obra, (i + 0.35) / e.n, i, V, e.prio, e.suelo ? claveV : '') ?? e.ult, [X, Y] = donde(e.con ?? e); cuenta.dibujos++;
  if (!f) { cuenta.sencillos++; sencillo(ver!.ctx, e.obra, (i + 0.35) / e.n, V, ver!.px, X, Y - e.sube * ver!.px); return; } e.ult = f; pon(f, X, Y - e.sube * ver!.px);
}
function bala(b: Bala, px: number, ahora: number) {
  const p = b.p, f = Math.min(1, p.t / p.dur), [ax, ay] = sale(p), [bx, by] = entra(p), prio = p.de === 'rey' ? PRIO.rey : PRIO.golpe;
  if (Math.max(ax, bx) < -80 || Math.min(ax, bx) > ver!.W + 80 || Math.max(ay, by) < -80 || Math.min(ay, by) > ver!.H + 80) return;
  if (b.union) { const x = Math.round((bx - ax) / px / 4) * 4, y = Math.round((by - ay) / px / 4) * 4, i = Math.floor(f * 6), o: Obra = ['union', b.union, x, y, b.R, b.cal], t = TA.foto(`O${b.union}${b.R[2]}|${x},${y}|${i}|${b.cal}`, o, (i + 0.3) / 6, i, V, prio) ?? b.ult; if (t) { b.ult = t; pon(t, ax, ay); } else sencillo(ver!.ctx, o, f, V, px, ax, ay); return; }
  const D = T.PROY[b.que], lar = Math.hypot(bx - ax, by - ay), H = D.arco * Math.min(lar * 0.5, 26 * px), x = ax + (bx - ax) * f, y = ay + (by - ay) * f - Math.sin(f * Math.PI) * H;
  const k = Math.round(Math.atan2(by - ay - Math.cos(f * Math.PI) * Math.PI * H, bx - ax) / (Math.PI / 16)), a = (k * Math.PI) / 16, i = Math.floor(ahora * 20) % 8;
  const o: Obra = ['proyectil', b.que, a, b.R, b.cal], t = TA.foto(`P${b.que}${b.R[2]}|${b.cal}|${k}|${i}`, o, 0, i, V, prio) ?? b.ult; if (t) { b.ult = t; pon(t, x, y); } else sencillo(ver!.ctx, o, 0, V, px, x, y);
}
/** para medir: qué cuesta por fotograma (y vuelve a empezar la cuenta si `cero`) */
export function coste(cero = false) { const n = cuenta.fotogramas || 1, r = { fotogramas: cuenta.fotogramas, pintar: +(cuenta.msPintar / n).toFixed(3), maxMs: +cuenta.maxMs.toFixed(1), maxTic: +cuenta.maxTic.toFixed(1), maxVivos: cuenta.maxVivos, sencillos: cuenta.sencillos, dibujos: cuenta.dibujos, hechos: TA.cuenta.hechos, porDibujo: +(TA.cuenta.msHilo / (TA.cuenta.hechos || 1)).toFixed(1), mal: TA.cuenta.mal, ...TA.estado() }; if (cero) { Object.assign(cuenta, { fotogramas: 0, msPintar: 0, maxVivos: 0, maxMs: 0, maxTic: 0, sencillos: 0, dibujos: 0 }); Object.assign(TA.cuenta, { hechos: 0, msHilo: 0, msAqui: 0, mal: 0 }); } return r; }
export const sinHilo = TA.sinHilo;
export function limpiar() { vivos.length = 0; balas = []; marcas = []; antes.clear(); }
