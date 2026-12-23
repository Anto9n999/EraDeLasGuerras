// v0.88: MARAVILLAS DEL MUNDO. En cada región de 2880×2880 casillas hay un solar de maravilla (sale de la semilla, igual para
// todos). Los reyes llevan allí oro, piedra y hierro: cada aporte suma puntos a su bando (su alianza o él solo). El primer
// bando que llega a META la termina y es suya para siempre: todos sus miembros reciben su bono. El servidor guarda el
// progreso (era_maravillas); sin nube, el progreso es local y la maravilla es tuya al acabarla.
import { fuera } from '../mundo/despejado';
import { azar, nombreProcedural } from '../mundo/mundo';
import type { Recurso } from './economia';
import { quedaTiempo } from './presupuestoCelda';

export const REGION = 2880;
export const META = 400;
/** Puntos por aporte (el servidor admite hasta 50 por llamada). */
export const APORTE = 25;
/** Lo que cuesta cada punto. */
export const COSTE_PUNTO: Partial<Record<Recurso, number>> = { oro: 10, piedra: 5, hierro: 2 };
export const RADIO = 6;

export type TipoMaravilla = 'biblioteca' | 'jardines' | 'forja' | 'puerta' | 'torre';
export const TIPOS: Record<TipoMaravilla, { nombre: string; icono: string; desc: string; color: string }> = {
  biblioteca: { nombre: 'Gran Biblioteca', icono: '📚', desc: 'Investigación un 15 % más rápida.', color: '#c8a2e8' },
  jardines: { nombre: 'Jardines Colgantes', icono: '🌿', desc: '+10 % de comida.', color: '#7fd06a' },
  forja: { nombre: 'Gran Forja', icono: '🔥', desc: '+6 % de ataque.', color: '#f08a3c' },
  puerta: { nombre: 'Puerta del Dragón', icono: '🐉', desc: '+60 de defensa en tu ciudad.', color: '#e05a4a' },
  torre: { nombre: 'Torre de los Vientos', icono: '🌬', desc: 'Vendéis en el mercado un 5 % más caro.', color: '#8ac8f0' },
};
const LISTA = Object.keys(TIPOS) as TipoMaravilla[];

export interface Sitio { clave: string; tipo: TipoMaravilla; nombre: string; x: number; y: number }

const tipoDeRegion = (i: number, j: number) => LISTA[Math.floor(azar(i, j, 883) * LISTA.length) % LISTA.length];
/** Tipo de maravilla de una clave «mar:i,j» (no depende del terreno). */
export function tipoDe(clave: string): TipoMaravilla {
  const [i, j] = clave.slice(4).split(',').map(Number);
  return tipoDeRegion(i, j);
}
const cache = new Map<string, Sitio | null>();
function sitioDe(i: number, j: number, transitable: (x: number, y: number) => boolean, escalera: (x: number, y: number) => number): Sitio | null {
  const cx = i * REGION + 400 + Math.floor(azar(i, j, 881) * (REGION - 800));
  const cy = j * REGION + 400 + Math.floor(azar(i, j, 882) * (REGION - 800));
  const tipo = tipoDeRegion(i, j);
  for (let r = 0; r <= 120; r += 3)
    for (let a = 0; a < Math.max(1, r); a++) {
      const ang = (a / Math.max(1, r)) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r);
      let ok = true;
      for (let yy = -3; yy <= 3 && ok; yy++) for (let xx = -3; xx <= 3 && ok; xx++) ok = transitable(x + xx, y + yy) && !escalera(x + xx, y + yy);
      if (ok) return { clave: `mar:${i},${j}`, tipo, nombre: `${TIPOS[tipo].nombre} de ${nombreProcedural(i, j, 884)}`, x: x + 0.5, y: y + 0.5 };
    }
  return null;
}

/** Solares de maravilla dentro del rectángulo (deterministas y cacheados). */
export const sitiosEn = (...a: Parameters<typeof sitiosEn0>) => fuera(sitiosEn0(...a));
function sitiosEn0(x0: number, y0: number, x1: number, y1: number, transitable: (x: number, y: number) => boolean, escalera: (x: number, y: number) => number): Sitio[] {
  const out: Sitio[] = [];
  for (let j = Math.floor((y0 - 130) / REGION); j <= Math.floor((y1 + 130) / REGION); j++)
    for (let i = Math.floor((x0 - 130) / REGION); i <= Math.floor((x1 + 130) / REGION); i++) {
      if (i < 0 || j < 0) continue;
      const k = i + ',' + j;
      if (!cache.has(k)) { if (!quedaTiempo()) continue; cache.set(k, sitioDe(i, j, transitable, escalera)); }
      const s = cache.get(k);
      if (s && s.x >= x0 && s.x <= x1 && s.y >= y0 && s.y <= y1) out.push(s);
    }
  return out;
}

/** Recursos que cuesta un aporte de `puntos`. */
export const costeAporte = (puntos = APORTE) => Object.fromEntries(Object.entries(COSTE_PUNTO).map(([r, v]) => [r, v! * puntos])) as Partial<Record<Recurso, number>>;
export function motivoNoAportar(rec: Partial<Record<Recurso, number>>, puntos = APORTE): string | null {
  for (const [r, v] of Object.entries(costeAporte(puntos))) if ((rec[r as Recurso] ?? 0) < v!) return `Te falta ${r}`;
  return null;
}

// ---- bonos: `maravillas` = tipos que tiene tu bando ----
type ConMaravillas = { maravillas?: string[] };
const tiene = (e: ConMaravillas, t: TipoMaravilla) => (e.maravillas ?? []).filter((x) => x === t).length;
export const investigacionExtra = (e: ConMaravillas) => 1 + 0.15 * tiene(e, 'biblioteca');
export const comidaExtra = (e: ConMaravillas) => 0.1 * tiene(e, 'jardines');
export const ataqueExtra = (e: ConMaravillas) => 0.06 * tiene(e, 'forja');
export const defensaExtra = (e: ConMaravillas) => 60 * tiene(e, 'puerta');
export const ventaExtra = (e: ConMaravillas) => 0.05 * tiene(e, 'torre');
