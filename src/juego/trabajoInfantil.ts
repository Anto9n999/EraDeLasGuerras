/** v0.99.186: TRABAJO INFANTIL (mapa mental): permitirlo da más mano de obra HOY (parte de los niños trabaja), pero
 *  mañana hay menos titulados (dejan la escuela), la gente está más triste y los otros reinos te miran mal.
 *  Prohibirlo cuesta brazos ahora. Se cambia en el panel de Estudios. Módulo puro. */
export const NINOS = 0.22, TRABAJAN = 0.6, EDU_MULT = 0.35, ANIMO = -4, FAMA_MIN = 0.5, FAMA_SUELO = -30;
/** Trabajadores extra si está permitido. */
export const extra = (poblacion: number, permitido: boolean, ninos = poblacion * NINOS) => (permitido ? Math.round(ninos * TRABAJAN) : 0);
/** Ritmo de formación de titulados (los niños que trabajan no estudian). */
export const factorEstudios = (permitido: boolean) => (permitido ? EDU_MULT : 1);
/** Relación con un reino tras dt segundos con el trabajo infantil permitido (baja hasta un suelo). */
export const fama = (rel: number, dtSeg: number, permitido: boolean) => (permitido && rel > FAMA_SUELO ? Math.max(FAMA_SUELO, rel - (dtSeg / 60) * FAMA_MIN) : rel);
