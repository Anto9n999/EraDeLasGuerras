// VERSIÓN 3D: los vecinos de la Era Tribal en 2D (los dibujos de siempre, vestidos de tribu).
import { persona, type Persona } from '../personas';
const base = { calza: '#7a4e34', bota: '#4e3024', cinto: '#3e2620', ojos: '#2a1c14' };
export const TRIBU: Persona[] = [
  { ...base, piel: '#c98a5c', pelo: '#2a1c14', ropa: '#a8683c', ropa2: '#7a4428', peinado: 'largo', marca: 'pintura', cuello: '#ece2c8' },
  { ...base, piel: '#a8724a', pelo: '#2a1c14', ropa: '#c89a5c', ropa2: '#8a6238', peinado: 'trenzas', ella: true, vestido: true, marca: 'pintura' },
  { ...base, piel: '#d9a477', pelo: '#8a3a1c', ropa: '#6e4630', ropa2: '#4a2c20', peinado: 'corto', barba: 'barba', capa: '#5a7a4a', complemento: 'cuernos' },
  { ...base, piel: '#c98a5c', pelo: '#5a3a22', ropa: '#b8402e', ropa2: '#7a2420', peinado: 'coleta', ella: true, vestido: true, cuello: '#ece2c8' },
  { ...base, piel: '#a8724a', pelo: '#e8e4da', ropa: '#d8c8a0', ropa2: '#a8946a', peinado: 'largo', barba: 'larga', capa: '#3f6a8a', marca: 'pintura' },
  { ...base, piel: '#d9a477', pelo: '#c8901c', ropa: '#4f7a4a', ropa2: '#2a5232', peinado: 'trenzas', ella: true, vestido: true, cuello: '#c89a5c' },
  { ...base, piel: '#a8724a', pelo: '#2a1c14', ropa: '#8a5a34', ropa2: '#5e3a24', peinado: 'calvo', barba: 'perilla', marca: 'pintura', cuello: '#ece2c8' },
  { ...base, piel: '#c98a5c', pelo: '#3a241a', ropa: '#7a4a6a', ropa2: '#52305e', peinado: 'mono', ella: true, vestido: true, marca: 'escamas', cuello: '#ece2c8' },
];
/** una fila por vecino; columnas: 4 fotogramas de frente, 4 de espaldas, 4 a la derecha y 4 a la izquierda */
export function hojaTribu(): HTMLCanvasElement { const c = document.createElement('canvas'); c.width = 512; c.height = TRIBU.length * 32; const g = c.getContext('2d')!; TRIBU.forEach((q, i) => { for (let d = 0; d < 4; d++) for (let f = 0; f < 4; f++) g.drawImage(persona(q, d, f, 2), (d * 4 + f) * 32, i * 32); }); return c; }
