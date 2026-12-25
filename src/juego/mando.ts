// v0.99.5 «Cadena de mando». Las tropas se agrupan en COMPAÑÍAS, cada una con un oficial. El rango del oficial dice
// cuántos soldados puede mandar, qué formaciones conoce y cuánto mejora a sus hombres. Desde el menú de Mando se
// crea la compañía, se elige la formación y se le manda ir a un punto del mapa (o atacar a un enemigo).
// Lógica pura (sin DOM).

export type IdRango = 'sargento' | 'teniente' | 'capitan' | 'comandante' | 'coronel' | 'general' | 'mariscal' | 'almirante';
export interface Rango {
  id: IdRango; nombre: string; insignia: string;
  /** soldados que puede mandar */
  mando: number;
  /** +% de ataque y de vida que da a su compañía */
  bono: number;
  coste: { oro: number; comida?: number; hierro?: number };
  /** nivel de castillo y edificio que hacen falta para nombrarlo */
  nivel: number; requiere?: 'cuartel' | 'academia' | 'puerto';
  formaciones: IdFormacion[];
  desc: string;
}
export type IdFormacion = 'linea' | 'columna' | 'cuna' | 'v' | 'cuadro' | 'circulo' | 'escalonada' | 'dispersa' | 'tortuga' | 'media_luna' | 'doble_linea' | 'flecha';
export interface Formacion { id: IdFormacion; nombre: string; desc: string; ataque: number; defensa: number; vel: number }

export const FORMACIONES: Record<IdFormacion, Formacion> = {
  linea: { id: 'linea', nombre: 'Línea', desc: 'Todos hombro con hombro de cara al enemigo: el máximo de tropas golpea a la vez.', ataque: 1.05, defensa: 1, vel: 1 },
  columna: { id: 'columna', nombre: 'Columna', desc: 'En fila de a dos: la forma más rápida de mover tropas por caminos y puentes.', ataque: 0.9, defensa: 0.95, vel: 1.2 },
  doble_linea: { id: 'doble_linea', nombre: 'Doble línea', desc: 'Dos filas: la de delante aguanta y la de atrás (tiradores) dispara por encima.', ataque: 1.05, defensa: 1.05, vel: 0.95 },
  cuna: { id: 'cuna', nombre: 'Cuña', desc: 'Un triángulo con la punta hacia el enemigo: rompe sus filas al cargar.', ataque: 1.12, defensa: 0.95, vel: 1.05 },
  v: { id: 'v', nombre: 'V', desc: 'Las alas por delante: envuelven al enemigo por los lados.', ataque: 1.1, defensa: 0.97, vel: 1 },
  flecha: { id: 'flecha', nombre: 'Punta de flecha', desc: 'Una cuña estrecha y larga para atravesar y llegar al caudillo.', ataque: 1.15, defensa: 0.9, vel: 1.1 },
  media_luna: { id: 'media_luna', nombre: 'Media luna', desc: 'Un arco abierto hacia el enemigo: todos le apuntan a la vez.', ataque: 1.08, defensa: 1, vel: 0.95 },
  escalonada: { id: 'escalonada', nombre: 'Escalonada', desc: 'En diagonal, como peldaños: buena para flanquear sin exponerse.', ataque: 1.05, defensa: 1.02, vel: 1 },
  cuadro: { id: 'cuadro', nombre: 'Cuadro', desc: 'Un cuadrado mirando a todos lados: aguanta cargas de raptores y jinetes.', ataque: 0.95, defensa: 1.15, vel: 0.85 },
  circulo: { id: 'circulo', nombre: 'Círculo', desc: 'En corro alrededor de un punto: para defender una torre, un puente o al Rey.', ataque: 0.97, defensa: 1.12, vel: 0.9 },
  tortuga: { id: 'tortuga', nombre: 'Tortuga', desc: 'Muy apretados tras los escudos: casi no les hacen daño los disparos, pero avanzan despacio.', ataque: 0.85, defensa: 1.3, vel: 0.7 },
  dispersa: { id: 'dispersa', nombre: 'Dispersa', desc: 'Muy separados: los dragones, los cañones y los del clan del Humo hacen menos daño.', ataque: 0.95, defensa: 1.08, vel: 1.05 },
};
export const ORDEN_FORMACIONES: IdFormacion[] = ['linea', 'columna', 'doble_linea', 'cuna', 'v', 'flecha', 'media_luna', 'escalonada', 'cuadro', 'circulo', 'tortuga', 'dispersa'];

export const RANGOS: Rango[] = [
  { id: 'sargento', nombre: 'Sargento', insignia: 'sargento', mando: 6, bono: 0.04, coste: { oro: 60, comida: 40 }, nivel: 1, requiere: 'cuartel', formaciones: ['linea', 'columna', 'circulo'], desc: 'Un veterano que grita mucho: manda una escuadra pequeña.' },
  { id: 'teniente', nombre: 'Teniente', insignia: 'teniente', mando: 10, bono: 0.06, coste: { oro: 140, comida: 60 }, nivel: 3, requiere: 'cuartel', formaciones: ['linea', 'columna', 'circulo', 'doble_linea', 'cuna'], desc: 'Sabe leer mapas y formar una cuña.' },
  { id: 'capitan', nombre: 'Capitán', insignia: 'capitan', mando: 16, bono: 0.08, coste: { oro: 260, hierro: 40 }, nivel: 5, requiere: 'cuartel', formaciones: ['linea', 'columna', 'circulo', 'doble_linea', 'cuna', 'v', 'cuadro'], desc: 'Manda una compañía entera y conoce el cuadro contra las cargas.' },
  { id: 'comandante', nombre: 'Comandante', insignia: 'comandante', mando: 24, bono: 0.1, coste: { oro: 420, hierro: 80 }, nivel: 7, requiere: 'academia', formaciones: ['linea', 'columna', 'circulo', 'doble_linea', 'cuna', 'v', 'cuadro', 'escalonada', 'media_luna'], desc: 'Formado en la Academia de oficiales: maniobras de flanco.' },
  { id: 'coronel', nombre: 'Coronel', insignia: 'coronel', mando: 32, bono: 0.12, coste: { oro: 640, hierro: 120 }, nivel: 9, requiere: 'academia', formaciones: ['linea', 'columna', 'circulo', 'doble_linea', 'cuna', 'v', 'cuadro', 'escalonada', 'media_luna', 'tortuga'], desc: 'Un regimiento entero y la temida tortuga.' },
  { id: 'general', nombre: 'General', insignia: 'general', mando: 48, bono: 0.15, coste: { oro: 1000, hierro: 200 }, nivel: 11, requiere: 'academia', formaciones: ORDEN_FORMACIONES, desc: 'Domina todas las formaciones. Sus tropas pegan bastante más fuerte.' },
  { id: 'mariscal', nombre: 'Mariscal', insignia: 'mariscal', mando: 80, bono: 0.2, coste: { oro: 1800, hierro: 300 }, nivel: 13, requiere: 'academia', formaciones: ORDEN_FORMACIONES, desc: 'El gran estratega del reino: un ejército entero bajo su bastón.' },
  { id: 'almirante', nombre: 'Almirante', insignia: 'almirante', mando: 40, bono: 0.15, coste: { oro: 900, hierro: 150 }, nivel: 6, requiere: 'puerto', formaciones: ORDEN_FORMACIONES, desc: 'Manda la flota y las tropas que desembarcan: todas las formaciones, y +30 % a submarinos, piratas y barcos.' },
];
export const rango = (id: IdRango) => RANGOS.find((r) => r.id === id)!;

export interface Compania {
  id: number; nombre: string; rango: IdRango; oficial: string;
  miembros: number[]; formacion: IdFormacion;
  /** a dónde va (centro de la formación) y hacia dónde mira (radianes) */
  destino?: { x: number; y: number }; ang: number;
  /** escolta al Rey: la formación le sigue a donde vaya */
  escolta?: boolean;
  /** el jugador ha pedido esa formación (o la ha quitado): la escolta marcha formada; si no, cada soldado sigue al Rey a su aire (mandoSoldado.ts) */ expresa?: boolean;
  /** v0.99.214: destacamento: protege un enclave o hace de punto de control (destacamentos.ts) */
  mision?: { tipo: 'guardia' | 'control'; x: number; y: number };
  /** víveres 0-1, segundos de comida guardados en su puesto, convoy en camino y hambre acumulada */
  prov?: number; reserva?: number; convoy?: { t: number; seg: number }; hambre?: number;
  /** v0.99.216: segundos de víveres que cargan y acémilas (mulas de carga) que los llevan */ viv?: number; acemilas?: number; /** v0.99.216: transportes de víveres (bagajes.ts) */ bagaje?: Partial<Record<import('./bagajes').IdBagaje, number>>;
}
export interface Mando { companias: Compania[]; sig: number }
export const nuevo = (): Mando => ({ companias: [], sig: 1 });
export function normalizar(x: Partial<Mando> | null | undefined): Mando {
  const n = nuevo();
  if (!x || !Array.isArray(x.companias)) return n;
  return { companias: x.companias.filter((c) => c && Array.isArray(c.miembros) && RANGOS.some((r) => r.id === c.rango)), sig: x.sig ?? n.sig };
}

const NOMBRES = ['Aldo', 'Berenguer', 'Ciro', 'Doroteo', 'Elvira', 'Fáfila', 'Gonzalo', 'Hermenegildo', 'Ildara', 'Jimena', 'Lope', 'Mencía', 'Nuño', 'Ordoño', 'Pelayo', 'Ramiro', 'Sancha', 'Teresa', 'Urraca', 'Vermudo'];
const APELLIDOS = ['de la Escama', 'Rompehierro', 'del Vapor', 'Mediacola', 'el Tuerto', 'de Latón', 'Colmillo', 'Pólvora', 'Cien Batallas', 'Garra Fría', 'del Engranaje', 'Ojo de Halcón'];
const NOMBRES_COMPANIA = ['Los Escamados', 'Compañía del Dragón', 'Los Lanzas Negras', 'Guardia de Latón', 'Los Vaporosos', 'Los Colmillos', 'Hermandad del Yunque', 'Los Garras', 'Compañía de la Ceniza', 'Los del Puente', 'Guardia del Trono', 'Los Inmortales'];
export const nombreOficial = (n: number) => `${NOMBRES[(n * 7) % NOMBRES.length]} ${APELLIDOS[(n * 5 + 3) % APELLIDOS.length]}`;
export const nombreCompania = (n: number) => NOMBRES_COMPANIA[(n - 1) % NOMBRES_COMPANIA.length] + (n > NOMBRES_COMPANIA.length ? ` ${Math.ceil(n / NOMBRES_COMPANIA.length)}.ª` : '');

/** ¿Se puede nombrar? Devuelve el motivo si no. */
export function motivoNoNombrar(r: Rango, nivelCastillo: number, tiene: (t: 'cuartel' | 'academia' | 'puerto') => boolean, oro: number): string | null {
  if (nivelCastillo < r.nivel) return `Necesitas el castillo a nivel ${r.nivel}.`;
  if (r.requiere && !tiene(r.requiere)) return `Necesitas ${r.requiere === 'academia' ? 'una Academia de oficiales' : r.requiere === 'puerto' ? 'un Puerto' : 'un Cuartel'}.`;
  if (oro < r.coste.oro) return `Te faltan ${Math.ceil(r.coste.oro - oro)} de oro.`;
  return null;
}
/** Crea una compañía con esas tropas (hasta lo que el rango puede mandar; las que ya estaban en otra se cambian). */
export function crear(m: Mando, rangoId: IdRango, ids: number[]): Compania {
  const r = rango(rangoId), n = m.sig++;
  const miembros = ids.slice(0, r.mando);
  for (const c of m.companias) c.miembros = c.miembros.filter((id) => !miembros.includes(id));
  const comp: Compania = { id: n, nombre: nombreCompania(n), rango: rangoId, oficial: nombreOficial(n), miembros, formacion: r.formaciones[0], ang: -Math.PI / 2 };
  m.companias.push(comp);
  return comp;
}
/** Quita los muertos y las compañías vacías. */
export function limpiar(m: Mando, vivo: (id: number) => boolean) {
  for (const c of m.companias) c.miembros = c.miembros.filter(vivo);
}
/** ¿La escolta va en formación? Solo si se ha pedido una (en partidas de antes: si no es la de serie de su rango). */
export const enFormacion = (c: Compania) => c.expresa ?? c.formacion !== rango(c.rango).formaciones[0];
export const companiaDe = (m: Mando, id: number) => m.companias.find((c) => c.miembros.includes(id)) ?? null;
/** El rango siguiente (para ascender); el almirante no asciende. */
export function siguiente(r: IdRango): Rango | null {
  if (r === 'almirante' || r === 'mariscal') return null;
  const i = RANGOS.findIndex((x) => x.id === r);
  return RANGOS[i + 1]?.id === 'almirante' ? null : RANGOS[i + 1] ?? null;
}
/** Ascender: cambia el rango (más tropas, más formaciones). */
export function ascender(c: Compania, a: IdRango) { c.rango = a; if (!rango(a).formaciones.includes(c.formacion)) c.formacion = rango(a).formaciones[0]; }

/**
 * Posiciones de cada soldado en la formación, alrededor de (cx, cy), mirando hacia `ang` (radianes: 0 = derecha).
 * `sep` = separación entre soldados (casillas). El primero de la lista va en el puesto de honor (delante/centro).
 */
export function posiciones(f: IdFormacion, n: number, cx: number, cy: number, ang: number, sep = 1.2): [number, number][] {
  const loc: [number, number][] = []; // (adelante, lado) en unidades de `sep`
  const filas = (porFila: number, prof = 1) => { for (let i = 0; i < n; i++) { const fila = Math.floor(i / porFila), col = i % porFila, enFila = Math.min(porFila, n - fila * porFila); loc.push([-fila * prof, col - (enFila - 1) / 2]); } };
  switch (f) {
    case 'linea': filas(Math.max(1, Math.min(n, Math.ceil(n / Math.ceil(n / 12))))); break;
    case 'doble_linea': filas(Math.max(1, Math.ceil(n / 2))); break;
    case 'columna': filas(2); break;
    case 'cuadro': { const lado = Math.ceil(Math.sqrt(n)); filas(lado); break; }
    case 'tortuga': { const lado = Math.ceil(Math.sqrt(n)); filas(lado, 0.75); for (const p of loc) p[1] *= 0.75; break; }
    case 'dispersa': { const lado = Math.ceil(Math.sqrt(n)); filas(lado, 2); for (const p of loc) p[1] *= 2; break; }
    case 'cuna': case 'flecha': { // punta delante; cada fila de atrás, más ancha
      const ancho = f === 'flecha' ? 0.6 : 1;
      let i = 0;
      for (let fila = 0; i < n; fila++) for (let k = 0; k <= fila && i < n; k++, i++) loc.push([-fila * (f === 'flecha' ? 1.2 : 1), (k - fila / 2) * ancho]);
      break;
    }
    case 'v': { // como la cuña al revés: las alas por delante
      loc.push([0, 0]);
      for (let i = 1; i < n; i++) { const paso = Math.ceil(i / 2), lado = i % 2 ? -1 : 1; loc.push([paso * 0.9, lado * paso * 0.9]); }
      break;
    }
    case 'media_luna': {
      const arco = Math.min(Math.PI * 0.9, 0.35 * n), r = Math.max(2, n * 0.35);
      for (let i = 0; i < n; i++) { const a = n === 1 ? 0 : -arco / 2 + (arco * i) / (n - 1); loc.push([Math.cos(a) * r - r, Math.sin(a) * r]); }
      break;
    }
    case 'escalonada': for (let i = 0; i < n; i++) loc.push([-i * 0.6, i - (n - 1) / 2]); break;
    case 'circulo': {
      const r = Math.max(1, (n * 1.05) / (2 * Math.PI));
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; loc.push([Math.cos(a) * r, Math.sin(a) * r]); }
      break;
    }
  }
  // el centro de la formación queda en el punto marcado (no la punta)
  const ma = loc.reduce((a, q) => a + q[0], 0) / Math.max(1, loc.length), ml = loc.reduce((a, q) => a + q[1], 0) / Math.max(1, loc.length);
  for (const q of loc) { q[0] -= ma; q[1] -= ml; }
  // de (adelante, lado) a coordenadas del mundo
  const fx = Math.cos(ang), fy = Math.sin(ang), lx = -fy, ly = fx;
  return loc.map(([a, l]) => [cx + (a * fx + l * lx) * sep, cy + (a * fy + l * ly) * sep]);
}
/** Ángulo de marcha de `desde` a `hasta` (si están en el mismo sitio, el que tenía). */
export const rumbo = (desde: { x: number; y: number }, hasta: { x: number; y: number }, ant: number) => (Math.hypot(hasta.x - desde.x, hasta.y - desde.y) < 0.5 ? ant : Math.atan2(hasta.y - desde.y, hasta.x - desde.x));
/** Multiplicadores para el combate de un soldado de esa compañía. */
export function efecto(c: Compania): { ataque: number; defensa: number; vel: number } {
  const r = rango(c.rango), f = FORMACIONES[c.formacion];
  return { ataque: (1 + r.bono) * f.ataque, defensa: (1 + r.bono) * f.defensa, vel: f.vel };
}
