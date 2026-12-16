// v0.56b: SUMINISTROS. El ejército del Rey lleva provisiones: fuera de tu territorio (y lejos de tus puestos avanzados)
// se gastan poco a poco; sin provisiones las tropas pegan más flojo. Dentro de casa (o en un puesto) se reponen, y
// reponerlas cuesta comida del almacén (nada sale de la nada). Sin DOM.
interface Punto { x: number; y: number }

/** s que duran las provisiones completas lejos de casa. */
export const DURA = 300;
/** s para reponerlas del todo en casa. */
export const REPONE = 20;
/** Comida por soldado para llenar las provisiones del todo. */
export const COMIDA_SOLDADO = 2;
/** Por debajo de esto empiezan a pasar hambre. */
export const ESCASEZ = 0.3;
/** Distancia a un puesto avanzado para reabastecerse. */
export const DIST_PUESTO = 6;

/** ¿El Rey (y su ejército) está donde puede reabastecerse? */
export const abastecido = (rey: Punto, ciudad: Punto & { radio: number }, puestos: Punto[]) =>
  Math.hypot(rey.x - ciudad.x, rey.y - ciudad.y) <= ciudad.radio + 2 || puestos.some((p) => Math.hypot(p.x - rey.x, p.y - rey.y) <= DIST_PUESTO);

/** Avanza las provisiones (0-1). Devuelve el nuevo valor y la comida gastada. */
export function actualizar(s: number, dt: number, enCasa: boolean, soldados: number, comida: number): { s: number; gasto: number } {
  if (soldados <= 0) return { s: 1, gasto: 0 }; // sin tropas no hay nada que abastecer
  if (!enCasa) return { s: Math.max(0, s - dt / DURA), gasto: 0 };
  const coste1 = soldados * COMIDA_SOLDADO; // comida por llenar de 0 a 1
  const sube = Math.min(1 - s, dt / REPONE, Math.max(0, comida) / coste1);
  return { s: s + sube, gasto: sube * coste1 };
}
/** Multiplicador de daño: 1 con provisiones; baja hasta 0,6 sin nada. */
export const factorSuministro = (s = 1) => (s >= ESCASEZ ? 1 : 0.6 + (0.4 * Math.max(0, s)) / ESCASEZ);
