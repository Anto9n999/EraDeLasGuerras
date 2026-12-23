// v0.99.366: especialización de la ciudad («vocación»). Cada ciudad tiene una puntuación en 8 vocaciones según los
// edificios que tiene (fábricas → industrial, granjas → agrícola, bancos → financiera...). En la Cámara de comercio y
// oficios el Rey declara UNA vocación de las que la ciudad ya merece: da una ventaja que crece con el nivel (1-3), una
// pequeña pega y un regalo único. Cambiarla cuesta oro y obliga a esperar.
import type { TipoEd } from './economia';

export type IdVoc = 'industrial' | 'turistica' | 'comercial' | 'agricola' | 'tecnologica' | 'universitaria' | 'financiera' | 'portuaria';
export interface EfVoc { oro?: number; comida?: number; prod?: number; animo?: number; consumo?: number; xp?: number; ataque?: number }
export interface DefVoc { nombre: string; desc: string; eds: Partial<Record<TipoEd | string, number>>; ef: EfVoc; pega: EfVoc; extra: string }

export const VOCACIONES: Record<IdVoc, DefVoc> = {
  industrial: { nombre: 'Ciudad industrial', desc: 'Chimeneas y talleres: se produce mucho más, pero el humo cansa a la gente.',
    eds: { fabrica: 3, fundicion: 3, aceria: 3, taller: 2, herreria: 1, forja: 2, laminadora: 3, fabrica_maquinaria: 3, molino_vapor: 2, mina: 1, mina_carbon: 2, mina_cobre: 2, latoneria: 2, fabrica_automatas: 3, fabrica_locomotoras: 3, tablonera: 1, aserradero: 1, cantera: 1 },
    ef: { prod: 0.15 }, pega: { animo: -4 }, extra: 'los edificios de producción trabajan un 15 % más por nivel' },
  turistica: { nombre: 'Ciudad turística', desc: 'Plazas, teatros y baños: los viajeros gastan aquí su oro y la gente vive alegre. Pero los soldados se ablandan.',
    eds: { teatro: 3, parque: 2, plaza: 2, fuente: 1, banos: 2, banos_termales: 3, monumento: 2, estatua: 1, coloso: 3, faro: 2, hipodromo: 3, posada: 2, taberna: 1, jardin_flotante: 3, pabellon_princesas: 3, templo: 1 },
    ef: { animo: 5, oro: 0.05 }, pega: { ataque: -0.03 }, extra: 'llegan viajeros: más ánimo y oro' },
  comercial: { nombre: 'Ciudad comercial', desc: 'Mercados y gremios: el oro corre por las calles, aunque los talleres pierden algo de mano.',
    eds: { mercado: 3, gremio: 3, almacen: 1, galeria_comercial: 3, aduana: 2, terminal_carga: 2, joyeria: 2, sastreria: 2, telar: 1, bodega: 1, estacion: 2 },
    ef: { oro: 0.12 }, pega: { prod: -0.03 }, extra: 'más oro de impuestos y del comercio' },
  agricola: { nombre: 'Ciudad agrícola', desc: 'Campos hasta donde alcanza la vista: comida de sobra, pero poco oro.',
    eds: { granja: 2, ganaderia: 3, molino: 2, despensa: 1, criadero: 1, corral: 1, invernadero_termal: 3, conservera: 2, conserveria_imperial: 3, pesqueria: 1, almejero: 1, mejillonera: 1, langostera: 1, algario: 2, ahumadero: 1, establo: 1 },
    ef: { comida: 0.2 }, pega: { oro: -0.03 }, extra: 'las granjas dan un 20 % más de comida por nivel' },
  tecnologica: { nombre: 'Ciudad tecnológica', desc: 'Laboratorios y máquinas del éter: todo rinde más y se gasta menos.',
    eds: { laboratorio: 3, tesla: 3, gabinete: 2, observatorio: 2, pozo_eter: 2, destileria_eter: 3, garaje: 2, hangar: 2, taller_zepelines: 3, reloj: 2, colegio_eter: 3 },
    ef: { prod: 0.08, consumo: -0.05 }, pega: { animo: -2 }, extra: 'más producción y menos consumo' },
  universitaria: { nombre: 'Ciudad universitaria', desc: 'Escuelas, bibliotecas y universidades: el Rey y su pueblo aprenden antes.',
    eds: { universidad: 4, biblioteca: 2, escuela: 2, academia: 2, colegio_eter: 2, escuela_naval: 2, censo: 1, cartografo: 1, observatorio: 1 },
    ef: { xp: 0.1, prod: 0.03 }, pega: { oro: -0.02 }, extra: 'el Rey gana más experiencia' },
  financiera: { nombre: 'Ciudad financiera', desc: 'Bancos y lonjas: el dinero crea dinero. Al pueblo llano no le hace gracia.',
    eds: { banco: 4, ayuntamiento: 1, embajada: 2, mansion: 2, joyeria: 1, censo: 1, aduana: 1, taller_real: 2 },
    ef: { oro: 0.1 }, pega: { animo: -2 }, extra: 'más oro, y el oro guardado da intereses' },
  portuaria: { nombre: 'Ciudad portuaria', desc: 'Muelles, barcos y pescado: comida y comercio por mar.',
    eds: { puerto: 4, pesqueria: 2, mejillonera: 2, langostera: 2, ostreria: 2, ahumadero: 1, astillero: 3, faro_costa: 2, faro: 1, dique: 2, molino_coral: 2, escuela_naval: 2, terminal_carga: 1 },
    ef: { comida: 0.08, oro: 0.06 }, pega: { prod: -0.02 }, extra: 'comida y oro del mar' },
};
export const IDS_VOC = Object.keys(VOCACIONES) as IdVoc[];

/** Puntos de vocación según los edificios terminados (con su nivel). */
export function puntos(eds: { tipo: string; nivel: number; obra: number }[]): Record<IdVoc, number> {
  const r = Object.fromEntries(IDS_VOC.map((v) => [v, 0])) as Record<IdVoc, number>;
  for (const b of eds) if (b.obra <= 0) for (const v of IDS_VOC) { const p = VOCACIONES[v].eds[b.tipo]; if (p) r[v] += p * Math.max(1, b.nivel); }
  return r;
}
/** Nivel de vocación según los puntos: 0 = aún no la merece; 1 a 3. */
export const UMBRALES = [8, 20, 40];
export function nivel(p: number): number { let n = 0; for (const u of UMBRALES) if (p >= u) n++; return n; }

export interface EstadoVoc { actual: IdVoc | null; desde: number; cambios: number }
export const nuevo = (): EstadoVoc => ({ actual: null, desde: 0, cambios: 0 });
export function normalizar(e?: Partial<EstadoVoc>): EstadoVoc {
  return { actual: e?.actual && e.actual in VOCACIONES ? e.actual : null, desde: Number(e?.desde) || 0, cambios: Math.max(0, Math.floor(Number(e?.cambios) || 0)) };
}
/** Días de reino que hay que esperar para volver a cambiar. */
export const ESPERA_DIAS = 3;
export const costeCambio = (cambios: number, era: number) => cambios === 0 ? 0 : 400 * era * Math.min(4, cambios);
export function motivoNo(e: EstadoVoc, v: IdVoc, pts: Record<IdVoc, number>, dia: number): string | null {
  if (e.actual === v) return 'ya es tu vocación';
  if (nivel(pts[v]) < 1) return `faltan edificios (${pts[v]}/${UMBRALES[0]} puntos)`;
  if (e.actual && dia - e.desde < ESPERA_DIAS) return `podrás cambiar el día ${e.desde + ESPERA_DIAS}`;
  return null;
}
export function declarar(e: EstadoVoc, v: IdVoc, pts: Record<IdVoc, number>, dia: number): boolean {
  if (motivoNo(e, v, pts, dia)) return false;
  e.actual = v; e.desde = dia; e.cambios++; return true;
}
/** Efectos de la vocación activa: la ventaja × nivel × valor de la Cámara; la pega no crece. */
export function efectos(e: EstadoVoc, pts: Record<IdVoc, number>, camara = 1): Required<EfVoc> {
  const r = { oro: 0, comida: 0, prod: 0, animo: 0, consumo: 0, xp: 0, ataque: 0 };
  if (!e.actual) return r;
  const d = VOCACIONES[e.actual], n = Math.max(1, nivel(pts[e.actual]));
  for (const [k, v] of Object.entries(d.ef) as [keyof EfVoc, number][]) r[k] += v * (0.6 + 0.4 * n) * camara;
  for (const [k, v] of Object.entries(d.pega) as [keyof EfVoc, number][]) r[k] += v;
  return r;
}
/** Intereses de la ciudad financiera: oro por minuto según el oro guardado (tope). */
export const interes = (oro: number, n: number) => Math.min(60 * n, Math.max(0, oro) * 0.002 * n);
export function textoEf(ef: EfVoc): string {
  const t: string[] = [], pc = (v: number) => `${v > 0 ? '+' : ''}${Math.round(v * 100)} %`;
  if (ef.oro) t.push(`${pc(ef.oro)} oro`); if (ef.comida) t.push(`${pc(ef.comida)} comida`); if (ef.prod) t.push(`${pc(ef.prod)} producción`);
  if (ef.consumo) t.push(`${pc(ef.consumo)} consumo`); if (ef.xp) t.push(`${pc(ef.xp)} experiencia`); if (ef.ataque) t.push(`${pc(ef.ataque)} ataque`);
  if (ef.animo) t.push(`${ef.animo > 0 ? '+' : ''}${Math.round(ef.animo)} ánimo`);
  return t.join(', ');
}
