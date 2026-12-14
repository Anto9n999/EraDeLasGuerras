// v0.95 «Enganche»: motivos para volver cada día y para salir a la aventura.
//  · Cofre diario: uno al día; si vuelves al día siguiente la racha sube (ciclo de 7 días, el 7.º es el gordo).
//  · Encargos del día: 3 tareas sencillas (cazar, picar, talar…) con premio; si haces las 3, cofre extra.
//  · Cofres de botín: los campamentos, jefes y ruinas sueltan un cofre que hay que ir a abrir.
import type { Recurso } from './economia';

export type TipoEncargo = 'cazar' | 'recoger' | 'picar' | 'talar' | 'construir' | 'abatir' | 'campamento';
export interface Encargo { tipo: TipoEncargo; meta: number; hecho: number; cobrado?: boolean }
export interface Diario { dia: string; racha: number; ultimoCofre: string | null; encargos: Encargo[]; bono?: boolean; mejorRacha?: number }
export type Rareza = 0 | 1 | 2 | 3;
export const NOMBRE_RAREZA = ['común', 'raro', 'épico', 'legendario'] as const;
export const COLOR_RAREZA = ['#c8b48a', '#5ab4e8', '#d87ae8', '#ffb020'] as const;
export interface Premio { rec: Partial<Record<Recurso, number>>; items: [string, number][]; xp: number; rareza: Rareza; texto?: string }

export const ENCARGOS: Record<TipoEncargo, { texto: (n: number) => string; icono: string; min: number; max: number; desde?: number }> = {
  cazar: { texto: (n) => `Caza ${n} animales`, icono: '🏹', min: 2, max: 4 },
  recoger: { texto: (n) => `Recoge ${n} plantas`, icono: '🌿', min: 3, max: 6 },
  picar: { texto: (n) => `Pica ${n} veces en yacimientos`, icono: '⛏', min: 2, max: 4 },
  talar: { texto: (n) => `Tala ${n} árboles con el hacha`, icono: '🪓', min: 3, max: 6 },
  construir: { texto: (n) => `Termina ${n} obras`, icono: '🏗', min: 1, max: 3 },
  abatir: { texto: (n) => `Vence a ${n} enemigos o fieras`, icono: '⚔', min: 6, max: 14 },
  campamento: { texto: () => 'Arrasa un campamento enemigo', icono: '🔥', min: 1, max: 1, desde: 2 },
};
const TIPOS = Object.keys(ENCARGOS) as TipoEncargo[];

/** «2026-12-14» en hora local: el día cambia a medianoche del jugador. */
export function diaDe(ms: number) { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export function ayerDe(dia: string) { const [a, m, d] = dia.split('-').map(Number); return diaDe(new Date(a, m - 1, d - 1, 12).getTime()); }

function rng(semilla: string) { let h = 2166136261; for (const ch of semilla) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }

/** Los 3 encargos de un día (los mismos para el mismo día y nivel). */
export function encargosDe(dia: string, tier: number): Encargo[] {
  const r = rng('enc' + dia), pos = TIPOS.filter((t) => (ENCARGOS[t].desde ?? 1) <= tier), out: Encargo[] = [];
  while (out.length < 3 && pos.length) {
    const t = pos.splice(Math.floor(r() * pos.length), 1)[0], e = ENCARGOS[t];
    out.push({ tipo: t, meta: e.min + Math.floor(r() * (e.max - e.min + 1)), hecho: 0 });
  }
  return out;
}
export function nuevo(): Diario { return { dia: '', racha: 0, ultimoCofre: null, encargos: [] }; }
export function normalizar(d: Partial<Diario> | undefined): Diario { return { ...nuevo(), ...(d ?? {}), encargos: (d?.encargos ?? []).map((e) => ({ ...e })) }; }

/** Cambia de día si toca (encargos nuevos). Devuelve true si es un día nuevo. */
export function alDia(d: Diario, ahora: number, tier: number): boolean {
  const hoy = diaDe(ahora);
  if (d.dia === hoy) return false;
  d.dia = hoy; d.encargos = encargosDe(hoy, tier); d.bono = false;
  return true;
}
export const cofreDisponible = (d: Diario, ahora: number) => d.ultimoCofre !== diaDe(ahora);
/** Día de la racha que tocaría si se abre hoy (1..7, y vuelta a empezar). */
export function diaRacha(d: Diario, ahora: number) {
  const hoy = diaDe(ahora);
  if (d.ultimoCofre === hoy) return d.racha;
  return d.ultimoCofre === ayerDe(hoy) ? d.racha + 1 : 1;
}
export const posCiclo = (racha: number) => ((Math.max(1, racha) - 1) % 7) + 1;

/** Premio del cofre diario según el día del ciclo (1..7) y el nivel del castillo. */
export function premioDiario(racha: number, tier: number): Premio {
  const p = posCiclo(racha), k = 1 + (tier - 1) * 0.6, semanas = Math.floor((Math.max(1, racha) - 1) / 7), extra = 1 + Math.min(1, semanas * 0.25);
  const q = (v: number) => Math.round(v * k * extra);
  const tabla: Premio[] = [
    { rec: { oro: q(60) }, items: [], xp: q(20), rareza: 0 },
    { rec: { comida: q(120), madera: q(120) }, items: [], xp: q(25), rareza: 0 },
    { rec: { piedra: q(120), oro: q(40) }, items: [['pocion_vida', 1]], xp: q(30), rareza: 1 },
    { rec: { oro: q(120) }, items: [['pocion_fuerza', 1]], xp: q(40), rareza: 1 },
    { rec: { madera: q(200), piedra: q(200) }, items: [['pocion_vida', 2]], xp: q(50), rareza: 1 },
    { rec: { oro: q(200), comida: q(200) }, items: [['pocion_vida_mayor', 1], ['pocion_celeridad', 1]], xp: q(70), rareza: 2 },
    { rec: { oro: q(400), madera: q(250), piedra: q(250) }, items: [['pocion_vida_mayor', 2], ['pocion_fuerza', 1], ['pocion_piedra', 1]], xp: q(120), rareza: 3, texto: '¡Gran cofre de la semana!' },
  ];
  return tabla[p - 1];
}
/** Abre el cofre de hoy: actualiza la racha y devuelve el premio (null si ya se abrió). */
export function abrirDiario(d: Diario, ahora: number, tier: number): Premio | null {
  if (!cofreDisponible(d, ahora)) return null;
  d.racha = diaRacha(d, ahora);
  d.ultimoCofre = diaDe(ahora);
  d.mejorRacha = Math.max(d.mejorRacha ?? 0, d.racha);
  return premioDiario(d.racha, tier);
}

/** Suma progreso a los encargos de ese tipo. Devuelve los que se acaban de completar. */
export function progreso(d: Diario, tipo: TipoEncargo, n = 1): Encargo[] {
  const hechos: Encargo[] = [];
  for (const e of d.encargos) if (e.tipo === tipo && e.hecho < e.meta) { e.hecho = Math.min(e.meta, e.hecho + n); if (e.hecho >= e.meta) hechos.push(e); }
  return hechos;
}
export const premioEncargo = (tier: number): Premio => ({ rec: { oro: Math.round(50 * (1 + (tier - 1) * 0.6)) }, items: [], xp: Math.round(40 * (1 + (tier - 1) * 0.5)), rareza: 0 });
export const todosHechos = (d: Diario) => d.encargos.length > 0 && d.encargos.every((e) => e.hecho >= e.meta);

// ---------------- Cofres de botín ----------------
export interface CofreMapa { id: number; x: number; y: number; rareza: Rareza; hasta: number; origen: string }
/** Rareza del cofre: campamentos según su nivel; jefes y ruinas mejor. `r` es un número al azar 0..1. */
export function rarezaCofre(origen: 'campamento' | 'jefe' | 'ruina', nivel: number, r: number): Rareza {
  const base = origen === 'jefe' ? 2 : origen === 'ruina' ? 1 : nivel >= 3 ? 1 : 0;
  const sube = r < 0.08 ? 2 : r < 0.3 ? 1 : 0;
  return Math.min(3, base + sube) as Rareza;
}
export function premioCofre(rareza: Rareza, tier: number, r: () => number): Premio {
  const k = (1 + (tier - 1) * 0.6) * [1, 2, 4, 8][rareza];
  const rec: Partial<Record<Recurso, number>> = { oro: Math.round((40 + r() * 40) * k) };
  const otros: Recurso[] = ['madera', 'piedra', 'comida'];
  rec[otros[Math.floor(r() * otros.length)]] = Math.round((60 + r() * 60) * k);
  const items: [string, number][] = [];
  const pociones = ['pocion_vida', 'pocion_fuerza', 'pocion_celeridad', 'pocion_piedra', 'pocion_vida_mayor', 'pocion_cazador'];
  for (let i = 0; i < rareza; i++) { const id = pociones[Math.floor(r() * (2 + rareza * 1.4))], ya = items.find((x) => x[0] === id); if (ya) ya[1]++; else items.push([id, 1]); }
  return { rec, items, xp: Math.round(15 * k), rareza };
}
export const DURA_COFRE = 15 * 60 * 1000; // si no lo recoges en 15 min, se lo llevan los carroñeros
