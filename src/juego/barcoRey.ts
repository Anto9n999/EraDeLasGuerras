// El BARCO DEL REY tiene casco propio (C002): en el mar los cañonazos van al casco, no a la vida del Rey.
// Si el casco llega a 0, el Rey naufraga: vuelve a su puerto vivo, pero con parte de la gente de a bordo perdida (C011).
export interface Casco { vida: number; max: number }
const VIDA_ERA = [0, 800, 1500, 3000, 5000, 8000];
export const vidaCasco = (era: number, gaviota = false) => VIDA_ERA[Math.max(1, Math.min(5, Math.round(era)))] * (gaviota ? 1.25 : 1);
/** Con cuánto casco queda el barco al sacarlo del agua tras naufragar, y lo que se repara cada segundo en puerto (y en un puerto avanzado). */
export const TRAS_NAUFRAGIO = 0.35, REPARA_PUERTO = 0.01, REPARA_AVANZADO = 0.02;
/** Fracción del casco a la que se avisa al jugador. */
export const AVISO_CASCO = 0.35;
/** Una de cada cuatro tropas de a bordo se pierde al naufragar (o si el Rey muere en el mar). */
export const SE_PIERDE = 0.25;
export const ahogados = (aBordo: number) => Math.floor(aBordo * SE_PIERDE);
/** El casco de siempre con el tamaño de la era actual: se guarda la fracción (0-1), así al subir de era no aparece roto. */
export const casco = (fraccion: number | undefined, era: number, gaviota = false): Casco => { const max = vidaCasco(era, gaviota); return { vida: Math.max(0, Math.min(1, Number.isFinite(fraccion) ? fraccion! : 1)) * max, max }; };
/** Reparto de los cañones enemigos: a cada barco le toca un blanco de la flota (el 0 es el del Rey) y lo prefiere si está a tiro. */
export const blancoDe = (idEnemigo: number, barcos: number) => ((idEnemigo % (barcos + 1)) + barcos + 1) % (barcos + 1);
export const PREFIERE = 8;
