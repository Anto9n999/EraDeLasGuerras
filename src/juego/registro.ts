/** v0.92: REGISTRO DEL REINO. Cuántas piezas tienes de cada especie: cada animal cazado deja su trofeo (piel, colmillo,
 *  pluma…) y cada planta recogida, una muestra. La armería (armeria.ts) y el recetario (recetario.ts) las gastan. */
export interface Registro { fauna: Record<string, number>; plantas: Record<string, number> }
export const nuevo = (): Registro => ({ fauna: {}, plantas: {} });
/** Partidas guardadas: v0.92 guardaba un 1 por especie; ahora son cantidades (el 1 vale como 1 pieza). */
export const normalizar = (r: Partial<Registro> | undefined): Registro => ({ fauna: { ...(r?.fauna ?? {}) }, plantas: { ...(r?.plantas ?? {}) } });
export const cuantas = (r: Registro, tipo: keyof Registro, id: string) => r[tipo][id] ?? 0;
/** Suma piezas. Devuelve true si es la primera de esa especie. */
export function sumar(r: Registro, tipo: keyof Registro, id: string, n = 1) { const nueva = !r[tipo][id]; r[tipo][id] = cuantas(r, tipo, id) + n; return nueva; }
export function gastar(r: Registro, tipo: keyof Registro, id: string, n: number) { if (cuantas(r, tipo, id) < n) return false; r[tipo][id] -= n; return true; }
