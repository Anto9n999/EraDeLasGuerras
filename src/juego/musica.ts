/** Qué pieza suena y cuánto se descansa entre una y otra. Sin DOM (lo usa audio.ts). */
/** Piezas tranquilas, de lo sencillo (arpa y flauta) a lo orquestal según avanza la era (1-5). Suenan igual en la ciudad que de paseo: así no se corta al salir. */
export const CALMA_ERA: string[][] = [
  ['calma-arpa-sola.mp3', 'calma-arpa.mp3', 'calma-flauta.mp3', 'calma-flores.ogg', 'calma-llanura.mp3', 'calma-cuerdas.ogg'],
  ['calma-flauta.mp3', 'calma-arpa.mp3', 'calma-llanura.mp3', 'calma-pueblo.mp3', 'calma-aria.ogg', 'calma-margarita.mp3', 'calma-flores.ogg'],
  ['calma-margarita.mp3', 'calma-aria.ogg', 'calma-nomeolvides.mp3', 'calma-espera.ogg', 'calma-llanura.mp3', 'calma-hierbagatera.ogg'],
  ['calma-junio.ogg', 'calma-preludio.ogg', 'calma-nomeolvides.mp3', 'calma-piano.mp3', 'calma-espera.ogg', 'calma-hierbagatera.ogg'],
  ['calma-preludio.ogg', 'calma-aria.ogg', 'calma-junio.ogg', 'calma-piano.mp3', 'calma-llanura.mp3', 'calma-hierbagatera.ogg'],
];
/** de noche, lo más suave: piano y arpa */
export const NOCHE = ['calma-nomeolvides.mp3', 'calma-margarita.mp3', 'calma-hierbagatera.ogg', 'calma-arpa-sola.mp3'];
/** cuánto suena cada archivo de fuerte (LUFS, medido): se igualan todos */
export const FUERTE: Record<string, number> = {
  'mercado.mp3': -8.6, 'cosecha.mp3': -11.6, 'old-tower-inn.mp3': -13.4, 'mar.mp3': -13.7, 'batalla.mp3': -13.9, 'eter.mp3': -14.1, 'vapor.mp3': -14.2, 'festin.mp3': -14.5, 'noche.mp3': -15.1, 'fiesta.mp3': -15.1, 'minstrel-dance.mp3': -16.7, 'lamento.mp3': -17, 'bards-tale.mp3': -17.2, 'corte.mp3': -25.2, 'exploracion.mp3': -22.5,
  'calma-arpa-sola.mp3': -15.7, 'calma-flauta.mp3': -26.2, 'calma-flores.ogg': -21.4, 'calma-cuerdas.ogg': -19.2, 'calma-aria.ogg': -22.9, 'calma-margarita.mp3': -21.3, 'calma-junio.ogg': -17.9, 'calma-hierbagatera.ogg': -19, 'calma-preludio.ogg': -25.1, 'calma-espera.ogg': -19.1,
  'calma-arpa.mp3': -21.5, 'calma-llanura.mp3': -19.8, 'calma-nomeolvides.mp3': -20.1, 'calma-piano.mp3': -20.6, 'calma-pueblo.mp3': -20.1,
};
/** por cuánto se multiplica cada archivo para que todos suenen igual (la de combate, algo por debajo) */
export const ganancia = (n: string) => 10 ** (((n === 'batalla.mp3' ? -23 : -21) - (FUERTE[n] ?? -20)) / 20);
/** la siguiente pieza: ninguna de las últimas que han sonado */
export function elegir(lista: readonly string[], ultimas: readonly string[], azar = Math.random()): string {
  const evita = new Set(ultimas.slice(-Math.min(3, lista.length - 1))), l = lista.filter((n) => !evita.has(n));
  return (l.length ? l : lista)[Math.floor(azar * (l.length || lista.length))];
}
/** segundos sin música entre pieza y pieza: que se oiga el campo */
export const descanso = (batalla: boolean, azar = Math.random()) => (batalla ? 14 + azar * 12 : 45 + azar * 55);
/** las piezas que este aparato sabe leer (los iPhone antiguos, solo .mp3) */
export const legibles = (l: readonly string[], ogg: boolean) => { const q = ogg ? l : l.filter((n) => !n.endsWith('.ogg')); return q.length ? q : l; };
