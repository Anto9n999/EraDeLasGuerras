// v0.99.155 — TREN POLAR (premio del 2.º reino del norte rendido). El tren normal no funciona en el norte (la vía se
// hiela y la caldera se apaga): el tren polar es una locomotora «Mamut de vapor» con caldera de petróleo de dinosaurio
// que une TUS COLONIAS del norte entre sí y con las puertas de los reinos helados. Cada colonia hace de estación.
// Vagones: mercancías (recoge solo lo que sacan las colonias), cisterna (petróleo), colonos (las colonias sacan más),
// blindado (escolta contra las fieras que asaltan la vía), artillado (fuego de cobertura al llegar) y tropas (el Rey se
// lleva más soldados). Como el tren del sur: más peso para la potencia = más lento, y si se pasa no arranca.
// Lógica pura.
import type { Coste } from './economia';
import type { IdMat, Materiales } from './confin';

export type TipoVagonPolar = 'mercancias' | 'cisterna' | 'colonos' | 'blindado' | 'artillado' | 'tropas';
export interface DefVagonPolar { nombre: string; desc: string; peso: number; coste: Coste; mat: Materiales }
export const VAGONES_POLARES: Record<TipoVagonPolar, DefVagonPolar> = {
  mercancias: { nombre: 'Vagón de mercancías polar', desc: 'Caja cerrada con calefacción: en cada viaje recoge lo que han sacado tus colonias (hasta 20 materiales por vagón) y te lo trae solo.', peso: 1, coste: { madera: 200, hierro: 120 }, mat: { petroleo: 1 } },
  cisterna: { nombre: 'Cisterna de petróleo', desc: 'Si tienes la colonia de los Clanes del Mamut, cada viaje trae 2 de petróleo de dinosaurio más.', peso: 1.3, coste: { hierro: 200, carbon: 80 }, mat: { petroleo: 2 } },
  colonos: { nombre: 'Coche de colonos', desc: 'Lleva gente a las colonias: cada coche las hace sacar materiales un 25 % más deprisa (hasta 3 coches).', peso: 0.7, coste: { madera: 200, comida: 300, oro: 200 }, mat: { lana_mamut: 2 } },
  blindado: { nombre: 'Vagón blindado polar', desc: 'Planchas y aspilleras: las fieras y bandidos del hielo asaltan mucho menos el tren y casi nunca se llevan nada.', peso: 2.2, coste: { hierro: 300, acero: 100 }, mat: { petroleo: 1 } },
  artillado: { nombre: 'Vagón artillado', desc: 'Torreta de cañones de vapor: cuando el Rey llega en tren, barre a los enemigos cercanos (fuego de cobertura) y ayuda a rechazar asaltos.', peso: 1.8, coste: { hierro: 250, acero: 120, carbon: 100 }, mat: { petroleo: 2 } },
  tropas: { nombre: 'Vagón de tropas calefactado', desc: 'Bancos y estufa: el Rey se lleva a las tropas de más lejos (+4 casillas por vagón) y el viaje gasta menos carbón.', peso: 0.9, coste: { madera: 160, hierro: 80, oro: 80 }, mat: {} },
};
export const ORDEN_VAGONES_POLARES = Object.keys(VAGONES_POLARES) as TipoVagonPolar[];

/** La locomotora: hay que construirla una vez. */
export const LOCO_POLAR = { nombre: 'Mamut de vapor', desc: 'Locomotora polar con caldera de petróleo de dinosaurio, quitanieves en el morro y ruedas con clavos: la única que funciona en el norte.', potencia: 9, t0: 240 };
export const COSTE_LOCO_POLAR = { rec: { hierro: 600, acero: 200, carbon: 300, oro: 1200 } as Coste, mat: { petroleo: 6 } as Materiales };
export const MAX_VAGONES_POLARES = 8;

export interface EstadoTrenPolar { /** ya tienes la locomotora */ loco: boolean; vagones: TipoVagonPolar[]; /** ms del próximo viaje de recogida */ prox: number }
export const nuevoTrenPolar = (): EstadoTrenPolar => ({ loco: false, vagones: [], prox: 0 });
export function normalizarTrenPolar(t?: Partial<EstadoTrenPolar> | null): EstadoTrenPolar {
  return { loco: !!t?.loco, vagones: (t?.vagones ?? []).filter((v) => v in VAGONES_POLARES).slice(0, MAX_VAGONES_POLARES), prox: typeof t?.prox === 'number' ? t.prox : 0 };
}

const cuenta = (t: EstadoTrenPolar, v: TipoVagonPolar) => t.vagones.filter((x) => x === v).length;
export const pesoPolar = (t: EstadoTrenPolar) => t.vagones.reduce((a, v) => a + VAGONES_POLARES[v].peso, 0);
export const ratioPolar = (t: EstadoTrenPolar) => pesoPolar(t) / LOCO_POLAR.potencia;
/** 1 = vacío, 0 = no arranca (igual que el tren del sur). */
export const velPolar = (t: EstadoTrenPolar) => { const r = ratioPolar(t); return r >= 1 ? 0 : 1 - r * r; };
export const arrancaPolar = (t: EstadoTrenPolar) => t.loco && velPolar(t) > 0;
/** Segundos entre viajes de recogida por las colonias (Infinity si no arranca). */
export const cicloPolar = (t: EstadoTrenPolar) => (arrancaPolar(t) ? Math.round(LOCO_POLAR.t0 / velPolar(t)) : Infinity);

/** Multiplicador de lo que sacan las colonias (coches de colonos). */
export const multColonias = (t: EstadoTrenPolar | undefined) => (t?.loco ? 1 + 0.25 * Math.min(3, cuenta(t, 'colonos')) : 1);
/** Materiales que caben en un viaje de recogida. */
export const capacidad = (t: EstadoTrenPolar) => 20 * cuenta(t, 'mercancias');
/** Petróleo extra por viaje (cisternas), sólo con la colonia del mamut. */
export const petroleoViaje = (t: EstadoTrenPolar, hayMamut: boolean) => (hayMamut ? 2 * cuenta(t, 'cisterna') : 0);
/** Casillas alrededor del Rey de las que se suben tropas. */
export const radioTropasPolar = (t: EstadoTrenPolar) => 12 + 4 * Math.min(4, cuenta(t, 'tropas'));
/** Carbón de un viaje del Rey de `d` casillas (la caldera polar gasta más que la del sur). */
export const carbonViaje = (t: EstadoTrenPolar, d: number) => Math.max(5, Math.ceil((d / 30) * Math.max(0.4, 1 - 0.15 * cuenta(t, 'tropas'))));
/** Daño del fuego de cobertura a cada enemigo cerca de donde llega el Rey. */
export const fuegoCobertura = (t: EstadoTrenPolar) => 260 * Math.min(3, cuenta(t, 'artillado'));
export const RADIO_COBERTURA = 10;

/** Llena el tren con lo de las colonias, por turnos (un poco de cada una), hasta la capacidad. Saca de `almacenes`. */
export function recoger(almacenes: Materiales[], cap: number): Materiales {
  const out: Materiales = {};
  let quedan = cap, algo = true;
  while (quedan > 0 && algo) {
    algo = false;
    for (const a of almacenes) for (const k of Object.keys(a) as IdMat[]) {
      if (quedan <= 0) break;
      if ((a[k] ?? 0) <= 0) continue;
      a[k] = a[k]! - 1; out[k] = (out[k] ?? 0) + 1; quedan--; algo = true;
    }
  }
  for (const a of almacenes) for (const k of Object.keys(a) as IdMat[]) if (!a[k]) delete a[k];
  return out;
}

/** Asaltos de fieras y bandidos del hielo a la vía (como los bandidos del tren del sur). */
export function riesgoPolar(t: EstadoTrenPolar): number {
  const ricos = cuenta(t, 'mercancias') + cuenta(t, 'cisterna');
  if (!ricos) return 0;
  return Math.min(0.5, 0.1 + 0.05 * ricos) / Math.pow(3, cuenta(t, 'blindado'));
}
export const PERDIDA_POLAR = 0.5;
export function asaltoPolar(t: EstadoTrenPolar, tirada: number, tiradaDefensa: number): 'nada' | 'rechazado' | 'robado' {
  if (tirada >= riesgoPolar(t)) return 'nada';
  return tiradaDefensa < Math.min(0.95, 0.2 + 0.3 * cuenta(t, 'blindado') + 0.2 * cuenta(t, 'artillado')) ? 'rechazado' : 'robado';
}
/** Lo que te devuelven al desenganchar (la mitad de los recursos; el material polar no se recupera). */
export function devolucionPolar(v: TipoVagonPolar): Coste {
  const out: Coste = {};
  for (const [r, q] of Object.entries(VAGONES_POLARES[v].coste)) (out as Record<string, number>)[r] = Math.floor((q as number) / 2);
  return out;
}
