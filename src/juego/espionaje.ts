// v1.0.0-rc.5 — Espionaje (mapa mental): enviar un espía a otro reino cuesta oro y, si sale bien,
// enseña su defensa exacta, sus recursos a la vista y sus edificios durante un rato.
import type { CiudadPublica } from './vecinos';

export const COSTE_ESPIA = 150; // oro
export const COSTE_SABOTAJE = 100; // oro (el rival pierde hasta 150; lo decide el servidor)
export const ESPERA_ESPIA_MS = 5 * 60_000; // por reino espiado
export const VIGENCIA_INFORME_MS = 10 * 60_000;
export const PROB_BASE = 0.7;
export const PROB_EMBAJADA = 0.9;

export interface Informe {
  uid: string; nombre: string; hasta: number;
  defensa: number; era: number; nivel: number;
  riqueza: Record<string, number>;
  edificios: Record<string, number>; // tipo -> nº de edificios
}

/** Segundos que faltan para poder volver a espiar a ese reino (0 = ya se puede). */
export const esperaRestante = (ultimo: number | undefined, ahora: number) =>
  Math.max(0, Math.ceil(((ultimo ?? -Infinity) + ESPERA_ESPIA_MS - ahora) / 1000));

export const probabilidadEspia = (conEmbajada: boolean) => (conEmbajada ? PROB_EMBAJADA : PROB_BASE);

/** Intenta espiar: `azar` es un número en [0,1) (inyectable para las pruebas). */
export function espiar(c: CiudadPublica, conEmbajada: boolean, ahora: number, azar: number): Informe | null {
  if (azar >= probabilidadEspia(conEmbajada)) return null;
  const edificios: Record<string, number> = {};
  for (const e of c.edificios) edificios[e.t] = (edificios[e.t] ?? 0) + 1;
  return {
    uid: c.uid, nombre: c.nombre, hasta: ahora + VIGENCIA_INFORME_MS,
    defensa: c.defensa ?? 20, era: c.era ?? 1, nivel: c.nivel,
    riqueza: { ...(c.riqueza ?? {}) }, edificios,
  };
}

export const informeVigente = (i: Informe | undefined, ahora: number) => !!i && i.hasta > ahora;
