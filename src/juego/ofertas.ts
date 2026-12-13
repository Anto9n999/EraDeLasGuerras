/** v1.4: contactos encubiertos — los imperios no hostiles te venden cosas y te dan encargos en secreto (lógica pura). */
import * as FL from './flora';
import { IMPERIOS, type ImperioDef, type RelImperio } from './imperios';

export type TipoOferta = 'compra' | 'encargo' | 'mapa';
export interface Oferta { id: string; tipo: TipoOferta; item?: FL.IdItem; n: number; oro: number; rel: number; texto: string }
export type Hechas = Record<string, number>;
const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const COOLDOWN = 10 * 60 * 1000;
/** Ingredientes con los que comercia cada imperio (siempre los mismos). */
function pick(d: ImperioDef, k: number): FL.IdItem {
  const ing = FL.IDS_ITEMS.filter((i) => FL.ITEMS[i].tipo === 'ingrediente');
  return ing[hash(d.id + k) % ing.length];
}
export function ofertasDe(d: ImperioDef): Oferta[] {
  const a = pick(d, 1), b = pick(d, 2), c = pick(d, 3);
  return [
    { id: `${d.id}:compra`, tipo: 'compra', item: a, n: 3, oro: 90, rel: 0, texto: `Contrabando: ${FL.ITEMS[a].icono} 3 × ${FL.ITEMS[a].nombre}` },
    { id: `${d.id}:encargo`, tipo: 'encargo', item: b, n: 4, oro: 160, rel: 6, texto: `Encargo discreto: entrega ${FL.ITEMS[b].icono} 4 × ${FL.ITEMS[b].nombre}` },
    { id: `${d.id}:encargo2`, tipo: 'encargo', item: c, n: 2, oro: 120, rel: 4, texto: `Encargo discreto: entrega ${FL.ITEMS[c].icono} 2 × ${FL.ITEMS[c].nombre}` },
    { id: `${d.id}:mapa`, tipo: 'mapa', n: 1, oro: 250, rel: 0, texto: 'Mapa secreto: te revelan dónde hay otro imperio' },
  ];
}
/** Solo los imperios que no son hostiles de nacimiento y con los que tienes confianza (relación 25+ o un pacto). */
export const hayContacto = (d: ImperioDef, r: RelImperio) => d.actitud !== 'hostil' && (r.rel >= 25 || r.pacto !== 'ninguno');
export function motivoNo(o: Oferta, hechas: Hechas, ahora: number, mochila: FL.Mochila, oro: number, quedanPorDescubrir: boolean): string | null {
  if (o.tipo === 'mapa') { if (hechas[o.id]) return 'Ya te dieron este mapa.'; if (!quedanPorDescubrir) return 'Ya conoces todos los imperios.'; }
  else if (hechas[o.id] !== undefined && hechas[o.id] + COOLDOWN > ahora) return `Vuelve en ${Math.ceil((hechas[o.id] + COOLDOWN - ahora) / 60000)} min.`;
  if (o.tipo === 'compra' && oro < o.oro) return 'Te falta oro.';
  if (o.tipo === 'mapa' && oro < o.oro) return 'Te falta oro.';
  if (o.tipo === 'encargo' && FL.cuantos(mochila, o.item!) < o.n) return `Te faltan ingredientes (${FL.cuantos(mochila, o.item!)}/${o.n}).`;
  return null;
}
/** Aplica la oferta (el llamador ya comprobó `motivoNo`). Devuelve el aviso. */
export function aceptar(o: Oferta, hechas: Hechas, ahora: number, mochila: FL.Mochila, rec: { oro: number }, r: RelImperio, descubrir: () => string | null): string {
  hechas[o.id] = ahora;
  if (o.tipo === 'compra') { rec.oro -= o.oro; FL.dar(mochila, o.item!, o.n); return `🕵 Compras en secreto ${o.n} × ${FL.ITEMS[o.item!].nombre}.`; }
  if (o.tipo === 'encargo') { FL.quitar(mochila, o.item!, o.n); rec.oro += o.oro; r.rel = Math.min(100, r.rel + o.rel); return `🕵 Entregas el encargo: +${o.oro} oro y +${o.rel} de relación.`; }
  rec.oro -= o.oro;
  return `🕵 ${descubrir() ?? 'El mapa está en blanco.'}`;
}
export const imperiosPorDescubrir = (conoce: (id: string) => boolean) => IMPERIOS.filter((d) => !conoce(d.id));
