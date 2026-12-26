/** v0.99.376 (petición del usuario): SAGAS. Aventuras opcionales con misterio y personajes para las zonas sin historia propia:
 *  la Z2 (se descubre interrogando piratas), la Z4 (reinos del hielo) y la Z5 (Imperio Topo), con infiltraciones a escondidas.
 *  Motor puro: los textos están en sagasDatos.ts, el sigilo en sigilo.ts y los sitios del mundo en sagasSitios.ts. */
import type { Recurso } from './economia';
import type { TipoU } from './combate';
import { SAGAS } from './sagasDatos';

export type IdSaga = 'mar' | 'hielo' | 'topo';
export const IDS_SAGA: IdSaga[] = ['mar', 'hielo', 'topo'];
export type Rec = Partial<Record<Recurso, number>>;
/** `q`: quién habla (clave de ACTORES_SAGA, 'rey' o 'nar' = narrador). `si`: sólo si elegiste esa marca antes. */
export interface Linea { q: string; t: string; si?: string }
export interface Opcion { texto: string; respuesta: Linea[]; marca: string; coste?: Rec; premio?: Rec; /** el dibujo de su final (el de ese capítulo); si no, sigue el mismo */ lam?: number }
export interface Escena { /** v0.99.499 (H046): dibujo de otro capítulo, si el de este cuenta el final antes de elegir */ lam?: number; lineas: Linea[]; opciones?: Opcion[] }
export interface Marca { nombre: string; texto: string }
export type Obj =
  | { t: 'confesiones'; n: number; rumores: string[] }
  | { t: 'charla'; sitio: string }
  | { t: 'caza'; sitio: string; nombre: string; guardia: TipoU[]; mult: number; jefe?: { tipo: TipoU; nombre: string; mult: number; /** v0.99.499: más vida sin pegar más fuerte */ aguante?: number } }
  | { t: 'naval'; sitio: string; nombre: string; flota: TipoU[]; mult: number }
  | { t: 'infiltra'; sitio: string; disfraz: string; guardias: number; marcas: Marca[] };
/** `escena` sale al CUMPLIR el objetivo; `diario` es lo que apunta el Rey mientras lo tiene pendiente. */
export interface Paso { titulo: string; diario: string; obj: Obj; escena: Escena; premio?: Rec }
export interface Saga { id: IdSaga; zona: string; titulo: string; lema: string; comoEmpieza: string; pasos: Paso[]; recompensa: string; /** epílogos según la marca final (el primero que coincida) */ epilogos: { si: string; texto: string }[] }

export interface Sitio { x: number; y: number; nombre: string; /** plaza o isla a la que pertenece */ clave?: string; /** a qué distancia se llega */ r: number; /** v0.99.499 (H042): plaza ya conquistada: nadie se infiltra en lo suyo, se pregunta */ mia?: boolean }
export interface Prog { paso: number; n: number; marcas: string[]; sitio: Sitio | null; vistas: number[]; usados: string[]; fin?: boolean }
export interface EstadoSagas { prog: Partial<Record<IdSaga, Prog>>; seguida: IdSaga | null; /** ¿zarpa el Rey en la Gaviota Negra? */ gaviota: boolean; /** v0.99.499 (H044): ya se le explicó cómo infiltrarse */ reglas?: boolean }
/** Las reglas de infiltrarse, enteras: salen en una carta la primera vez. */
export const REGLAS_SIGILO = '1. Los guardias solo ven lo que alcanza su luz amarilla, y las casas la tapan.\n2. Ve andando: si corres, te oyen.\n3. En cada marca azul, quédate quieto hasta que se llene el aro.\n4. Si se llena tu barra de sospecha, dan la alarma. Corre fuera y vuelve a intentarlo.\n5. Con todo averiguado, sal de la ciudad.';
export const nuevo = (): EstadoSagas => ({ prog: {}, seguida: null, gaviota: false });
export function normalizar(x?: Partial<EstadoSagas> | null): EstadoSagas {
  const e = nuevo();
  for (const id of IDS_SAGA) {
    const p = x?.prog?.[id]; if (!p || !Number.isInteger(p.paso) || p.paso < 0) continue;
    const s = p.sitio, bien = s && Number.isFinite(s.x) && Number.isFinite(s.y);
    const fin = !!p.fin || p.paso >= SAGAS[id].pasos.length;
    e.prog[id] = { paso: Math.min(p.paso, SAGAS[id].pasos.length), n: Math.max(0, p.n | 0), marcas: Array.isArray(p.marcas) ? p.marcas.map(String) : [], sitio: bien ? { x: s.x, y: s.y, nombre: String(s.nombre ?? ''), clave: s.clave, r: Number(s.r) || 5, ...(s.mia ? { mia: true } : {}) } : null, vistas: Array.isArray(p.vistas) ? p.vistas.filter((v) => Number.isInteger(v)) : [], usados: Array.isArray(p.usados) ? p.usados.map(String) : [], ...(fin ? { fin: true } : {}) };
  }
  if (x?.seguida && e.prog[x.seguida] && !e.prog[x.seguida]!.fin) e.seguida = x.seguida;
  e.gaviota = !!x?.gaviota && tieneGaviota(e); if (x?.reglas) e.reglas = true;
  return e;
}
/** Empieza una saga (si no estaba empezada) y la sigue si no seguías otra. */
export function empezar(e: EstadoSagas, id: IdSaga): boolean {
  if (e.prog[id]) return false;
  e.prog[id] = { paso: 0, n: 0, marcas: [], sitio: null, vistas: [], usados: [] };
  e.seguida ??= id;
  return true;
}
export const pasoDe = (e: EstadoSagas, id: IdSaga): Paso | null => { const p = e.prog[id]; return p && !p.fin ? SAGAS[id].pasos[p.paso] ?? null : null; };
/** Líneas que tocan según lo que elegiste. */
export const lineasDe = (l: Linea[], marcas: string[]) => l.filter((x) => !x.si || marcas.includes(x.si));
/** Un preso confiesa: cuenta para la saga del mar. Devuelve el rumor y si con él se cumple el paso (null si no toca). */
export function confesion(e: EstadoSagas): { rumor: string; cumple: boolean; empieza: boolean } | null {
  const empieza = empezar(e, 'mar'), p = e.prog.mar!, ps = pasoDe(e, 'mar');
  if (!ps || ps.obj.t !== 'confesiones') return null;
  const rumor = ps.obj.rumores[Math.min(p.n, ps.obj.rumores.length - 1)];
  p.n++;
  return { rumor, cumple: p.n >= ps.obj.n, empieza };
}
/** ¿Está pendiente de cerrar un paso de confesiones? (por si se cerró el juego antes de ver la escena) */
export const confesionesListas = (e: EstadoSagas) => { const ps = pasoDe(e, 'mar'); return !!ps && ps.obj.t === 'confesiones' && e.prog.mar!.n >= ps.obj.n; };
/** Cumple el paso actual (con la opción elegida, si la escena la pide) y pasa al siguiente. */
export function avanzar(e: EstadoSagas, id: IdSaga, opcion?: number): { premio: Rec; coste: Rec; fin: boolean } | null {
  const p = e.prog[id], ps = pasoDe(e, id); if (!p || !ps) return null;
  const op = ps.escena.opciones?.[opcion ?? -1];
  if (ps.escena.opciones && !op) return null;
  const premio: Rec = {}; for (const r of [ps.premio, op?.premio]) for (const [k, v] of Object.entries(r ?? {})) premio[k as Recurso] = (premio[k as Recurso] ?? 0) + (v ?? 0);
  if (op) p.marcas.push(op.marca);
  if (p.sitio?.clave) p.usados.push(p.sitio.clave);
  p.paso++; p.n = 0; p.sitio = null; p.vistas = [];
  if (p.paso >= SAGAS[id].pasos.length) { p.fin = true; if (e.seguida === id) e.seguida = IDS_SAGA.find((i) => e.prog[i] && !e.prog[i]!.fin) ?? null; if (id === 'mar') e.gaviota = true; }
  return { premio, coste: op?.coste ?? {}, fin: !!p.fin };
}
export const epilogo = (e: EstadoSagas, id: IdSaga) => { const m = e.prog[id]?.marcas ?? []; return SAGAS[id].epilogos.find((x) => m.includes(x.si))?.texto ?? ''; };
/** Lo que el diario enseña de los pasos ya cumplidos. */
export const recorrido = (e: EstadoSagas, id: IdSaga) => SAGAS[id].pasos.slice(0, e.prog[id]?.paso ?? 0).map((p) => p.titulo);
/** «Santuario de…» → «el Santuario de…»: los nombres de islas y plazas con su artículo */
const conArt = (n: string) => (/^(Santuario|Bastión) de /.test(n) ? 'el ' + n : /^(Cripta|Guarida|Isla salvaje) de /.test(n) ? 'la ' + n : n);
const a_ = (n: string) => (n.startsWith('el ') ? 'al ' + n.slice(3) : 'a ' + n);
/** Frase corta del objetivo actual. */
export function objetivo(ps: Paso, p: Prog): string {
  const o = ps.obj, s = conArt(p.sitio?.nombre ?? 'un sitio por descubrir');
  switch (o.t) {
    case 'confesiones': return `Haz confesar a capitanes piratas en tu Calabozo (${p.n}/${o.n}).`;
    case 'charla': return `Ve ${a_(s)} y pulsa E.`;
    case 'caza': return `Vence ${a_(o.nombre)} en ${s}.`;
    case 'naval': return `Hunde ${a_(o.nombre)} con tu barco en ${s}.`;
    case 'infiltra': if (p.sitio?.mia) return `${s.replace(/^e/, 'E').replace(/^l/, 'L')} ya es de los tuyos: no hace falta disfraz. Ve allí y pregunta (E).`; return p.vistas.length >= o.marcas.length ? `Sal de ${s} sin que te vean.` : `Entra solo y a pie en ${s}, disfrazado de ${o.disfraz}: ${o.marcas.filter((_, i) => !p.vistas.includes(i)).map((m) => m.nombre).join(', ')} (${p.vistas.length}/${o.marcas.length}).`;
  }
}

/** Lo que hay que hacer ahora. Si aún no hay sitio (el Rey se ha ido de esa parte del mundo), dice adónde volver. */
const VOLVER: Record<IdSaga, string> = {
  mar: 'Vuelve al mar del oeste: allí sabrás adónde ir.',
  hielo: 'Vuelve al continente helado, al norte, más allá del mar de hielo: al pisarlo sabrás adónde ir.',
  topo: 'Vuelve a bajar a las cuevas del sur: al llegar sabrás adónde ir.',
};
export const queHacer = (id: IdSaga, ps: Paso, p: Prog): string => (!p.sitio && ps.obj.t !== 'confesiones' ? VOLVER[id] : objetivo(ps, p));

/** v0.99.499 (H041): el capítulo de la aventura que sigues se juega lejos de casa (`dist` es del sitio al centro de la ciudad; sin sitio, hay que
 *  volver a esa parte del mundo). Las confesiones son en tu calabozo. Con esto, la tregua de historia vale también para las aventuras. */
export function capituloLejos(e: EstadoSagas, dist: (s: Sitio) => number, desde: number): boolean {
  const p = e.seguida ? e.prog[e.seguida] : undefined, ps = e.seguida ? pasoDe(e, e.seguida) : null;
  return !!p && !!ps && ps.obj.t !== 'confesiones' && p.n < 1 && (!p.sitio || dist(p.sitio) > desde);
}
/** capítulos cumplidos, con nombres que no chocan con los de las historias: gastan y recargan el MISMO tiempo de tregua */
export const capsHechos = (e: EstadoSagas): Record<string, number> => Object.fromEntries(Object.entries(e.prog).map(([id, p]) => ['saga:' + id, p!.paso]));

// ---------------- recompensas de cada saga ----------------
export const tieneGaviota = (e: EstadoSagas) => !!e.prog.mar?.fin;
/** LA GAVIOTA NEGRA: el barco más rápido del juego, sólo de transporte. No rompe hielo, no lleva escolta ni máquinas, cabe poca
 *  gente y pocos víveres, y sus cañones son de saludo. */
export const GAVIOTA = { vel: 2.1, tropas: 4, viveres: 2 * 3600, nivelCanon: 1 } as const;
export const enGaviota = (e: EstadoSagas, navegando: boolean) => navegando && e.gaviota && tieneGaviota(e);
/** Isaura al timón: los corsarios tardan el doble en encontrarte (sólo si le pediste que volviera al mar). */
export const esperaIsaura = (e: EstadoSagas) => (tieneGaviota(e) && e.prog.mar!.marcas.includes('isaura_vuelve') ? 2 : 1);
/** La capa de Nadie (Z4): los guardias tardan más en reconocerte y la nieve te frena menos. */
export const CAPA = { sospecha: 0.65, nieve: 1.15 } as const;
export const tieneCapa = (e: EstadoSagas) => !!e.prog.hielo?.fin;
/** Lo que pagas por una tregua al Imperio Topo tras la saga de la Z5. */
export const tributoTopo = (e: EstadoSagas) => (e.prog.topo?.fin ? (e.prog.topo.marcas.includes('topo_verdad') ? 0.2 : 0.5) : 1);
