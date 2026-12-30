// v0.99.494 (H005): lo que dice la ficha de un edificio sobre su producción. Sale de la misma cuenta que la barra de arriba y que
// el desglose (economia.ts), para que los tres números cuadren. Sin DOM.
import * as E from './economia';
import { COSECHA, cosecha, temporada } from './cosechas';
import { NOMBRE_ESTACION } from './clima';
import * as BA from './bosqueAserradero';
import type { Economia, Ciudad, Edificio, Recurso } from './economia';

export interface Produccion { r: Recurso; /** por minuto, ahora mismo */ v: number; /** qué lo sube o lo baja */ notas: string[] }
export function produccionDe(e: Economia, c: Ciudad, b: Edificio): Produccion | null {
  const p = E.DEF[b.tipo].produce; if (!p) return null;
  const v = b.colonia !== undefined ? E.produccionEd(b, E.eraDe(e)) * E.efEd(e, b) * cosecha(b.tipo) : E.produccionPorEdificio(e, c).get(b.id)?.v ?? 0;
  const notas = [`${b.arboles ? 'Árboles' : 'Terreno'} ${Math.round(b.factor * 100)} %`, `trabajadores ${Math.round(E.efEd(e, b) * 100)} %`];
  const clima = Math.round((E.climaDeComida() - 1) * 100);
  if (p.r === 'comida' && clima && b.colonia === undefined) notas.push(`tiempo ${clima > 0 ? '+' : '−'}${Math.abs(clima)} %`);
  if (COSECHA[b.tipo] && temporada()) { const k = cosecha(b.tipo); notas.push(k ? `${NOMBRE_ESTACION[temporada()!.est].toLowerCase()} ${k >= 1 ? '+' : '−'}${Math.abs(Math.round((k - 1) * 100))} %` : `en ${NOMBRE_ESTACION[temporada()!.est].toLowerCase()} no da nada`); }
  if (b.arboles && v > 0) { const s = BA.proximoCorte(b, b.asig === undefined ? 1 : Math.min(1, b.asig / Math.max(1, E.puestos(b)))); if (s !== null) notas.push(`próximo árbol en ${s >= 60 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${Math.max(1, Math.round(s))} s`}`); }
  return { r: p.r, v, notas };
}
