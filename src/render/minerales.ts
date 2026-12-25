// Los minerales en los paneles: el dibujo es de objetos/minerales.ts; aquí, la etiqueta <img> a su medida exacta.
import { imgPieza } from './objetos/indice';

/** <img> del mineral para los paneles y las frases */
export const imgMineral = (id: string, tam: 32 | 48 | 64 | 96 = 32) => imgPieza('min_' + id, tam).replace('style="', 'style="vertical-align:middle;');
