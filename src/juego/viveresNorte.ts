/** v0.99.251 (petición del usuario): la COMIDA en las colonias del norte (Z4).
 *  En la nieve no se cultiva nada: los víveres llegan de tus otras tierras (envíos desde la capital) o se sacan de la
 *  propia zona: CAZA (Casa de caza: los cazadores mueren a menudo si no llevan buenas armas), GANADO polar (Corral de
 *  bueyes almizcleros) y, solo en lo más al norte, un Invernadero de plantas MEDICINALES (lo único que crece allí).
 *  El AGUA sale de los pozos o de derretir nieve con el calor de la caldera. Sin víveres o sin agua, los colonos
 *  pasan hambre y se mueren poco a poco. Módulo puro: main.ts lo engancha al Concejo de cada colonia. */

export const COME = 0.02; // víveres por colono y segundo (20 colonos: 24 por minuto)
export const TOPE_VIV = 1500;
export const HAMBRE_S = 150; // cada cuánto muere un colono con hambre o sed
export const ENVIO = 200; // víveres por envío desde la capital
export const FLETE = 80; // oro del flete si no hay tren polar

export const COSTE_CAZA = { madera: 400, piedra: 200, oro: 300 };
export const CICLO_CAZA = 90;
export const CARNE = 14; // víveres por cazador y salida
/** Armas de los cazadores: sin buenas armas las bestias del hielo los matan a menudo. */
export const ARMAS_CAZA = [
  { nombre: 'Lanzas de hueso', muere: 0.25, carne: 1, coste: null },
  { nombre: 'Lanzas de acero y arcos', muere: 0.12, carne: 1.2, coste: { hierro: 200, madera: 150, oro: 250 } },
  { nombre: 'Rifles de caza', muere: 0.05, carne: 1.5, coste: { acero: 150, carbon: 100, oro: 450 } },
  { nombre: 'Arpones de vapor', muere: 0.02, carne: 1.8, coste: { laton: 150, acero: 100, oro: 700 } },
] as const;
export const MAX_CAZADORES = 6;

export const COSTE_CORRAL = { madera: 500, piedra: 150, oro: 400 };
export const COSTE_BUEY = { oro: 180 };
export const MAX_BUEYES = 8;
export const LECHE = 0.05; // víveres por buey y segundo (8 bueyes: 24 por minuto = 20 colonos)

export const COSTE_POZO = { piedra: 300, hierro: 80, oro: 150 };
export const COSTE_INVERNADERO = { madera: 300, piedra: 200, oro: 500 };
export const CICLO_MEDICINA = 150, TOPE_MEDICINA = 10;

export interface Viveres {
  viv: number; hambre: number;
  caza?: boolean; arma?: number; cazadores?: number; tCaza?: number;
  corral?: boolean; bueyes?: number;
  pozo?: boolean;
  invernadero?: boolean; medicinas?: number; tMed?: number;
}
export const nuevos = (): Viveres => ({ viv: 600, hambre: 0 });
export const normalizar = (v?: Partial<Viveres> | null): Viveres => ({ ...nuevos(), ...(v ?? {}) });

/** Solo en lo más al norte de la Z4 crecen las plantas medicinales (tier 4 del hielo). */
export const zonaMedicinal = (tierHielo: number) => tierHielo >= 4;
/** ¿Tienen agua? De los pozos, o derritiendo nieve con el calor de la caldera. */
export const tieneAgua = (v: Viveres, calor: number) => !!v.pozo || calor > 0;
/** Saldo de víveres por segundo (positivo: sobra). */
export const saldo = (v: Viveres, colonos: number) => (v.bueyes ?? 0) * LECHE - colonos * COME;

export interface Paso { muertosHambre: number; cazados: number; muertosCaza: number; salvados: number; carne: number; medicina: number; sinAgua: boolean }
/** Avanza `dt` segundos. `colonos` = los que hay. Devuelve lo que ha pasado (main resta los muertos de la población). */
export function paso(v: Viveres, colonos: number, calor: number, dt: number, medicinal: boolean, azar: () => number = Math.random): Paso {
  const r: Paso = { muertosHambre: 0, cazados: 0, muertosCaza: 0, salvados: 0, carne: 0, medicina: 0, sinAgua: false };
  // ganado y consumo
  v.viv = Math.max(0, Math.min(TOPE_VIV, v.viv + saldo(v, colonos) * dt));
  // caza
  const nc = Math.min(v.cazadores ?? 0, colonos);
  if (v.caza && nc > 0) {
    v.tCaza = (v.tCaza ?? 0) + dt;
    if (v.tCaza >= CICLO_CAZA) {
      v.tCaza = 0;
      const a = ARMAS_CAZA[Math.min(ARMAS_CAZA.length - 1, v.arma ?? 0)];
      let vivos = 0;
      for (let i = 0; i < nc; i++) {
        if (azar() < a.muere) { if ((v.medicinas ?? 0) > 0) { v.medicinas!--; r.salvados++; vivos++; } else r.muertosCaza++; }
        else vivos++;
      }
      r.carne = Math.round(vivos * CARNE * a.carne); r.cazados = vivos;
      v.viv = Math.min(TOPE_VIV, v.viv + r.carne);
      v.cazadores = Math.max(0, (v.cazadores ?? 0) - r.muertosCaza);
    }
  }
  // plantas medicinales (solo en lo más al norte)
  if (v.invernadero && medicinal && (v.medicinas ?? 0) < TOPE_MEDICINA) {
    v.tMed = (v.tMed ?? 0) + dt;
    if (v.tMed >= CICLO_MEDICINA) { v.tMed = 0; v.medicinas = (v.medicinas ?? 0) + 1; r.medicina = 1; }
  }
  // hambre y sed
  r.sinAgua = !tieneAgua(v, calor);
  if (colonos > 0 && (v.viv <= 0 || r.sinAgua)) {
    v.hambre += dt;
    if (v.hambre >= HAMBRE_S) { v.hambre = 0; r.muertosHambre = 1; }
  } else v.hambre = 0;
  return r;
}
/** Envío desde la capital: gasta comida de tus tierras (y oro de flete sin tren polar). Devuelve el coste. */
export const costeEnvio = (tren: boolean) => ({ comida: ENVIO, ...(tren ? {} : { oro: FLETE }) });
export const minutosQueDuran = (v: Viveres, colonos: number) => { const s = -saldo(v, colonos); return s <= 0 ? Infinity : v.viv / s / 60; };
