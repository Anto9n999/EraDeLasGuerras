/** Un número para leer: con coma, como en español, y como mucho `dec` decimales (sin ceros de sobra). */
export const coma = (v: number, dec = 2) => String(+v.toFixed(dec)).replace('.', ',');
