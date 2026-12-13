// Bestiario y domesticación: especies, nidos por bioma, el establo del jugador (criadero), la incubadora y las crías.
// Funciones puras (sin DOM). El combate contra las bestias salvajes y la captura viven en combate.ts.
import { azar, T } from '../mundo/mundo';
import type { Economia } from './economia';
import { activo, eraDe } from './economia';
import { plazasExtraCriaderoEra, ritmoIncubadoraEra } from './mejorasEra';
import * as TC from './tecnologia';

export type Especie = 'raptor' | 'basilisco' | 'iguana' | 'triceratops' | 'pterodactilo';
export const ESPECIES: Especie[] = ['raptor', 'basilisco', 'iguana', 'triceratops', 'pterodactilo'];

export interface DefEsp {
  nombre: string; plural: string; bioma: string; terreno: number[];
  /** Probabilidad base de que la captura salga bien (bestia común). */
  captura: number;
  /** Cuántas bestias guardan un nido de nivel n: base + n. */
  manada: number;
  /** Como montura del Rey: multiplicador de velocidad, vida y ataque extra, y terrenos donde no se frena. */
  montura: { vel: number; vida: number; ataque: number; sinFreno: number[]; desc: string };
  tropa: string;
}
const TODO_TERRENO = [T.ARENA, T.PRADERA, T.BOSQUE, T.SELVA, T.COLINA, T.MONTANA, T.DESIERTO, T.SABANA, T.TUNDRA, T.CIENAGA, T.VOLCAN, T.RIO];
export const DEFE: Record<Especie, DefEsp> = {
  raptor: {
    nombre: 'Raptor', plural: 'raptores', bioma: 'pradera', terreno: [T.PRADERA], captura: 0.8, manada: 1,
    montura: { vel: 1.6, vida: 20, ataque: 2, sinFreno: [], desc: 'La montura más rápida en llano.' },
    tropa: 'Rápido y mordedor. Va bien contra tropas a distancia.',
  },
  basilisco: {
    nombre: 'Basilisco', plural: 'basiliscos', bioma: 'desierto', terreno: [T.DESIERTO], captura: 0.65, manada: 1,
    montura: { vel: 1.3, vida: 30, ataque: 5, sinFreno: [T.DESIERTO, T.ARENA, T.VOLCAN], desc: 'Veneno: el Rey pega más fuerte. No se frena en arena ni tierra volcánica.' },
    tropa: 'Escupe veneno a distancia.',
  },
  iguana: {
    nombre: 'Iguana gigante', plural: 'iguanas gigantes', bioma: 'selva', terreno: [T.SELVA], captura: 0.7, manada: 1,
    montura: { vel: 1.25, vida: 55, ataque: 3, sinFreno: [T.SELVA, T.CIENAGA, T.BOSQUE, T.RIO], desc: 'Cruza selva, ciénaga, bosque y ríos sin frenarse.' },
    tropa: 'Escamas duras: aguanta mucho cuerpo a cuerpo.',
  },
  triceratops: {
    nombre: 'Triceratops', plural: 'triceratops', bioma: 'sabana', terreno: [T.SABANA], captura: 0.5, manada: 0,
    montura: { vel: 1.15, vida: 110, ataque: 6, sinFreno: [], desc: 'Un muro con cuernos: mucha vida y embestida.' },
    tropa: 'Triceratops de carga: cada uno en tu ejército trae +30 % de botín de los campamentos (máx. 3).',
  },
  pterodactilo: {
    nombre: 'Pterodáctilo', plural: 'pterodáctilos', bioma: 'montaña', terreno: [T.MONTANA, T.COLINA], captura: 0.55, manada: 1,
    montura: { vel: 1.75, vida: 10, ataque: 2, sinFreno: TODO_TERRENO, desc: 'Vuela bajo: ningún terreno lo frena (pero no cruza el mar ni las cumbres).' },
    tropa: 'Ataca desde el aire. Fuerte contra honderos y lanzadores.',
  },
};

export const RAREZAS = ['Común', 'Rara', 'Legendaria'];
/** Multiplicador de vida y ataque según la rareza. */
export const MULT_RAREZA = [1, 1.3, 1.7];
export const COLOR_RAREZA = ['#e8e0cc', '#7fc4ff', '#f2c230'];

/** Especie que anida en una casilla de cierto tipo (o null). */
export function especieDe(tipo: number): Especie | null {
  for (const e of ESPECIES) if (DEFE[e].terreno.includes(tipo)) return e;
  return null;
}

// ---------------- Nidos (deterministas, como los campamentos) ----------------
export const CELDA_NIDO = 52;
export interface Nido { clave: string; x: number; y: number; especie: Especie; nivel: number }
export function nidosEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number, transitable: (x: number, y: number) => boolean): Nido[] {
  const out: Nido[] = [];
  for (let j = Math.floor(y0 / CELDA_NIDO); j <= Math.floor(y1 / CELDA_NIDO); j++)
    for (let i = Math.floor(x0 / CELDA_NIDO); i <= Math.floor(x1 / CELDA_NIDO); i++) {
      if (azar(i, j, 771) > 0.42) continue;
      const x = i * CELDA_NIDO + 8 + Math.floor(azar(i, j, 772) * (CELDA_NIDO - 16));
      const y = j * CELDA_NIDO + 8 + Math.floor(azar(i, j, 773) * (CELDA_NIDO - 16));
      const especie = especieDe(tipoEn(x, y));
      if (!especie) continue;
      let ok = true;
      for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2 && ok; dx++) ok = transitable(x + dx, y + dy);
      if (!ok) continue;
      out.push({ clave: `n${i},${j}`, x: x + 0.5, y: y + 0.5, especie, nivel: 1 + Math.floor(azar(i, j, 774) * 3) });
    }
  return out;
}
/** Huevos que tiene un nido de nivel n cuando está lleno. */
export const huevosMax = (nivel: number) => nivel;
export const REPONER_HUEVO = 10 * 60 * 1000; // ms
export const REPONER_NIDO = 8 * 60 * 1000; // ms hasta que un nido vaciado vuelve a tener bestias

/** Rareza de una bestia salvaje recién aparecida. */
export const rarezaSalvaje = (r = Math.random()) => (r < 0.04 ? 2 : r < 0.2 ? 1 : 0);

// ---------------- Establo del jugador ----------------
export type Lugar = 'criadero' | 'ejercito' | 'montura';
export interface Bestia { id: number; especie: Especie; rareza: number; nombre: string; crece: number; lugar: Lugar }
export interface Incubando { especie: Especie; t: number; total: number }
export interface Establo { lista: Bestia[]; huevos: Especie[]; incubando: Incubando[]; sigId: number; cria: number; montura: number | null }

export const INCUBAR = 90; // s
export const CRECER = 180; // s que tarda una cría en hacerse adulta
export const CRIAR = 360; // s entre huevo y huevo de una pareja del criadero
export const MAX_HUEVOS = 6;
export const COMEN = 0.4; // comida/min por bestia del establo

export const nuevoEstablo = (): Establo => ({ lista: [], huevos: [], incubando: [], sigId: 1, cria: 0, montura: null });

const NOMBRES = ['Escamas', 'Colmillo', 'Brasa', 'Trueno', 'Garra', 'Sombra', 'Ámbar', 'Roca', 'Pluma', 'Cobre', 'Niebla', 'Ceniza', 'Jade', 'Cuerno', 'Vapor', 'Óxido', 'Salvia', 'Tizón'];
export const nombreAleatorio = (r = Math.random()) => NOMBRES[Math.floor(r * NOMBRES.length)];

/** Plazas del criadero: 2 de base (el corral del castillo) + 4 por nivel de cada criadero terminado. */
export function capacidadEstablo(eco: Economia) {
  let c = 2;
  for (const b of eco.edificios) if (b.tipo === 'criadero' && activo(b)) c += (4 + plazasExtraCriaderoEra(eraDe(eco))) * b.nivel + TC.plazasExtraCriadero(eco);
  if (eco.edificios.some((b) => b.tipo === 'fosil' && activo(b))) c += 6;
  if (eco.reliquias?.includes('huevo_ambar')) c += 3;
  return c;
}
/** Huevos a la vez en la incubadora: uno por nivel de cada incubadora terminada. */
export function plazasIncubadora(eco: Economia) {
  let n = 0;
  for (const b of eco.edificios) if (b.tipo === 'incubadora' && activo(b)) n += b.nivel;
  return n;
}
export const nivelIncubadora = (eco: Economia) => Math.max(0, ...eco.edificios.filter((b) => b.tipo === 'incubadora' && activo(b)).map((b) => b.nivel));
export const tieneCriadero = (eco: Economia) => eco.edificios.some((b) => b.tipo === 'criadero' && activo(b));

/** Probabilidades [común, rara, legendaria] al eclosionar según el nivel de la incubadora. */
export function probRareza(nivelInc: number): [number, number, number] {
  const leg = 0.04 + 0.03 * nivelInc, rara = 0.16 + 0.06 * nivelInc;
  return [1 - leg - rara, rara, leg];
}
export function tirarRareza(nivelInc: number, r = Math.random()) {
  const [, rara, leg] = probRareza(nivelInc);
  return r < leg ? 2 : r < leg + rara ? 1 : 0;
}

export function nuevaBestia(est: Establo, especie: Especie, rareza: number, crece = 0): Bestia {
  const b: Bestia = { id: est.sigId++, especie, rareza, nombre: nombreAleatorio(), crece, lugar: 'criadero' };
  est.lista.push(b);
  return b;
}
export const ocupadas = (est: Establo) => est.lista.length + est.incubando.length;
export const hayPlaza = (est: Establo, eco: Economia) => ocupadas(est) < capacidadEstablo(eco);

export function incubar(est: Establo, eco: Economia, especie: Especie): string | null {
  const i = est.huevos.indexOf(especie);
  if (i < 0) return 'No tienes huevos de esa especie.';
  if (est.incubando.length >= plazasIncubadora(eco)) return 'La incubadora está llena.';
  if (!hayPlaza(est, eco)) return 'No queda sitio en el criadero para la cría.';
  est.huevos.splice(i, 1);
  est.incubando.push({ especie, t: INCUBAR, total: INCUBAR });
  return null;
}

/** Parejas adultas de la misma especie descansando en el criadero (pueden poner huevos). */
export function parejas(est: Establo): Especie[] {
  return ESPECIES.filter((e) => est.lista.filter((b) => b.especie === e && b.lugar === 'criadero' && b.crece <= 0).length >= 2);
}

export interface AvisoEstablo { texto: string; tipo: 'eclosion' | 'adulta' | 'huevo' }
/** Avanza incubación, crecimiento y cría. */
export function simularEstablo(est: Establo, eco: Economia, dt: number): AvisoEstablo[] {
  const av: AvisoEstablo[] = [];
  const nInc = nivelIncubadora(eco);
  for (const h of est.incubando) h.t -= nInc > 0 ? dt * TC.ritmoHuevos(eco) * ritmoIncubadoraEra(eraDe(eco)) * (eco.edificios.some((b) => b.tipo === 'fosil' && activo(b)) ? 1.5 : 1) : 0;
  for (const h of est.incubando.filter((x) => x.t <= 0)) {
    const r = tirarRareza(nInc);
    const b = nuevaBestia(est, h.especie, r, CRECER);
    av.push({ tipo: 'eclosion', texto: `¡Ha nacido ${r === 2 ? 'una cría LEGENDARIA' : r === 1 ? 'una cría rara' : 'una cría'} de ${DEFE[h.especie].nombre.toLowerCase()}: ${b.nombre}!` });
  }
  est.incubando = est.incubando.filter((x) => x.t > 0);
  for (const b of est.lista)
    if (b.crece > 0) {
      b.crece -= dt;
      if (b.crece <= 0) { b.crece = 0; av.push({ tipo: 'adulta', texto: `${b.nombre} (${DEFE[b.especie].nombre.toLowerCase()}) ya es adulto: puede montarse o ir al ejército` }); }
    }
  const pa = tieneCriadero(eco) ? parejas(est) : [];
  if (pa.length && est.huevos.length < MAX_HUEVOS) {
    est.cria += dt;
    if (est.cria >= CRIAR) {
      est.cria = 0;
      const e = pa[Math.floor(Math.random() * pa.length)];
      est.huevos.push(e);
      av.push({ tipo: 'huevo', texto: `Tus ${DEFE[e].plural} han puesto un huevo en el criadero` });
    }
  } else est.cria = 0;
  return av;
}

/** Montura actual (adulta) o null. */
export function montura(est: Establo): Bestia | null {
  const b = est.lista.find((x) => x.id === est.montura);
  return b && b.crece <= 0 ? b : null;
}
/** Extras del Rey por su montura (vida y ataque escalan con la rareza). */
export function extrasRey(est: Establo) {
  const b = montura(est);
  if (!b) return { vel: 1, vida: 0, ataque: 0, sinFreno: [] as number[] };
  const m = DEFE[b.especie].montura, k = MULT_RAREZA[b.rareza];
  return { vel: m.vel * (1 + 0.08 * b.rareza), vida: Math.round(m.vida * k), ataque: Math.round(m.ataque * k), sinFreno: m.sinFreno };
}
