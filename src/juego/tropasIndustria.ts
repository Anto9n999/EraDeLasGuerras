/** v0.99.292: TROPAS DE LA ERA INDUSTRIAL (lógica pura). Se entrenan en el FUERTE DE LADRILLO: la infantería de las
 *  fábricas (fusiles con bayoneta, ametralladoras de vapor, morteros, húsares), con uniformes de casaca y latón. */
import type { DefU } from './combate';

export type TipoIndustria = 'infante_linea' | 'tirador_elite' | 'ametrallador' | 'coracero_acero' | 'morteristas' | 'husar';
const d = (x: Omit<DefU, 'en' | 'era'>): DefU => ({ ...x, en: 'fuerte_ladrillo', era: 4 });
export const DEF_INDUSTRIA: Record<TipoIndustria, DefU> = {
  infante_linea: d({ nombre: 'Infante de línea', desc: 'Casaca azul, chacó con penacho y fusil con bayoneta: dispara a media distancia y aguanta el cuerpo a cuerpo.', vida: 85, ataque: 14, alcance: 5, vel: 4.4, cd: 1.1, distancia: true, coste: { comida: 60, hierro: 40, oro: 50 }, entreno: 12, fuerte: ['jinete', 'raptor'] }),
  tirador_elite: d({ nombre: 'Tirador de élite', desc: 'Fusil largo con mira telescópica de latón: dispara desde muy lejos y apunta a los jefes, pero cuerpo a cuerpo no vale nada.', vida: 50, ataque: 26, alcance: 10, vel: 4.2, cd: 2, distancia: true, coste: { comida: 60, acero: 30, laton: 20, oro: 90 }, entreno: 16, fuerte: ['chaman', 'jefe'] }),
  ametrallador: d({ nombre: 'Ametrallador de vapor', desc: 'Ametralladora de cañones giratorios movida por una calderita a la espalda: muchos disparos flojos muy seguidos; barre a los enemigos pequeños.', vida: 90, ataque: 7, alcance: 5.5, vel: 3.8, cd: 0.45, distancia: true, coste: { comida: 70, hierro: 60, carbon: 30, oro: 80 }, entreno: 16, fuerte: ['saqueador', 'raptor', 'hondero', 'lanzador'] }),
  coracero_acero: d({ nombre: 'Coracero de acero', desc: 'Coraza de acero pulido y sable de caballería: la tropa de choque de la era de las fábricas.', vida: 180, ataque: 18, alcance: 1.2, vel: 4.6, cd: 1, coste: { comida: 80, acero: 60, oro: 80 }, entreno: 18, fuerte: ['mosquetero', 'arcabucero', 'fusilero'] }),
  morteristas: d({ nombre: 'Pelotón de morteros', desc: 'Dos artilleros con un mortero de bronce: bombas que caen desde arriba, por encima de murallas y empalizadas. Muy lento.', vida: 100, ataque: 34, alcance: 9, vel: 3.2, cd: 2.6, distancia: true, coste: { comida: 80, hierro: 80, carbon: 40, oro: 120 }, entreno: 22, fuerte: ['triceratops', 'anquilosaurio'] }),
  husar: d({ nombre: 'Húsar de carabina', desc: 'Caballería ligera con dormán de alamares y carabina corta: el más rápido de los que van por tierra; descubre al enemigo y hostiga.', vida: 70, ataque: 10, alcance: 4, vel: 7.5, cd: 0.9, distancia: true, coste: { hierro: 50, carbon: 20, oro: 60 }, entreno: 12, fuerte: ['lanzador'] }),
};
export const ORDEN_INDUSTRIA = Object.keys(DEF_INDUSTRIA) as TipoIndustria[];
