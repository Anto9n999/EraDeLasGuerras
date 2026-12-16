/** v0.99.99: AMPLIAR HACIA LOS LADOS: la granja puede tener un establo pegado (+25 % de comida) y la herrería una fragua
 *  (cuenta como medio nivel más de armas). Se paga una vez, sin esperas. */
export type TipoAnexo = 'granja' | 'herreria';
export interface Anexo { nombre: string; icono: string; coste: Record<string, number>; mult: number; desc: string }
export const ANEXOS: Record<TipoAnexo, Anexo> = {
  granja: { nombre: 'Establo anexo', icono: '🐄', coste: { madera: 60, piedra: 40 }, mult: 1.25, desc: 'Un establo pegado a la granja: +25 % de comida.' },
  herreria: { nombre: 'Fragua anexa', icono: '🔥', coste: { hierro: 40, piedra: 30 }, mult: 1.5, desc: 'Una fragua pegada a la herrería: sus niveles valen un 50 % más para el ataque del ejército.' },
};
export const tieneAnexo = (tipo: string, anexo?: boolean) => !!anexo && tipo in ANEXOS;
/** Multiplicador de producción de la granja (la herrería no produce recursos). */
export const multProd = (tipo: string, anexo?: boolean) => (tipo === 'granja' && anexo ? ANEXOS.granja.mult : 1);
/** Niveles que cuenta una herrería para el ataque. */
export const nivelArmas = (nivel: number, anexo?: boolean) => nivel * (anexo ? ANEXOS.herreria.mult : 1);
