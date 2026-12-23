// PANTALLA DE CARGA (v0.99.414). Está en index.html, así que se ve antes de que llegue el juego. Los engranajes giran con
// una animación de «transform» (la mueve el navegador aparte): siguen girando aunque el juego esté ocupado calculando.
// Nada que se pueda pulsar se enseña mientras esté puesta: se quita cuando el juego responde de verdad, no al terminar una lista.
const el = (id: string) => document.getElementById(id);
const CONSEJOS = [
  'Pulsa C para volver con tu Rey desde cualquier sitio.',
  'Los vecinos llevan lo que recogen al almacén: ponlo cerca del trabajo.',
  'Si hay un ataque, los vecinos corren a sus casas. Protégelas con una muralla.',
  'El Árbol del Saber te dice las tres cosas que más te convienen ahora.',
  'Con la rueda del ratón te acercas y te alejas; con las teclas , y . giras la cámara.',
  'Junto al castillo pulsa E: tu Rey puede refugiarse dentro.',
  'Las cuestas naturales son la forma de subir a las mesetas.',
  'Un pueblo bien alimentado crece solo, sin prisa.',
];
let avance = 0, abierta = true;
export const cargando = () => abierta;
/** cambia el texto y la barra (0-100, nunca retrocede dentro de la misma carga) */
export function paso(texto: string, pct: number) {
  avance = Math.max(avance, pct); const t = el('cg-texto'), b = el('cg-barra');
  if (t) t.textContent = texto; if (b) b.style.transform = `scaleX(${avance / 100})`;
}
export function abrir(texto: string) {
  const c = el('cargando'); if (!c) return; abierta = true; avance = 0; c.hidden = false; c.classList.remove('fuera'); document.body.classList.add('cargando');
  const k = el('cg-consejo'); if (k) k.textContent = CONSEJOS[Math.floor(Math.random() * CONSEJOS.length)]; paso(texto, 4);
}
export function cerrar() {
  const c = el('cargando'); if (!c || !abierta) return; paso('Listo', 100); abierta = false; document.body.classList.remove('cargando'); c.classList.add('fuera');
  setTimeout(() => { if (!abierta) c.hidden = true; }, 380);
}
/** deja que el navegador pinte entre un trabajo pesado y el siguiente */
export const respiro = () => new Promise<void>((r) => { setTimeout(r, 0); });
/** Espera a que esté todo («falta» da 0) y a que el juego responda: varios fotogramas seguidos sin parones.
 *  En un equipo lento no se espera para siempre: a los «max» ms se sigue. */
export function esperar(falta: () => number, texto: string, desde: number, max = 25000): Promise<void> {
  if (/[?&]sinespera/.test(location.search)) max = Math.min(max, 900); // para las pruebas automáticas
  return new Promise((r) => {
    const t0 = performance.now(); let ant = t0, bien = 0, tope = 1;
    const mira = () => {
      const t = performance.now(), f = falta(), d = t - ant; ant = t; tope = Math.max(tope, f);
      const lento = 90 + (t - t0) / 25; // cuanto más se tarda, menos se exige
      bien = f <= 0 && d < lento ? bien + 1 : 0;
      paso(texto, desde + (97 - desde) * Math.max(1 - f / tope, 1 - Math.exp(-(t - t0) / 6000)) * (f > 0 ? 0.92 : 1));
      if (bien >= 4 || t - t0 > max) r(); else requestAnimationFrame(mira);
    };
    requestAnimationFrame(mira);
  });
}
