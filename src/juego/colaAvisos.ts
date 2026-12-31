// Cola de avisos: que dé tiempo a leerlos. Lo urgente pasa delante, la respuesta a lo que acabas de pulsar sale al momento,
// lo demás espera su turno, lo del mismo tipo se junta y lo que ya se anota en el Libro no interrumpe. Sin DOM.
export type TipoAviso = 'bien' | 'mal' | '';
export interface Aviso { texto: string; tipo: TipoAviso; clase: 'urgente' | 'respuesta' | 'normal'; t: number; grupo?: string; items?: string[] }
export interface Hecho { texto: string; tipo: TipoAviso; t: number; /** veces seguidas que ha salido */ n?: number }

const URGENTE = /^El aire envenenado|^El castillo no aguantaba más|^Atacan tu ciudad y estás lejos|^Tu castillo está al |horda|fr[ií]o mortal|muerto de fr[ií]o|invasi[oó]n|asedio|saque|prendido|incendio|fuego|arde |campana|rey ha ca[ií]do|rey (est[aá] )?(mal)?herido|destrona|manifestaci|alzado|rebeli[oó]n|bajo ataque|os atacan|te atacan|declara la guerra|muert[oa] de hambre|han llegado al castillo|el clan .+ ataca|¡hambre|cae la noche: se acercan|¡luna roja!/i;
const NO_URGENTE = /rechazad|sofocad|apagad|se disuelve|termina|arreglado|has perdido lo invertido/i;
const RESPUESTA = /^(No |Necesitas|Te faltan?|Faltan?|Demasiado|Aqu[ií] no|Primero|Nada que|Coloca )/;
/** Los que se juntan en uno: [clave, qué se saca del texto, principio en singular y en plural] */
const GRUPOS: [string, RegExp, string, string][] = [
  ['arreglado', /^(.+): ¡arreglado!$/, 'Arreglado', 'Arreglado'],
  ['nuevo', /^Nuevo: (.+?) —/, 'Nuevo', 'Nuevo'],
  ['peligro', /^([^:.]+): (?:Ya (?:puede|pueden|hay)|Desde ahora) /, 'Desde ahora', 'Desde ahora'],
  ['medalla', /^¡Medalla de ciudad: ([^!]+)!/, 'Medalla de ciudad', 'Medallas de ciudad'],
  ['sello', /^(Sello .+?)\./, 'Libro', 'Libro'],
  ['logro', /^¡?Logro(?: conseguido| desbloqueado)?: ([^!.(]+)/, 'Logro', 'Logros'],
  ['libro', /^(?:Descubiert[oa]|Anotado en el Libro): ([^(.]+)/, 'Descubierto', 'Descubierto'],
];
export const TOPE_COLA = 8, CADUCA = 60, CADUCA_MAL = 240, TOPE_HISTORIA = 60, LARGO = 130;

/** Lo que cabe leer de un vistazo: las primeras frases; el aviso entero queda en la lista de «Últimos avisos». */
export function resumir(t: string, max = LARGO): string {
  if (t.length <= max) return t;
  const f = [...t.slice(0, max).matchAll(/[.!?»](?=\s)/g)].map((m) => m.index! + 1).filter((i) => i > max * 0.3).pop();
  return f ? `${t.slice(0, f)} …` : `${t.slice(0, t.lastIndexOf(' ', max - 1)).replace(/[\s,;:·(—-]+$/, '')} …`;
}
/** La lista guardada con la partida (la de antes no la traía). */
export const normalizarHistoria = (l: unknown): Hecho[] => (Array.isArray(l) ? l : []).filter((h) => h && typeof h.texto === 'string' && typeof h.t === 'number').slice(0, TOPE_HISTORIA).map((h) => ({ texto: h.texto.slice(0, 400), tipo: h.tipo === 'bien' || h.tipo === 'mal' ? h.tipo : '', t: h.t, ...(h.n > 1 ? { n: Math.floor(h.n) } : {}) }));

/** ¿Va solo al Libro? (lo corriente que se descubre a cada paso; lo raro sí se avisa) */
export const soloLibro = (t: string) => /^(Descubiert[oa]|Anotado en el Libro): /.test(t) && !/(raro|rara|épic[oa]|legendari[oa]|mític[oa])\)/i.test(t.replace(/poco (común|rar[oa])/gi, ''));

/** ¿Va solo a la lista de avisos? (lo que ni pide nada ni cambia nada: no merece tapar el mapa) */
export const soloLista = (t: string) => /^Amanece: |^Al amanecer se reparan |^Primera vez que abates |^Nuevo en tu bestiario |^¡Descubres quién te ataca|^[^.]+ se ha ido\.$|^Los vecinos celebraron una fiesta|^Se ve .+ buen augurio/.test(t);

/** `pulsado`: el aviso contesta a un clic o a una tecla de ahora mismo. */
export function clasificar(texto: string, tipo: TipoAviso, t: number, pulsado = false): Aviso {
  const g = GRUPOS.find(([, re]) => re.test(texto));
  return {
    texto, tipo, t,
    clase: pulsado || RESPUESTA.test(texto) ? 'respuesta' : tipo !== 'bien' && URGENTE.test(texto) && !NO_URGENTE.test(texto) ? 'urgente' : 'normal',
    ...(g ? { grupo: g[0], items: [texto.match(g[1])![1].trim()] } : {}),
  };
}
const lista = (l: string[]) => (l.length < 2 ? l[0] : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`);
/** El texto de un grupo: el suyo si es uno, y si son varios la lista (los tres primeros). */
function textoGrupo(a: Aviso): string {
  const g = GRUPOS.find((x) => x[0] === a.grupo)!, n = a.items!.length;
  return n < 2 ? a.texto : `${n > 1 ? g[3] : g[2]}: ${n > 4 ? `${a.items!.slice(0, 3).join(', ')} y ${n - 3} más` : lista(a.items!)}.`;
}
/** v0.99.499 (H054): los que explican una regla salen enteros (y duran más): cortados se comían justo la regla */
const REGLA = /^Cuidado: una? .+ muy cerca|^Para entrar en .+, golpea la puerta|^Para (domar esta bestia|coger este huevo)|^El Rey no va hacia el capítulo|^Atacan tu ciudad y estás lejos|^El castillo no aguantaba más|la tregua se para: |^Tregua de historia|Se juega lejos: |atacarán .+ después de que vuelvas|Atacarán tu ciudad en /;
export const cabe = (a: Aviso) => (REGLA.test(a.texto) ? 420 : a.clase === 'urgente' ? 180 : LARGO);
/** Segundos en pantalla: lo que se tarda en leerlo. */
export const duracion = (a: Aviso) => Math.min(REGLA.test(a.texto) ? 16 : 9, 2.4 + Math.min(a.texto.length, REGLA.test(a.texto) ? cabe(a) : LARGO) * 0.045 + (a.clase === 'urgente' ? 1 : 0));

export class ColaAvisos {
  cola: Aviso[] = []; historia: Hecho[] = []; /** los que se han ido sin salir en pantalla (se ven en la lista) */ sinVer = 0;
  /** Lo apunta en la lista; si es el mismo de hace poco, sube arriba y cuenta las veces en vez de repetirse. */
  anotar(a: Hecho) {
    const i = this.historia.findIndex((h, k) => k < 10 && h.texto === a.texto), n = i < 0 ? 1 : (this.historia.splice(i, 1)[0].n ?? 1) + 1;
    this.historia.unshift({ texto: a.texto, tipo: a.tipo, t: a.t, ...(n > 1 ? { n } : {}) }); if (this.historia.length > TOPE_HISTORIA) this.historia.pop();
  }
  /** Lo pone a esperar: se junta con los de su tipo, no se repite y, si la cola se llena, se cae lo menos importante (queda en la lista). */
  meter(a: Aviso) {
    if (this.cola.some((x) => x.texto === a.texto)) return;
    const j = a.grupo ? this.cola.find((x) => x.grupo === a.grupo) : undefined;
    if (j) { for (const i of a.items!) if (!j.items!.includes(i)) j.items!.push(i); j.texto = textoGrupo(j); j.t = a.t; return; }
    this.cola.push(a);
    if (this.cola.length > TOPE_COLA) this.cola.splice(this.cola.indexOf(this.cola.reduce((m, x) => (peso(x) < peso(m) ? x : m))), 1), this.sinVer++;
  }
  /** El siguiente que toca (lo urgente, lo malo y luego por orden); lo que lleva mucho esperando ya no viene a cuento. */
  sacar(t: number, soloUrgente = false, enGuerra = false): Aviso | undefined {
    if (enGuerra) for (const x of this.cola) if (x.tipo !== 'mal') x.t = t; // las buenas noticias esperan a que acabe la pelea, sin caducar
    const n = this.cola.length; this.cola = this.cola.filter((x) => x.clase === 'urgente' || t - x.t < (x.tipo === 'mal' || FAMILIA.test(x.texto) ? CADUCA_MAL : CADUCA)); this.sinVer += n - this.cola.length;
    let k = -1; this.cola.forEach((x, i) => { if ((!soloUrgente || x.clase === 'urgente') && (!enGuerra || x.tipo === 'mal') && (k < 0 || peso(x) > peso(this.cola[k]))) k = i; });
    return k < 0 ? undefined : this.cola.splice(k, 1)[0];
  }
}
/** Lo de la familia del Rey (bodas, nacimientos, mayoría de edad, herencia) pasa delante de lo corriente y aguanta más en la cola. */
const FAMILIA = /^El Rey se casa con |ha dado a luz|ya tiene 18 años|toma la corona|guarda luto/;
const peso = (a: Aviso) => (a.clase === 'urgente' ? 4 : 0) + (FAMILIA.test(a.texto) ? 2 : 0) + (a.tipo === 'mal' ? 2 : a.tipo === 'bien' ? 1 : 0);
