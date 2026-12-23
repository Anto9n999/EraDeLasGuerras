// v0.99.195 — FICHA de un edificio para el menú de construir (como los menús de Cities: Skylines o del modo
// construir de Los Sims): todo lo que hay que saber ANTES de colocarlo, en datos ordenados. Lógica pura: el dibujo,
// en main.ts (menú y tarjeta flotante al pasar el ratón o mantener pulsado en el móvil).
import { coma } from './numeros';
import { DEF, ERAS, NOMBRE_RECURSO, REQUISITO, RECURSOS, type Economia, type Recurso, type TipoEd, eraDe, faltaRequisito } from './economia';
import { texto as textoHogar } from './hogares';
import { textoMejoraEra, tieneMejoraEra } from './mejorasEra';
import { HUELLA } from './huella';
import { NOMBRE_TIPO } from '../mundo/mundo';
import { TEC } from './tecnologia';

export interface LineaFicha { icono: string; etiqueta: string; valor: string; bien?: boolean; mal?: boolean }
export interface CosteFicha { r: Recurso; n: number; tienes: number; falta: number }
export interface Ficha {
  nombre: string; desc: string; era: number; nombreEra: string; unico: boolean;
  /** 'ok' se puede construir y pagar · 'caro' falta dinero · 'bloqueado' requisito · 'era' de una era futura · 'hecho' único ya construido */
  estado: 'ok' | 'caro' | 'bloqueado' | 'era' | 'hecho';
  motivo: string | null;
  coste: CosteFicha[];
  datos: LineaFicha[];
  /** mejora que tiene en tu era y en la siguiente (si cambia de aspecto y de efecto con las eras) */
  mejoraAhora: string | null; mejoraSiguiente: string | null;
  tam: [number, number];
}
const ICONO_R: Record<string, string> = { acero: '🔩', comida: '🍖', madera: '🪵', piedra: '🪨', hierro: '⛓', carbon: '⚫', cobre: '🟠', oro: '🪙', laton: '🟡', eter: '🔷' };
export const iconoRecursoTexto = (r: string) => ICONO_R[r] ?? '•';
const lista = (l: string[]) => (l.length <= 1 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`);

/** Texto de los requisitos de un edificio (lo que hace falta haber construido o investigado). */
export function textoRequisitos(t: TipoEd): string | null {
  const r = REQUISITO[t];
  if (!r) return null;
  const p: string[] = [];
  if (r.ed?.length) p.push(lista(r.ed.map((e) => DEF[e]?.nombre.toLowerCase() ?? e)));
  if (r.casas) p.push(`${r.casas} casas`);
  if (r.castillo) p.push(`castillo de nivel ${r.castillo}`);
  if (r.tec) p.push(`investigar «${TEC[r.tec]?.nombre ?? r.tec}»`);
  if (r.hallazgo) p.push('un descubrimiento especial');
  return p.length ? `Necesita ${lista(p)}.` : null;
}

export function fichaEdificio(t: TipoEd, eco: Economia, nivelCastillo = 1, libre = false): Ficha {
  const d = DEF[t], era = d.era ?? 1, miEra = eraDe(eco);
  const yaUnico = !!d.unico && eco.edificios.some((b) => b.tipo === t);
  const req = libre ? null : faltaRequisito(eco, REQUISITO[t], nivelCastillo);
  const coste: CosteFicha[] = RECURSOS.filter((r) => d.coste[r]).map((r) => { const n = d.coste[r]!, tienes = Math.floor(eco.rec[r] ?? 0); return { r, n, tienes, falta: Math.max(0, n - tienes) }; });
  const caro = coste.some((c) => c.falta > 0);
  const estado: Ficha['estado'] = era > miEra && !libre ? 'era' : yaUnico ? 'hecho' : req ? 'bloqueado' : caro ? 'caro' : 'ok';
  const motivo = estado === 'era' ? `Se abre en la era ${era}: ${ERAS[era - 1]?.nombre ?? ''}.` : estado === 'hecho' ? 'Es único y ya lo tienes.' : estado === 'bloqueado' ? `Te falta: ${req}.` : estado === 'caro' ? `Te falta ${lista(coste.filter((c) => c.falta).map((c) => `${c.falta} de ${NOMBRE_RECURSO[c.r].toLowerCase()}`))}.` : null;
  const datos: LineaFicha[] = [];
  const tam = HUELLA[t] ?? [2, 2];
  datos.push({ icono: '📐', etiqueta: 'Tamaño', valor: `${tam[0]}×${tam[1]} casillas · se puede girar` });
  if (d.produce) {
    const p = d.produce, ter = [...new Set(p.terreno.map((x) => NOMBRE_TIPO[x]?.toLowerCase()).filter(Boolean))];
    datos.push({ icono: iconoRecursoTexto(p.r), etiqueta: 'Produce', valor: `${p.porMin} ${NOMBRE_RECURSO[p.r].toLowerCase()}/min`, bien: true });
    if (t === 'aserradero') datos.push({ icono: '🗺', etiqueta: 'Necesita', valor: 'parcelas de árboles a su lado' });
    else if (ter.length && p.modo !== 'fijo') datos.push({ icono: '🗺', etiqueta: p.modo === 'fertil' ? 'Mejor en' : 'Necesita cerca', valor: `${lista(ter.slice(0, 5))}${ter.length > 5 ? '…' : ''} (radio ${p.radio})` });
  }
  if (d.vivienda) datos.push({ icono: '🏠', etiqueta: 'Vivienda', valor: textoHogar(d.vivienda), bien: true });
  if (d.almacen) datos.push({ icono: '📦', etiqueta: 'Almacén', valor: `+${d.almacen} de capacidad`, bien: true });
  if (d.trabajadores) datos.push({ icono: '👷', etiqueta: 'Trabajadores', valor: `${d.trabajadores}` });
  datos.push({ icono: '⏱', etiqueta: 'Obra', valor: d.obra >= 60 ? `${coma(d.obra / 60, 1)} min` : `${d.obra} s` });
  if (d.unico) datos.push({ icono: '⭐', etiqueta: 'Único', valor: 'solo uno por reino' });
  const rq = textoRequisitos(t);
  if (rq) datos.push({ icono: '🔑', etiqueta: 'Requisitos', valor: rq, mal: estado === 'bloqueado' });
  const mej = tieneMejoraEra(t);
  return {
    nombre: d.nombre, desc: d.desc, era, nombreEra: ERAS[era - 1]?.nombre ?? '', unico: !!d.unico, estado, motivo, coste, datos, tam,
    mejoraAhora: mej ? textoMejoraEra(t, Math.max(miEra, era)) : null,
    mejoraSiguiente: mej && Math.max(miEra, era) < ERAS.length ? textoMejoraEra(t, Math.max(miEra, era) + 1) : null,
  };
}
