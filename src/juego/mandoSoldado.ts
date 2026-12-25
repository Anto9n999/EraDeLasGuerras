// EL SOLDADO CON CABEZA PROPIA. Antes cada soldado tenía un puesto fijo pegado al Rey («el Rey más dos casillas a la derecha») que se
// recalculaba en cada fotograma: si el Rey daba un pasito, todos daban el mismo pasito a la vez. Aquí cada uno decide lo suyo cada poco rato,
// con su propio retraso, y mientras tanto sigue con lo que estaba haciendo. Módulo puro: no sabe de Combate; combate.ts le dice dónde está
// cada cual, si hay peligro y qué suelo se pisa, y él mueve al soldado (o contesta que hace falta buscar camino).
//
//  descansa  · quieto en un sitio suyo cerca del Rey; no se mueve por los pasitos del Rey. De vez en cuando mira a otro lado o cambia el pie
//  alerta    · como descansa, pero con un enemigo cerca que no ha hecho nada: lo mira, no va a por él ni se le acerca
//  sigue     · el Rey se ha ido de verdad: va detrás, por su lado, sin puesto fijo
//  corre     · se ha quedado atrás: aprieta el paso hasta alcanzarlo
//  aparta    · el Rey viene hacia él: se quita de en medio, a un lado
//  protege   · hay pelea cerca y él no tiene a quién pegar: los de espada, entre el Rey y el peligro; los tiradores, detrás
//  ataca     · tiene enemigo (lo elige y lo pega combate.ts, si permisoAtaque.ts le deja; aquí solo se evita el montón)
//  retira    · malherido: detrás del Rey, en el lado contrario al peligro
//  reagrupa  · atascado o perdido: busca camino hasta el Rey sin más miramientos
//  forma     · su oficial tiene una formación pedida expresamente: va a su puesto exacto

export type Estado = 'descansa' | 'alerta' | 'sigue' | 'corre' | 'aparta' | 'protege' | 'ataca' | 'retira' | 'reagrupa' | 'forma';
export interface Punto { x: number; y: number }
export interface Soldado extends Punto { id: number }
export type Pisa = (x: number, y: number) => boolean;

/** Lo que cada soldado lleva en la cabeza. */
export interface Cabeza {
  estado: Estado; /** segundos en este estado */ t: number; /** segundos hasta que vuelva a pensar */ piensa: number;
  /** adónde ha decidido ir */ x: number; y: number; /** ¿es un sitio donde quedarse (frena al llegar) o un punto de paso? */ sitio: boolean;
  /** sin camino a la vista: que lo busque el A* */ ruta: boolean;
  vx: number; vy: number; /** a qué velocidad va de verdad */ vel: number;
  /** carácter: retraso al reaccionar (s), lado y anchura a los que le gusta ir, cuánto aguanta sin seguir al Rey */ reaccion: number; lado: number; atras: number; aguante: number;
  /** cuerpo a cuerpo (delante) o tirador (detrás), y lo que ocupa */ tirador: boolean; cuerpo: number;
  /** hacia dónde mira (en el mundo) y cuándo volvió la cabeza */ mx: number; my: number; tMira: number; ojeada: number;
  /** segundos sin avanzar */ parado: number; /** lo más cerca que ha estado del Rey yendo hacia él, y segundos sin mejorarlo */ mejor: number; sinMejorar: number; /** última miga del Rey por la que ha pasado (nunca vuelve a otra más vieja) */ miga: number; /** tiene elegido su sitio de descanso */ llega: boolean;
}
/** Lo que sabe el grupo entero (uno por ejército). */
export interface Grupo {
  rey: Punto; /** velocidad del Rey, corta (0,2 s) y larga (1 s: si da vueltas, sale casi cero) */ vx: number; vy: number; lx: number; ly: number;
  /** por dónde anda en general (si da vueltas, el centro) */ cx: number; cy: number;
  /** hacia dónde iba la última vez que anduvo de verdad */ rx: number; ry: number;
  /** segundos que lleva quieto (o dando vueltas en el sitio) y andando */ quieto: number; marcha: number;
  /** por dónde ha pasado el Rey, de lo más viejo a lo más nuevo: así se cruza por donde él cruzó, sin buscar camino */ migas: (Punto & { n: number })[]; nMiga: number;
  /** radio del corro de descanso */ radio: number;
  /** hacia dónde está la pelea (vector del Rey a los agresores), o null */ peligro: Punto | null; ang: number; /** hay un jefe con ataques de zona: mejor abiertos que apretados */ abiertos: boolean;
  /** enemigo cercano que no ha hecho nada (sitio en el mundo), o null */ vigila: Punto | null;
  /** soldados ordenados de oeste a este, para mirar solo a los de al lado */ gente: { s: Soldado; k: Cabeza }[];
  azar: () => number; ahora: number;
}
export interface Suelo {
  /** ¿puede pisar aquí? */ pisa: Pisa; /** ¿conviene pisar aquí? (los ríos frenan: mejor el puente; y no se arrima a una bestia tranquila) */ seco: Pisa;
  /** puente: por ahí se pasa, no se queda uno */ puente?: Pisa;
  /** ¿tapa este punto al Rey visto desde la cámara? (dx, dy desde el Rey) */ tapa?: (dx: number, dy: number) => boolean;
}

export const CORRO_MIN = 2.4, SITIO_MIN = 1.45, HUECO = 0.95, MIGA = 0.7, MIGAS_MAX = 90, ACEL = 13;
/** cuántas veces su paso normal puede correr para alcanzar al Rey, sin pelea a la vista y con ella */
export const CORRER = 2.9, CORRER_PELIGRO = 1.6;
/** corre / deja de correr a tantas casillas más allá del corro */
const LEJISIMOS = 30, SE_QUEDA = 3.2, ALCANZADO = 1.4;

const cabezas = new WeakMap<object, Cabeza>();
const hyp = Math.hypot, tope = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const giro = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export const estadoDe = (s: object): Estado | null => cabezas.get(s)?.estado ?? null;
export const cabezaDe = (s: object) => cabezas.get(s) ?? null;

export const nuevoGrupo = (rey: Punto, azar: () => number = Math.random): Grupo => ({ rey: { x: rey.x, y: rey.y }, vx: 0, vy: 0, lx: 0, ly: 0, cx: rey.x, cy: rey.y, rx: 0, ry: 1, quieto: 9, marcha: 0, migas: [], nMiga: 0, radio: CORRO_MIN, peligro: null, ang: 0, abiertos: false, vigila: null, gente: [], azar, ahora: 0 });
function nace(s: Soldado, g: Grupo, tirador: boolean, cuerpo: number): Cabeza {
  const a = g.azar;
  return { estado: 'sigue', t: 0, piensa: a() * 0.3, x: s.x, y: s.y, sitio: false, ruta: false, vx: 0, vy: 0, vel: 0, reaccion: 0.12 + a() * 0.6, lado: a() * 2 - 1, atras: a(), aguante: a(), tirador, cuerpo, mx: 0, my: 1, tMira: 0, ojeada: 2 + a() * 8, parado: 0, mejor: Infinity, sinMejorar: 0, miga: 0, llega: false };
}
/** Radio del corro alrededor del Rey según lo que ocupan entre todos (1 = un soldado a pie). */
export const radioCorro = (cuerpos: number) => Math.max(CORRO_MIN, Math.sqrt(2 + 0.62 * cuerpos));

/** Una vez por fotograma: qué hace el Rey y dónde está cada soldado. */
export function mirarAlRey(g: Grupo, rey: Punto, soldados: { s: Soldado; tirador: boolean; cuerpo: number; /** va con el Rey (los apostados solo cuentan para no pisarse) */ sigue: boolean }[], peligro: Punto | null, vigila: Punto | null, dt: number) {
  g.ahora += dt; g.vigila = vigila;
  const dx = rey.x - g.rey.x, dy = rey.y - g.rey.y, salto = hyp(dx, dy);
  if (salto > 4) { g.migas.length = 0; g.vx = g.vy = g.lx = g.ly = 0; g.cx = rey.x; g.cy = rey.y; } // teletransporte, cueva, barco…
  else if (dt > 0) {
    const f = Math.min(1, 6.5 / Math.max(6.5, salto / dt)), vx = (dx / dt) * f, vy = (dy / dt) * f, c = 1 - Math.exp(-dt / 0.2), l = 1 - Math.exp(-dt / 1.1);
    g.vx += (vx - g.vx) * c; g.vy += (vy - g.vy) * c; g.lx += (vx - g.lx) * l; g.ly += (vy - g.ly) * l;
    const z = 1 - Math.exp(-dt / 1.4); g.cx += (rey.x - g.cx) * z; g.cy += (rey.y - g.cy) * z;
  }
  g.rey.x = rey.x; g.rey.y = rey.y;
  const v = hyp(g.vx, g.vy), l = hyp(g.lx, g.ly);
  if (l > 0.9) { g.rx = g.lx / l; g.ry = g.ly / l; }
  // «quieto» es no ir a ninguna parte: también cuando da vueltas en el sitio o pasitos sueltos
  if (v < 0.4 || l < Math.max(0.75, v * 0.62)) { g.quieto += dt; g.marcha = 0; } else { g.quieto = 0; g.marcha += dt; }
  const u = g.migas[g.migas.length - 1];
  if (!u || hyp(u.x - rey.x, u.y - rey.y) >= MIGA) { g.migas.push({ x: rey.x, y: rey.y, n: ++g.nMiga }); if (g.migas.length > MIGAS_MAX) g.migas.shift(); }
  g.gente.length = 0; let cuerpos = 0;
  for (const q of soldados) {
    let k = cabezas.get(q.s); if (!k) cabezas.set(q.s, (k = nace(q.s, g, q.tirador, q.cuerpo)));
    k.tirador = q.tirador; k.cuerpo = q.cuerpo; if (q.sigue) cuerpos += (q.cuerpo / 0.45) ** 2; g.gente.push({ s: q.s, k });
  }
  g.gente.sort((a, b) => a.s.x - b.s.x);
  g.radio = radioCorro(cuerpos);
  if (peligro) { const a = Math.atan2(peligro.y, peligro.x); if (!g.peligro || Math.abs(giro(a - g.ang)) > 0.5) g.ang = a; } // el frente no baila con cada enemigo que se mueve
  g.peligro = peligro;
}

/** Recorre a los compañeros que están a menos de r de (x, y). */
function cerca(g: Grupo, x: number, y: number, r: number, f: (o: { s: Soldado; k: Cabeza }, d: number) => void) {
  const l = g.gente, x0 = x - r; let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m].s.x < x0) a = m + 1; else b = m; }
  for (; a < l.length && l[a].s.x <= x + r; a++) { const d = hyp(l[a].s.x - x, l[a].s.y - y); if (d < r) f(l[a], d); }
}
function linea(a: Punto, x: number, y: number, pisa: Pisa) {
  const d = hyp(x - a.x, y - a.y), n = Math.ceil(d / 0.45);
  for (let i = 1; i <= n; i++) if (!pisa(a.x + ((x - a.x) * i) / n, a.y + ((y - a.y) * i) / n)) return false;
  return true;
}
/** Paso estrecho: puente, puerta o escalera; ahí no se para nadie. */
export const estrecho = (su: Suelo, x: number, y: number) => !!su.puente?.(x, y) || (!su.pisa(x + 1, y) && !su.pisa(x - 1, y)) || (!su.pisa(x, y + 1) && !su.pisa(x, y - 1));

/** ¿Vale este sitio para quedarse? Cuanto más bajo, mejor (Infinity: no se puede). */
function valorSitio(s: Soldado, k: Cabeza, g: Grupo, su: Suelo, x: number, y: number): number {
  const dx = x - g.rey.x, dy = y - g.rey.y, d = hyp(dx, dy);
  if (d < SITIO_MIN + k.cuerpo - 0.45 || !su.pisa(x, y)) return Infinity;
  let v = hyp(x - s.x, y - s.y) * 0.8 + Math.max(0, d - g.radio) * 3 + d * 0.25;
  if (k.tirador) v += d < g.radio * 0.8 ? 0 : 0.5; else v += d < g.radio * 0.45 ? 0.4 : 0;
  if (d < 3 && (dx * g.rx + dy * g.ry) / d > 0.75) v += 2; // no quedarse delante de él (le corta el paso)…
  if (su.tapa?.(dx, dy)) v += 4; // …ni donde lo tape a la vista
  if (!su.seco(x, y)) v += 6;
  // el sitio que ya tiene otro no se toca
  for (const o of g.gente) if (o.s !== s && o.k.sitio) { const h = hyp(o.k.x - x, o.k.y - y), hueco = HUECO + k.cuerpo + o.k.cuerpo - 0.9; if (h < hueco * 0.8) return Infinity; if (h < hueco) v += 1; }
  if (estrecho(su, x, y)) v += 7;
  return v;
}
/** Busca un sitio propio donde quedarse, cerca del Rey y a mano. */
export function buscarSitio(s: Soldado, k: Cabeza, g: Grupo, su: Suelo): Punto | null {
  let mejor: Punto | null = null, mv = Infinity;
  const prueba = (x: number, y: number) => { const v = valorSitio(s, k, g, su, x, y); if (v < mv && linea(g.rey, x, y, su.pisa)) { mv = v; mejor = { x, y }; } };
  prueba(s.x, s.y); // donde ya está, si vale
  const a0 = Math.atan2(s.y - g.rey.y, s.x - g.rey.x);
  for (let i = 0; i < 14; i++) { // primero por su lado; luego más abierto
    const a = a0 + (g.azar() - 0.5) * (1 + i * 0.4), r = SITIO_MIN + Math.sqrt(g.azar()) * (g.radio - SITIO_MIN + (i > 9 ? 1.5 : 0.2));
    prueba(g.rey.x + Math.cos(a) * r, g.rey.y + Math.sin(a) * r);
  }
  // en un paso estrecho, los de atrás esperan en fila por donde vino el Rey
  if (mv > 5) for (let i = g.migas.length - 3, n = 0; i >= 0 && n < 12; i -= 2, n++) { const m = g.migas[i]; prueba(m.x + (g.azar() - 0.5) * 0.8, m.y + (g.azar() - 0.5) * 0.8); }
  return mejor;
}

/** Decide el punto al que andar para llegar a (x, y): recto si se ve; si no, por donde pasó el Rey; y si tampoco, que se busque camino. */
function encamina(s: Soldado, k: Cabeza, g: Grupo, su: Suelo, x: number, y: number) {
  k.ruta = false; k.x = x; k.y = y;
  if (linea(s, x, y, su.seco)) { k.miga = 0; return; }
  const seco = su.seco(g.rey.x, g.rey.y);
  if (!seco && linea(s, x, y, su.pisa)) return; // el Rey está en el agua: al agua
  const si = k.sitio, ll = k.llega; k.sitio = k.llega = false;
  for (const pisa of seco ? [su.seco, su.pisa] : [su.pisa]) {
    for (let i = g.migas.length - 1, n = 0; i >= 0 && n < 18; i -= n < 6 ? 1 : 4, n++) { const m = g.migas[i], d = hyp(m.x - s.x, m.y - s.y); if (m.n <= k.miga) break; if (d < 16 && linea(s, m.x, m.y, pisa)) { if (d < 0.7) { k.miga = m.n; break; } k.x = m.x; k.y = m.y; return; } } // si ya está en la última que ve, por ahí no se sigue
  }
  if (linea(s, x, y, su.pisa)) { k.sitio = si; k.llega = ll; return; }
  k.ruta = true;
}
const pasa = (k: Cabeza, e: Estado) => { if (k.estado !== e) { k.estado = e; k.t = 0; } };
const quieto = (k: Cabeza) => k.estado === 'descansa' || k.estado === 'alerta';

/** ¿Viene el Rey hacia él? */
function estorba(s: Soldado, g: Grupo): boolean {
  const v = hyp(g.vx, g.vy); if (v < 1) return false;
  const dx = s.x - g.rey.x, dy = s.y - g.rey.y, al = (dx * g.vx + dy * g.vy) / v, la = Math.abs(dx * g.vy - dy * g.vx) / v;
  return al > -0.2 && al < 1.1 + v * 0.45 && la < 0.85;
}

/** Decide (solo cuando le toca pensar). */
function pensar(s: Soldado, k: Cabeza, g: Grupo, su: Suelo, forma: Punto | null, retirada: boolean) {
  const d = hyp(s.x - g.rey.x, s.y - g.rey.y), v = hyp(g.vx, g.vy), vaya = g.marcha > 0, reposo: Estado = g.vigila ? 'alerta' : 'descansa';
  if (d > LEJISIMOS && !forma) { pasa(k, 'reagrupa'); k.sitio = k.llega = false; k.ruta = true; k.x = g.rey.x; k.y = g.rey.y; return; } // ni lo ve: que lo lleve el buscador de caminos
  if (retirada) {
    pasa(k, 'retira'); k.sitio = true; k.llega = false; const a = (g.peligro ? g.ang + Math.PI : Math.atan2(s.y - g.rey.y, s.x - g.rey.x)) + k.lado * 0.9, r = 1.5 + k.atras;
    encamina(s, k, g, su, g.rey.x + Math.cos(a) * r, g.rey.y + Math.sin(a) * r); if (k.ruta) { k.x = g.rey.x; k.y = g.rey.y; } return;
  }
  if (forma) { pasa(k, 'forma'); k.sitio = true; k.llega = false; encamina(s, k, g, su, forma.x, forma.y); if (k.ruta) { k.x = forma.x; k.y = forma.y; } return; }
  if (k.parado > 1.6 || k.sinMejorar > 4 || (k.estado === 'reagrupa' && d > g.radio && k.t < 6)) { pasa(k, 'reagrupa'); k.parado = k.sinMejorar = 0; k.sitio = k.llega = false; k.ruta = true; k.x = g.rey.x; k.y = g.rey.y; return; }
  // --- pelea cerca y nadie a quien pegar: a cubrir al Rey ---
  if (g.peligro && g.marcha < 0.7 && d < g.radio + SE_QUEDA + 2) {
    const a1 = g.ang + (k.tirador ? Math.PI : 0), r = (k.tirador ? 1.7 : 2) + k.atras * (g.radio - 1.6) * (g.abiertos ? 1 : 0.35);
    // cada uno cubre por el lado en el que está, sin cruzarse con los demás
    const dif = giro(Math.atan2(s.y - g.rey.y, s.x - g.rey.x) - a1), a = a1 + (Math.abs(dif) < 1 ? dif : Math.sign(dif) * (0.35 + 0.6 * Math.abs(k.lado)));
    const x = g.rey.x + Math.cos(a) * r, y = g.rey.y + Math.sin(a) * r;
    if (k.estado === 'protege' && k.sitio && hyp(x - k.x, y - k.y) < 1.1) return; // ya está bien donde está
    pasa(k, 'protege'); k.sitio = true; k.llega = false; encamina(s, k, g, su, x, y); return;
  }
  const lejos = d > g.radio + SE_QUEDA + k.aguante;
  if (quieto(k)) {
    // aguanta en su sitio mientras el Rey ande por aquí cerca; con calma, cuando se va de verdad
    if (Math.min(d, vaya ? d : hyp(s.x - g.cx, s.y - g.cy)) < g.radio + (vaya ? -0.4 : 0.45) + k.aguante * 0.9) {
      pasa(k, reposo);
      if (!vaya && !g.vigila && g.quieto > 6 && k.t > 14 + k.aguante * 40) { k.t = 0; const p = buscarSitio(s, k, g, su); if (p && hyp(p.x - s.x, p.y - s.y) < 3) { k.x = p.x; k.y = p.y; } } // cambia el pie
      if (!su.seco(s.x, s.y)) { const p = buscarSitio(s, k, g, su); if (p) { k.x = p.x; k.y = p.y; } } // la bestia tranquila se ha arrimado: se quita
      return;
    }
    pasa(k, 'sigue'); k.sitio = k.llega = false;
  }
  if (!vaya) { // el Rey se ha parado (o da vueltas en el sitio): a buscar un sitio propio
    if (k.llega && k.sitio) { const q = hyp(k.x - g.rey.x, k.y - g.rey.y); if (q > SITIO_MIN * 0.8 && q < g.radio + 2) { if (hyp(k.x - s.x, k.y - s.y) < 0.3) pasa(k, reposo); return; } }
    if (g.quieto < k.reaccion * 0.7 && !lejos) return; // aún no se ha dado cuenta de que se ha parado
    const p = d < g.radio + 7 ? buscarSitio(s, k, g, su) : null; pasa(k, lejos ? 'corre' : 'sigue');
    if (p) { k.sitio = k.llega = true; encamina(s, k, g, su, p.x, p.y); if (!k.ruta) { if (k.sitio && hyp(k.x - s.x, k.y - s.y) < 0.3) pasa(k, reposo); return; } }
    k.sitio = k.llega = false; encamina(s, k, g, su, g.rey.x, g.rey.y); if (k.ruta) { k.x = g.rey.x; k.y = g.rey.y; } return;
  }
  // --- el Rey anda: detrás de él, cada uno por su lado ---
  k.llega = k.sitio = false;
  pasa(k, lejos || (k.estado === 'corre' && d > g.radio + ALCANZADO) ? 'corre' : 'sigue');
  const l = hyp(g.lx, g.ly), hx = l > 0.9 ? g.lx / l : g.rx, hy = l > 0.9 ? g.ly / l : g.ry; // rumbo medio, no el de este instante
  const dx = s.x - g.rey.x, dy = s.y - g.rey.y, al = dx * hx + dy * hy, la = -dx * hy + dy * hx;
  // cada uno se queda en el carril en el que ya va y solo se deja llevar un poco hacia el que le gusta
  const an = Math.max(1.1, g.radio * 0.75), quiere = tope(la * 0.75 + k.lado * an * 0.35, -an, an), fondo = tope(-al * 0.6, 1.2 + (Math.abs(quiere) < 1 ? 0.4 : 0) + (k.tirador ? 0.2 : 0), 1.7 + k.atras * (g.radio - 1.6));
  const ade = Math.min(1.6, v * 0.4); // apunta un poco por delante: mientras llega, el Rey habrá andado
  for (const q of [1, 0.45, 0]) {
    const x = g.rey.x + hx * (ade - fondo) - hy * quiere * q, y = g.rey.y + hy * (ade - fondo) + hx * quiere * q;
    if (q && !su.seco(x, y)) continue;
    encamina(s, k, g, su, x, y); break;
  }
  if (k.ruta) { k.x = g.rey.x; k.y = g.rey.y; }
}

export interface Orden {
  /** su paso normal (casillas/s, ya con terreno y formación) */ paso: number;
  /** puesto de una formación pedida expresamente */ forma?: Punto | null; retirada?: boolean;
  /** el A* de combate.ts: punto siguiente del camino hacia (x, y); null = ahora mismo no hay */ camino?: (x: number, y: number) => [number, number] | null;
}
/** Empujón de los compañeros para no amontonarse: vector de velocidad. */
function empujon(s: Soldado, k: Cabeza, g: Grupo, fx: number, fy: number, fuerza: number): [number, number] {
  let px = 0, py = 0;
  cerca(g, s.x, s.y, 1.9, (o, d) => {
    if (o.s === s) return; const r = (k.cuerpo + o.k.cuerpo) * 1.05; if (d >= r) return;
    const q = (1 - d / r) * fuerza; let ux = (s.x - o.s.x) / (d || 1), uy = (s.y - o.s.y) / (d || 1);
    if (d < 0.05) { const a = s.id * 2.4; ux = Math.cos(a); uy = Math.sin(a); }
    px += ux * q; py += uy * q;
    if ((fx || fy) && -(ux * fx + uy * fy) > 0.6) { const z = s.id % 2 ? 1 : -1; px += -fy * q * 0.7 * z; py += fx * q * 0.7 * z; } // lo tiene justo delante: lo rodea
  });
  return [px, py];
}
/** Mueve al soldado deslizándose por las paredes. Devuelve lo que ha avanzado de verdad. */
function desliza(s: Soldado, dx: number, dy: number, pisa: Pisa): number {
  const x0 = s.x, y0 = s.y, nx = x0 + dx, ny = y0 + dy;
  if (pisa(nx, ny) || !pisa(x0, y0)) { s.x = nx; s.y = ny; } else if (dx && pisa(nx, y0)) s.x = nx; else if (dy && pisa(x0, ny)) s.y = ny;
  return hyp(s.x - x0, s.y - y0);
}

/** El turno de un soldado sin enemigo a mano: piensa si le toca, y anda. */
export function turno(s: Soldado, g: Grupo, su: Suelo, o: Orden, dt: number): Cabeza {
  let k = cabezas.get(s); if (!k) cabezas.set(s, (k = nace(s, g, false, 0.45)));
  k.t += dt; k.tMira += dt;
  if (k.estado === 'ataca') { pasa(k, 'sigue'); k.sitio = k.llega = false; k.piensa = Math.min(k.piensa, 0.1 + k.reaccion * 0.4); }
  const d = hyp(s.x - g.rey.x, s.y - g.rey.y);
  // apartarse no espera a que le toque pensar: ve venir al Rey
  if (!o.retirada && !o.forma && k.estado !== 'aparta' && d < 4.2 && estorba(s, g)) {
    const v = hyp(g.vx, g.vy), hx = g.vx / v, hy = g.vy / v, la = -(s.x - g.rey.x) * hy + (s.y - g.rey.y) * hx, z0 = Math.abs(la) > 0.12 ? Math.sign(la) : k.lado > 0 ? 1 : -1;
    for (const z of [z0, -z0]) { const x = s.x - hy * z * 1.2 - hx * 0.1, y = s.y + hx * z * 1.2 - hy * 0.1; if (su.seco(x, y) && linea(s, x, y, su.pisa)) { pasa(k, 'aparta'); k.x = x; k.y = y; k.sitio = true; k.llega = k.ruta = false; k.piensa = 0.45 + k.reaccion * 0.4; break; } }
  }
  if ((k.piensa -= dt) <= 0) {
    if (k.estado === 'aparta') { pasa(k, 'sigue'); k.sitio = false; }
    pensar(s, k, g, su, o.forma ?? null, !!o.retirada);
    k.piensa = (quieto(k) ? 0.35 + k.reaccion * 0.5 : 0.22 + k.reaccion * 0.35) * (0.8 + g.azar() * 0.4);
  }
  // --- velocidad: la suya; si el Rey va más deprisa, aprieta lo justo para no perderlo ---
  let mx = k.x, my = k.y, hay = true;
  if (k.ruta) { const p = o.camino?.(k.x, k.y); if (p) { mx = p[0]; my = p[1]; } else hay = false; }
  const ex = mx - s.x, ey = my - s.y, e = hyp(ex, ey), vr = hyp(g.vx, g.vy), max = Math.max(o.paso * CORRER_PELIGRO, g.peligro && g.marcha < 0.7 ? 0 : Math.min(o.paso * CORRER, 6.2));
  let v: number;
  if (k.estado === 'retira' || k.estado === 'protege') v = o.paso * (d > 6 ? CORRER_PELIGRO : 1);
  else if (k.estado === 'corre' || k.estado === 'reagrupa' || k.estado === 'aparta') v = tope(vr + 1.8, o.paso, max);
  else if (quieto(k)) v = o.paso * 0.45;
  else if (g.marcha > 0) v = tope(vr + (o.forma ? e * 0.8 : (e - Math.min(1.2, vr * 0.3)) * 0.8), o.paso * 0.6, max);
  else v = o.paso * (0.72 + 0.28 * k.aguante) * (e > 4 ? 1.35 : 1);
  const llegado = !hay || e < (k.sitio && !k.ruta ? 0.12 : 0.05);
  if (llegado) v = 0; else if (k.sitio && !k.ruta) v = Math.min(v, 0.35 + e * 3.2); // frena al llegar
  const fx = llegado ? 0 : ex / e, fy = llegado ? 0 : ey / e;
  let [px, py] = empujon(s, k, g, fx, fy, quieto(k) ? 1.6 : 3);
  if (quieto(k) && llegado && hyp(px, py) < 0.45) px = py = 0; // un roce no le hace moverse
  let wx = fx * v + px, wy = fy * v + py; const w = hyp(wx, wy), lim = Math.max(v, o.paso * 0.8); if (w > lim) { wx *= lim / w; wy *= lim / w; }
  const ca = 1 - Math.exp(-ACEL * dt); k.vx += (wx - k.vx) * ca; k.vy += (wy - k.vy) * ca;
  const hecho = hyp(k.vx, k.vy) > 0.06 ? desliza(s, k.vx * dt, k.vy * dt, su.pisa) : 0;
  k.vel = dt > 0 ? hecho / dt : 0;
  if (v > 0.5 && k.vel < v * 0.22) k.parado += dt; else k.parado = Math.max(0, k.parado - dt * 2);
  if (d < g.radio + 4 || d < k.mejor - 0.5) { k.mejor = d; k.sinMejorar = 0; } else if (g.marcha <= 0) k.sinMejorar += dt; else k.mejor = Math.max(k.mejor, d);
  if (k.vel < 0.05) { k.vx *= 0.5; k.vy *= 0.5; }
  // --- hacia dónde mira: por donde anda; parado, al enemigo si lo hay, y si no hacia fuera y a ratos a otro lado ---
  if (k.vel > 0.6) { const h = hyp(k.mx, k.my) * hyp(k.vx, k.vy) || 1; if (k.tMira > 0.45 && (k.mx * k.vx + k.my * k.vy) / h < 0.85) { k.mx = k.vx; k.my = k.vy; k.tMira = 0; } } // no cabecea con cada curva
  else if (g.peligro) { k.mx = g.rey.x + g.peligro.x - s.x; k.my = g.rey.y + g.peligro.y - s.y; }
  else if (g.vigila) { k.mx = g.vigila.x - s.x; k.my = g.vigila.y - s.y; }
  else if (quieto(k) && (k.ojeada -= dt) <= 0) {
    k.ojeada = 3 + g.azar() * 9; const q = g.azar(), a = q < 0.55 ? Math.atan2(s.y - g.rey.y, s.x - g.rey.x) + g.azar() - 0.5 : q < 0.75 ? Math.atan2(g.rey.y - s.y, g.rey.x - s.x) : g.azar() * Math.PI * 2;
    k.mx = Math.cos(a); k.my = Math.sin(a);
  }
  return k;
}

/** El que está peleando: solo se le separa de los suyos (sin sacarlo de su alcance). */
export function peleando(s: Soldado, g: Grupo, pisa: Pisa, enemigo: Punto, alcance: number, dt: number) {
  const k = cabezas.get(s); if (!k) return;
  k.t += dt; pasa(k, 'ataca'); k.sitio = k.llega = k.ruta = false; k.parado = 0; k.vx = k.vy = 0; k.mx = enemigo.x - s.x; k.my = enemigo.y - s.y;
  const [px, py] = empujon(s, k, g, 0, 0, 2.2); if (hyp(px, py) < 0.25) return;
  const x = s.x + px * dt, y = s.y + py * dt, d0 = hyp(s.x - enemigo.x, s.y - enemigo.y), d1 = hyp(x - enemigo.x, y - enemigo.y);
  if ((d1 <= d0 || d1 <= alcance * 0.96) && pisa(x, y)) { s.x = x; s.y = y; }
}
/** Reparto: al de espada le apetece menos un enemigo al que ya van varios de los suyos. */
export const reparto = (yaVan: number) => -0.6 * tope(yaVan - 2, 0, 3);
/** Persecución sin fin: segundos detrás del mismo sin alcanzarlo, lejos del Rey, antes de dejarlo; y lo que tarda en volver a mirarlo. */
export const SE_HARTA = 6, LEJOS_REY = 6.5, OLVIDA = 4;
