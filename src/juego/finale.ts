// v0.99.41: el final de la partida. CORONACIÓN: con el castillo al nivel máximo, una maravilla y tres clanes caídos el
// soberano se corona Emperador. Eso despierta al REY SAURIO, que marcha contra la ciudad con todas sus tribus en un
// ASEDIO FINAL de 3 fases (vanguardia de todos los clanes → colosos y bestias de guerra → el propio Rey Saurio con
// su guardia). Si el Rey Saurio llega a la ciudad, el asedio fracasa y se puede reintentar. Si cae: VICTORIA, con
// pantalla de estadísticas. Después se puede seguir jugando. Lógica pura (sin DOM).
import type { TipoU } from './combate';

export const NIVEL_FINAL = 15, CLANES_FINAL = 3, MARAVILLAS_FINAL = 1, ERA_FINAL = 5;
export const MARAVILLAS = ['fosil', 'coloso', 'reloj', 'faro'] as const;

export interface FotoFinal { era: number; nivelCastillo: number; maravillas: number; clanesCaidos: number }
export interface Requisito { texto: string; hecho: boolean; prog: string }
export function requisitos(f: FotoFinal): Requisito[] {
  return [
    { texto: 'Llega a la Era del Éter', hecho: f.era >= ERA_FINAL, prog: `era ${f.era}/${ERA_FINAL}` },
    { texto: `Castillo al nivel máximo (${NIVEL_FINAL})`, hecho: f.nivelCastillo >= NIVEL_FINAL, prog: `nivel ${f.nivelCastillo}/${NIVEL_FINAL}` },
    { texto: 'Construye una maravilla en tu ciudad', hecho: f.maravillas >= MARAVILLAS_FINAL, prog: `${f.maravillas}/${MARAVILLAS_FINAL}` },
    { texto: `Arrasa las fortalezas de ${CLANES_FINAL} clanes`, hecho: f.clanesCaidos >= CLANES_FINAL, prog: `${f.clanesCaidos}/${CLANES_FINAL}` },
  ];
}
export const puedeCoronarse = (f: FotoFinal) => requisitos(f).every((r) => r.hecho);

/** Una tropa del asedio. papel = índice en HO.PAPELES (se combina con un clan para tener su variante). */
export interface Tropa { tipo: TipoU; n: number; mult: number; papel?: number; rey?: boolean }
export interface Fase { nombre: string; texto: string; tropas: Tropa[] }
export const FASES: Fase[] = [
  { nombre: 'La vanguardia de las tribus', texto: 'Guerreros de todos los clanes a la vez, con sus escaladores.',
    tropas: [{ tipo: 'saqueador', n: 10, mult: 2.2, papel: 0 }, { tipo: 'lanzador', n: 6, mult: 2.2, papel: 1 }, { tipo: 'raptor', n: 5, mult: 2.2, papel: 2 }, { tipo: 'saqueador', n: 4, mult: 2.2, papel: 3 }, { tipo: 'bruto', n: 4, mult: 2.2, papel: 4 }, { tipo: 'chaman', n: 3, mult: 2.2, papel: 5 }] },
  { nombre: 'Los colosos', texto: 'Bestias de guerra y colosos que derriban murallas.',
    tropas: [{ tipo: 'bruto', n: 5, mult: 2.6, papel: 8 }, { tipo: 'triceratops', n: 3, mult: 3 }, { tipo: 'trex', n: 2, mult: 2.5 }, { tipo: 'wyvern', n: 3, mult: 2.5 }, { tipo: 'pterodactilo', n: 4, mult: 2.5 }] },
  { nombre: 'El Rey Saurio', texto: 'El propio Rey Saurio, con su guardia de caudillos y un dragón ancestral.',
    tropas: [{ tipo: 'jefe', n: 1, mult: 45, rey: true }, { tipo: 'jefe', n: 4, mult: 3, papel: 9 }, { tipo: 'dragon_ancestral', n: 1, mult: 2 }, { tipo: 'chaman', n: 4, mult: 2.5, papel: 5 }] },
];
/** Pausa entre fases (s): para recolocar tropas y reparar. */
export const PAUSA_S = 25;
export const totalTropas = (f: number) => FASES[f]?.tropas.reduce((a, t) => a + t.n, 0) ?? 0;

export interface EstadoFinal {
  coronado: number | null;
  asedio: { fase: number; espera: number; lanzada: boolean; /** los que han saqueado y se han ido en esta fase, y cuántas veces se ha repetido */ saqueos?: number; repetida?: number } | null;
  victoria: number | null;
  intentos: number;
}
export const nuevo = (): EstadoFinal => ({ coronado: null, asedio: null, victoria: null, intentos: 0 });
export const normalizar = (e?: Partial<EstadoFinal>): EstadoFinal => {
  const r = { ...nuevo(), ...(e ?? {}) };
  if (r.asedio && !(r.asedio.fase >= 0 && r.asedio.fase < FASES.length)) r.asedio = null;
  return r;
};

export function coronar(e: EstadoFinal, f: FotoFinal, ahora: number): boolean {
  if (e.coronado || !puedeCoronarse(f)) return false;
  e.coronado = ahora; return true;
}
export function motivoNoAsedio(e: EstadoFinal): string | null {
  if (!e.coronado) return 'Primero tienes que coronarte';
  if (e.asedio) return 'El asedio ya ha empezado';
  return null;
}
/** Empieza el asedio: la fase 0 sale enseguida. */
export function empezar(e: EstadoFinal): boolean {
  if (motivoNoAsedio(e)) return false;
  e.asedio = { fase: 0, espera: 0, lanzada: false }; e.intentos++; return true;
}
export type Suceso = { t: 'fase'; fase: number } | { t: 'victoria' } | { t: 'repite' } | { t: 'fracaso' } | null;
/** Más de este trozo de la fase saqueando la ciudad = no la has defendido (C007): se repite una vez y, si vuelve a pasar, el asedio fracasa. */
export const SAQUEO_MAX = 0.3;
/** salidos = los que han saqueado y se han ido desde la última vez. vivos = enemigos del asedio que quedan en el campo. Al recibir 'fase', main saca las tropas y llama a lanzar(). */
export function tick(e: EstadoFinal, vivos: number, dt: number, ahora: number, salidos = 0): Suceso {
  const a = e.asedio; if (!a) return null;
  if (!a.lanzada) { a.espera -= dt; if (a.espera <= 0) return { t: 'fase', fase: a.fase }; return null; }
  a.saqueos = (a.saqueos ?? 0) + salidos;
  if (vivos > 0) return null;
  if (a.saqueos > totalTropas(a.fase) * SAQUEO_MAX) {
    if (a.repetida) { e.asedio = null; return { t: 'fracaso' }; }
    a.repetida = 1; a.saqueos = 0; a.espera = PAUSA_S; a.lanzada = false; return { t: 'repite' };
  }
  if (a.fase >= FASES.length - 1) { e.asedio = null; if (!e.victoria) e.victoria = ahora; return { t: 'victoria' }; }
  a.fase++; a.repetida = 0; a.espera = PAUSA_S; a.lanzada = false; return null;
}
export function lanzar(e: EstadoFinal): void { if (e.asedio) { e.asedio.lanzada = true; e.asedio.saqueos = 0; } }
/** El Rey Saurio llegó a la ciudad: el asedio fracasa. */
export function fracasar(e: EstadoFinal): void { e.asedio = null; }

export const PREMIO_VICTORIA = { oro: 20000, esquirlas: 10 };
export function duracion(ms: number): string {
  const min = Math.max(0, Math.floor(ms / 60000)), h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} h ${m} min` : `${m} min`;
}
