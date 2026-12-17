// v0.99.124 — CIUDADES DE LOS REINOS NPC con edificios propios. Cada imperio y cada reino del Confín tiene su estilo
// (materiales, colores, forma de los tejados y un edificio emblemático) y sus ciudades se trazan solas: castillo o torre
// del señor, muralla con torres y puerta, plaza, taberna, mercado, casas y puerto si están en la costa. Son decorado: no
// bloquean el paso (las batallas y guarniciones de historia ocurren fuera de las murallas). Lógica pura (dibujo: render/).

export type Tejado = 'pico' | 'cupula' | 'plano' | 'pagoda' | 'tienda' | 'espinas' | 'chimenea' | 'engranaje' | 'cristal';
export type Firma = 'nido' | 'hoguera' | 'pararrayos' | 'torre_blanca' | 'capilla' | 'lonja' | 'fabrica' | 'faro' | 'pagoda'
  | 'engranaje' | 'aguja' | 'pozo_brea' | 'aguila' | 'reloj';
export interface Estilo {
  /** paredes (y su luz), tejado (y su luz), madera/puertas, adorno (estandartes, ribetes) */
  muro: string; muroL: string; techo: string; techoL: string; madera: string; adorno: string;
  tejado: Tejado; firma: Firma; nombreFirma: string;
  /** muralla de piedra o empalizada de troncos */
  empalizada?: boolean;
}
export const ESTILOS: Record<string, Estilo> = {
  draconis: { muro: '#4a2a26', muroL: '#6a3a32', techo: '#2a1414', techoL: '#8a2a1e', madera: '#2a1410', adorno: '#b8322e', tejado: 'espinas', firma: 'nido', nombreFirma: 'Nido del Dragón' },
  ceniza: { muro: '#3a2e26', muroL: '#5a4a3e', techo: '#2a2420', techoL: '#6a5a4a', madera: '#3a2418', adorno: '#ff6a2a', tejado: 'tienda', firma: 'hoguera', nombreFirma: 'Hoguera del Clan', empalizada: true },
  tormenta: { muro: '#3a4252', muroL: '#5a667a', techo: '#1e2a4a', techoL: '#3a5a8a', madera: '#2a2422', adorno: '#f2e040', tejado: 'pico', firma: 'pararrayos', nombreFirma: 'Torre Pararrayos' },
  marfil: { muro: '#e8e4d8', muroL: '#ffffff', techo: '#c8a040', techoL: '#f2d070', madera: '#8a6a3a', adorno: '#c8a040', tejado: 'cupula', firma: 'torre_blanca', nombreFirma: 'La Torre Blanca' },
  escudo: { muro: '#7a8292', muroL: '#a8b0c0', techo: '#2a4a8a', techoL: '#4a6ab0', madera: '#4a3a2a', adorno: '#3a5aa8', tejado: 'pico', firma: 'capilla', nombreFirma: 'Capilla del Juramento' },
  ambar: { muro: '#d8b880', muroL: '#f0d8a8', techo: '#a8402a', techoL: '#d0603a', madera: '#6a3a1a', adorno: '#f2c230', tejado: 'pico', firma: 'lonja', nombreFirma: 'Lonja del Ámbar' },
  vapor: { muro: '#8a3a2a', muroL: '#b05a3e', techo: '#3a3a42', techoL: '#5a5a62', madera: '#3a2a22', adorno: '#c8963a', tejado: 'chimenea', firma: 'fabrica', nombreFirma: 'Gran Fábrica' },
  sal: { muro: '#eef4f4', muroL: '#ffffff', techo: '#c8d8dc', techoL: '#e8f0f0', madera: '#3a6a8a', adorno: '#3a6a8a', tejado: 'plano', firma: 'faro', nombreFirma: 'Faro de la Sal' },
  jade: { muro: '#e8d8b0', muroL: '#f8ecc8', techo: '#2a6a4a', techoL: '#4a9a6a', madera: '#a8302a', adorno: '#7ae8a8', tejado: 'pagoda', firma: 'pagoda', nombreFirma: 'Pagoda de Jade' },
  'reino:laton': { muro: '#6a5a42', muroL: '#8a765a', techo: '#a87a2a', techoL: '#e8b850', madera: '#3a2a1a', adorno: '#c8963a', tejado: 'engranaje', firma: 'engranaje', nombreFirma: 'El Gran Engranaje' },
  'reino:eter': { muro: '#3a2e5a', muroL: '#5a4a8a', techo: '#6a4aa8', techoL: '#bfa8ff', madera: '#2a1e3a', adorno: '#bfa8ff', tejado: 'cristal', firma: 'aguja', nombreFirma: 'Aguja del Velo' },
  'reino:brea': { muro: '#3a3a30', muroL: '#5a5a48', techo: '#1a1a14', techoL: '#3a3a2a', madera: '#2a2218', adorno: '#ff9a3c', tejado: 'plano', firma: 'pozo_brea', nombreFirma: 'Torre de Perforación' },
  'reino:ceniza': { muro: '#5a524a', muroL: '#7a7068', techo: '#6a2a1e', techoL: '#b8452e', madera: '#3a2a22', adorno: '#b8452e', tejado: 'plano', firma: 'aguila', nombreFirma: 'Estandarte de la Legión', empalizada: true },
  'reino:corona': { muro: '#e8e0d0', muroL: '#ffffff', techo: '#6a4a8a', techoL: '#e8d080', madera: '#4a3a5a', adorno: '#e8d080', tejado: 'cupula', firma: 'reloj', nombreFirma: 'El Gran Reloj' },
};
export const estiloDe = (f: string): Estilo => ESTILOS[f] ?? ESTILOS.escudo;

export type TipoPieza = 'castillo' | 'torreon' | 'torre' | 'muralla' | 'puerta' | 'casa' | 'plaza' | 'taberna' | 'mercado' | 'firma' | 'puerto';
/** Una pieza: posición (casillas, desde el centro de la ciudad) del pie de su dibujo, y variante. `v` en murallas: 0 horizontal, 1 vertical. */
export interface Pieza { t: TipoPieza; x: number; y: number; v: number }
export type Rango = 'capital' | 'ciudad' | 'aldea' | 'puesto';
/** Radio de la muralla según el rango (las batallas de historia ocurren a 14+ casillas: fuera). */
export const RADIO: Record<Rango, number> = { capital: 9, ciudad: 7, aldea: 6, puesto: 0 };

function azar(semilla: number) { let a = semilla >>> 0 || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 10000) / 10000; }; }
/** Trazado de una ciudad. `puerto`: dirección (vector) hacia el agua más cercana, si la hay. */
export function trazado(rango: Rango, semilla: number, puerto?: { dx: number; dy: number } | null): Pieza[] {
  const r = azar(semilla), out: Pieza[] = [], R = RADIO[rango];
  if (rango === 'puesto') {
    out.push({ t: 'torre', x: 0, y: 0, v: 0 }, { t: 'casa', x: -2, y: 1.5, v: 0 }, { t: 'casa', x: 2, y: 1.2, v: 1 });
    return out;
  }
  const grande = rango === 'capital';
  out.push({ t: grande ? 'castillo' : 'torreon', x: 0, y: grande ? -1.5 : -1, v: 0 });
  out.push({ t: 'plaza', x: 0, y: grande ? 3 : 2.5, v: 0 });
  out.push({ t: 'taberna', x: grande ? -4.5 : -3.5, y: grande ? 4 : 3.5, v: 0 });
  if (rango !== 'aldea') out.push({ t: 'mercado', x: grande ? 4.5 : 3.5, y: grande ? 4 : 3.5, v: 0 });
  if (grande) out.push({ t: 'firma', x: r() < 0.5 ? -5.5 : 5.5, y: -2.5, v: 0 });
  // casas en las calles libres, dentro de la muralla
  const ocupado = (x: number, y: number) => out.some((p) => p.t !== 'casa' ? Math.abs(p.x - x) < (p.t === 'castillo' ? 4 : 2.6) && y > p.y - (p.t === 'castillo' ? 5 : 3) && y < p.y + 1.2 : Math.abs(p.x - x) < 1.6 && Math.abs(p.y - y) < 1.4);
  const nCasas = grande ? 14 : rango === 'ciudad' ? 9 : 6;
  for (let i = 0, n = 0; i < 200 && n < nCasas; i++) {
    const x = Math.round((r() * 2 - 1) * (R - 1.8) * 2) / 2, y = Math.round((r() * 2 - 1) * (R - 2) * 2) / 2 + 0.5;
    if (Math.abs(x) < 1.2 && y > 1) continue; // la calle mayor, hasta la puerta
    if (ocupado(x, y)) continue;
    out.push({ t: 'casa', x, y, v: Math.floor(r() * 3) }); n++;
  }
  // muralla (rectángulo), torres en esquinas y a media pared, puerta al sur
  const top = -R + 0.5, bot = R - 0.5;
  for (let x = -R + 1; x <= R - 1; x++) {
    if (Math.abs(x) > 1) out.push({ t: 'muralla', x, y: bot, v: 0 });
    out.push({ t: 'muralla', x, y: top, v: 0 });
  }
  for (let y = top + 1; y <= bot - 1; y++) { out.push({ t: 'muralla', x: -R, y, v: 1 }, { t: 'muralla', x: R, y, v: 1 }); }
  for (const [x, y] of [[-R, top], [R, top], [-R, bot], [R, bot], ...(grande ? [[0, top], [-R, 0], [R, 0]] : [])]) out.push({ t: 'torre', x, y, v: 1 });
  out.push({ t: 'puerta', x: 0, y: bot, v: 0 });
  if (puerto) { const l = Math.hypot(puerto.dx, puerto.dy) || 1; out.push({ t: 'puerto', x: Math.round((puerto.dx / l) * (R + 3)), y: Math.round((puerto.dy / l) * (R + 3)), v: 0 }); }
  return out;
}
/** Semilla estable de una ciudad a partir de su posición. */
export const semillaDe = (x: number, y: number) => (Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663);
