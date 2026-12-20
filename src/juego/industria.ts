// v0.99.303: INDUSTRIA (Era Industrial), al estilo del DLC Industries de Cities: Skylines. CADENAS DE PRODUCCIÓN 100 % AUTOMÁTICAS:
// la materia prima (madera, comida, hierro, carbón…) sale de los extractores de siempre; las FÁBRICAS la transforman en MERCANCÍAS
// (tablones, muebles, harina, conservas, chapas, maquinaria) sin que el jugador mueva nada (cada planta coge lo que necesita del almacén
// y deja lo hecho en él); la TERMINAL DE CARGA vende solo lo que sobra, y la ciudad gasta sola lo que le sirve:
//   muebles -> ánimo · conservas -> comida · maquinaria -> +10 % a toda la producción de materias primas.
// Módulo puro: `economia.ts` lo llama desde `simular`, `tasas` y `felicidad`.
import type { Recurso } from './economia';

export type Merc = 'tablones' | 'muebles' | 'harina' | 'conservas' | 'chapas' | 'maquinaria' | 'tela' | 'ropa';
export const MERCS: Merc[] = ['tablones', 'muebles', 'harina', 'conservas', 'chapas', 'maquinaria', 'tela', 'ropa'];
export const NOMBRE_MERC: Record<Merc, string> = { tablones: 'Tablones', muebles: 'Muebles', harina: 'Harina', conservas: 'Conservas', chapas: 'Chapas de acero', maquinaria: 'Maquinaria', tela: 'Tela', ropa: 'Ropa' };
export const DESC_MERC: Record<Merc, string> = {
  tablones: 'Madera serrada. La usa la ebanistería.', muebles: 'Dan ánimo a toda la ciudad mientras haya (se gastan poco a poco).',
  harina: 'Trigo molido. La usa la conservera.', conservas: 'Comida que dura: la ciudad las gasta sola cuando escasea la comida (5 de comida cada una).',
  tela: 'Telas de la hilandería. La usa la sastrería.', ropa: 'Con ropa en el almacén la gente paga más impuestos (+6 % de oro).',
  chapas: 'Hierro laminado. La usa la fábrica de maquinaria.', maquinaria: 'Con maquinaria en el almacén, todos los extractores rinden un 10 % más.',
};
/** Oro por unidad al venderla fuera (la terminal de carga). */
export const PRECIO_MERC: Record<Merc, number> = { tablones: 3, muebles: 16, harina: 4, conservas: 9, chapas: 7, maquinaria: 34, tela: 5, ropa: 15 };
/** Lo que la ciudad se guarda para sí antes de vender el resto. */
export const RESERVA_MERC: Record<Merc, number> = { tablones: 0, muebles: 40, harina: 0, conservas: 80, chapas: 0, maquinaria: 12, tela: 0, ropa: 30 };
export type Insumo = Recurso | Merc;
export type Planta = 'tablonera' | 'ebanisteria' | 'molino_vapor' | 'conservera' | 'laminadora' | 'fabrica_maquinaria' | 'hilanderia' | 'sastreria';
export type Cadena = 'forestal' | 'agricola' | 'metal' | 'textil';
export interface Receta { cadena: Cadena; etapa: 1 | 2; entra: Partial<Record<Insumo, number>>; sale: Partial<Record<Merc, number>> }
/** Por minuto y nivel. */
export const PLANTAS: Record<Planta, Receta> = {
  tablonera: { cadena: 'forestal', etapa: 1, entra: { madera: 24 }, sale: { tablones: 16 } },
  ebanisteria: { cadena: 'forestal', etapa: 2, entra: { tablones: 8, hierro: 1 }, sale: { muebles: 4 } },
  molino_vapor: { cadena: 'agricola', etapa: 1, entra: { comida: 30, carbon: 1 }, sale: { harina: 20 } },
  conservera: { cadena: 'agricola', etapa: 2, entra: { harina: 10, hierro: 1 }, sale: { conservas: 7 } },
  laminadora: { cadena: 'metal', etapa: 1, entra: { hierro: 12, carbon: 4 }, sale: { chapas: 8 } },
  fabrica_maquinaria: { cadena: 'metal', etapa: 2, entra: { chapas: 6, laton: 2 }, sale: { maquinaria: 3 } },
  hilanderia: { cadena: 'textil', etapa: 1, entra: { comida: 16, carbon: 1 }, sale: { tela: 12 } },
  sastreria: { cadena: 'textil', etapa: 2, entra: { tela: 8, laton: 1 }, sale: { ropa: 5 } },
};
export const NOMBRE_CADENA: Record<Cadena, string> = { forestal: 'Industria forestal', agricola: 'Industria agrícola', metal: 'Industria del metal', textil: 'Industria textil' };
export const esPlanta = (t: string): t is Planta => t in PLANTAS;
export const TERMINAL = 'terminal_carga';
/** Un camión de la industria (se mueve de verdad por las calles: ver camiones.ts). */
export interface Camion { id: number; x: number; y: number; estado: 'libre' | 'va' | 'vuelve'; obj?: number; carga?: { m: Merc; n: number }; ruta?: [number, number][]; ri?: number; noLlega?: number[] }
/** Unidades que sale por minuto y nivel de la terminal (camiones y vagones automáticos). */
export const EXPORTA_MIN = 20;
/** Hueco de almacén para mercancías: base + el de cada terminal y almacén. */
export const capMerc = (almacenes: number, terminales: number) => 120 + 60 * almacenes + 120 * terminales;

export interface Almacen { rec: Record<string, number>; merc?: Partial<Record<Merc, number>> }
export interface EdI { tipo: string; nivel: number; obra: number; ind?: string; /** lo hecho que espera en la puerta a que un camión lo lleve al almacén */ stockM?: Partial<Record<Merc, number>> }
/** Lo que cabe en la puerta de una planta de cada mercancía. */
export const PUERTA_MAX = 40;
export const totalPuerta = (b: EdI) => Object.values(b.stockM ?? {}).reduce((n, v) => n + (v ?? 0), 0);
export interface Informe { prod: Partial<Record<Merc, number>>; gasto: Partial<Record<Insumo, number>>; oro: number }
const stock = (a: Almacen, i: Insumo) => (MERCS.includes(i as Merc) ? a.merc?.[i as Merc] ?? 0 : a.rec[i] ?? 0);
const poner = (a: Almacen, i: Insumo, d: number) => { if (MERCS.includes(i as Merc)) { a.merc = a.merc ?? {}; a.merc[i as Merc] = Math.max(0, (a.merc[i as Merc] ?? 0) + d); } else a.rec[i] = Math.max(0, (a.rec[i] ?? 0) + d); };

/** Un paso de `dt` segundos de toda la industria: plantas, terminales y consumo de la ciudad. Devuelve lo hecho (para el panel). */
export function simular(a: Almacen, edificios: readonly EdI[], poblacion: number, dt: number, ef = 1): Informe {
  const inf: Informe = { prod: {}, gasto: {}, oro: 0 };
  const terminales = edificios.filter((b) => b.tipo === TERMINAL && b.obra <= 0).reduce((n, b) => n + b.nivel, 0);
  const min = dt / 60;
  // 1) plantas, la etapa 1 antes que la 2 (lo recién hecho ya se puede usar)
  const plantas = edificios.filter((b) => esPlanta(b.tipo)).sort((x, y) => PLANTAS[x.tipo as Planta].etapa - PLANTAS[y.tipo as Planta].etapa);
  for (const b of plantas) {
    if (b.obra > 0) { b.ind = undefined; continue; }
    const r = PLANTAS[b.tipo as Planta], k = b.nivel * min * ef;
    let f = 1, falta: string | null = null;
    for (const [i, n] of Object.entries(r.entra) as [Insumo, number][]) { const f1 = stock(a, i) / (n * k); if (f1 < f) { f = f1; falta = i; } }
    // sitio para lo que sale
    for (const [m, n] of Object.entries(r.sale) as [Merc, number][]) { const libre = PUERTA_MAX * b.nivel - (b.stockM?.[m] ?? 0); const f1 = libre / (n * k); if (f1 < f) { f = f1; falta = 'puerta'; } }
    f = Math.max(0, Math.min(1, f));
    b.ind = f >= 0.999 ? 'ok' : f <= 0.001 ? `para:${falta}` : `poco:${falta}`;
    if (f <= 0) continue;
    for (const [i, n] of Object.entries(r.entra) as [Insumo, number][]) { poner(a, i, -n * k * f); inf.gasto[i] = (inf.gasto[i] ?? 0) + n * k * f; }
    for (const [m, n] of Object.entries(r.sale) as [Merc, number][]) { b.stockM = b.stockM ?? {}; b.stockM[m] = (b.stockM[m] ?? 0) + n * k * f; inf.prod[m] = (inf.prod[m] ?? 0) + n * k * f; }
  }
  // 2) la ciudad gasta sola lo que le sirve
  const mu = a.merc?.muebles ?? 0; if (mu > 0) poner(a, 'muebles', -Math.min(mu, poblacion * 0.02 * min));
  const ma = a.merc?.maquinaria ?? 0; if (ma > 0) poner(a, 'maquinaria', -Math.min(ma, (0.4 + 0.1 * plantas.length) * min));
  // 3) terminales de carga: venden lo que pasa de la reserva, de lo más caro a lo más barato
  if (terminales > 0) {
    let sale = EXPORTA_MIN * terminales * min * ef;
    for (const m of [...MERCS].sort((x, y) => PRECIO_MERC[y] - PRECIO_MERC[x])) {
      const sobra = (a.merc?.[m] ?? 0) - RESERVA_MERC[m]; if (sobra <= 0 || sale <= 0) continue;
      const n = Math.min(sobra, sale), oro = n * PRECIO_MERC[m];
      poner(a, m, -n); a.rec.oro = (a.rec.oro ?? 0) + oro; inf.oro += oro; sale -= n;
    }
  }
  return inf;
}
/** Comida que ponen las conservas por minuto: solo cuando la comida escasea (menos de la mitad del almacén). Devuelve la comida a sumar y gasta las conservas. */
export function comerConservas(a: Almacen, poblacion: number, cap: number, dt: number): number {
  const c = a.merc?.conservas ?? 0; if (c <= 0 || (a.rec.comida ?? 0) >= cap * 0.5) return 0;
  const n = Math.min(c, poblacion * 0.1 * dt / 60); poner(a, 'conservas', -n); return n * 5;
}
/** Ánimo que dan los muebles (0 a 8): lleno si hay unos 0,3 por habitante. */
export const animoMuebles = (a: Almacen, poblacion: number) => Math.round(8 * Math.min(1, (a.merc?.muebles ?? 0) / Math.max(1, poblacion * 0.3)));
/** Multiplicador de los extractores con maquinaria en el almacén. */
export const multProd = (a: Almacen) => ((a.merc?.maquinaria ?? 0) >= 1 ? 1.1 : 1);
/** Frase para el panel de una planta: qué hace y por qué para. */
export function textoPlanta(b: EdI): string {
  const r = PLANTAS[b.tipo as Planta]; if (!r) return '';
  const lista = (o: Partial<Record<string, number>>) => Object.entries(o).map(([k, n]) => `${Math.round((n ?? 0) * b.nivel)} ${(NOMBRE_MERC as Record<string, string>)[k]?.toLowerCase() ?? k}`).join(' + ');
  const est = b.ind ?? 'ok';
  const quien = est.startsWith('para:') || est.startsWith('poco:') ? est.slice(5) : '';
  const nom = quien === 'puerta' ? 'sitio en su puerta (esperan a los camiones)' : ((NOMBRE_MERC as Record<string, string>)[quien]?.toLowerCase() ?? quien);
  const puerta = totalPuerta(b) >= 1 ? ` En su puerta esperan ${Math.floor(totalPuerta(b))} unidades a que las recoja un camión.` : '';
  return `${NOMBRE_CADENA[r.cadena]} · etapa ${r.etapa}: por minuto, de ${lista(r.entra)} saca ${lista(r.sale)}. ` +
    (est === 'ok' ? 'Funciona a pleno rendimiento (todo es automático).' + puerta : est.startsWith('para') ? `PARADA: falta ${nom}.` : `Va a medias: le falta ${nom}.`);
}

/** Un camión descarga `n` de `m` en el almacén de mercancías: devuelve lo que cabe de verdad (el resto vuelve con él). */
export function descargar(a: Almacen, m: Merc, n: number, cap: number): number {
  const cabe = Math.max(0, Math.min(n, cap - (a.merc?.[m] ?? 0))); if (cabe > 0) poner(a, m, cabe); return cabe;
}
/** Todo lo de las puertas al almacén de golpe (pruebas y partidas sin camiones). */
export function vaciarPuertas(a: Almacen, edificios: readonly EdI[]) {
  for (const b of edificios) if (b.stockM) { for (const [m, n] of Object.entries(b.stockM) as [Merc, number][]) poner(a, m, n); b.stockM = undefined; }
}
/** Qué mercancía y cuánta se lleva un camión de una puerta (la que más hay), hasta `carga`. */
export function cargar(b: EdI, carga: number): { m: Merc; n: number } | null {
  let mejor: Merc | null = null; for (const [m, n] of Object.entries(b.stockM ?? {}) as [Merc, number][]) if (n > 0.5 && (!mejor || n > (b.stockM![mejor] ?? 0))) mejor = m;
  if (!mejor) return null; const n = Math.min(carga, Math.floor(b.stockM![mejor]!)); if (n < 1) return null;
  b.stockM![mejor]! -= n; return { m: mejor, n };
}

// ---------------- FÁBRICAS ÚNICAS (como las del DLC): una por ciudad, piden mercancías de varias cadenas y dan un gran bono ----------------
export type Unica = 'taller_real' | 'conserveria_imperial' | 'fabrica_locomotoras';
export interface DefUnica { entra: Partial<Record<Merc, number>>; bono: { animo?: number; oro?: number; comida?: number; prod?: number }; texto: string }
/** Consumo por minuto; el bono solo vale mientras tenga de todo. */
export const UNICAS: Record<Unica, DefUnica> = {
  taller_real: { entra: { muebles: 6, tela: 4, ropa: 2 }, bono: { animo: 10, oro: 0.08 }, texto: '+10 de ánimo y +8 % de oro' },
  conserveria_imperial: { entra: { conservas: 10, harina: 6 }, bono: { comida: 0.2 }, texto: '+20 % de comida' },
  fabrica_locomotoras: { entra: { maquinaria: 3, chapas: 6, tablones: 6 }, bono: { prod: 0.15 }, texto: '+15 % a todos los extractores' },
};
export const esUnica = (t: string): t is Unica => t in UNICAS;
/** Las fábricas únicas gastan lo suyo; devuelve cuáles tienen de todo (y por tanto dan su bono). */
export function simularUnicas(a: Almacen, edificios: readonly EdI[], dt: number, ef = 1): Unica[] {
  const act: Unica[] = [];
  for (const b of edificios) {
    if (!esUnica(b.tipo) || b.obra > 0) continue;
    const d = UNICAS[b.tipo], k = dt / 60 * ef;
    if ((Object.entries(d.entra) as [Merc, number][]).every(([m, n]) => (a.merc?.[m] ?? 0) >= n * k)) { for (const [m, n] of Object.entries(d.entra) as [Merc, number][]) poner(a, m, -n * k); act.push(b.tipo); b.ind = 'ok'; }
    else b.ind = 'para:' + ((Object.entries(d.entra) as [Merc, number][]).find(([m, n]) => (a.merc?.[m] ?? 0) < n * k)?.[0] ?? '');
  }
  return act;
}
export const bonoUnicas = (act: readonly Unica[] | undefined, k: 'animo' | 'oro' | 'comida' | 'prod') => (act ?? []).reduce((n, u) => n + (UNICAS[u].bono[k] ?? 0), 0);
/** Impuestos extra con ropa en el almacén. */
export const multRopa = (a: Almacen) => ((a.merc?.ropa ?? 0) >= 1 ? 1.06 : 1);
export function textoUnica(b: EdI): string {
  const d = UNICAS[b.tipo as Unica]; if (!d) return '';
  const lista = Object.entries(d.entra).map(([m, n]) => `${n} de ${NOMBRE_MERC[m as Merc].toLowerCase()}`).join(', ');
  const est = b.ind ?? 'ok', quien = est.startsWith('para:') ? NOMBRE_MERC[est.slice(5) as Merc]?.toLowerCase() ?? est.slice(5) : '';
  return `FÁBRICA ÚNICA: gasta por minuto ${lista} (de las cadenas industriales) y da ${d.texto}. ` + (quien ? `SIN EFECTO: falta ${quien}.` : 'Funcionando.');
}
