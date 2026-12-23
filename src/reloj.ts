// EL RELOJ DEL JUEGO. En «Un jugador» el tiempo se puede parar y acelerar: la hora del juego es la de verdad más un desfase que
// crece al acelerar y mengua al pausar. En línea el desfase es siempre cero. Lo que hable con el servidor usa Date.now() a secas.
export const VELOCIDADES = [0, 1, 2, 4] as const;
let desfase = 0;
/** la hora del juego, en milisegundos */
export const ahora = () => Date.now() + desfase;
export const ponerDesfase = (ms: number) => { desfase = Number.isFinite(ms) ? ms : 0; };
export const verDesfase = () => desfase;
/** pasan `seg` segundos de verdad con el tiempo a velocidad `v` */
export const correr = (seg: number, v: number) => { desfase += seg * 1000 * (v - 1); };
/** en cuántos pasos se reparte un fotograma acelerado para que nadie atraviese paredes */
export const pasosDe = (dt: number, v: number) => (v <= 0 || dt <= 0 ? 1 : Math.min(4, Math.ceil((dt * v) / 0.05 - 1e-6)));
