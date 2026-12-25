// v0.99.17: CONTENIDO DE LAS ISLAS DEL PONIENTE. Cada isla (mundo.ts: islas()) tiene sus defensores según su tipo:
// los bastiones tienen infantería de marina y cañones, las criptas son mazmorras de varias salas con un guardián al
// fondo, las guaridas piratas tienen corsarios y su capitán, las islas salvajes, cangrejos titánicos, y los santuarios,
// espectros que guardan un altar. Al vencer todos los grupos de una isla se gana su SABER (la primera vez, triple):
// los saberes desbloquean las ramas del Poniente en los árboles (v0.99.18), necesarias para las Tierras Reinadas.
import { islaCerca, islaDeCelda, CELDA_ISLA, type Isla, type TipoIsla, type PuebloIsla } from '../mundo/mundo';
import type { TipoU } from './combate';

export type IdSaber = 'tactica' | 'arcano' | 'mar' | 'antiguo' | 'bestias';
export const SABERES: Record<IdSaber, { nombre: string; icono: string; de: string; desc: string }> = {
  tactica: { nombre: 'Saber táctico', icono: '📜', de: 'bastiones', desc: 'Planos de asedio y órdenes de batalla de los almirantes del Poniente.' },
  arcano: { nombre: 'Saber arcano', icono: '🔮', de: 'criptas', desc: 'Grimorios de éter que se hundieron con sus magos.' },
  mar: { nombre: 'Saber del mar', icono: '🧭', de: 'guaridas piratas', desc: 'Cartas de corsario con corrientes, vientos y escondites.' },
  antiguo: { nombre: 'Saber antiguo', icono: '🗿', de: 'santuarios', desc: 'Inscripciones de los primeros reyes del mundo.' },
  bestias: { nombre: 'Saber de bestias', icono: '🦀', de: 'islas salvajes', desc: 'Notas de domadores sobre criaturas que no existen en el continente.' },
};
export const ORDEN_SABER = Object.keys(SABERES) as IdSaber[];
export const SABER_DE: Partial<Record<TipoIsla, IdSaber>> = { fortaleza: 'tactica', mazmorra: 'arcano', pirata: 'mar', santuario: 'antiguo', salvaje: 'bestias' };

/** Dureza 1-4: cuanto más al oeste, más dura. */
export const tierIsla = (l: Isla) => Math.max(1, Math.min(4, 1 + Math.floor(-l.x / 4096)));
export const multIsla = (tier: number) => 1 + 0.5 * (tier - 1);

const GRUPOS: Record<Exclude<TipoIsla, 'virgen'>, { dx: number; dy: number; tropas: TipoU[]; nombre: string }[]> = {
  fortaleza: [
    { dx: -0.45, dy: 0.1, nombre: 'Torre oeste', tropas: ['marino_bastion', 'marino_bastion', 'canonero_bastion'] },
    { dx: 0.45, dy: 0.1, nombre: 'Torre este', tropas: ['marino_bastion', 'marino_bastion', 'canonero_bastion'] },
    { dx: 0, dy: -0.15, nombre: 'Ciudadela', tropas: ['marino_bastion', 'marino_bastion', 'marino_bastion', 'canonero_bastion', 'canonero_bastion', 'capitan_bastion'] },
  ],
  mazmorra: [
    { dx: -0.5, dy: 0.2, nombre: 'Entrada de la cripta', tropas: ['naufrago', 'naufrago', 'naufrago', 'naufrago'] },
    { dx: -0.15, dy: 0, nombre: 'Sala de los ahogados', tropas: ['naufrago', 'naufrago', 'espectro_cripta', 'golem_coral'] },
    { dx: 0.2, dy: -0.1, nombre: 'Osario de éter', tropas: ['espectro_cripta', 'espectro_cripta', 'golem_coral', 'golem_coral'] },
    { dx: 0.5, dy: -0.15, nombre: 'Cámara del guardián', tropas: ['guardian_cripta', 'espectro_cripta', 'espectro_cripta'] },
  ],
  pirata: [
    { dx: -0.3, dy: 0.25, nombre: 'Muelle corsario', tropas: ['pirata_tierra', 'pirata_tierra', 'pirata_tierra', 'canonero_bastion'] },
    { dx: 0.25, dy: -0.1, nombre: 'Taberna del capitán', tropas: ['pirata_tierra', 'pirata_tierra', 'pirata_tierra', 'capitan_pirata'] },
  ],
  salvaje: [
    { dx: -0.3, dy: 0, nombre: 'Playa de los titanes', tropas: ['cangrejo_titan', 'cangrejo_titan'] },
    { dx: 0.3, dy: -0.1, nombre: 'Nido de los titanes', tropas: ['cangrejo_titan', 'cangrejo_titan', 'cangrejo_titan'] },
  ],
  santuario: [
    { dx: 0, dy: 0, nombre: 'Altar del santuario', tropas: ['espectro_cripta', 'espectro_cripta', 'espectro_cripta', 'golem_coral'] },
  ],
};
/** v0.99.250: los pueblos de las islas: milicia que defiende su aldea, fortines con cañón y nidos de piratas agresivos; dan oro al caer */
export const PUEBLOS: Record<PuebloIsla, { nombre: string; texto: string; botin: number; grupos: { dx: number; dy: number; tropas: TipoU[]; nombre: string }[] }> = {
  aldea: { nombre: 'Aldea costera', botin: 120, texto: 'una aldea de pescadores con su milicia. Si la tomas, paga tributo en oro.', grupos: [{ dx: 0.1, dy: 0.3, nombre: 'Aldea costera', tropas: ['marino_bastion', 'pirata_tierra'] }] },
  fortin: { nombre: 'Fortín costero', botin: 260, texto: 'un pueblo amurallado con fortín y cañón. Guarda un buen cofre.', grupos: [{ dx: 0.05, dy: 0.3, nombre: 'Pueblo del fortín', tropas: ['marino_bastion', 'marino_bastion'] }, { dx: -0.2, dy: -0.2, nombre: 'Fortín costero', tropas: ['marino_bastion', 'canonero_bastion', 'capitan_bastion'] }] },
  nido: { nombre: 'Nido de piratas', botin: 450, texto: '¡un nido de piratas agresivos! Atacan a quien se acerque, pero guardan un gran botín.', grupos: [{ dx: 0.15, dy: 0.3, nombre: 'Nido de piratas', tropas: ['pirata_tierra', 'pirata_tierra', 'pirata_tierra', 'canonero_bastion'] }, { dx: -0.25, dy: -0.15, nombre: 'Casa del botín', tropas: ['pirata_tierra', 'pirata_tierra', 'capitan_pirata'] }] },
};
export interface GrupoIsla { clave: string; isla: string; x: number; y: number; nivel: number; guardia: TipoU[]; mult: number; nombre: string; pueblo?: PuebloIsla; botin?: number }
/** Grupos de defensores de una isla (claves "isla:i,j:n"). */
export function gruposDe(l: Isla): GrupoIsla[] {
  const tier = tierIsla(l);
  const base = l.tipo === 'virgen' ? [] : GRUPOS[l.tipo];
  const pue = l.pueblo ? PUEBLOS[l.pueblo].grupos.map((g, n) => {
    const tropas = [...g.tropas];
    for (let t = 1; t < tier; t++) tropas.push(g.tropas[t % g.tropas.length]);
    return { clave: `${l.clave}:${base.length + n}`, isla: l.clave, x: l.x + 0.5 + g.dx * l.rx, y: l.y + 0.5 + g.dy * l.ry, nivel: l.pueblo === 'nido' ? 5 : 3, guardia: tropas, mult: multIsla(tier), nombre: g.nombre, pueblo: l.pueblo, botin: Math.round((PUEBLOS[l.pueblo!].botin * tier) / PUEBLOS[l.pueblo!].grupos.length) };
  }) : [];
  return [...base.map((g, n) => {
    const tropas = [...g.tropas];
    for (let t = 1; t < tier; t++) tropas.push(g.tropas[t % g.tropas.length]);
    return { clave: `${l.clave}:${n}`, isla: l.clave, x: l.x + 0.5 + g.dx * l.rx, y: l.y + 0.5 + g.dy * l.ry, nivel: 4, guardia: tropas, mult: multIsla(tier), nombre: g.nombre };
  }), ...pue];
}
export function islaDeClave(clave: string): Isla | null {
  const m = /^isla:(-?\d+),(-?\d+)/.exec(clave);
  return m ? islaDeCelda(Number(m[1]), Number(m[2])) : null;
}

// ---------------- Estado ----------------
/** vencidos: grupo → cuándo vuelve a tener defensores; conquistadas: islas vencidas alguna vez; vistas: islas pisadas. */
export interface EstadoIslas { vencidos: Record<string, number>; conquistadas: string[]; vistas: string[] }
export const nuevo = (): EstadoIslas => ({ vencidos: {}, conquistadas: [], vistas: [] });
export const normalizar = (e?: Partial<EstadoIslas>): EstadoIslas => ({ vencidos: e?.vencidos ?? {}, conquistadas: e?.conquistadas ?? [], vistas: e?.vistas ?? [] });
export const REARME_MIN = 45;
export const vencido = (e: EstadoIslas, clave: string, ahora: number) => (e.vencidos[clave] ?? 0) > ahora;
/** Grupos con defensores cerca de un punto (van al combate como campamentos). */
export function hostilesCerca(e: EstadoIslas, cerca: { x: number; y: number }, radio: number, ahora: number): GrupoIsla[] {
  if (cerca.x > radio) return [];
  const q = islaCerca(cerca.x, cerca.y);
  if (!q) return [];
  return gruposDe(q.isla).filter((g) => !vencido(e, g.clave, ahora) && Math.hypot(g.x - cerca.x, g.y - cerca.y) <= radio);
}
export interface Resultado { /** v0.99.250: oro del pueblo vencido */ oro?: number; texto: string; saber?: IdSaber; n: number; isla: Isla; primera: boolean; completa: boolean }
/** Un grupo ha caído. Si era el último de la isla, se gana su saber (triple la primera vez). */
export function vencer(e: EstadoIslas, clave: string, ahora: number): Resultado | null {
  const l = islaDeClave(clave);
  if (!l) return null;
  e.vencidos[clave] = ahora + REARME_MIN * 60 * 1000;
  const grupos = gruposDe(l), quedan = grupos.filter((g) => !vencido(e, g.clave, ahora));
  const g = grupos.find((x) => x.clave === clave);
  const oro = g?.botin;
  if (quedan.length) return { oro, texto: `${g?.nombre ?? 'Grupo'} de ${l.nombre} vencido. Quedan ${quedan.length}: ${quedan.map((x) => x.nombre.toLowerCase()).join(', ')}.`, n: 0, isla: l, primera: false, completa: false };
  const primera = !e.conquistadas.includes(l.clave);
  if (primera) e.conquistadas.push(l.clave);
  const saber = SABER_DE[l.tipo], n = (primera ? 3 : 1) * tierIsla(l);
  const s = saber ? SABERES[saber] : null;
  return { oro, texto: `¡${l.nombre} es tuya${primera ? ' por primera vez' : ' otra vez'}!${s ? ` Encuentras ${n} ${s.icono} ${s.nombre.toLowerCase()}.` : ''}`, saber, n, isla: l, primera, completa: true };
}
/** El Rey pisa una isla nueva: aviso de lo que hay. */
export function pisar(e: EstadoIslas, x: number, y: number, puertoLibre?: (l: Isla) => string | null): string | null {
  if (x >= 0) return null;
  const q = islaCerca(x, y);
  if (!q || q.d > 1.1 || e.vistas.includes(q.isla.clave)) return null;
  e.vistas.push(q.isla.clave);
  const l = q.isla, t = tierIsla(l);
  const txt: Record<TipoIsla, string> = {
    fortaleza: `${l.nombre}: un bastión con infantería de marina y cañones. Toma sus torres y su ciudadela.`,
    mazmorra: `${l.nombre}: una cripta hundida. Recorre sus salas hasta la cámara del guardián.`,
    pirata: `${l.nombre}: guarida de corsarios. Su capitán guarda las cartas del mar.`,
    salvaje: `${l.nombre}: aquí anidan cangrejos titánicos.`,
    santuario: `${l.nombre}: un santuario arcano. Espectros guardan el altar.`,
    virgen: l.pueblo ? `${l.nombre}: ningún reino la gobierna, y puedes fundar una colonia, pero no está vacía.` : `${l.nombre}: tierra libre y tranquila. Puedes fundar aquí una colonia.`,
  };
  const pl = puertoLibre?.(l); if (pl) return `${pl}: puerto libre de ${l.nombre}. No se puede colonizar; para comerciar, acércate en barco y pulsa E.`;
  const pu = l.pueblo ? ` Hay ${PUEBLOS[l.pueblo].texto}` : '';
  return `${txt[l.tipo]}${pu}${l.tipo !== 'virgen' || l.pueblo ? ` Peligro: ${t} de 4.` : ''}`;
}

// ---------------- Saberes (se guardan con la economía: los usan los árboles) ----------------
export interface ConSaberes { saberes?: Partial<Record<IdSaber, number>> }
export const saberes = (e: ConSaberes, s: IdSaber) => e.saberes?.[s] ?? 0;
export function darSaber(e: ConSaberes, s: IdSaber, n: number) { (e.saberes ??= {})[s] = saberes(e, s) + n; }
export function gastarSaberes(e: ConSaberes, coste: Partial<Record<IdSaber, number>>) {
  if (!(Object.entries(coste) as [IdSaber, number][]).every(([s, n]) => saberes(e, s) >= n)) return false;
  for (const [s, n] of Object.entries(coste) as [IdSaber, number][]) e.saberes![s] = saberes(e, s) - n;
  return true;
}
export const textoSaberes = (c: Partial<Record<IdSaber, number>>) => (Object.entries(c) as [IdSaber, number][]).map(([s, n]) => `${n} ${SABERES[s].icono} ${SABERES[s].nombre.toLowerCase()}`).join(', ');

// ---------------- Corsarios en el mar bravo ----------------
/** En el Poniente los piratas salen antes y en flotas mayores (con fragatas). */
export const ESPERA_CORSARIOS = 30;
export function flotaCorsaria(x: number): TipoU[] {
  const tier = Math.max(1, Math.min(4, 1 + Math.floor(-x / 4096)));
  return [...Array(1 + tier).fill('pirata'), ...Array(Math.ceil(tier / 2)).fill('fragata_pirata')];
}
export const botinCorsarios = (x: number) => ({ oro: 200 * Math.max(1, Math.ceil(-x / 4096)) });
/** Islas cercanas (para dibujar su contenido). */
export function islasCerca(x0: number, y0: number, x1: number, y1: number): Isla[] {
  const out: Isla[] = [];
  if (x0 > 0) return out;
  for (let j = Math.floor(y0 / CELDA_ISLA) - 1; j <= Math.floor(y1 / CELDA_ISLA) + 1; j++)
    for (let i = Math.floor(x0 / CELDA_ISLA) - 1; i <= Math.min(-1, Math.floor(x1 / CELDA_ISLA) + 1); i++) { const l = islaDeCelda(i, j); if (l) out.push(l); }
  return out;
}
