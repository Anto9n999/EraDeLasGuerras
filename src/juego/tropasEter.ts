/** v0.99.291: TROPAS DE LA ERA DEL ÉTER (lógica pura). Se entrenan en el COLEGIO DEL ÉTER: soldados que llevan el fluido
 *  azul en sus armas y armaduras (steampunk de fantasía: latón, cristal y rayos, nunca futurista). */
import type { DefU } from './combate';

export type TipoEter = 'fusilero_eter' | 'caballero_eter' | 'tejedor_eter' | 'guardia_rayo' | 'lanzarrayos' | 'jinete_grifo';
const d = (x: Omit<DefU, 'en' | 'era'>): DefU => ({ ...x, en: 'colegio_eter', era: 5 });
export const DEF_ETER: Record<TipoEter, DefU> = {
  fusilero_eter: d({ nombre: 'Fusilero de éter', desc: 'Fusil de cañón de cristal que dispara balas cargadas de éter: largo alcance y mucha puntería.', vida: 75, ataque: 20, alcance: 8.5, vel: 4.4, cd: 1.1, distancia: true, coste: { comida: 70, acero: 40, eter: 10, oro: 80 }, entreno: 15, fuerte: ['jinete', 'chaman', 'varano'] }),
  caballero_eter: d({ nombre: 'Caballero de éter', desc: 'Armadura de latón con tubos de éter que le dan fuerza: espada pesada y paso firme.', vida: 420, ataque: 22, alcance: 1.2, vel: 4, cd: 1.1, coste: { comida: 90, acero: 70, eter: 15, oro: 110 }, entreno: 20, fuerte: ['espadachin', 'alabardero'] }),
  tejedor_eter: d({ nombre: 'Tejedor de éter', desc: 'Sabio de guerra con un báculo de cristal: lanza chorros de éter que hacen muchísimo daño, pero aguanta poco.', vida: 55, ataque: 32, alcance: 6, vel: 4.2, cd: 1.5, distancia: true, coste: { comida: 60, laton: 40, eter: 25, oro: 120 }, entreno: 18, fuerte: ['mecha', 'automata', 'lanzallamas_vapor'] }),
  guardia_rayo: d({ nombre: 'Guardia del rayo', desc: 'Escudo de torre con una bobina que suelta chispas: aguanta en primera fila mientras los demás disparan.', vida: 480, ataque: 15, alcance: 1.2, vel: 3.8, cd: 1.1, coste: { comida: 90, acero: 80, cobre: 40, oro: 100 }, entreno: 20 }),
  lanzarrayos: d({ nombre: 'Lanzarrayos', desc: 'Dos artilleros con un cañón de rayos portátil sobre un trípode de latón: lento, pero rompe filas y máquinas desde lejos.', vida: 120, ataque: 38, alcance: 7, vel: 3.4, cd: 2.1, distancia: true, coste: { comida: 100, cobre: 80, laton: 60, eter: 20, oro: 150 }, entreno: 24, fuerte: ['tanque', 'mecha', 'coche_blindado'] }),
  jinete_grifo: d({ nombre: 'Jinete de grifo', desc: 'Un grifo blanco y azul con silla de latón y un lancero con gafas de vuelo: vuela por encima de ríos y murallas.', vida: 320, ataque: 26, alcance: 1.4, vel: 7, cd: 1, vuela: true, montura: true, coste: { comida: 200, laton: 60, eter: 20, oro: 220 }, entreno: 28, fuerte: ['arquero', 'ballestero', 'fusilero'] }),
};
export const ORDEN_ETER = Object.keys(DEF_ETER) as TipoEter[];
export const esEter = (t: string): t is TipoEter => t in DEF_ETER;
