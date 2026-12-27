/**
 * MODERACIÓN DE NOMBRES DE USUARIO (v0.96, petición del usuario): nadie puede llamarse con insultos, palabrotas,
 * referencias nazis, racistas, sexuales u homófobas. Si un nombre ofensivo llega a la base de datos (cuentas viejas,
 * trampas), un disparador lo cambia por «Rey» + un número (en Era de las Guerras); luego el jugador
 * puede elegir otro, pero también se comprueba.
 *
 * Cómo se detecta (lo mismo en el navegador, en el servidor y en SQL: supabase/colecpulpo_nombres.sql):
 *  1. minúsculas, sin tildes («á» → «a», «ñ» → «n»);
 *  2. «leetspeak» deshecho: 0→o 1→i 3→e 4→a 5→s 7→t 8→b @→a $→s !→i |→l;
 *  3. fuera todo lo que no sea una letra (espacios, puntos, guiones: «h i t l e r» cuenta);
 *  4. se quitan las palabras normales que contienen una raíz (computadora, disputa, Maricarmen…);
 *  5. ofensivo si contiene una RAÍZ tal cual o con las letras repetidas juntadas («niiigga» → «niga»).
 */

/** Raíces prohibidas (ya normalizadas). Las que llevan letras dobles se buscan sin juntar y juntadas. */
export const RAICES_OFENSIVAS: readonly string[] = [
  // odio, nazismo, racismo
  'hitler', 'hitla', 'nazi', 'fuhrer', 'fuerer', 'holocaust', 'kkk', 'kukluxklan', 'siegheil', 'heilhitler',
  'nigga', 'niga', 'nigger', 'niger', 'nigha', 'niggh', 'nigah', 'niggu', 'nibba', 'negrata', 'negrodemierda', 'sudaca', 'terrorist', 'yihad', 'jihad',
  'chink', 'kike', 'wetback', 'beaner', 'spick', 'coon', 'gypsyscum', 'moromierda', 'panchito', 'gitanodemierda', 'whitepower',
  'whitepride', 'wpww', 'genocid', 'exterminar', 'alqaeda', 'binladen', 'mussolini', 'stalin', 'pinochet', 'franquist',
  // suicidio y autolesiones
  'suicid', 'suicide', 'killyourself', 'killurself', 'killyoself', 'kys', 'kms', 'matate', 'mateteya', 'muerete', 'ahorcate',
  'cortate', 'tiratedeunpuente', 'selfharm', 'autolesion', 'cutyourself', 'hangyourself', 'deadass', 'wanttodie', 'quieromorir',
  // homofobia y similares
  'maricon', 'marica', 'mariquita', 'mariposon', 'faggot', 'fagot', 'fagg', 'fagh', 'fags', 'bujarra', 'travelo', 'tranny', 'dyke', 'bollera', 'tortillera',
  'sarasa', 'sodomit', 'nohomo', 'homofob', 'transfob',
  // sexuales
  'puta', 'puto', 'pvta', 'prostitut', 'zorra', 'whore', 'slut', 'porn', 'xxx', 'pedofil', 'pedophil', 'pederast',
  'violador', 'violar', 'violacion', 'rapist', 'follar', 'folla', 'chupamela', 'mamada', 'pussy', 'polla', 'verga',
  'cunt', 'orgasm', 'tetas', 'boobs', 'ojete', 'pene', 'penis', 'dick', 'cock', 'semen', 'sexo', 'sexy', 'hentai', 'onlyfans',
  'milf', 'nude', 'desnud', 'chocho', 'pajero', 'pajillero', 'masturb', 'cachond', 'perra', 'puton', 'furcia', 'ramera',
  // insultos y palabrotas
  'bitch', 'biatch', 'bitx', 'bech', 'beach', 'mierda', 'merda', 'shit', 'fuck', 'fvck', 'fvuck', 'fukyou', 'fukin', 'fuuk', 'phuck', 'fck', 'fcuk', 'fucc',
  'motherf', 'cabron', 'dumbass', 'fatass', 'jackass', 'asswipe', 'cocksuck', 'wanker', 'twat', 'prick', 'damn', 'gtfo', 'stfu',
  'mamon', 'pendejo', 'culero', 'cojon', 'carajo', 'chinga', 'mamaguevo', 'conchetumadre', 'concha tu madre', 'hijodeperra',
  'tumadre', 'zorrupia', 'cerdo asqueroso', 'mongol', 'sidoso', 'cancerig',
  'gilipolla', 'gilipola', 'imbecil', 'idiota', 'subnormal', 'retrasad', 'mongolo', 'estupid', 'malparid', 'hijoputa',
  'hdp', 'joder', 'jodete', 'capullo', 'bastard', 'asshole', 'ashole', 'dickhead', 'retard',
];

/**
 * ODIO CONTRA UN GRUPO (v1.0): un nombre es ofensivo si junta un GRUPO con una palabra de ODIO o muerte, aunque cada
 * una por separado sea normal («gays» o «muerte» solos están permitidos; «muerteagays», «killgays», «gayshit» no).
 */
export const GRUPOS: readonly string[] = ['gay', 'homo', 'lesbi', 'trans', 'bisex', 'lgtb', 'lgbt', 'negro', 'black', 'judio', 'jew', 'moro', 'musulman', 'muslim', 'gitano', 'mujer', 'women', 'feminist', 'inmigra', 'chino', 'latino', 'mexican', 'arab'];
export const ODIO: readonly string[] = ['muer', 'mata', 'mate', 'kill', 'die', 'dead', 'death', 'odio', 'hate', 'asco', 'enferm', 'shit', 'mierda', 'basura', 'trash', 'fuera', 'out', 'quemar', 'burn', 'exterm', 'gas', 'fuck', 'scum', 'escoria', 'plaga', 'apestan', 'sucio', 'dirty', 'kys'];

/** Palabras normales que contienen una raíz: se borran antes de buscar (para no castigar «computadora»). */
export const PALABRAS_PERMITIDAS: readonly string[] = [
  'comput', 'diput', 'disput', 'reput', 'imput', 'amput', 'deput', 'sputnik', 'caput',
  'maricarmen', 'maricel', 'maricruz', 'mariconcha', 'nigeria', 'shitake', 'shiitake', 'scunthorpe',
  'bechamel', 'becher', 'follaje', 'vergar', 'therapist', 'pollack', 'apollo',
  'dickens', 'peneloppe', 'penelope', 'peneira', 'cocktail', 'cockatoo', 'peacock', 'hancock', 'perrault', 'perrari', 'damnation',
  'transporte', 'transform', 'transatlant', 'transparen', 'homogen', 'homologa', 'homero', 'homer', 'blackpool', 'blackjack',
  'mongolia', 'isistan', 'kysuca', 'mateo', 'materia', 'matematic', 'matei', 'dieg', 'diet', 'soldier', 'outer', 'gasolin',
  'gaspar', 'aplasta', 'mujeriego', 'negroni', 'chinoise', 'kikeriki', 'scoon', 'raccoon', 'tycoon', 'cocoon', 'prickly',
  'killer', 'skill', 'kills', 'semental', 'hitchcock', 'cocker', 'dickson',
];

const DE = 'áàâäãåéèêëíìîïóòôöõúùûüñç0134578@$!|';
const A = 'aaaaaaeeeeiiiiooooouuuunc' + 'oieastbasil';

/** Minúsculas, sin tildes ni leetspeak y solo letras. */
export function normalizarNombre(nombre: string): string {
  let s = nombre.toLowerCase();
  let out = '';
  for (const ch of s) {
    const i = DE.indexOf(ch);
    out += i >= 0 ? A[i] : ch;
  }
  s = out.replace(/[^a-z]/g, '');
  return s;
}

/** ¿Es ofensivo este nombre? */
export function nombreOfensivo(nombre: string): boolean {
  let s = normalizarNombre(nombre);
  for (const p of PALABRAS_PERMITIDAS) s = s.split(p.replace(/[^a-z]/g, '')).join('');
  const junto = s.replace(/(.)\1+/g, '$1');
  const raiz = RAICES_OFENSIVAS.some((r) => {
    const x = normalizarNombre(r);
    return s.includes(x) || (!/(.)\1/.test(x) && junto.includes(x));
  });
  return raiz || (GRUPOS.some((g) => s.includes(normalizarNombre(g))) && ODIO.some((o) => s.includes(normalizarNombre(o))));
}

/** Nombre de sustitución: «Rey» + un número de 4–6 cifras. */
export const nombreSustituto = (azar: () => number = Math.random) => `Rey ${Math.floor(1000 + azar() * 999000)}`;

/**
 * DÓNDE SE FILTRA (usuario, 27-12-2026): solo en el Mundial, donde juega gente desconocida. En Un jugador y en las salas
 * privadas con amigos vale cualquier nombre (un amigo suyo se llama Folla de verdad). Lo enciende y apaga
 * `usarMundoCompartido` (nube.ts), a la vez que el resto del mundo compartido.
 */
let filtrar = true;
export function usarFiltroNombres(si: boolean) { filtrar = si; }
/** ¿Hay que rechazar u ocultar este nombre (o mensaje) en el modo en el que se está jugando? */
export const nombreVetado = (nombre: string) => filtrar && nombreOfensivo(nombre);

/** Número fijo de 4-5 cifras para un id: el mismo jugador lleva siempre el mismo sustituto. */
export function numeroDe(id: string): number { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0; return 1000 + (Math.abs(h) % 99000); }
/** El nombre de la cuenta tal y como se ve en este modo: la cuenta admite cualquiera, pero el Mundial enseña «Rey» + número. */
export const nombreVisible = (nombre: string, uid: string) => (nombreVetado(nombre) ? `Rey ${numeroDe(uid)}` : nombre);
