// FIGURAS: la gente de las escenas del castillo (nobles, damas, consejeros, criados, villanos), con los colores de la casa que visita.
// Es la misma persona de humano.ts, así que ya anda, respira y se arrodilla o cae con sus poses.
import { figuraHumana, figuraReySaurio } from './indice';
import { HUMANOS } from './tropas';
import type { Traje } from './humano';

const PIEL = ['#f0c8a0', '#e0ae84', '#c98f60', '#9a6640', '#f6d6b8'], PELO = ['#5a3a22', '#2a1c18', '#c8902c', '#9a3a1c', '#8a8480', '#7a5230'], OJOS = ['#3a6ab8', '#4a7a3a', '#6a4424', '#5a5a8a'];
const cifra = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
export type Papel = 'dama' | 'noble' | 'villano' | 'consejero' | 'guardia' | 'criado' | 'monstruo';
export function trajeCorte(id: string, asp: Papel, casa: { techo: string; techoL: string; muro: string; adorno: string }, color?: string): Traje {
  const n = cifra(id), piel = PIEL[n % 5], pelo = PELO[(n >> 3) % 6], ojos = OJOS[(n >> 6) % 4], cara = { piel, pelo, ojos }, oro = casa.adorno;
  switch (asp) {
    case 'dama': return { ...cara, ella: true, casco: 'nada', metal: oro, torso: 'toga', ropa: color ?? casa.techoL, ropa2: oro, laton: oro, cinto: oro, bufanda: '#f4efe4', arma: 'ninguna' };
    case 'noble': return { ...cara, barba: (['perilla', 'bigote', 'barba', undefined] as const)[(n >> 9) % 4], casco: (['boina', 'tricornio', 'ala'] as const)[(n >> 11) % 3], metal: oro, cresta: '#f4efe4', torso: 'casaca', ropa: color ?? casa.techo, ropa2: oro, laton: oro, calza: '#e8e0d0', bota: '#2a2024', capa: casa.techoL, hombreras: oro, arma: 'ninguna' };
    case 'consejero': return { ...cara, pelo: '#d8d4cc', barba: 'larga', casco: 'gorra', metal: '#4a4a58', torso: 'toga', ropa: color ?? '#5a5a6e', ropa2: oro, laton: oro, cinto: oro, arma: 'vara', hoja: oro, luz: '#fff0b0' };
    case 'villano': return { ...cara, pelo: '#1c1618', ojos: '#d83a2a', barba: 'perilla', casco: 'ala', metal: '#1e1418', cresta: '#b82a24', torso: 'casaca', ropa: color ?? '#4a1a22', ropa2: '#b82a24', laton: '#b89a5a', calza: '#2a2024', bota: '#1a1216', capa: '#1e1418', arma: 'florete' };
    case 'criado': return { ...cara, ella: !!((n >> 9) & 1), casco: (n >> 10) & 1 ? 'panuelo' : 'nada', metal: '#e8dcc0', torso: 'tunica', ropa: color ?? '#8a5a34', ropa2: '#efe4cc', cinto: '#efe4cc', calza: '#5a4632', arma: 'ninguna' };
    default: return HUMANOS.guardia_real!;
  }
}
/** el dibujo base (con sus poses) de un personaje de la escena */
export const cortesano = (id: string, asp: Papel, casa: { techo: string; techoL: string; muro: string; adorno: string }, color?: string): HTMLCanvasElement => (asp === 'monstruo' ? figuraReySaurio() : figuraHumana(trajeCorte(id, asp, casa, color)))[0];
