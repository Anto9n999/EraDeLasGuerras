/** v0.99.140: LA PROTAGONISTA TE ACOMPAÑA. Mientras sigues una historia, su protagonista camina junto al Rey por el mapa
 *  y comenta lo que pasa (al llegar al sitio del capítulo, al vencer una oleada, si el Rey está herido, al empezar un
 *  capítulo nuevo y, de vez en cuando, cosas suyas). No pelea ni se la puede herir: es compañía (se puede quitar en
 *  Opciones). Lógica pura: seguimiento y elección de frases. */
import type { IdHist } from './historias';

export type Evento = 'charla' | 'llegar' | 'ola' | 'herido' | 'capitulo' | 'horda' | 'noche';
export interface Frases { charla: string[]; llegar: string; ola: string; herido: string; capitulo: string; horda: string; noche: string }

export const FRASES: Record<IdHist, Frases> = {
  marfil: { charla: ['En Marfil aprendí a montar antes que a andar.', 'Mi lanza se llama Promesa. No preguntes por qué.', 'Corvan y yo jugábamos a las guerras en el patio. Él siempre quería ser el rey.', 'Tus soldados marchan bien. Los míos cantaban más.', 'Huele a lluvia. Buen día para cabalgar.', 'Algún día te enseñaré la Torre Blanca al amanecer.'],
    llegar: 'Aquí es. Mantén la formación y no me pierdas de vista.', ola: '¡Eso es! ¡Por Marfil!', herido: '¡Atrás, que te cubro! No te mueras ahora.', capitulo: 'Seguimos. Aún queda camino.', horda: 'Viene una horda. Ojalá tuviera mi caballo.', noche: 'Las noches en la Torre eran más frías que esta.' },
  escudo: { charla: ['El escudo protege. Lo demás es ruido.', 'Hace años que no duermo sin la armadura puesta.', 'La Orden me enseñó a obedecer. Tú me estás enseñando a elegir.', 'Ese camino tiene buena vista para una emboscada. Atento.', 'No soy de muchas palabras. Ya lo habrás notado.', 'Tus guardias sujetan mal la lanza. Luego les enseño.'],
    llegar: 'Hemos llegado. Escudos arriba.', ola: 'Uno menos. Sigue.', herido: 'Detrás de mí. Ahora.', capitulo: 'Lo que toca ahora no será fácil. Nada lo es.', horda: 'Horda a la vista. Formad el muro.', noche: 'De noche monto guardia. Duerme tú.' },
  jade: { charla: ['Los cerezos de Jade florecen dos veces si se les canta.', 'Mira esa hierba: cura la tos. La gente pisa medicinas sin saberlo.', '¿Has comido? Comes poco para ser rey.', 'El abad dice que la paciencia es una flor. Yo creo que es una raíz.', 'Me gusta tu reino. Huele a pan.', 'Cuando todo esto acabe, plantaré un jardín en tu castillo.'],
    llegar: 'Aquí es. Respira hondo antes de entrar.', ola: 'Que nadie más tenga que morir hoy…', herido: '¡Quieto! Déjame verte esa herida.', capitulo: 'Un paso más. Paso a paso se cruza el monte.', horda: 'Vienen muchos… protege a la gente.', noche: 'Las estrellas de aquí son las mismas que las de Jade. Qué raro.' },
  sal: { charla: ['El viento viene del mar. Mañana lloverá.', 'En el faro contaba barcos para no dormirme.', 'La sal buena cruje entre los dedos. La mala se pega.', 'Tienes cara de no haber visto nunca una ballena.', 'Mi padre decía que el mar no perdona, pero olvida rápido.', 'Echo de menos el ruido de las olas. Aquí todo calla.'],
    llegar: 'Hemos llegado. Ojo con la marea… bueno, con lo que sea.', ola: '¡Al agua con ellos!', herido: '¡Agárrate a mí, que no te lleva la corriente!', capitulo: 'Rumbo fijo. Sigamos.', horda: 'Tormenta a la vista. Y no de las de agua.', noche: 'Si fuera mi faro, ya estaría encendido.' },
  vapor: { charla: ['Ese molino pierde un treinta por ciento de fuerza. Lo arreglaría en una tarde.', '¿Sabes cuánto pesa una caldera? Yo sí. Demasiado.', 'Tengo una idea para una máquina que pela patatas. Y otra que dispara.', 'Me encanta el olor a carbón. No se lo digas a nadie.', 'La República cree que inventar es peligroso. Lo peligroso es no hacerlo.', 'Tus herreros son buenos. Tus ingenieros… tenemos que hablar.'],
    llegar: 'Aquí es. Si algo explota, no he sido yo.', ola: '¡Ja! ¡Presión al máximo!', herido: '¡Eh! ¡Que te estás quedando sin vapor!', capitulo: 'Siguiente pieza del mecanismo.', horda: 'Vienen muchos. Ojalá hubiera traído mi cañón.', noche: 'De noche se oyen mejor las calderas. Ronronean.' },
  ambar: { charla: ['Todo tiene un precio. Hasta el silencio.', 'Ese mercader nos ha mirado dos veces. Nos ha tasado.', 'En la Liga, una sonrisa vale más que una espada. Y cuesta menos.', 'Mi padre me enseñó a leer cuentas antes que cuentos.', 'Cuando recupere mi nombre, invitaré yo. Prometido.', 'Tu reino gasta demasiado en piedra y poco en buen vino.'],
    llegar: 'Hemos llegado. Déjame hablar a mí primero.', ola: 'Bien. Eso no nos costó nada.', herido: '¡No te arruines ahora, que me debes mucho!', capitulo: 'El siguiente movimiento. Pensemos bien la jugada.', horda: 'Una horda. Malo para el negocio.', noche: 'De noche se cierran los mejores tratos.' },
  ceniza: { charla: ['En Campo Negro nadie mira al cielo. Aquí sí. Me gusta.', 'Mi padre come primero. Siempre. Yo comeré la última.', 'El fuego no es malo. Lo malo es quién lo enciende.', 'Tus tierras son muy verdes. Casi duelen a la vista.', 'Si algún día me ves rugir como Gharr, dame un bofetón.', 'Los míos me esperan. Y yo no sé si sé ser lo que esperan.'],
    llegar: 'Aquí. En silencio. Como la ceniza.', ola: '¡Arded!', herido: '¡No caigas! ¡Levanta, maldita sea!', capitulo: 'Ni un paso atrás.', horda: 'Viene una horda. Mejor. Tengo ganas de pelear.', noche: 'La noche es de los que huyen. Esta noche, no.' },
  laton: { charla: ['Tic… tac. Perdona, a veces late fuerte.', 'Mira cómo gira esa rueda. Es bonito, ¿no?', 'Nunca había caminado tanto sin cadenas. Las piernas no se lo creen.', 'En la fundición nos numeraban. Yo era el 4407.', 'Si me oxido con la lluvia, avísame.', 'Tus obreros sonríen. Allí nadie sonreía.'],
    llegar: 'Hemos llegado. Tic… tac… estoy nerviosa.', ola: '¡Clanc! Así suena la libertad.', herido: '¡Tu corazón no es de latón! ¡Cuidado!', capitulo: 'Siguiente engranaje.', horda: 'Muchos pasos. Demasiados pasos.', noche: 'De noche se me oye más el corazón. Perdona.' },
  brea: { charla: ['En la Familia, un favor se paga dos veces.', 'Tus caminos están limpios. Qué raro. Qué agradable.', 'Mi padre tosía negro. Yo no pienso toser.', 'No me mires así: sé usar un cuchillo de mesa para algo más que comer.', 'Los barones me odian. Es buena señal.', 'Huele a pino. En casa todo huele a brea.'],
    llegar: 'Hemos llegado. Si alguien pregunta, venimos a hacer negocios.', ola: 'Bonito trabajo. Limpio.', herido: '¡No me hagas buscar otro socio!', capitulo: 'Siguiente asunto. Que no nos esperen.', horda: 'Una horda. Peores cosas he visto en una cena familiar.', noche: 'La noche es de la Familia. Quédate cerca.' },
  eter: { charla: ['El éter canta si lo escuchas. Casi nadie lo escucha.', 'Tienes un aura… marrón. No es un insulto. O sí.', 'El Cónclave me busca. Lo noto como un picor en la nuca.', 'Ese árbol tiene trescientos años. Me lo acaba de decir.', 'Mi primer hechizo fue encender una vela. Quemé la biblioteca.', 'No duermo mucho. Los sueños hablan demasiado.'],
    llegar: 'Aquí. El velo es fino en este sitio.', ola: '¡Disipado!', herido: '¡Tu luz se apaga! ¡Aguanta!', capitulo: 'Las estrellas se mueven. Nosotros también.', horda: 'Siento muchas mentes furiosas acercándose.', noche: 'De noche el éter brilla. ¿No lo ves? Qué pena.' },
  tormenta: { charla: ['Tierra firme. No me acostumbro.', 'Esa nube trae granizo. Hazme caso.', 'Un almirante sin barco es un loro con galones.', 'No te debo nada. Aún.', 'Vharos tiene miedo al trueno. Yo lo llevo en la sangre.', 'Si tus barcos son la mitad de buenos que tus caminos, ganaremos.'],
    llegar: 'Llegamos. ¡Todos a sus puestos!', ola: '¡Por la borda!', herido: '¡Hombre al agua! ¡Arriba, rey!', capitulo: 'Nuevo rumbo. Viento de popa.', horda: 'Abordaje a la vista. Ya era hora.', noche: 'Navegar de noche es fácil. Lo difícil es volver.' },
  legion: { charla: ['Paso firme. Uno, dos. Perdona, costumbre.', 'La Legión me enseñó a matar. Contigo aprendo a vivir.', 'Tus tropas se cansan pronto. Más marchas.', 'Mi centuria eran ochenta. Quedo yo.', 'No me gustan las ceremonias. Me gustan las raciones.', 'Si el Tribuno Varro aparece, déjamelo a mí.'],
    llegar: 'Posición alcanzada. Ordena.', ola: 'Línea rota. ¡Avanzad!', herido: '¡Formación de tortuga! ¡Cúbrete!', capitulo: 'Nueva orden. Se cumple.', horda: 'Contacto. Muchos. Prepara la línea.', noche: 'Primera guardia para mí. Ya me lo agradecerás.' },
  draconis: { charla: ['Mi padre podría quemar este bosque con un suspiro.', 'Tienes la piel blanda. ¿No te da frío?', 'En Draconia los huevos se cuidan como coronas.', 'No me mires las escamas. O mira, pero no lo digas.', 'Los dragones no lloran. Los saurios… a veces.', 'Tu reino es pequeño. Me gusta. Se puede abarcar.'],
    llegar: 'Aquí. Siento el calor de la guerra.', ola: '¡Que ardan las escamas enemigas!', herido: '¡No te dejaré morir! ¡Aún no!', capitulo: 'Mi padre no se detendrá. Nosotros tampoco.', horda: 'Huelo sangre fría en el aire. Viene una horda.', noche: 'Los saurios vemos bien de noche. Tú agárrate a mí.' },
  corona: { charla: ['Cada paso que damos, el Gran Reloj lo cuenta.', '¿Qué hora es? No me lo digas. Odio saberlo.', 'Mi madre construía relojes que daban la hora de los sueños.', 'En palacio todo era puntual. Aquí todo es… vivo.', 'Me gusta cómo suena tu reino. Desordenado.', 'La llave pesa más de lo que parece.'],
    llegar: 'Hemos llegado justo a tiempo. Como siempre.', ola: '¡Se les acabó la cuerda!', herido: '¡Tu tiempo no se acaba aquí!', capitulo: 'Tic. Siguiente hora.', horda: 'Viene una horda. Llegan antes de tiempo.', noche: 'Medianoche. Mi padre da cuerda al reloj a esta hora.' },
};

/** Segundos entre frases: las de charla, mucho más espaciadas; los avisos (herido, horda…) tienen su propia espera. */
export const ESPERA_CHARLA = 150, ESPERA_EVENTO = 25, DURA = 5;
/** Casillas detrás del Rey a las que camina; y a partir de cuántas la protagonista «aparece» a su lado (viajes, barco…). */
export const DETRAS = 1.3, SALTO = 14;

export interface Companera { x: number; y: number; dir: number; moviendo: boolean; paso: number; texto: string | null; hasta: number; tCharla: number; tEvento: number; ultima: number }
export const nueva = (x: number, y: number): Companera => ({ x, y, dir: 0, moviendo: false, paso: 0, texto: null, hasta: 0, tCharla: 30, tEvento: 0, ultima: -1 });

/** Camina hacia un punto detrás del Rey (según hacia dónde mira). Si se queda muy lejos, aparece a su lado. */
export function seguir(c: Companera, rx: number, ry: number, rdir: number, vel: number, dt: number, pisable: (x: number, y: number) => boolean = () => true) {
  const [ox, oy] = rdir === 0 ? [-0.9, -DETRAS] : rdir === 1 ? [0.9, DETRAS] : rdir === 2 ? [-DETRAS, 0.4] : [DETRAS, 0.4];
  let tx = rx + ox, ty = ry + oy;
  if (!pisable(tx, ty)) { tx = rx - ox * 0.3; ty = ry - oy * 0.3; if (!pisable(tx, ty)) { tx = rx; ty = ry + 0.3; } }
  const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
  if (d > SALTO) { c.x = tx; c.y = ty; c.moviendo = false; return; }
  if (d < 0.25) { c.moviendo = false; return; }
  const v = Math.min(d, vel * (d > 3 ? 1.6 : 1) * dt);
  c.x += (dx / d) * v; c.y += (dy / d) * v; c.moviendo = true; c.paso += v;
  c.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1;
}

/** Intenta decir algo. Devuelve la frase dicha (o null si aún le toca callar). `azar` en [0,1). */
export function decir(c: Companera, id: IdHist, ev: Evento, ahora: number, azar = Math.random()): string | null {
  const f = FRASES[id]; if (!f) return null;
  if (ev === 'charla') {
    if (c.tCharla > 0 || c.hasta > ahora) return null;
    let i = Math.floor(azar * f.charla.length); if (i === c.ultima) i = (i + 1) % f.charla.length;
    c.ultima = i; c.tCharla = ESPERA_CHARLA; return poner(c, f.charla[i], ahora);
  }
  if (c.tEvento > 0 && ev !== 'capitulo') return null;
  c.tEvento = ESPERA_EVENTO; c.tCharla = Math.max(c.tCharla, 40);
  return poner(c, f[ev], ahora);
}
/** Una pista de ayuda en el bocadillo (sin respetar las esperas). */
export const pista = (c: Companera, t: string, ahora: number) => poner(c, t, ahora);
function poner(c: Companera, t: string, ahora: number) { c.texto = t; c.hasta = ahora + DURA; return t; }
/** Pasa el tiempo de las esperas y borra el bocadillo caducado. */
export function tick(c: Companera, dt: number, ahora: number) {
  c.tCharla = Math.max(0, c.tCharla - dt); c.tEvento = Math.max(0, c.tEvento - dt);
  if (c.texto && c.hasta <= ahora) c.texto = null;
}
