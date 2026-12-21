// v0.99.373: BUSCADOR DE CONTENIDO. Un índice con todo lo que se puede conseguir en el juego (edificios, tropas, tecnologías,
// objetos y nodos del Árbol del Saber) y una búsqueda sin tildes ni mayúsculas que dice QUÉ ES y DÓNDE SE CONSIGUE.
// Sin DOM: lo pinta main.ts. El índice se construye una vez, la primera vez que se busca.
import { DEF as DEF_ED, REQUISITO, ERAS, type Coste } from './economia';
import { DEFU } from './combate';
import { TEC, RAMAS } from './tecnologia';
import { NODOS_S } from './arbolSaber';
import { ITEMS } from './flora';

export type TipoEntrada = 'edificio' | 'tropa' | 'tecnologia' | 'objeto' | 'saber';
export interface Entrada {
  tipo: TipoEntrada; id: string; nombre: string; texto: string;
  /** dónde se consigue o cómo se desbloquea, en una frase */ donde: string;
  /** palabras extra para encontrarlo (sin tildes, en minúsculas) */ claves: string;
}
export const NOMBRE_TIPO: Record<TipoEntrada, string> = { edificio: 'Edificio', tropa: 'Tropa', tecnologia: 'Tecnología', objeto: 'Objeto', saber: 'Árbol del Saber' };

/** Minúsculas y sin tildes. */
export const limpiar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const eraNombre = (n: number) => ERAS[Math.max(0, Math.min(ERAS.length - 1, n - 1))]?.nombre ?? `era ${n}`;
const costeTexto = (c?: Coste) => Object.entries(c ?? {}).filter(([, v]) => (v ?? 0) > 0).map(([k, v]) => `${v} de ${k}`).join(', ');

function construir(): Entrada[] {
  const out: Entrada[] = [];
  for (const [id, d] of Object.entries(DEF_ED)) {
    const rq = REQUISITO[id as keyof typeof REQUISITO];
    const partes = [`se construye con el menú B (${eraNombre(d.era ?? 1)})`];
    if (rq?.ed?.length) partes.push(`necesita ${rq.ed.map((e) => DEF_ED[e]?.nombre ?? e).join(', ')}`);
    if (rq?.casas) partes.push(`${rq.casas} casas`);
    if (rq?.castillo) partes.push(`castillo de nivel ${rq.castillo}`);
    if (rq?.tec) partes.push(`la tecnología «${TEC[rq.tec]?.nombre ?? rq.tec}»`);
    const c = costeTexto(d.coste); if (c) partes.push(`cuesta ${c}`);
    out.push({ tipo: 'edificio', id, nombre: d.nombre, texto: d.desc, donde: partes.join(' · '), claves: limpiar(`${id} construir`) });
  }
  for (const [id, d] of Object.entries(DEFU)) {
    const propia = !!d.coste;
    const donde = propia
      ? `se entrena en el cuartel o su taller (${eraNombre(d.era ?? 1)})${costeTexto(d.coste) ? ` · cuesta ${costeTexto(d.coste)}` : ''}`
      : `enemigo: sale en hordas, campamentos y nidos${d.era ? ` desde la ${eraNombre(d.era)}` : ''}`;
    out.push({ tipo: 'tropa', id, nombre: d.nombre, texto: d.desc, donde, claves: limpiar(`${id} ${propia ? 'soldado ejercito unidad' : 'enemigo bestia monstruo'}`) });
  }
  for (const [id, t] of Object.entries(TEC)) {
    const rama = RAMAS.find((r) => r.id === t.rama)?.nombre ?? t.rama;
    out.push({
      tipo: 'tecnologia', id, nombre: t.nombre, texto: t.desc,
      donde: `se investiga en la Biblioteca (rama ${rama}, ${eraNombre(t.era)})${t.requiere ? ` · antes: ${TEC[t.requiere]?.nombre ?? t.requiere}` : ''} · cuesta ${costeTexto(t.coste)}`,
      claves: limpiar(`${id} investigar avance ${rama}`),
    });
  }
  for (const [id, d] of Object.entries(ITEMS)) {
    out.push({ tipo: 'objeto', id, nombre: d.nombre, texto: d.desc, donde: `se guarda en la mochila (U) · ${d.tipo}`, claves: limpiar(`${id} ${d.tipo} mochila`) });
  }
  for (const n of NODOS_S) {
    out.push({ tipo: 'saber', id: n.id, nombre: n.nombre, texto: n.desc, donde: `Árbol del Saber (Mayús+Y) · ${eraNombre(n.era)} · ${n.coste} puntos de ${n.pool}`, claves: limpiar(`${n.ref} ${n.id} saber arbol`) });
  }
  return out;
}
let indice: Entrada[] | null = null;
export const todo = (): Entrada[] => (indice ??= construir());

/** Puntúa una entrada contra las palabras de la búsqueda (todas deben aparecer). 0 = no coincide. */
function puntos(e: Entrada, palabras: string[], nombreL: string, textoL: string): number {
  let p = 0;
  for (const w of palabras) {
    let q = 0;
    if (nombreL === w) q = 100;
    else if (nombreL.startsWith(w)) q = 60;
    else if (nombreL.split(/[\s-]+/).some((x) => x.startsWith(w))) q = 45;
    else if (nombreL.includes(w)) q = 30;
    else if (e.claves.includes(w)) q = 20;
    else if (textoL.includes(w)) q = 8;
    if (!q) return 0;
    p += q;
  }
  return p;
}
const cacheL = new WeakMap<Entrada, [string, string]>();
/** Busca por nombre, id, descripción y palabras clave. Mejor primero; a igualdad, edificios y tropas antes que el resto. */
export function buscar(consulta: string, max = 40, tipos?: TipoEntrada[]): Entrada[] {
  const palabras = limpiar(consulta).split(/\s+/).filter((w) => w.length >= 2);
  if (!palabras.length) return [];
  const orden: Record<TipoEntrada, number> = { edificio: 0, tropa: 1, tecnologia: 2, objeto: 3, saber: 4 };
  const res: [number, Entrada][] = [];
  for (const e of todo()) {
    if (tipos && !tipos.includes(e.tipo)) continue;
    let l = cacheL.get(e); if (!l) { l = [limpiar(e.nombre), limpiar(e.texto)]; cacheL.set(e, l); }
    const p = puntos(e, palabras, l[0], l[1]);
    if (p) res.push([p, e]);
  }
  res.sort((a, b) => b[0] - a[0] || orden[a[1].tipo] - orden[b[1].tipo] || a[1].nombre.localeCompare(b[1].nombre));
  return res.slice(0, max).map((r) => r[1]);
}
