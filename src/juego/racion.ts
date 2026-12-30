// v0.99.518: LO QUE COME CADA UNO, por minuto. Una sola tabla para la ciudad, las colonias, los textos y los avisos. Sin DOM.
// La comida tiene que apretar: 22 vecinos son −22. Una granja de nivel 1 con sus campos da de comer a unos 20 en la primera era.
export const COME = { vecino: 1, /** en el cuartel, sin batalla */ soldado: 0.75, /** en campaña o con la ciudad atacada: ración de guerra */ guerra: 0.45, fiera: 0.8 };
/** Comida por minuto de la tropa; `enGuerra`, cuántos de ellos van a ración de guerra. */
export const comeTropa = (soldados: number, enGuerra = 0) => { const g = Math.max(0, Math.min(soldados, enGuerra)); return (soldados - g) * COME.soldado + g * COME.guerra; };
/** «0,75», para los textos */
export const conComa = (v: number) => String(v).replace('.', ',');
