// LA CIUDAD DE OTRO JUGADOR, IGUAL QUE LA VE ÉL (v0.99.511, U021).
// `Vista` es todo lo que hace falta para dibujarla: calles, muros, campos, obras… Se guarda en la nube (era_vistas), así que se ve también con el
// dueño desconectado. `Gente` son sus vecinos y tropas en este momento: solo llega en directo, con el dueño jugando. Sin DOM.
// Lo que viene de fuera no es de fiar: `leerVista` y `leerGente` solo dejan pasar lo conocido, con sus topes.
import { DEF, type Ciudad, type Economia, type Edificio } from './economia';

type Obj = Record<string, unknown>;
export interface Aspecto { ropa?: string; adorno?: string; cuota: number }
export interface Vista {
  eco: Economia; ciudad: Ciudad; polar?: boolean; asp?: Aspecto | null; /** horario del reino (vidaDiaria.ts) */ horario?: unknown;
  incendios: { ed: number; f: number }[]; esc: Obj[]; /** árboles talados y piedras picadas dentro del reino: x, y, cuándo */ talados: [number, number, number][]; picadas: [number, number, number][];
  /** sus esposas de historia (cada una pone un estandarte en el castillo) y las tropas que hay en la ciudad */ esposas: string[]; tropas: (Quien & Obj)[];
}
/** lo que de verdad se dibuja de cada edificio: ni almacén, ni producción, ni nada con lo que sacar ventaja */
const DE_ED = ['id', 'tipo', 'x', 'y', 'nivel', 'obra', 'obraTotal', 'enMejora', 'rot', 'patio', 'anexo', 'vivero', 'modulos', 'campos', 'arboles', 'corral', 'yac', 'asig', 'colonia', 'confort', 'dano', 'sinSitio'] as const;
const DE_ECO = ['era', 'caminos', 'calzadas', 'puentes', 'muelles', 'vias', 'muros', 'alcazar', 'puentesHab', 'lineas', 'paradas', 'tren', 'distritos'] as const;
/** hasta dónde llega lo que se cuenta de la ciudad, además de su radio */
export const MARGEN = 30;
const MAX_ED = 1500, MAX_LISTA = 12000;

/** copia limpia: números normales, textos cortos, listas con tope y objetos sencillos. Lo demás, fuera */
export function limpiar(v: unknown, hondo = 6): unknown {
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string') return v.slice(0, 60);
  if (hondo <= 0 || v === null || typeof v !== 'object') return undefined;
  if (Array.isArray(v)) return v.slice(0, MAX_LISTA).map((q) => limpiar(q, hondo - 1)).filter((q) => q !== undefined);
  const o: Obj = {}; let n = 0;
  for (const [k, q] of Object.entries(v)) { if (k === '__proto__' || ++n > 40) continue; const l = limpiar(q, hondo - 1); if (l !== undefined) o[k] = l; }
  return o;
}
const coge = (o: Obj, ks: readonly string[]) => { const s: Obj = {}; for (const k of ks) if (o[k] !== undefined) s[k] = o[k]; return s; };
const red2 = (n: number) => Math.round(n * 100) / 100;

export interface Mio { eco: Economia; ciudad: Ciudad; polar: boolean; asp: Aspecto | null; horario: unknown; incendios: { ed: number; f: number }[]; esc: readonly object[]; talados: [number, number, number][]; picadas: [number, number, number][]; esposas: string[]; tropas: readonly object[] }
/** lo que se publica de la ciudad propia. El avance de las obras y de los árboles va a saltos, para no publicarla a cada segundo */
export function crearVista(m: Mio): Vista {
  const { ciudad: c, eco } = m, R = c.radio + MARGEN, cerca = (x: number, y: number) => Math.hypot(x - c.x, y - c.y) <= R;
  const edificios = eco.edificios.filter((b) => cerca(b.x, b.y)).slice(0, MAX_ED).map((b) => {
    const q = coge(b as unknown as Obj, DE_ED);
    if (b.obra > 0) { const t = b.obraTotal || 1; q.obra = red2(Math.max(0.02, Math.ceil(b.obra / t * 8) / 8) * t); }
    if (b.arboles) q.arboles = b.arboles.map((a) => ({ ...a, t: Math.round(a.t / 60) * 60 }));
    if (b.corral) q.corral = b.corral.map((a) => ({ id: a.id, n: a.n, guarda: 0 }));
    if (b.confort !== undefined) q.confort = Math.floor(b.confort);
    if (b.dano !== undefined) q.dano = Math.round(b.dano);
    return q as unknown as Edificio;
  });
  return JSON.parse(JSON.stringify({
    eco: { ...coge(eco as unknown as Obj, DE_ECO), era: eco.era ?? 1, poblacion: Math.round(eco.poblacion), edificios },
    ciudad: { nombre: c.nombre, x: c.x, y: c.y, radio: c.radio, nivel: c.nivel, rot: c.rot, tam: c.tam }, polar: m.polar, asp: m.asp ? { ...m.asp, cuota: Math.round(m.asp.cuota * 20) / 20 } : null, horario: m.horario,
    incendios: m.incendios.map((i) => ({ ed: i.ed, f: Math.round(i.f / 20) * 20 })), esc: m.esc,
    talados: m.talados.filter(([x, y]) => cerca(x, y)).slice(-1500), picadas: m.picadas.filter(([x, y]) => cerca(x, y)).slice(-800), esposas: m.esposas,
    tropas: (empaquetar({ uni: m.tropas.filter((u) => cerca((u as Quien).x, (u as Quien).y)) }) as Obj).uni,
  })) as Vista;
}
/** huella corta: si no cambia, no hay nada nuevo que mandar (las tropas andan de un lado a otro: no cuentan) */
export function firmaDe(v: Vista): string { const s = JSON.stringify({ ...v, tropas: 0 }); let a = 7, b = 11; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (Math.imul(a, 31) + c) | 0; b = (Math.imul(b, 131) + c) | 0; } return `${s.length}.${a >>> 0}.${b >>> 0}`; }

const num = (v: unknown, a: number, b: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
const color = (v: unknown) => (typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v) ? v : undefined);
const ternas = (v: unknown): [number, number, number][] => (Array.isArray(v) ? v.filter((q): q is [number, number, number] => Array.isArray(q) && q.length === 3 && q.every((n) => typeof n === 'number')).slice(0, 1500) : []);
/** la vista de otro, revisada; null si no sirve. `pub` es su ciudad publicada: la vista tiene que ser de ese mismo sitio */
export function leerVista(crudo: unknown, pub: { x: number; y: number; nombre: string }): Vista | null {
  const o = limpiar(crudo) as Obj | undefined, e = o?.eco as Obj | undefined, c = o?.ciudad as Obj | undefined;
  if (!o || !e || !c || !num(c.x, -1e6, 1e6) || !num(c.y, -1e6, 1e6) || Math.hypot(c.x - pub.x, c.y - pub.y) > 2 || !num(c.radio, 1, 80) || !num(c.nivel, 1, 15) || !Array.isArray(e.edificios)) return null;
  const R = c.radio + MARGEN + 4, vistos = new Set<number>(), cx = c.x, cy = c.y;
  const edificios = (e.edificios as Obj[]).filter((b) => {
    if (!b || typeof b.tipo !== 'string' || !Object.hasOwn(DEF, b.tipo) || !num(b.id, 0, 1e9) || !num(b.x, -1e6, 1e6) || !num(b.y, -1e6, 1e6) || !num(b.nivel, 1, 9) || Math.hypot(b.x - cx, b.y - cy) > R || vistos.has(b.id)) return false;
    vistos.add(b.id); return true;
  }).slice(0, MAX_ED).map((b) => {
    const q: Obj = { ...coge(b, DE_ED), factor: 1, obra: num(b.obra, 0, 1e9) ? b.obra : 0, obraTotal: num(b.obraTotal, 0.001, 1e9) ? b.obraTotal : 1, rot: num(b.rot, 0, 3) ? Math.floor(b.rot) : 0 };
    for (const k of ['modulos', 'campos', 'arboles', 'corral']) if (q[k] !== undefined && !Array.isArray(q[k])) delete q[k];
    if (num(q.asig, 0, 200)) q.asig = Math.floor(q.asig as number); else delete q.asig;
    return q as unknown as Edificio;
  });
  const eco: Obj = { ...coge(e, DE_ECO), era: num(e.era, 1, 5) ? Math.floor(e.era) : 1, poblacion: num(e.poblacion, 0, 1e6) ? e.poblacion : 0, edificios, rec: {}, ninos: 0, sigId: 1, crece: 0 };
  for (const k of ['caminos', 'calzadas', 'puentes', 'muelles', 'paradas']) eco[k] = Array.isArray(e[k]) ? (e[k] as unknown[]).filter((n) => Number.isInteger(n)) : [];
  for (const k of ['muros', 'alcazar', 'puentesHab']) eco[k] = Array.isArray(e[k]) ? (e[k] as Obj[]).filter((q) => q && Number.isInteger(q.k)) : [];
  eco.vias = Array.isArray(e.vias) ? (e.vias as Obj[]).filter((q) => q && num(q.x, -1e6, 1e6) && num(q.y, -1e6, 1e6)) : [];
  eco.lineas = Array.isArray(e.lineas) ? (e.lineas as unknown[]).filter((l) => Array.isArray(l)) : [];
  eco.distritos = (Array.isArray(e.distritos) ? e.distritos as Obj[] : []).filter((d) => d && Array.isArray(d.casillas)).slice(0, 12).map((d) => ({ nombre: typeof d.nombre === 'string' ? d.nombre.slice(0, 24) : '', normas: [], casillas: (d.casillas as unknown[]).filter((k) => Number.isInteger(k)) }));
  const a = o.asp as Obj | undefined;
  return {
    eco: eco as unknown as Economia, polar: o.polar === true, horario: o.horario,
    ciudad: { nombre: pub.nombre, x: pub.x, y: pub.y, radio: c.radio, nivel: Math.floor(c.nivel), rot: num(c.rot, 0, 3) ? Math.floor(c.rot) : 0, ...(num(c.tam, 1, 15) ? { tam: Math.floor(c.tam) } : {}) },
    asp: a && num(a.cuota, 0, 1) ? { ropa: color(a.ropa), adorno: color(a.adorno), cuota: a.cuota } : null,
    incendios: (Array.isArray(o.incendios) ? o.incendios as Obj[] : []).filter((i) => i && num(i.ed, 0, 1e9) && num(i.f, 0, 100)) as unknown as Vista['incendios'],
    esc: (Array.isArray(o.esc) ? o.esc as Obj[] : []).filter((q) => q && num(q.id, 0, 1e9) && num(q.x, -1e6, 1e6) && num(q.y, -1e6, 1e6) && num(q.w, 1, 12) && num(q.h, 1, 12)).slice(0, 200),
    talados: ternas(o.talados), picadas: ternas(o.picadas), esposas: (Array.isArray(o.esposas) ? o.esposas : []).filter((s): s is string => typeof s === 'string').slice(0, 12),
    tropas: leerGente({ uni: o.tropas }).uni,
  };
}

// ---------------- Su gente, en directo ----------------
/** alguien que anda por la ciudad: los campos de siempre, con el siguiente paso de su camino para saber hacia dónde mira */
export interface Quien { id: number | string; x: number; y: number; ruta?: [number, number][]; ri?: number; tx?: number; ty?: number }
export const GRUPOS = { hab: ['oficio', 'ropa', 'estado', 'sobre'], rec: ['nec', 'fase', 'ropa', 'nino'], dam: ['clave', 'nombre', 'reina', 'palacio', 'estado', 'meta'], obr: ['estado', 'obj'], por: ['estado', 'carga'], cam: ['estado', 'carga'], uni: ['tipo', 'bando', 'vida', 'flip', 'paso', 'golpe', 'cd', 'rareza', 'mult', 'var', 'ins', 'xp', 'agotada', 'mote'] } as const;
export type Grupo = keyof typeof GRUPOS;
export type Gente = Record<Grupo, (Quien & Obj)[]>;
const NOMBRES = Object.keys(GRUPOS) as Grupo[], MAX_GENTE = 260;
/** cada persona en una lista corta: id, x, y, siguiente paso (o 0) y sus campos en orden */
export function empaquetar(g: Partial<Record<Grupo, readonly object[]>>): unknown {
  const s: Obj = {};
  for (const k of NOMBRES) s[k] = (g[k] ?? []).slice(0, MAX_GENTE).map((q0) => { const q = q0 as Quien & Obj, p = Array.isArray(q.ruta) ? q.ruta[Math.min(q.ruta.length - 1, q.ri ?? 0)] : undefined; return [q.id ?? q.clave, red2(q.x), red2(q.y), p ? [red2(p[0]), red2(p[1])] : 0, ...GRUPOS[k].map((c) => (typeof q[c] === 'number' ? red2(q[c] as number) : q[c] ?? null))]; });
  return s;
}
export function leerGente(crudo: unknown, valida: (g: Grupo, q: Quien & Obj) => boolean = () => true): Gente {
  const o = (crudo && typeof crudo === 'object' ? crudo : {}) as Obj, s = {} as Gente;
  for (const k of NOMBRES) {
    const l = Array.isArray(o[k]) ? (o[k] as unknown[]).slice(0, MAX_GENTE) : [], vistos = new Set<unknown>(); s[k] = [];
    for (const f of l) {
      if (!Array.isArray(f) || !(num(f[0], 0, 1e12) || typeof f[0] === 'string') || !num(f[1], -1e6, 1e6) || !num(f[2], -1e6, 1e6) || vistos.has(f[0])) continue;
      const p = f[3], q: Quien & Obj = { id: typeof f[0] === 'string' ? f[0].slice(0, 60) : f[0], x: f[1], y: f[2] };
      if (Array.isArray(p) && num(p[0], -1e6, 1e6) && num(p[1], -1e6, 1e6)) { q.ruta = [[p[0], p[1]]]; q.ri = 0; }
      GRUPOS[k].forEach((c, i) => { if (f[4 + i] === null && c === 'sobre') q[c] = null; const v = limpiar(f[4 + i], 3); if (v !== undefined) q[c] = v; });
      if (valida(k, q)) { vistos.add(f[0]); s[k].push(q); }
    }
  }
  return s;
}
/** los que ya estaban siguen desde donde se les ve y van a su sitio nuevo; los nuevos aparecen en el suyo */
export function unir(antes: Gente | null, nueva: Gente): Gente {
  for (const k of NOMBRES) { const m = new Map((antes?.[k] ?? []).map((q) => [q.id, q])); for (const q of nueva[k]) { q.tx = q.x; q.ty = q.y; const a = m.get(q.id); if (a && Math.hypot(a.x - q.x, a.y - q.y) < 7) { q.x = a.x; q.y = a.y; } } }
  return nueva;
}
/** `falta`: segundos hasta que se espera la próxima noticia */
export function mover(g: Gente, dt: number, falta: number) { const f = Math.min(1, dt / Math.max(dt, falta)); for (const k of NOMBRES) for (const q of g[k]) { q.x += (q.tx! - q.x) * f; q.y += (q.ty! - q.y) * f; } }
