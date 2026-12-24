// FIGURAS: el busto de cada pariente del Rey para el árbol genealógico. Es la misma persona de humano.ts (cara, pelo y ropa del mapa),
// recortada de hombros arriba en 25×25 píxeles: se enseña al doble justo (50×50).
import { conEscala } from './lapiz';
import { dibujarHumano, type Traje } from './humano';

export interface Pariente { clave: string; familia: string; ella: boolean; edad: number; vivo: boolean; realeza?: boolean; /** lleva corona: reinó o es la pareja del Rey */ corona?: boolean; /** los de la sangre del Rey sacan su piel y su pelo */ piel?: string; pelo?: string }
export const BUSTO = 25;
const PIEL = ['#f0c8a0', '#e0ae84', '#c98f60', '#9a6640', '#f6d6b8'], PELO = ['#5a3a22', '#2a1c18', '#c8902c', '#9a3a1c', '#7a5230', '#e0b858'], OJOS = ['#3a6ab8', '#4a8a3a', '#7a4c24', '#5a5a9a'];
const ROPA = ['#3a6ab0', '#b03a3a', '#3a8a4a', '#8a4aa0', '#c07a28', '#2a8a8a', '#6a6a86'], REAL = ['#8a2432', '#4a3088', '#1f5a8a', '#1f6a4c'];
const cifra = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
export function trajePariente(p: Pariente): Traje {
  const n = cifra(p.clave), f = cifra(p.familia), viejo = p.edad >= 60, nino = p.edad < 14, oro = '#e8b83a', h = n >>> 9;
  const ropa = p.realeza ? REAL[(n >>> 5) % REAL.length] : ROPA[f % ROPA.length], t: Traje = { piel: p.piel ?? PIEL[n % PIEL.length], pelo: viejo ? '#d8d4cc' : p.pelo ?? PELO[(n >>> 3) % PELO.length], ojos: OJOS[(n >>> 6) % OJOS.length], ella: p.ella, arma: 'ninguna', casco: 'nada', metal: p.corona ? oro : ['#7a5a3a', '#4a6a8a', '#8a4a3a', '#5a7a4a', '#b89a5a'][(n >>> 12) % 5], laton: oro, ropa, ropa2: p.realeza ? oro : '#efe4cc', cinto: p.realeza ? oro : '#5a3a22', torso: p.realeza ? (p.ella ? 'toga' : 'casaca') : 'tunica' };
  if (!nino && !p.ella) t.barba = viejo ? (h & 1 ? 'larga' : 'barba') : p.edad < 20 ? undefined : (['barba', 'perilla', 'bigote', undefined, undefined] as const)[h % 5];
  if (p.realeza && !nino) t.bufanda = '#f4efe4';
  if (p.corona) { t.casco = 'corona'; t.cresta = p.ella ? '#4ac0ea' : '#d8463a'; } else if (!p.realeza && !nino) t.casco = p.ella ? (h % 3 === 0 ? 'panuelo' : 'nada') : (['nada', 'gorra', 'nada', 'ala', 'boina'] as const)[h % 5];
  return t;
}
export function busto(p: Pariente): HTMLCanvasElement {
  const e = p.edad < 14 ? 0.76 : 0.88, t = trajePariente(p), s = conEscala(e, 3, () => dibujarHumano(t, 'reposo', 0)), c = document.createElement('canvas'); c.width = c.height = BUSTO;
  const g = c.getContext('2d', { willReadFrequently: true })!, x = Math.round(s.width / 2 + 0.6 * e * 3), y = Math.round(s.height - (1.55 + 11.15 * e) * 3); // el centro de la cara
  g.drawImage(s, 12 - x, (p.corona ? 14 : p.edad < 14 ? 14 : 12) - y);
  if (!p.vivo) { const d = g.getImageData(0, 0, BUSTO, BUSTO); for (let i = 0; i < d.data.length; i += 4) { const m = (d.data[i] * 3 + d.data[i + 1] * 5 + d.data[i + 2] * 2) / 10; d.data[i] = m * 0.86 + 26; d.data[i + 1] = m * 0.85 + 23; d.data[i + 2] = m * 0.82 + 20; } g.putImageData(d, 0, 0); }
  return c;
}
