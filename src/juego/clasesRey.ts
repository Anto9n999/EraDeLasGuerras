// v0.99.365: clases del Rey. Se eligen en la Sala de armas (edificio propio). Cada una da bonos distintos y un golpe
// especial que se carga golpeando: al llenarse, el siguiente golpe sale con forma, daño y efecto propios.
// Hay 4 clases a la vista y 3 ocultas que solo aparecen según la conciencia del Rey (conciencia.ts).
import type { Golpe, EfectoArma } from './armasGuerra';
import * as CNC from './conciencia';

export type IdClase = 'guerrero' | 'cazador' | 'arcanista' | 'caudillo' | 'paladin' | 'sombrio' | 'embaucador';
export type Bono = 'dano' | 'vida' | 'vel' | 'xp' | 'tropas' | 'oro';
export interface DefClase {
  nombre: string; desc: string; oculta?: string; bonos: Partial<Record<Bono, number>>;
  especial: { nombre: string; desc: string; golpe: Golpe; efectos: EfectoArma[]; cura?: number; color: string };
}

export const CLASES: Record<IdClase, DefClase> = {
  guerrero: { nombre: 'Guerrero', desc: 'Aguanta en primera línea: más vida y algo más de daño.', bonos: { vida: 80, dano: 0.1 },
    especial: { nombre: 'Torbellino', desc: 'gira con el arma y golpea a todos los de alrededor, aturdiéndolos', color: '#e8a050',
      golpe: { forma: 'giro', alcance: 3, min: 0, ancho: -1, mult: 2.5, cd: 0.6, empuje: 1, sonido: 'pesado' }, efectos: ['aturdir'] } },
  cazador: { nombre: 'Cazador', desc: 'Rápido y certero: corre más y sus golpes críticos llegan más a menudo.', bonos: { vel: 0.12, dano: 0.05 },
    especial: { nombre: 'Lluvia de dardos', desc: 'dispara a los seis enemigos más cercanos de delante, atravesando armaduras', color: '#9ad070',
      golpe: { forma: 'disparo', alcance: 9, min: 0, ancho: 0.2, mult: 2, cd: 0.5, empuje: 0.3, sonido: 'cuerda', max: 6 }, efectos: ['perforar', 'critico'] } },
  arcanista: { nombre: 'Arcanista', desc: 'Aprende antes que nadie: más experiencia, y su magia salta de enemigo en enemigo.', bonos: { xp: 0.15, dano: 0.05 },
    especial: { nombre: 'Estallido de éter', desc: 'una onda de éter que quema y lanza rayos a los de al lado', color: '#6ad8f0',
      golpe: { forma: 'giro', alcance: 4, min: 0, ancho: -1, mult: 2, cd: 0.7, empuje: 0.6, sonido: 'rayo' }, efectos: ['rayo', 'quemadura'] } },
  caudillo: { nombre: 'Caudillo', desc: 'Manda mejor: sus tropas pegan más fuerte y la guerra da más botín.', bonos: { tropas: 0.08, oro: 0.04 },
    especial: { nombre: 'Carga', desc: 'una embestida en línea recta que derriba a todo lo que pilla', color: '#d84a3a',
      golpe: { forma: 'lanza', alcance: 5, min: 0, ancho: 0.8, mult: 3, cd: 0.6, empuje: 2, sonido: 'pesado' }, efectos: ['retroceso'] } },
  paladin: { nombre: 'Paladín', oculta: 'Solo para un Rey de conciencia limpia (+60 o más).', desc: 'Luz y escudo: mucha vida, daño extra contra las criaturas de la noche.', bonos: { vida: 70, dano: 0.12 },
    especial: { nombre: 'Luz sagrada', desc: 'un estallido de luz que golpea a todos alrededor (más aún a las criaturas de la noche) y cura al Rey', color: '#ffe890', cura: 0.25,
      golpe: { forma: 'giro', alcance: 4, min: 0, ancho: -1, mult: 3, cd: 0.7, empuje: 0.8, sonido: 'rayo' }, efectos: ['bendito'] } },
  sombrio: { nombre: 'Rey Sombrío', oculta: 'Solo para un Rey temido (conciencia −60 o menos).', desc: 'Poder a cualquier precio: el que más daño hace, y se cura robando vida.', bonos: { dano: 0.25 },
    especial: { nombre: 'Guadaña negra', desc: 'una siega de sombra que roba la vida de cada enemigo alcanzado', color: '#8a4ac8',
      golpe: { forma: 'guadana', alcance: 3.5, min: 0.6, ancho: -0.2, mult: 3.5, cd: 0.7, empuje: -0.5, sonido: 'silbido' }, efectos: ['robo', 'sangrado'] } },
  embaucador: { nombre: 'Embaucador', oculta: 'Solo para un Rey que ha hecho mucho bien y mucho mal (conciencia entre −20 y +20, con 5 actos de cada tipo).', desc: 'Nadie sabe de qué lado está: más oro, más rapidez y venenos.', bonos: { oro: 0.1, vel: 0.08, dano: 0.05 },
    especial: { nombre: 'Nube de veneno', desc: 'un abanico de dardos envenenados que deja a los enemigos tocados', color: '#7ac850',
      golpe: { forma: 'cono', alcance: 4, min: 0, ancho: 0.4, mult: 2.2, cd: 0.5, empuje: 0.2, sonido: 'silbido' }, efectos: ['veneno', 'robo'] } },
};
export const IDS_CLASE = Object.keys(CLASES) as IdClase[];
export const VISIBLES: IdClase[] = ['guerrero', 'cazador', 'arcanista', 'caudillo'];

export interface EstadoClase { actual: IdClase | null; carga: number; maestria: Partial<Record<IdClase, number>>; cambios: number }
export const nuevo = (): EstadoClase => ({ actual: null, carga: 0, maestria: {}, cambios: 0 });
export function normalizar(e?: Partial<EstadoClase>): EstadoClase {
  const m: Partial<Record<IdClase, number>> = {};
  for (const [k, v] of Object.entries(e?.maestria ?? {})) if (k in CLASES && Number.isFinite(v)) m[k as IdClase] = Math.max(0, Math.floor(v as number));
  return { actual: e?.actual && e.actual in CLASES ? e.actual : null, carga: Math.max(0, Math.min(CARGA_MAX, Number(e?.carga) || 0)), maestria: m, cambios: Math.max(0, Math.floor(Number(e?.cambios) || 0)) };
}

/** ¿Se puede elegir esta clase con esta conciencia? */
export function abierta(id: IdClase, c: CNC.EstadoConciencia): boolean {
  if (id === 'paladin') return c.valor >= 60;
  if (id === 'sombrio') return c.valor <= -60;
  if (id === 'embaucador') return CNC.esCalculador(c);
  return true;
}
/** Golpes acertados que hacen falta para el especial. */
export const CARGA_MAX = 12;
/** Cambiar de clase: gratis la primera vez, luego cuesta más cada vez. */
export const costeCambio = (cambios: number, era: number) => cambios === 0 ? 0 : Math.round(300 * era * Math.min(4, cambios));

/** Maestría: cada golpe especial suma 1; niveles 1..5 con umbrales crecientes. */
export const UMBRAL_MAESTRIA = [0, 10, 30, 70, 150];
export function nivelMaestria(usos: number): number { let n = 1; for (let i = 1; i < UMBRAL_MAESTRIA.length; i++) if (usos >= UMBRAL_MAESTRIA[i]) n = i + 1; return n; }
/** Bono de la clase activa, con la maestría (+10 % por nivel) y la Sala de armas (valor de era). */
export function bono(e: EstadoClase, b: Bono, sala = 1): number {
  if (!e.actual) return 0; const v = CLASES[e.actual].bonos[b] ?? 0;
  return v * (1 + 0.1 * (nivelMaestria(e.maestria[e.actual] ?? 0) - 1)) * sala;
}
/** Suma carga por golpe acertado (como mucho 3 por golpe). Devuelve true si acaba de llenarse. */
export function cargar(e: EstadoClase, n: number): boolean {
  if (!e.actual || n <= 0 || e.carga >= CARGA_MAX) return false;
  e.carga = Math.min(CARGA_MAX, e.carga + Math.min(3, n)); return e.carga >= CARGA_MAX;
}
export const listo = (e: EstadoClase) => !!e.actual && e.carga >= CARGA_MAX;
/** Gasta el especial; devuelve true si sube de nivel de maestría. */
export function gastar(e: EstadoClase): boolean {
  if (!e.actual) return false; const id = e.actual, antes = nivelMaestria(e.maestria[id] ?? 0);
  e.carga = 0; e.maestria[id] = (e.maestria[id] ?? 0) + 1; return nivelMaestria(e.maestria[id]!) > antes;
}
export function elegir(e: EstadoClase, id: IdClase, c: CNC.EstadoConciencia): boolean {
  if (!abierta(id, c) || e.actual === id) return false;
  e.actual = id; e.carga = 0; e.cambios++; return true;
}
/** Si la conciencia cambia y la clase oculta deja de estar al alcance, se pierde su bono (vuelve a guerrero). */
export function revisar(e: EstadoClase, c: CNC.EstadoConciencia): IdClase | null {
  if (e.actual && !abierta(e.actual, c)) { const perdida = e.actual; e.actual = 'guerrero'; e.carga = 0; return perdida; }
  return null;
}
export function textoBonos(id: IdClase): string {
  const b = CLASES[id].bonos, t: string[] = [];
  if (b.vida) t.push(`+${b.vida} vida`); if (b.dano) t.push(`+${Math.round(b.dano * 100)} % daño`); if (b.vel) t.push(`+${Math.round(b.vel * 100)} % velocidad`);
  if (b.xp) t.push(`+${Math.round(b.xp * 100)} % experiencia`); if (b.tropas) t.push(`+${Math.round(b.tropas * 100)} % ataque de las tropas`); if (b.oro) t.push(`+${Math.round(b.oro * 100)} % oro`);
  return t.join(', ');
}
