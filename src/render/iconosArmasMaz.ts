/** v0.99.274: iconos de las armas de mazmorra a 32x32 con el kit de las armas buenas del juego (bisel, contorno),
 *  5 modelos por tipo; la calidad da el marco, el brillo de detrás y, en las altas, destellos. */
import * as AM from '../juego/armasMazmorra';
import { iconoArmaMaz32 } from './iconosArmas';
import { tono } from './criaturas';

const cache: Record<string, string> = {};
/** metal de la hoja cuando el color del tipo es el de los adornos */
const ACERO: Partial<Record<AM.TipoArmaMaz, string>> = { sable_pistola: '#c8ccd8', lanza_canon: '#a8aab8', latigo: '#9a7a5a', guadana: '#c8ccd8' };
const MADERA: Record<AM.TipoArmaMaz, string> = { latigo: '#5a3a1a', guadana: '#6a4424', mangual: '#5a3a1a', arpon: '#7a5a3a', ancla: '#4a3a2a', sable_pistola: '#3a2418', lanza_canon: '#5a3a22', guantelete: '#5a3a1a', chakram: '#4a2a18', baculo_aurora: '#3a2a4a' };
export function iconoArmaMaz(a: AM.ArmaMaz, tam = 40): string {
  const k = `${a.id}:${tam}`;
  if (cache[k]) return cache[k];
  const q = AM.COLOR_CALIDAD[a.calidad], metal = ACERO[a.tipo] ?? AM.TIPOS_MAZ[a.tipo].color;
  // a más calidad, el metal se tiñe un poco del color de la calidad
  const M = a.calidad >= 4 ? mezclar(metal, q, 0.35) : metal;
  const arma = iconoArmaMaz32(a.tipo, a.modelo, { M, L: tono(M, 0.45), W: MADERA[a.tipo] });
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d')!;
  g.fillStyle = '#1a1620'; g.fillRect(0, 0, 32, 32);
  const gr = g.createRadialGradient(16, 16, 2, 16, 16, 18); gr.addColorStop(0, q + (a.calidad >= 3 ? '88' : '44')); gr.addColorStop(1, q + '00'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  if (arma) g.drawImage(arma, 0, 0);
  if (a.calidad >= 4) { g.fillStyle = '#ffffff'; for (const [x, y] of [[5, 6], [26, 9], [8, 25]]) { g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y, 3, 1); } }
  g.fillStyle = q; g.fillRect(0, 0, 32, 1); g.fillRect(0, 31, 32, 1); g.fillRect(0, 0, 1, 32); g.fillRect(31, 0, 1, 32);
  g.fillStyle = q + '66'; g.fillRect(1, 1, 30, 1); g.fillRect(1, 1, 1, 30);
  const o = document.createElement('canvas'); o.width = o.height = tam; const og = o.getContext('2d')!; og.imageSmoothingEnabled = false; og.drawImage(c, 0, 0, tam, tam);
  return (cache[k] = o.toDataURL());
}
function mezclar(a: string, b: string, t: number) { const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
