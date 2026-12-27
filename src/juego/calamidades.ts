/** v0.99.85: CALAMIDADES de la ciudad (lógica pura): basura, sequías, plagas de cultivos, inundaciones, huelgas y mendigos.
 *  REGLA DEL USUARIO: todo lo malo se puede PREVENIR y ARREGLAR con previsión: cada calamidad tiene edificios que la frenan. */
export interface Calamidades {
  /** basura acumulada 0-100 */
  basura: number;
  /** momentos (ms) en que acaban las que están en curso (0 = no hay) */
  sequia: number; plaga: number; huelga: number;
  /** v0.99.459 (D019): cuándo llega la riada anunciada (0 = ninguna) y si ya hay sacos puestos */ riada?: number; sacos?: boolean;
  /** mendigos (personas sin sustento) */
  mendigos: number;
  /** cuántas ha sufrido y cuántas ha evitado la previsión (para el panel) */
  sufridas: number; evitadas: number;
}
export const nuevasCalamidades = (): Calamidades => ({ basura: 0, sequia: 0, plaga: 0, huelga: 0, mendigos: 0, sufridas: 0, evitadas: 0 });
export const normalizarCal = (x?: Partial<Calamidades>): Calamidades => ({ ...nuevasCalamidades(), ...(x ?? {}) });

/** Lo que la calamidad necesita saber de la ciudad. `niv` = suma de niveles de cada tipo de edificio terminado. */
export interface Ciudad { niv: Record<string, number>; poblacion: number; felicidad: number; crimen: number; policia: number; oro: number; era: number; casas: number; /** ¿ya se puede construir el cementerio? (sin decirlo, sí) */ puedeCementerio?: boolean; /** ¿es invierno? */ invierno?: boolean; /** protección extra contra plagas (mascotas) */ extraPlaga?: number }
const n = (c: Ciudad, ...t: string[]) => t.reduce((a, k) => a + (c.niv[k] ?? 0), 0);

/** Protección 0-0,9 contra cada calamidad según lo que hayas construido. */
export const prot = {
  sequia: (c: Ciudad) => Math.min(0.9, 0.2 * n(c, 'fuente') + 0.12 * n(c, 'parque') + 0.15 * n(c, 'despensa') + 0.1 * n(c, 'molino')),
  plaga: (c: Ciudad) => Math.min(0.9, (c.extraPlaga ?? 0) + 0.2 * n(c, 'despensa') + 0.15 * n(c, 'laboratorio') + 0.1 * n(c, 'universidad') + 0.1 * n(c, 'molino')),
  inundacion: (c: Ciudad) => Math.min(0.9, 0.25 * n(c, 'foso') + 0.12 * n(c, 'muralla') + 0.1 * n(c, 'puerto') + 0.25 * n(c, 'dique') + (c.era >= 3 ? 0.1 : 0)),
  huelga: (c: Ciudad) => Math.min(0.9, 0.3 * Math.min(2, c.policia) + 0.1 * n(c, 'taberna') + 0.08 * n(c, 'teatro') + 0.06 * n(c, 'plaza')),
};
/** Capacidad de limpieza (personas cuya basura se recoge): lavaderos, baños y un poco de base. */
export const limpieza = (c: Ciudad) => 15 + 30 * n(c, 'lavadero') + 50 * n(c, 'banos') + 40 * n(c, 'vertedero');
/** Cuánta ayuda a los pobres da la ciudad (cada punto cubre a 6 mendigos). */
export const beneficencia = (c: Ciudad) => 6 * (n(c, 'posada') + n(c, 'templo') + n(c, 'escuela')) + 4 * n(c, 'taberna') + 10 * n(c, 'hospicio');

const MIN = 60_000;
/** Probabilidad por minuto de cada calamidad si no hubiera protección. */
const BASE = { inundacion: 0.04, huelga: 0.18 };
/** lo que se tarda en ver llegar la riada (ms) */
export const AVISO_RIADA = MIN;
/** lo que cuestan los sacos de arena que la paran */
export const costeSacos = (era: number) => ({ madera: 50 * era });

export interface Resultado { avisos: string[]; /** pérdidas puntuales (fracción de comida y madera) y vecinos que se van */ perdida?: { comida: number; madera: number; pob: number }; crimen: number }
/** Hace pasar `dt` segundos. `azar` devuelve 0-1. */
export function tick(k: Calamidades, c: Ciudad, dt: number, ahora: number, azar: () => number = Math.random, desgracias = 1): Resultado {
  const r: Resultado = { avisos: [], crimen: 0 };
  if (c.casas < 3) return r;
  // basura: crece con la población y se recoge según la limpieza
  const carga = c.poblacion / Math.max(1, limpieza(c));
  k.basura = Math.max(0, Math.min(100, k.basura + (carga > 1 ? (carga - 1) * 1.2 : -1.5) * (dt / 10)));
  // mendigos: sin sustento los hay cuando la ciudad es pobre o está descontenta
  const pobres = c.poblacion * (c.oro < 40 ? 0.2 : c.oro < 150 ? 0.08 : 0.02) * (c.felicidad < 40 ? 1.8 : 1);
  const aj = Math.max(0, pobres - beneficencia(c));
  k.mendigos += (aj - k.mendigos) * Math.min(1, dt / 60);
  if (k.mendigos < 0.05) k.mendigos = 0;
  if (k.mendigos > 3) r.crimen += (k.mendigos / Math.max(1, c.poblacion)) * (dt / 60) * 4;
  // calamidades al azar (por minuto × protección)
  const m = dt / 60;
  const tira = (clave: keyof typeof BASE, p: number, mult = 1) => {
    if (azar() >= BASE[clave] * m * mult * desgracias) return false;
    if (azar() < p) { k.evitadas++; return false; }
    k.sufridas++; return true;
  };
  // v0.99.459 (D019): la sequía y la plaga son solo las de crisis.ts, que tienen remedio; la riada avisa un minuto antes y se para con sacos
  if (k.riada) {
    if (ahora >= k.riada) {
      if (k.sacos) { k.evitadas++; r.avisos.push('Los sacos aguantan: la riada pasa sin llevarse nada.'); }
      else { k.sufridas++; r.perdida = { comida: 0.2, madera: 0.15, pob: 0 }; r.avisos.push('🌊 ¡Inundación! Se pierde parte de la comida y la madera. Diques, fosos y murallas la contienen.'); }
      k.riada = 0; k.sacos = false;
    }
  } else if (azar() < BASE.inundacion * m * desgracias) {
    if (azar() < prot.inundacion(c)) k.evitadas++;
    else { k.riada = ahora + AVISO_RIADA; k.sacos = false; r.avisos.push('🌊 El río crece: en un minuto llega una riada. Pon sacos de arena (en «Tu ciudad pide»).'); }
  }
  const sinPaz = c.felicidad < 45 ? 1 + (45 - c.felicidad) / 15 : 0;
  if (ahora >= k.huelga && sinPaz > 0 && tira('huelga', prot.huelga(c), sinPaz)) { k.huelga = ahora + 3 * MIN; r.avisos.push('✊ ¡Huelga! Los obreros paran. Más policía, tabernas y teatros la evitan; contentar al pueblo la acaba.'); }
  // se acaban solas, o antes si la ciudad se arregla
  if (k.huelga > ahora && c.felicidad >= 70) { k.huelga = 0; r.avisos.push('✊ La huelga termina: el pueblo está contento.'); }
  if (k.basura >= 90 && azar() < 0.02 * m * 10) r.perdida = { comida: 0, madera: 0, pob: 1 }, r.avisos.push('🗑 La basura enferma a la gente: un vecino se va. Construye lavaderos o baños.');
  return r;
}
/** Efectos continuos sobre la economía. */
export function efectos(k: Calamidades, c: Ciudad, ahora: number, apunta?: (causa: string, v: number, ir?: string) => void): { prod: number; animo: number; comida: number } {
  let prod = 1, comida = 1, animo = 0; const s = (causa: string, v: number, ir?: string) => { animo += v; if (v) apunta?.(causa, v, ir); };
  if (k.sequia > ahora) comida *= 0.6;
  if (k.plaga > ahora) comida *= 0.7;
  if (k.huelga > ahora) prod *= 0.6;
  if (c.invierno && c.era >= 3 && c.poblacion >= 15) s('Frío en las casas: faltan calderas', -Math.round(5 * (1 - Math.min(1, n(c, 'caldera') / Math.max(1, Math.ceil(c.casas / 10))))), 'haz:caldera'); // v0.99.95: calderas de barrio
  if (n(c, 'cementerio') > 0) { if (c.poblacion >= 30) s('Los difuntos descansan en el cementerio', Math.min(6, Math.round(2 * n(c, 'cementerio'))), 'ver:cementerio'); } else if (c.poblacion >= 30 && c.puedeCementerio !== false) s('No hay cementerio', -3, 'haz:cementerio'); // sin cementerio, la gente sufre (si ya se puede hacer)
  s('Basura en las calles', -Math.round(k.basura / 12), 'haz:vertedero'); s('Mendigos sin ayuda', -Math.min(10, Math.round((k.mendigos / Math.max(1, c.poblacion)) * 40)), 'haz:hospicio');
  return { prod, animo, comida };
}
/** Filas del panel: icono, nombre, estado y qué hace falta para frenarla. */
export function filas(k: Calamidades, c: Ciudad, ahora: number): { i: string; nombre: string; estado: string; prot: string; /** dibujo */ ico: string; /** barra (0–1): lo protegida que está la ciudad o, si `mal`, lo grave que es */ v: number; mal?: boolean }[] {
  const p = (v: number) => Math.round(v * 100) + ' %';
  const en = (t: number) => (t > ahora ? `en curso (${Math.ceil((t - ahora) / 60000)} min)` : 'sin problema');
  return [
    { i: '🗑', nombre: 'Basura', ico: 'cesta', v: k.basura / 100, mal: true, estado: `${Math.round(k.basura)} %`, prot: `Recogen ${limpieza(c)} personas · lavaderos, baños y vertederos` },
    { i: '🌊', nombre: 'Inundación', ico: 'gota', v: prot.inundacion(c), estado: k.riada ? (k.sacos ? 'llega ya: hay sacos' : '¡llega en un minuto!') : 'riesgo con lluvias', prot: `Protección ${p(prot.inundacion(c))} · diques, fosos, murallas, puertos` },
    { i: '✊', nombre: 'Huelga', ico: 'puno', v: prot.huelga(c), estado: en(k.huelga), prot: `Protección ${p(prot.huelga(c))} · policía, taberna, teatro, plaza` },
    { i: '🥣', nombre: 'Mendigos', ico: 'gente', v: k.mendigos / Math.max(1, k.mendigos + beneficencia(c)), mal: true, estado: `${Math.round(k.mendigos)}`, prot: `Ayudan a ${beneficencia(c)} · hospicios, posadas, templos, escuelas, taberna` },
  ];
}
