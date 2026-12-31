// v0.99.246: IA CON CABEZA (pedido del usuario; en lugar de una red neuronal, que habría que entrenar, sería imprevisible
// y pesaría con cientos de unidades). Dos partes, ambas sin entrenar y baratas:
//  (1) DECISIONES POR PUNTUACIÓN («utility AI»): cada unidad puntúa a sus posibles objetivos y elige el mejor
//      (tu ejército protege al Rey y remata heridos; los rápidos del enemigo rodean y van a por tus tiradores…),
//      los heridos se retiran, los tiradores no se dejan pegar y nadie persigue a lo loco.
//  (2) ENEMIGOS QUE APRENDEN DE TI: una MEMORIA con medias que se van olvidando poco a poco (como un jugador que se fija
//      en tus costumbres). Si usas muchos tiradores traen escuderos y rastreadores; si defiendes siempre un lado, atacan
//      por el más flojo; si tu Rey va siempre delante, van a por él. Al llegar la horda te avisan de lo que han aprendido.

/** Lo que los enemigos recuerdan de ti (0 = nada, 1 = siempre). Se guarda con el combate. */
export interface Memoria {
  /** parte de tu ejército que pelea a distancia */ distancia: number;
  /** parte que va montada (jinetes, raptores, dinosaurios) */ caballeria: number;
  /** parte que son máquinas de guerra */ maquinas: number;
  /** cuánto pelea tu Rey en primera línea */ reyDelante: number;
  /** derrotas de las hordas por cada lado (N, E, S, O), que se van olvidando */ fallos: [number, number, number, number];
  /** lado por el que llegó la última horda y si consiguió saquear */ ultimoLado?: number; saqueo?: boolean;
  /** hordas que han visto tu ejército */ vistas: number;
  /** v0.99.248: cuánto confías en las torres (torres por cada enemigo de la horda, de 0 a 1) */ torres?: number;
}
export const nuevaMemoria = (): Memoria => ({ distancia: 0, caballeria: 0, maquinas: 0, reyDelante: 0, fallos: [0, 0, 0, 0], vistas: 0 });
/** Cuánto pesa lo último que ven frente a lo que recordaban (media que se olvida). */
export const APRENDE = 0.3;
/** A partir de aquí una costumbre «se nota» y cambian de plan. */
export const UMBRAL = 0.35;

export interface Tropa { distancia: boolean; montada: boolean; maquina: boolean }
/** Al salir una horda, miran tu ejército y lo apuntan. */
export function observarEjercito(m: Memoria, tropas: Tropa[]) {
  if (!tropas.length) return;
  const n = tropas.length, f = (k: keyof Tropa) => tropas.filter((t) => t[k]).length / n;
  m.distancia += (f('distancia') - m.distancia) * APRENDE;
  m.caballeria += (f('montada') - m.caballeria) * APRENDE;
  m.maquinas += (f('maquina') - m.maquinas) * APRENDE;
  m.vistas++;
}
/** v0.99.248: al salir, cuentan tus torres frente a su tamaño. */
export function observarTorres(m: Memoria, torres: number, tamHorda: number) { const v = Math.min(1, torres / Math.max(1, tamHorda)); m.torres = (m.torres ?? 0) + (v - (m.torres ?? 0)) * APRENDE; }
/** Cada segundo de batalla: ¿está el Rey peleando delante? (muy despacio: una costumbre, no un momento) */
export function notarRey(m: Memoria, delante: boolean, dt: number) { m.reyDelante += ((delante ? 1 : 0) - m.reyDelante) * Math.min(1, dt * 0.02); }

/** Multiplicadores del peso de cada papel de la horda (hordas.ts PAPELES) según lo aprendido. */
export function pesosPapel(m: Memoria): Record<string, number> {
  const s = (v: number) => Math.max(0, v - 0.15) / 0.85; // por debajo del 15 % ni lo notan
  const d = s(m.distancia), c = s(m.caballeria), q = s(m.maquinas), r = s(m.reyDelante), t = s(m.torres ?? 0);
  return {
    escudero: 1 + 2.5 * d + 1.5 * t, // escudos contra tus flechas y tus torres
    rastreador: 1 + 1.5 * d + 1.5 * r, // rápidos que rodean y van a por tus tiradores (o a por el Rey)
    tirador: 1 + 1.5 * c + 1 * r, // disparan a tus jinetes y al Rey
    berserker: 1 + 2 * q, // se lanzan contra tus máquinas
    coloso: 1 + 0.8 * q + 1.2 * t, // los que aguantan el castigo de las torres
    lanzador: 1 + 0.6 * c,
  };
}

/** Lado (0 N, 1 E, 2 S, 3 O) de un punto respecto a la ciudad. */
export const ladoDe = (dx: number, dy: number) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);
/** Ángulo del centro de cada lado (en el mismo sistema que Math.atan2(dy, dx)). */
export const ANGULO_LADO = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

/** Antes de elegir lado: la horda anterior, ¿ganó o perdió? (las derrotas de un lado se recuerdan; las viejas se olvidan) */
export function asentarHorda(m: Memoria) {
  for (let i = 0; i < 4; i++) m.fallos[i] *= 0.7;
  if (m.ultimoLado !== undefined) m.fallos[m.ultimoLado] = m.saqueo ? Math.max(0, m.fallos[m.ultimoLado] - 1) : m.fallos[m.ultimoLado] + 1;
  m.saqueo = false;
}
/** Elige lado: el más flojo (menos torres y menos derrotas allí). Un 30 % de las veces, al azar: que no sean previsibles.
 *  v0.99.494: `cerrado` = lados por los que no se llega andando (mar, montaña). */
export function elegirLado(m: Memoria, torresPorLado: number[], r: () => number, cerrado: readonly boolean[] = []): number {
  const libres = [0, 1, 2, 3].filter((i) => !cerrado[i]), L = libres.length ? libres : [0, 1, 2, 3];
  if (m.vistas < 2 || r() < 0.3) return L[Math.floor(r() * L.length) % L.length];
  let mejor = L[0], pMejor = Infinity;
  for (const i of L) { const p = (torresPorLado[i] ?? 0) + 2 * m.fallos[i] + r() * 0.5; if (p < pMejor) { pMejor = p; mejor = i; } }
  return mejor;
}
/** v0.99.494 (H501): las primeras hordas vienen siempre de casa de quien las manda; desde esta eligen el lado ellas, cada vez más a menudo. */
export const HORDA_LISTA = 4;
export const listeza = (oleada: number) => (oleada < HORDA_LISTA ? 0 : Math.min(1, 0.25 * (oleada - HORDA_LISTA + 1)));
export const NOMBRE_LADO = ['norte', 'este', 'sur', 'oeste'] as const;
/** ¿Es ese el lado flojo? (el que menos torres tiene de los que se pueden atacar, con diferencia de verdad) */
export function esFlojo(lado: number, torresPorLado: number[], cerrado: readonly boolean[] = []) {
  const v = torresPorLado.filter((_, i) => !cerrado[i]), min = Math.min(...v);
  return Math.max(...v) - min >= 2 && torresPorLado[lado] === min;
}

/** Lo que te cuentan tus espías al llegar la horda: qué han aprendido de ti. */
export function lecciones(m: Memoria, ladoElegido?: number, torresPorLado?: number[]): string[] {
  const t: string[] = [];
  if (m.distancia > UMBRAL) t.push('traen escuderos y rastreadores contra tus tiradores');
  if (m.caballeria > UMBRAL) t.push('traen más tiradores contra tus jinetes');
  if ((m.torres ?? 0) > UMBRAL + 0.15) t.push('traen escuderos y colosos que aguantan tus torres');
  if (m.maquinas > UMBRAL) t.push('traen berserkers para destrozar tus máquinas');
  if (m.reyDelante > UMBRAL + 0.1) t.push('saben que tu Rey pelea en primera fila e irán a por él');
  if (ladoElegido !== undefined && torresPorLado && m.vistas >= 2 && esFlojo(ladoElegido, torresPorLado)) t.push(`atacan por el ${NOMBRE_LADO[ladoElegido]}, tu lado más flojo`);
  return t;
}

// ---------------- (1) decisiones por puntuación ----------------
export interface InfoObjetivo {
  dist: number; /** vida que le queda (0-1) */ vida: number; distancia: boolean; montada: boolean; maquina: boolean;
  /** está a menos de 3 casillas del Rey (le amenaza) */ juntoRey: boolean; /** papel de la horda (rastreador, chaman…) */ papel?: string; esRey?: boolean;
}
export interface InfoAtacante { bando: 'rey' | 'enemigo'; distancia: boolean; papel?: string; aggro: number }
/** Puntuación de un objetivo (más alta = mejor). La distancia siempre cuenta, para no cruzar el mapa por un capricho. */
export function puntuar(a: InfoAtacante, o: InfoObjetivo, m?: Memoria): number {
  let p = -o.dist;
  if (a.bando === 'rey') {
    if (o.juntoRey) p += 6; // proteger al Rey, lo primero
    p += 3 * (1 - o.vida); // rematar al herido
    if (o.papel === 'chaman') p += 2.5; // los que curan, primero
    if (a.distancia && (o.distancia || o.papel === 'chaman')) p += 2; // tirador contra tirador
    if (!a.distancia && o.distancia) p += 1; // el de a pie, a por quien dispara cerca
  } else {
    const flanco = a.papel === 'rastreador' || a.papel === 'jinete';
    if (flanco && o.distancia) p += 5; // rodear y caer sobre los tiradores
    if (a.papel === 'berserker' && o.maquina) p += 4;
    if (a.papel === 'tirador' && o.montada) p += 3;
    if (o.esRey && m) p += 5 * Math.max(0, m.reyDelante - 0.2); // si el Rey va siempre delante, a por él
    p += 1.5 * (1 - o.vida);
  }
  return p;
}

/** ¿Se retira este soldado herido? (con un 25 % o menos de vida y enemigos cerca, mientras tenga a quién volver) */
export const debeRetirarse = (vida: number, enemigosCerca: number, retirandose: boolean) => (retirandose ? vida < 0.6 : vida <= 0.25 && enemigosCerca > 0);
/** Distancia (casillas) a la que un herido que ya está junto al Rey deja de retirarse y pelea. */
export const ACORRALADO = 2;
/** Curación de un herido retirado lejos de la pelea (fracción de la vida máxima por segundo). */
export const CURA_RETIRADO = 0.03;
/** C024: un enemigo retrocede como mucho esto seguido (s) y luego planta cara otro tanto: si no, a los de espada se les escapaba para siempre. */
export const APARTA_S = 2.5;
/** ¿Se aparta el tirador? (un enemigo cuerpo a cuerpo encima y él dispara de lejos) */
export const debeApartarse = (alcance: number, distEnemigoCuerpo: number) => alcance >= 3 && distEnemigoCuerpo < 1.6;
/** v0.99.529: a menos de esto del castillo, en el asedio final, ya no hay más atrás. */
export const A_LAS_PUERTAS = 20;
/** v0.99.529: el Cuerpo de guardia acude desde más lejos cuando golpean el castillo. */
export const ACUDE_GUARDIA = 45;
/** v0.99.532: los apostados y el Cuerpo de guardia acuden si tiran edificios a menos de BARRIO casillas de su puesto; allí pelean sin alejarse más de CORREA_BARRIO. */
export const BARRIO = 20, CORREA_BARRIO = 9, /** con un enemigo a menos de esto de su puesto, el apostado se queda */ PUESTO_VISTO = 7;
/** el grupo que va: esta fuerza respecto a la de los que arrasan, y nunca uno solo si hay más cerca */
export const GRUPO_BARRIO = 1.5, MIN_BARRIO = 2, /** los soldados que ha apostado el jugador no van si los que arrasan son más del doble de fuertes que todos los que pueden acudir: no se inmolan. El Cuerpo de guardia va siempre: es su trabajo */ PERDIDO = 2;
const JUNTOS = 8;
/** Quién acude y a qué sitio. `arrasan`: dónde y con qué fuerza golpean edificios; `puestos`: los apostados (`ya`: ya iba, y sigue). Van los más cercanos, los justos; los demás guardan su puesto. */
export function quienAcude(arrasan: readonly { x: number; y: number; f: number }[], puestos: readonly { id: number; x: number; y: number; f: number; ya?: boolean; guardia?: boolean }[]): Map<number, { x: number; y: number }> {
  const van = new Map<number, { x: number; y: number }>(), focos: { x: number; y: number; f: number }[][] = [];
  for (const a of arrasan) { const g = focos.find((q) => Math.hypot(q[0].x - a.x, q[0].y - a.y) < JUNTOS); if (g) g.push(a); else focos.push([a]); }
  const l = focos.map((g) => ({ g, f: g.reduce((s, a) => s + a.f, 0), c: puestos.flatMap((p) => { let m = g[0], d = Infinity; for (const a of g) { const q = Math.hypot(a.x - p.x, a.y - p.y); if (q < d) { d = q; m = a; } } return d < BARRIO ? [{ p, d, m }] : []; }).sort((a, b) => +!!b.p.ya - +!!a.p.ya || a.d - b.d) }));
  l.sort((a, b) => (a.c[0]?.d ?? Infinity) - (b.c[0]?.d ?? Infinity));
  for (const q of l) { const hay = q.c.reduce((s, { p }) => s + (van.has(p.id) ? 0 : p.f), 0) * PERDIDO >= q.f; let f = 0, n = 0; for (const { p, m } of q.c) { if (van.has(p.id) || (!hay && !p.guardia)) continue; if (n >= MIN_BARRIO && f >= q.f * GRUPO_BARRIO) break; van.set(p.id, { x: m.x, y: m.y }); f += p.f; n++; } }
  return van;
}
/** v0.99.529: segundos que se tiene a uno por «golpeando el castillo» después de su último golpe. */
export const DERRIBA_S = 5;
/** v0.99.529: los que defienden no salen a por los del asedio final más allá de esto. */
export const LINEA_ASEDIO = 24;
/** ¿Perseguir? No, si el objetivo se mete entre muchos más enemigos de los amigos que tienes al lado. */
export const persecucionSegura = (enemigosJuntoObjetivo: number, amigosJuntoAMi: number) => enemigosJuntoObjetivo <= amigosJuntoAMi + 2;

/** Formación por clase alrededor de `base`: cuerpo a cuerpo delante (hacia el peligro), tiradores detrás.
 *  Sin peligro a la vista: cuerpo a cuerpo en el anillo de fuera y tiradores dentro, junto al Rey. */
export function formacion(nCuerpo: number, nDist: number, base: { x: number; y: number }, frente: { x: number; y: number } | null): { cuerpo: { x: number; y: number }[]; dist: { x: number; y: number }[] } {
  const cuerpo: { x: number; y: number }[] = [], dist: { x: number; y: number }[] = [];
  if (frente) {
    const a0 = Math.atan2(frente.y, frente.x);
    const arco = (n: number, r0: number, sentido: 1 | -1, out: { x: number; y: number }[]) => {
      for (let i = 0; i < n; i++) {
        const fila = Math.floor(i / 7), k = i % 7, enFila = Math.min(7, n - fila * 7);
        const a = a0 + (sentido < 0 ? Math.PI : 0) + (enFila > 1 ? (k / (enFila - 1) - 0.5) * 1.6 : 0), r = r0 + fila * 1.1;
        out.push({ x: base.x + Math.cos(a) * r, y: base.y + Math.sin(a) * r * 0.8 });
      }
    };
    arco(nCuerpo, 2, 1, cuerpo); arco(nDist, 1.8, -1, dist);
  } else {
    const anillo = (n: number, r0: number, out: { x: number; y: number }[]) => {
      for (let i = 0; i < n; i++) { const ani = Math.floor(i / 8), a = ((i % 8) / 8) * Math.PI * 2 + ani * 0.4, r = r0 + ani * 1.1; out.push({ x: base.x + Math.cos(a) * r, y: base.y + Math.sin(a) * r * 0.8 }); }
    };
    anillo(nDist, 1.6, dist); anillo(nCuerpo, 1.6 + Math.ceil(nDist / 8) * 1.1 + 0.6, cuerpo);
  }
  return { cuerpo, dist };
}

// ---------------- v0.99.247: segunda capa ----------------
/** Fuego concentrado: los tiradores prefieren al que ya están atacando otros (hasta 3), para tumbarlo antes. */
export const bonoFoco = (atacantes: number) => 1.5 * Math.min(3, atacantes);
/** Marcha en bloque: el que va por delante del grupo (más de 4 casillas más cerca del objetivo que el centro) espera. */
export const debeEsperar = (distYo: number, distCentro: number) => distYo < distCentro - 4;
/** Punto de flanqueo: a un lado (±70°) de la dirección por la que llega la horda, fuera de la muralla. */
export function puntoFlanco(ciudad: { x: number; y: number; radio: number }, desde: { x: number; y: number }, sentido: 1 | -1) {
  const a = Math.atan2(desde.y - ciudad.y, desde.x - ciudad.x) + sentido * 1.2, r = ciudad.radio + 6;
  return { x: ciudad.x + Math.cos(a) * r, y: ciudad.y + Math.sin(a) * r };
}
/** v0.99.537: rodeando, si en este tiempo no ha llegado al punto (cae en un acantilado, en el mar…), va derecho al castillo. */
export const FLANCO_S = 45;
/** Desbandada: sin caudillo y con menos del 40 % de la horda en pie, los heridos (menos de la mitad de vida) huyen. */
export const seDesbanda = (vivos: number, iniciales: number, caudilloVivo: boolean) => !caudilloVivo && iniciales >= 4 && vivos < iniciales * 0.4;
export const huyeHerido = (vida: number) => vida < 0.5;
/** Bestia salvaje malherida que huye (las legendarias y los jefes no huyen). */
export const huyeBestia = (vida: number, legendaria: boolean) => !legendaria && vida < 0.25;
/** Segundos que dura la huida de una bestia; luego se recupera y vuelve a su sitio. */
export const HUIDA_BESTIA = 6;
/** Manada: si atacan a una de las suyas, las demás del mismo nido o zona ven más lejos (radio extra). */
export const ALERTA_MANADA = 7;
/** El chamán enemigo se queda detrás: a menos de esta distancia de su objetivo, retrocede. */
export const DIST_CHAMAN = 3.5;
