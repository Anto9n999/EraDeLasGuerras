// v0.99.212 — EQUIPO DEL REY ESTILO SOULS (idea del usuario): el Rey lleva su propio inventario con huecos:
// ARMA LARGA (mano principal), ARMA CORTA (segunda arma), CUCHILLO, ESCUDO, ARMADURA y AMULETO.
// · Las armas que ya había (más de 500) se reparten por su tipo en larga / corta / cuchillo.
// · El arma corta suma la mitad de su ataque y acelera los golpes; el cuchillo suma un tercio y despieza mejor
//   las presas (más botín al cazar); el escudo da vida y hace mejor la guardia (Q).
// · 30 ESCUDOS nuevos: 6 formas × 5 materiales. Se forjan en la HERRERÍA (regla: cada mecánica, su edificio).
// Lógica pura.
import type { Coste } from './economia';

export type HuecoRey = 'larga' | 'corta' | 'cuchillo' | 'escudo' | 'armadura' | 'amuleto';
export const HUECOS_REY: { id: HuecoRey; nombre: string; desc: string }[] = [
  { id: 'larga', nombre: 'Arma larga', desc: 'Mano principal: espadas, hachas, lanzas, arcos, mosquetes…' },
  { id: 'corta', nombre: 'Arma corta', desc: 'Segunda arma: suma la mitad de su ataque y golpeas un 10 % más rápido.' },
  { id: 'cuchillo', nombre: 'Cuchillo', desc: 'Suma un tercio de su ataque y despiezas mejor las presas: más botín al cazar.' },
  { id: 'escudo', nombre: 'Escudo', desc: 'Vida extra y mejor guardia: mantén Q o el clic derecho para parar los golpes de frente. No va con arma larga.' },
  { id: 'armadura', nombre: 'Armadura', desc: 'Vida y resistencias.' },
  { id: 'amuleto', nombre: 'Amuleto', desc: 'Efectos especiales.' },
];
const CORTAS = new Set(['sable', 'maza', 'sable_caballeria', 'florete', 'ropera', 'maza_armas', 'mangual', 'latigo', 'cimitarra', 'boomerang', 'jabalinas', 'chakram', 'pistola_eter']);
const CUCHILLOS = new Set(['daga', 'cuchillas', 'garras']);
/** Clase de un arma según su tipo (sin tipo: larga, como las espadas de siempre). */
export const claseArma = (tipo?: string): 'larga' | 'corta' | 'cuchillo' => (!tipo ? 'larga' : CUCHILLOS.has(tipo) ? 'cuchillo' : CORTAS.has(tipo) ? 'corta' : 'larga');
/** ¿Cabe un arma de esa clase en ese hueco? La mano principal acepta también las cortas. */
export const cabeEn = (clase: 'larga' | 'corta' | 'cuchillo', h: HuecoRey) => clase === h || (h === 'larga' && clase === 'corta');

export const PARTE_CORTA = 0.5, PARTE_CUCHILLO = 0.34, VEL_GOLPE_CORTA = 0.1, BOTIN_CUCHILLO = 0.35;

// ---------------- 30 escudos ----------------
export type FormaEscudo = 'broquel' | 'rodela' | 'cometa' | 'heraldico' | 'paves' | 'torre';
export const FORMAS_ESCUDO: Record<FormaEscudo, { nombre: string; parada: number; vida: number; vel: number; desc: string }> = {
  broquel: { nombre: 'Broquel', parada: 0.55, vida: 6, vel: 0.03, desc: 'pequeño y rápido: casi no pesa' },
  rodela: { nombre: 'Rodela', parada: 0.66, vida: 12, vel: 0, desc: 'redonda, la de siempre' },
  cometa: { nombre: 'Escudo de cometa', parada: 0.74, vida: 18, vel: -0.01, desc: 'largo y en punta: cubre las piernas' },
  heraldico: { nombre: 'Escudo heráldico', parada: 0.72, vida: 16, vel: 0, desc: 'lleva tus colores' },
  paves: { nombre: 'Pavés', parada: 0.86, vida: 28, vel: -0.05, desc: 'enorme: para casi todo, pero frena' },
  torre: { nombre: 'Escudo torre', parada: 0.94, vida: 40, vel: -0.08, desc: 'una muralla en el brazo' },
};
export type MatEscudo = 'madera' | 'bronce' | 'hierro' | 'acero' | 'laton';
export const MATS_ESCUDO: Record<MatEscudo, { nombre: string; de: string; nivel: number; mult: number; parada: number; rareza: number; color: string; luz: string; borde: string; coste: Coste }> = {
  madera: { nombre: 'Madera', de: 'de madera', nivel: 1, mult: 1, parada: 0, rareza: 0, color: '#8a5a2a', luz: '#b8804a', borde: '#6a707c', coste: { madera: 40, oro: 30 } },
  bronce: { nombre: 'Bronce', de: 'de bronce', nivel: 2, mult: 1.5, parada: 0.01, rareza: 0, color: '#b8803a', luz: '#e8b060', borde: '#7a4a1a', coste: { madera: 20, hierro: 30, oro: 60 } },
  hierro: { nombre: 'Hierro', de: 'de hierro', nivel: 4, mult: 2.2, parada: 0.02, rareza: 1, color: '#6a707c', luz: '#9aa0aa', borde: '#3a3e48', coste: { hierro: 80, oro: 100 } },
  acero: { nombre: 'Acero', de: 'de acero', nivel: 7, mult: 3, parada: 0.03, rareza: 2, color: '#8a96a8', luz: '#d0d8e4', borde: '#4a5262', coste: { acero: 50, hierro: 60, oro: 220 } },
  laton: { nombre: 'Latón', de: 'de latón', nivel: 10, mult: 4, parada: 0.04, rareza: 3, color: '#c8902c', luz: '#f2c230', borde: '#7a5a1a', coste: { laton: 70, hierro: 80, oro: 350 } },
};
export interface DefEscudo { id: string; nombre: string; desc: string; forma: FormaEscudo; material: MatEscudo; nivel: number; coste: Coste; parada: number; vida: number; vel: number; rareza: number }
export const ESCUDOS: DefEscudo[] = (Object.keys(MATS_ESCUDO) as MatEscudo[]).flatMap((m) => (Object.keys(FORMAS_ESCUDO) as FormaEscudo[]).map((f) => {
  const F = FORMAS_ESCUDO[f], M = MATS_ESCUDO[m], parada = Math.min(0.97, Math.round((F.parada + M.parada) * 100) / 100), vida = Math.round(F.vida * M.mult);
  const nivel = M.nivel + (f === 'torre' ? 2 : f === 'paves' ? 1 : 0);
  return { id: `esc_${f}_${m}`, nombre: `${F.nombre} ${M.de}`, desc: `para ${Math.round(parada * 100)} % del golpe · +${vida} de vida${F.vel ? ` · ${F.vel > 0 ? '+' : ''}${Math.round(F.vel * 100)} % velocidad` : ''} · ${F.desc}`, forma: f, material: m, nivel, coste: M.coste, parada, vida, vel: F.vel, rareza: M.rareza };
}));
export const ESCUDO: Record<string, DefEscudo> = Object.fromEntries(ESCUDOS.map((e) => [e.id, e]));
/** Parada de la guardia: con escudo, la del escudo; sin escudo, con el arma (45 %: menos que el escudo más pequeño). */
export const paradaDe = (escudo?: string | null) => (escudo && ESCUDO[escudo] ? ESCUDO[escudo].parada : 0.45);
/** Aguante que cuesta parar un golpe: el escudo cansa menos que el arma, y cuanto más grande, menos. */
export const costeParar = (base: number, escudo?: string | null) => (escudo && ESCUDO[escudo] ? Math.round(base * (1 - 0.6 * ESCUDO[escudo].parada)) : base);
/** Motivo por el que no se puede forjar un escudo (null = se puede). */
export function motivoNoEscudo(id: string, nivelRey: number, hayHerreria: boolean, puedePagar: (c: Coste) => boolean, tiene: string[]): string | null {
  const e = ESCUDO[id];
  if (!e) return 'No existe';
  if (tiene.includes(id)) return null;
  if (!hayHerreria && e.material !== 'madera') return 'Construye una Herrería'; // los de madera los hace un carpintero: hay escudo desde el primer día
  if (nivelRey < e.nivel) return `Nivel ${e.nivel}`;
  if (!puedePagar(e.coste)) return 'Faltan recursos';
  return null;
}

/** v0.99.221 (regla del usuario): el escudo SOLO se lleva con arma corta o cuchillo; con un arma larga (de dos manos) no. */
export function motivoNoEscudoArma(principal: 'larga' | 'corta' | 'cuchillo' | null): string | null {
  if (principal === 'larga') return 'el arma larga ocupa las dos manos: quítatela';
  return null; // sin arma forjada el Rey lleva su espada de siempre, de una mano: también vale
}
