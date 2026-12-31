// CUÁNDO PELEA UN SOLDADO. Antes atacaba a todo lo que entrara en su radio (8 casillas), aunque fuera una bestia tranquila que no molestaba a nadie:
// explorando, un soldado se iba solo contra ella y moría. Ahora mira lo que hace el Rey y lo que hacen los demás.
//
//  · Siguiendo al Rey solo entra si: el Rey ha atacado a ese enemigo (o a su grupo), el enemigo va a por el Rey o a por un compañero, o le han pegado.
//  · Un enemigo cerca que no ha hecho nada: se vigila (mandoSoldado.ts lo pone en guardia mirándolo), y no se dispara primero.
//  · Si el Rey se aleja, se deja la pelea. Si el enemigo es muy superior, no se va de uno en uno: se espera al Rey y al grupo.
//  · Defendiendo la aldea: a hordas, invasores y a lo que venga a hacer daño; no a la bestia que pasa.
//  · Con orden expresa del jugador («A la carga»), se obedece siempre (eso ni pasa por aquí).
export interface Bicho { id: number; x: number; y: number; vida: number; bando: string; horda?: boolean; campamento?: string; nido?: string; zona?: string; calma?: number }
/** Segundos que dura el enfado después de la última agresión. */
export const MEMORIA = 7;
/** Los del mismo grupo a menos de esto del atacado entran también. */
export const GRUPO_R = 14;
/** Con el Rey más lejos que esto del enemigo, quien lo sigue lo deja (con una horda aguanta más). */
export const REY_LEJOS = 10, REY_LEJOS_HORDA = 14;
/** Y si además se está yendo, basta con esto. */
export const REY_SE_VA = 6.5;
/** Muy superior: la fuerza del enemigo es más de tantas veces la de los que están juntos. */
export const SUPERIOR = 2;
/** v0.99.528 (H101): al que pega a un soldado le contestan él y los que estén a menos de esto del golpe, esté donde esté el Rey, y sin perseguirlo más allá. */
export const SOCORRO_R = 8;
/** Lo que dura esa respuesta después del último golpe. */
export const SOCORRO_S = 5;
/** Andando el Rey, los de la cola siguen con él hasta esta distancia: con 10, los últimos se quedaban a pelear y morían a 40 casillas de él. */
export const REY_LEJOS_ANDANDO = 20;
/** Quien contesta no se aleja más que esto de donde estaba (o de lo que da su correa, si tiene puesto): uno que dispara y recula se los llevaba a 70 casillas de la ciudad, golpe a golpe. */
export const SOCORRO_TIRA = 8;
/** ¿Sigue contestando sin que lo arrastren? `desde`: donde estaba al empezar; `sitio`: a cuánto está de su puesto (o del Rey) y su correa. */
export const sinArrastre = (u: { x: number; y: number }, desde: { x: number; y: number }, puesto: Puesto, aSitio: number, correa: number) => aSitio <= correa + (puesto === 'apostado' ? 3 : SOCORRO_TIRA) || (puesto === 'sigue' && Math.hypot(u.x - desde.x, u.y - desde.y) <= SOCORRO_TIRA);

export interface Agravios { /** enemigo → hasta cuándo se le tiene por agresor */ malos: Map<number, number>; /** grupo atacado por el Rey (o que ha atacado) → hasta cuándo */ grupos: Map<string, { t: number; x: number; y: number }>; vida: Map<number, number>; /** el Rey está asaltando una ciudad */ asalto: number; /** v0.99.535 (H113): cuándo tiraron por última vez las torres enemigas a tu tropa */ tiran?: number; t: number; /** v0.99.528 (H101): quien ha pegado a un soldado → hasta cuándo y dónde estaba el herido */ pegan: Map<number, { t: number; x: number; y: number }> }
export const nuevos = (): Agravios => ({ malos: new Map(), grupos: new Map(), vida: new Map(), asalto: 0, t: 0, pegan: new Map() });
export const grupoDe = (e: Bicho): string | null => e.campamento ?? e.nido ?? (e.zona ? 'z:' + e.zona : null) ?? null;
/** Viene a hacer daño por oficio: la horda, los asaltantes y los enemigos sueltos (los que no son de un campamento, un nido ni una zona suya). */
export const invasor = (e: Bicho) => !!e.horda || (e.zona ? e.zona.startsWith('asalto') : e.bando === 'horda' && !e.campamento && !e.nido);

/** Este enemigo ha ido a por el Rey o a por uno de los nuestros. */
export function seMete(a: Agravios, e: Bicho) { a.malos.set(e.id, a.t + MEMORIA); }
/** `e` acaba de pegar a un soldado que está en `v`. */
export function haPegado(a: Agravios, e: Bicho, v: { x: number; y: number }) { seMete(a, e); a.pegan.set(e.id, { t: a.t + SOCORRO_S, x: v.x, y: v.y }); }
/** ¿Dónde hay que contestarle? null si no ha pegado a nadie hace poco o si el soldado `u` o él están lejos del golpe (no se le persigue). */
export function socorro(a: Agravios, e: Bicho, u: { x: number; y: number }): { x: number; y: number } | null {
  const q = a.pegan.get(e.id); if (!q || q.t < a.t) return null;
  return Math.hypot(u.x - q.x, u.y - q.y) < SOCORRO_R && Math.hypot(e.x - q.x, e.y - q.y) < SOCORRO_R ? q : null;
}
/** Una vez por fotograma: a quien ha perdido vida desde la última vez lo ha atacado alguien (el Rey, una torre, un compañero): él y su grupo son de la pelea. */
export function mirar(a: Agravios, enemigos: Iterable<Bicho>, dt: number) {
  a.t += dt;
  const vivos = new Set<number>();
  for (const e of enemigos) {
    vivos.add(e.id); const v = a.vida.get(e.id);
    if (v !== undefined && e.vida < v - 0.01) { a.malos.set(e.id, a.t + MEMORIA); const g = grupoDe(e); if (g) a.grupos.set(g, { t: a.t + MEMORIA, x: e.x, y: e.y }); }
    if (v !== e.vida) a.vida.set(e.id, e.vida);
  }
  if (a.vida.size > vivos.size) for (const id of a.vida.keys()) if (!vivos.has(id)) { a.vida.delete(id); a.malos.delete(id); }
  for (const [id, q] of a.pegan) if (q.t < a.t) a.pegan.delete(id);
  for (const [g, q] of a.grupos) if (q.t < a.t) a.grupos.delete(g);
}
/** ¿Ha dado motivos (él o su grupo)? */
export function agresor(a: Agravios, e: Bicho): boolean {
  if ((a.malos.get(e.id) ?? -1) >= a.t) return true;
  const g = a.grupos.size ? grupoDe(e) : null, q = g ? a.grupos.get(g) : undefined;
  return !!q && Math.hypot(q.x - e.x, q.y - e.y) < GRUPO_R;
}

export type Puesto = 'sigue' | 'defiende' | 'apostado';
export interface Rey { x: number; y: number; /** velocidad */ vx: number; vy: number; vivo: boolean }
/** ¿Puede ir a por este enemigo? */
export function permiso(a: Agravios, e: Bicho, puesto: Puesto, rey: Rey, aldea: { x: number; y: number; radio: number } | null, u?: { x: number; y: number }): boolean {
  if (u && a.pegan.size && socorro(a, e, u) && (Math.hypot(rey.vx, rey.vy) < 1.2 || Math.hypot(rey.x - u.x, rey.y - u.y) > REY_LEJOS_ANDANDO)) return true; // H101: con el Rey quieto o lejos, al que pega se le contesta (si van andando con él, siguen con él)
  if (puesto === 'apostado') return e.bando !== 'salvaje' || invasor(e) || agresor(a, e); // lo han mandado aquí: a los enemigos, sí; a la bestia tranquila, no
  if (puesto === 'defiende') return invasor(e) || agresor(a, e) || (e.bando !== 'salvaje' && !!aldea && Math.hypot(e.x - aldea.x, e.y - aldea.y) < aldea.radio + 4);
  if (!agresor(a, e) && !invasor(e) && !(a.asalto > a.t && e.bando !== 'salvaje')) return false;
  if (invasor(e) && (a.malos.get(e.id) ?? -1) >= a.t && Math.hypot(e.x - rey.x, e.y - rey.y) < REY_LEJOS_HORDA + 10 && Math.hypot(rey.vx, rey.vy) < 1.2) return true; // al atacante que pega desde lejos se le contesta (la correa de combate.ts ya dice hasta dónde)
  return !rey.vivo || !loDeja(e, rey);
}
/** ¿El Rey ya no está en esa pelea? */
export function loDeja(e: Bicho, rey: Rey): boolean {
  const dx = rey.x - e.x, dy = rey.y - e.y, d = Math.hypot(dx, dy);
  if (d > (invasor(e) ? REY_LEJOS_HORDA : REY_LEJOS)) return true;
  const v = Math.hypot(rey.vx, rey.vy);
  return v > 1.2 && d > REY_SE_VA && (dx * rey.vx + dy * rey.vy) / (d * v) > 0.35;
}
/** Fuerza de uno para comparar grupos: aguante por pegada. */
export const fuerza = (vida: number, ataque: number, cd: number) => Math.sqrt(Math.max(0, vida) * ataque / Math.max(0.3, cd));
/** ¿Es un suicidio ir? (y no hay más remedio que esperar al grupo) */
export const suicidio = (enemigos: number, nuestros: number) => enemigos > nuestros * SUPERIOR;
