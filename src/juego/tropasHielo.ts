/** v0.99.290: TROPAS DE TIERRA DE LA ERA POLAR (lógica pura). Se entrenan en el BASTIÓN DE LAS NIEVES, que se abre al
 *  llegar a la Era Polar (no hace falta el vuelo polar, que es solo para las tropas que vuelan). En los biomas del norte
 *  no se cansan ni las frena la nieve: pegan un 35 % más y van más rápido (como las tropas de bioma). */
import type { DefU } from './combate';
import { T, BIOMAS_POLARES } from '../mundo/mundo';

export type TipoHielo = 'lancero_glaciar' | 'hachero_escarcha' | 'tirador_ventisca' | 'guardia_aurora' | 'oso_guerra' | 'jinete_mamut';
/** Donde se mueven como en casa. */
export const TIERRA_HIELO: readonly number[] = [...BIOMAS_POLARES, T.TUNDRA, T.GLACIAR, T.TAIGA, T.MAR_HELADO, T.MONTANA_HIELO, T.ICEBERG];
type DefHielo = DefU & { hielo: true; terreno: readonly number[] };
const d = (x: Omit<DefU, 'en' | 'era'>): DefHielo => ({ ...x, en: 'bastion_nieve', era: 5, hielo: true, terreno: TIERRA_HIELO });
export const DEF_HIELO: Record<TipoHielo, DefHielo> = {
  lancero_glaciar: d({ nombre: 'Lancero del glaciar', desc: 'Infantería del norte: gorro de piel, capa blanca y lanza de punta de hielo templado. La tropa de siempre del continente helado.', vida: 130, ataque: 16, alcance: 1.3, vel: 4.4, cd: 1, coste: { comida: 80, acero: 30, oro: 60 }, entreno: 14 }),
  hachero_escarcha: d({ nombre: 'Hachero de escarcha', desc: 'Guerrero enorme con hacha de dos manos y coraza de placas heladas: rompe escudos y filas cerradas.', vida: 170, ataque: 24, alcance: 1.2, vel: 4.2, cd: 1.2, coste: { comida: 90, acero: 50, oro: 80 }, entreno: 18, fuerte: ['guardia_real', 'rodelero', 'alabardero'] }),
  tirador_ventisca: d({ nombre: 'Tirador de la ventisca', desc: 'Fusil largo con mira de latón y camuflaje blanco: dispara muy lejos sin que la ventisca le tiemble el pulso.', vida: 80, ataque: 22, alcance: 8.5, vel: 4.4, cd: 1.1, distancia: true, coste: { comida: 80, acero: 40, carbon: 20, oro: 90 }, entreno: 16, fuerte: ['jinete', 'chaman'] }),
  guardia_aurora: d({ nombre: 'Guardia de la aurora', desc: 'La élite del norte: armadura de latón y escarcha, escudo de torre con la aurora pintada. Aguanta lo que le echen.', vida: 280, ataque: 18, alcance: 1.2, vel: 3.8, cd: 1.1, coste: { comida: 100, acero: 80, eter: 20, oro: 120 }, entreno: 22 }),
  oso_guerra: d({ nombre: 'Oso blanco de guerra', desc: 'Oso de las nieves con barda de cuero y placas: carga contra lo que le señalen y despedaza a los tiradores.', vida: 420, ataque: 30, alcance: 1.2, vel: 4.8, cd: 1.2, coste: { comida: 200, acero: 30, oro: 100 }, entreno: 24, fuerte: ['arquero', 'ballestero', 'mosquetero', 'fusilero'] }),
  jinete_mamut: d({ nombre: 'Jinete de mamut', desc: 'Un mamut lanudo con silla de guerra y un lancero encima: lento, pero arrolla todo lo que tiene delante.', vida: 900, ataque: 42, alcance: 1.5, vel: 3.2, cd: 1.5, montura: true, coste: { comida: 300, acero: 80, oro: 220 }, entreno: 34, fuerte: ['triceratops', 'anquilosaurio', 'mecha'] }),
};
export const ORDEN_HIELO = Object.keys(DEF_HIELO) as TipoHielo[];
export const esHielo = (t: string): t is TipoHielo => t in DEF_HIELO;
