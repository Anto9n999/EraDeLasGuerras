// v0.99.14: Reinos del Confín. Las Tierras Reinadas (la mitad este del mundo) ya tienen dueño: cinco reinos
// de vapor y magia arcana que no negocian. Sus ciudades son fortalezas con guarnición; no se pueden fundar
// ciudades propias allí, pero se pueden asaltar para saquearlas (y, desde la v0.99.15, sacar sus materiales).
// Todo es determinista (la misma semilla del mundo): cada celda de CELDA_REINO casillas puede tener una ciudad.
import { mirarCelda, PC, TERRENO } from './presupuestoCelda';
import { ANCHO, ANCHO_VIEJO, ALTO, T, VELOCIDAD, azar, esAgua, tipoEn, enReinadas } from '../mundo/mundo';
import { deArticulo } from './imperios';
import type { TipoU } from './combate';

export type IdReino = 'laton' | 'eter' | 'brea' | 'ceniza' | 'corona';
export type Rango = 'puesto' | 'ciudad' | 'capital';
export interface ReinoDef {
  id: IdReino; nombre: string; icono: string; color: string; lema: string; desc: string;
  /** Punto del que sale su territorio (las celdas van al reino con la semilla más cercana). */
  semilla: [number, number];
  /** Bioma de su tierra (para el bestiario y los textos). */
  bioma: number;
  /** Guarnición de un puesto, de una ciudad y de la capital. */
  guardia: Record<Rango, TipoU[]>;
  silabas: [string[], string[]];
}
export const REINOS: ReinoDef[] = [
  { id: 'laton', nombre: 'Hegemonía de Latón', icono: '⚙', color: '#c8963a', lema: 'El metal no duerme.', bioma: T.CHATARRAL,
    desc: 'Ciudades-fundición sobre los chatarrales del norte. Sus gólems de latón caminan sin descanso y sus fusileros disparan vapor a presión.',
    semilla: [ANCHO_VIEJO + 7000, Math.floor(ALTO * 0.17)],
    guardia: { puesto: ['engranero_laton', 'tirador_laton', 'golem_laton'], ciudad: ['engranero_laton', 'engranero_laton', 'tirador_laton', 'tirador_laton', 'tirador_laton', 'golem_laton'], capital: ['engranero_laton', 'engranero_laton', 'engranero_laton', 'engranero_laton', 'tirador_laton', 'tirador_laton', 'tirador_laton', 'tirador_laton', 'golem_laton', 'golem_laton', 'golem_laton'] },
    silabas: [['Forja', 'Engra', 'Biela', 'Rema', 'Calde', 'Tuer', 'Vál'], ['nal', 'dura', 'vapor', 'hierro', 'mecha', 'ruedo', 'cobre']] },
  { id: 'eter', nombre: 'Cónclave del Éter Velado', icono: '✦', color: '#8a6aff', lema: 'Lo que se mide, se domina.', bioma: T.BOSQUE_ARCANO,
    desc: 'Magos-ingenieros que destilan éter de los cristales y lo encierran en válvulas. Sus arcanistas lanzan rayos y sus gólems de cristal rebotan las flechas.',
    semilla: [ANCHO_VIEJO + 21000, Math.floor(ALTO * 0.28)],
    guardia: { puesto: ['velado_eter', 'arcanista', 'golem_cristal'], ciudad: ['velado_eter', 'velado_eter', 'arcanista', 'arcanista', 'arcanista', 'golem_cristal'], capital: ['velado_eter', 'velado_eter', 'velado_eter', 'velado_eter', 'arcanista', 'arcanista', 'arcanista', 'arcanista', 'golem_cristal', 'golem_cristal', 'golem_cristal'] },
    silabas: [['Lum', 'Aster', 'Vel', 'Cris', 'Éter', 'Orá', 'Sile'], ['bria', 'nis', 'ora', 'talia', 'vela', 'quia', 'ma']] },
  { id: 'brea', nombre: 'Señorío de la Brea', icono: '⛽', color: '#4a4a3a', lema: 'Todo arde si se pide bien.', bioma: T.BREA,
    desc: 'Barones del aceite negro que dominan los pozos de brea del sur. Bombardean con barriles encendidos y crían cienos que se tragan lo que pisan.',
    semilla: [ANCHO_VIEJO + 8000, Math.floor(ALTO * 0.78)],
    guardia: { puesto: ['zapador_brea', 'fusilero_brea', 'bombardero_brea'], ciudad: ['zapador_brea', 'zapador_brea', 'fusilero_brea', 'fusilero_brea', 'bombardero_brea', 'bombardero_brea', 'cieno_brea'], capital: ['zapador_brea', 'zapador_brea', 'zapador_brea', 'fusilero_brea', 'fusilero_brea', 'fusilero_brea', 'bombardero_brea', 'bombardero_brea', 'bombardero_brea', 'cieno_brea', 'cieno_brea'] },
    silabas: [['Pozo', 'Alqui', 'Bet', 'Negro', 'Fan', 'Hu', 'Cie'], ['trán', 'brea', 'umbre', 'lodo', 'gal', 'mosa', 'nal']] },
  { id: 'ceniza', nombre: 'Legión de Ceniza', icono: '🜂', color: '#b8452e', lema: 'De las cenizas, otra vez.', bioma: T.CENIZA,
    desc: 'Un ejército que nunca se desmovilizó tras quemar su propio reino. Marchan en columnas por los campos de ceniza, con caballeros de vapor al frente.',
    semilla: [ANCHO_VIEJO + 22000, Math.floor(ALTO * 0.72)],
    guardia: { puesto: ['legionario_ceniza', 'legionario_ceniza', 'tirador_ceniza'], ciudad: ['legionario_ceniza', 'legionario_ceniza', 'legionario_ceniza', 'tirador_ceniza', 'tirador_ceniza', 'pretoriano_ceniza'], capital: ['legionario_ceniza', 'legionario_ceniza', 'legionario_ceniza', 'legionario_ceniza', 'tirador_ceniza', 'tirador_ceniza', 'tirador_ceniza', 'pretoriano_ceniza', 'pretoriano_ceniza', 'pretoriano_ceniza', 'legionario_ceniza'] },
    silabas: [['Brasa', 'Ascua', 'Hollín', 'Tizón', 'Pavés', 'Lanza', 'Yesca'], ['ria', 'monte', 'gard', 'castro', 'fuerte', 'torre', 'vela']] },
  { id: 'corona', nombre: 'Corona del Confín', icono: '♛', color: '#e8d080', lema: 'Todo el mundo, una corona.', bioma: T.CRISTALES,
    desc: 'El reino que conquistó a los otros cuatro. Su rey-relojero gobierna desde el extremo este con dirigibles de guerra, archimagos y la mejor ingeniería del mundo.',
    semilla: [ANCHO - 6000, Math.floor(ALTO * 0.5)],
    guardia: { puesto: ['guardia_reloj', 'caballero_vapor', 'fusilero_vapor', 'guardia_reloj'], ciudad: ['caballero_vapor', 'caballero_vapor', 'guardia_reloj', 'guardia_reloj', 'fusilero_vapor', 'fusilero_vapor', 'guardia_reloj', 'dirigible_guerra'], capital: ['caballero_vapor', 'caballero_vapor', 'caballero_vapor', 'guardia_reloj', 'guardia_reloj', 'guardia_reloj', 'fusilero_vapor', 'fusilero_vapor', 'fusilero_vapor', 'guardia_reloj', 'guardia_reloj', 'dirigible_guerra', 'dirigible_guerra', 'archimago'] },
    silabas: [['Real', 'Coro', 'Áurea', 'Regia', 'Sobe', 'Cetro', 'Trono'], ['nia', 'lia', 'mar', 'vado', 'cia', 'polis', 'zón']] },
];
export const DEF_REINO = Object.fromEntries(REINOS.map((r) => [r.id, r])) as Record<IdReino, ReinoDef>;

export const CELDA_REINO = 1400;
export interface CiudadReino { clave: string; reino: IdReino; nombre: string; x: number; y: number; rango: Rango; tier: number }

/** Reino al que pertenece un punto de las Tierras Reinadas (el de la semilla más cercana; la Corona pesa más). */
export function reinoEn(x: number, y: number): IdReino {
  let mejor: IdReino = 'corona', dm = Infinity;
  for (const r of REINOS) {
    const d = Math.hypot(x - r.semilla[0], (y - r.semilla[1]) * 1.1) * (r.id === 'corona' ? 0.8 : 1);
    if (d < dm) { dm = d; mejor = r.id; }
  }
  return mejor;
}
/** Dureza 1-4: cuanto más al este, más fuertes (la frontera del Estrecho es la parte "fácil"). */
export const tierEn = (x: number) => Math.max(1, Math.min(4, 1 + Math.floor(((x - ANCHO_VIEJO) / (ANCHO - ANCHO_VIEJO)) * 4)));
/** Multiplicador de vida y ataque de las guarniciones según la dureza. */
export const multTier = (tier: number) => 1 + 0.35 * (tier - 1);

/** al dibujar, si ese terreno aún no está hecho lo calcula otro hilo y la ciudad sale en cuanto llega (aquí mismo daba tirones de medio segundo) */
const firme = (x: number, y: number) => { if (PC.enCelda) TERRENO.mira?.(x, y); const t = tipoEn(x, y); return VELOCIDAD[t] > 0 && !esAgua(t); };
function nombreCiudad(r: ReinoDef, i: number, j: number) {
  const [a, b] = r.silabas;
  return a[Math.floor(azar(i, j, 7711) * a.length)] + b[Math.floor(azar(i, j, 7712) * b.length)];
}
const cacheCelda = new Map<string, CiudadReino | null>();
/** La ciudad de una celda (o null): sitio firme de 7×7 casillas. */
export function ciudadDeCelda(i: number, j: number): CiudadReino | null {
  const k = `${i},${j}`;
  if (cacheCelda.has(k)) return cacheCelda.get(k)!;
  let out: CiudadReino | null = null;
  const x0 = i * CELDA_REINO, y0 = j * CELDA_REINO;
  const sede = REINOS.find((r) => Math.floor(r.semilla[0] / CELDA_REINO) === i && Math.floor(r.semilla[1] / CELDA_REINO) === j);
  if (x0 >= ANCHO_VIEJO + 300 && x0 + CELDA_REINO <= ANCHO && y0 >= 0 && y0 + CELDA_REINO <= ALTO && (sede || azar(i, j, 7701) < 0.6)) {
    for (let intento = 0; intento < (sede ? 40 : 6) && !out; intento++) {
      const x = x0 + 120 + Math.floor(azar(i, j, 7702 + (intento % 18)) * (CELDA_REINO - 240));
      const y = y0 + 120 + Math.floor(azar(i, j, 7740 + intento) * (CELDA_REINO - 240));
      let ok = true;
      for (let dy = -3; dy <= 3 && ok; dy += 3) for (let dx = -3; dx <= 3 && ok; dx += 3) ok = firme(x + dx, y + dy);
      if (!ok) continue;
      const reino = sede ? sede.id : reinoEn(x, y), def = DEF_REINO[reino], capital = !!sede;
      out = { clave: `reino:${reino}:${i},${j}`, reino, nombre: nombreCiudad(def, i, j), x: x + 0.5, y: y + 0.5, tier: capital ? Math.max(3, tierEn(x)) : tierEn(x),
        rango: capital ? 'capital' : azar(i, j, 7703) < 0.3 ? 'ciudad' : 'puesto' };
    }
  }
  cacheCelda.set(k, out);
  return out;
}
/** v0.99.253: la capital de un reino (para los mapas que confiesan los piratas). */
export function capitalReino(id: IdReino): CiudadReino | null { const r = DEF_REINO[id]; return ciudadDeCelda(Math.floor(r.semilla[0] / CELDA_REINO), Math.floor(r.semilla[1] / CELDA_REINO)); }
/** Ciudades de los reinos dentro de un rectángulo. */
export function ciudadesEn(x0: number, y0: number, x1: number, y1: number): CiudadReino[] {
  const out: CiudadReino[] = [];
  if (x1 < ANCHO_VIEJO) return out;
  for (let j = Math.floor(Math.max(0, y0) / CELDA_REINO); j <= Math.floor(Math.min(ALTO - 1, y1) / CELDA_REINO); j++)
    for (let i = Math.floor(Math.max(ANCHO_VIEJO, x0) / CELDA_REINO); i <= Math.floor(Math.min(ANCHO - 1, x1) / CELDA_REINO); i++) {
      const k = `${i},${j}`;
      if (!cacheCelda.has(k) && !mirarCelda(cacheCelda, k, () => ciudadDeCelda(i, j))) continue;
      const c = cacheCelda.get(k);
      if (c && c.x >= x0 && c.x <= x1 && c.y >= y0 && c.y <= y1) out.push(c);
    }
  return out;
}
export function ciudadDe(clave: string): CiudadReino | null {
  const m = /^reino:\w+:(\d+),(\d+)$/.exec(clave);
  return m ? ciudadDeCelda(Number(m[1]), Number(m[2])) : null;
}

// ---------------- Guarniciones ----------------
/** Tropas de una ciudad: la lista del reino según su rango, más refuerzos según la dureza. */
export function guarnicion(c: CiudadReino): TipoU[] {
  const base = [...DEF_REINO[c.reino].guardia[c.rango]];
  for (let t = 1; t < c.tier; t++) base.push(base[t % base.length]);
  return base;
}
/** Minutos que tarda en volver a tener guarnición una ciudad arrasada. */
export const REPOBLAR_MIN: Record<Rango, number> = { puesto: 20, ciudad: 40, capital: 120 };

// ---------------- Botín ----------------
/** v0.99.495 (H017): minutos de tus propios ingresos que vale como poco un saqueo (el botín se cobra una sola vez por ciudad) */
export const MINUTOS_BOTIN: Record<Rango, number> = { puesto: 4, ciudad: 7, capital: 10 };
export function botinCiudad(c: CiudadReino, porMin: Partial<Record<'oro' | 'hierro' | 'piedra' | 'madera', number>> = {}): { oro: number; hierro: number; piedra: number; madera: number } {
  const k = { puesto: 1, ciudad: 2.5, capital: 6 }[c.rango] * (1 + 0.5 * (c.tier - 1));
  const v = (r: keyof typeof porMin, base: number) => Math.round(Math.max(base * k, (porMin[r] ?? 0) * MINUTOS_BOTIN[c.rango]));
  return { oro: v('oro', 160), hierro: v('hierro', 60), piedra: v('piedra', 50), madera: v('madera', 40) };
}

// ---------------- Saqueos del jugador ----------------
/** Ciudades saqueadas: clave → momento en que vuelve a tener guarnición. Y cuenta por reino. */
export interface EstadoReinos { arrasadas: Record<string, number>; victorias: Partial<Record<IdReino, number>>; capitales: IdReino[]; conocidos: IdReino[] }
export const nuevoEstado = (): EstadoReinos => ({ arrasadas: {}, victorias: {}, capitales: [], conocidos: [] });
export function normalizar(e: Partial<EstadoReinos> | undefined): EstadoReinos {
  return { arrasadas: e?.arrasadas ?? {}, victorias: e?.victorias ?? {}, capitales: e?.capitales ?? [], conocidos: e?.conocidos ?? [] };
}
/** El Rey ha vencido a la guarnición. Devuelve el aviso. */
export function saquear(e: EstadoReinos, c: CiudadReino, ahora: number): string {
  e.arrasadas[c.clave] = ahora + REPOBLAR_MIN[c.rango] * 60 * 1000;
  e.victorias[c.reino] = (e.victorias[c.reino] ?? 0) + 1;
  const def = DEF_REINO[c.reino];
  if (c.rango === 'capital' && !e.capitales.includes(c.reino)) {
    e.capitales.push(c.reino);
    return `👑 ¡Has saqueado ${c.nombre}, capital ${deArticulo(def.nombre)}! Su gente hablará de ti durante generaciones.`;
  }
  return `${def.icono} ¡${c.rango === 'puesto' ? 'Puesto' : 'Ciudad'} de ${c.nombre} (${def.nombre}) ${c.rango === 'puesto' ? 'saqueado' : 'saqueada'}!`;
}
export const arrasada = (e: EstadoReinos, clave: string, ahora: number) => (e.arrasadas[clave] ?? 0) > ahora;
/** Ciudades con guarnición cerca de un punto (para el combate: se comportan como campamentos). */
export function hostilesCerca(e: EstadoReinos, cerca: { x: number; y: number }, radio: number, ahora: number, sellosRotos = true) {
  if (!enReinadas(cerca.x + radio)) return [];
  return ciudadesEn(cerca.x - radio, cerca.y - radio, cerca.x + radio, cerca.y + radio)
    .filter((c) => !arrasada(e, c.clave, ahora) && Math.hypot(c.x - cerca.x, c.y - cerca.y) <= radio)
    .map((c) => ({ clave: c.clave, x: c.x, y: c.y, nivel: 4, guardia: guarnicion(c), mult: multTier(c.tier) * (c.rango === 'capital' && !sellosRotos ? 1.8 : 1) })); // v0.99.18: sello arcano de las capitales
}

// ---------------- Fauna de las Tierras Reinadas ----------------
/** Criaturas nacidas de la magia y la industria: cada bioma nuevo tiene la suya. */
export const FAUNA: Partial<Record<number, { tipo: TipoU; n: number }[]>> = {
  [T.CENIZA]: [{ tipo: 'salamandra_ceniza', n: 3 }],
  [T.BOSQUE_ARCANO]: [{ tipo: 'polilla_arcana', n: 4 }],
  [T.CRISTALES]: [{ tipo: 'cangrejo_cristal', n: 3 }],
  [T.BREA]: [{ tipo: 'cieno_brea', n: 2 }],
  [T.CHATARRAL]: [{ tipo: 'rata_chatarra', n: 4 }],
};
export const CELDA_FAUNA = 36;
/** Grupos de criaturas (deterministas) en la zona: van como campamentos de clave "fauna:i,j". */
export function faunaEn(x0: number, y0: number, x1: number, y1: number, transitable: (x: number, y: number) => boolean) {
  const out: { clave: string; x: number; y: number; nivel: number; guardia: TipoU[]; mult: number }[] = [];
  if (x1 < ANCHO_VIEJO) return out;
  for (let j = Math.floor(y0 / CELDA_FAUNA); j <= Math.floor(y1 / CELDA_FAUNA); j++)
    for (let i = Math.floor(Math.max(ANCHO_VIEJO, x0) / CELDA_FAUNA); i <= Math.floor(x1 / CELDA_FAUNA); i++) {
      if (azar(i, j, 7801) > 0.2) continue;
      const x = i * CELDA_FAUNA + 6 + Math.floor(azar(i, j, 7802) * (CELDA_FAUNA - 12)), y = j * CELDA_FAUNA + 6 + Math.floor(azar(i, j, 7803) * (CELDA_FAUNA - 12));
      const f = FAUNA[tipoEn(x, y)];
      if (!f || !transitable(x, y)) continue;
      const g = f[Math.floor(azar(i, j, 7804) * f.length)], tier = tierEn(x);
      out.push({ clave: `fauna:${i},${j}`, x: x + 0.5, y: y + 0.5, nivel: 1, guardia: Array(g.n + tier - 1).fill(g.tipo), mult: multTier(tier) });
    }
  return out;
}
export function botinFauna(clave: string): { oro: number; comida: number } {
  const m = /^fauna:(\d+),(\d+)$/.exec(clave);
  const tier = m ? tierEn(Number(m[1]) * CELDA_FAUNA) : 1;
  return { oro: 30 * tier, comida: 25 * tier };
}

// ---------------- Bestiario de los Reinos ----------------
export const BESTIARIO_REINOS: { tipo: TipoU; icono: string; donde: string; texto: string }[] = [
  { tipo: 'fusilero_vapor', icono: '🔫', donde: 'Hegemonía de Latón, Corona', texto: 'Fusil de aire comprimido de largo alcance. Frágil si llegas hasta él.' },
  { tipo: 'golem_laton', icono: '⚙', donde: 'Hegemonía de Latón, Señorío de la Brea', texto: 'Mole de latón con caldera en el pecho. Lento, aguanta muchísimo.' },
  { tipo: 'caballero_vapor', icono: '🐎', donde: 'Legión de Ceniza, Corona', texto: 'Jinete sobre un caballo de hierro. Carga rapidísimo contra los tiradores.' },
  { tipo: 'arcanista', icono: '✦', donde: 'Cónclave del Éter Velado, Corona', texto: 'Lanza rayos de éter que hacen mucho daño. Mátalo primero.' },
  { tipo: 'golem_cristal', icono: '💎', donde: 'Cónclave del Éter Velado', texto: 'Cristal vivo: las flechas y balas apenas le hacen nada; usa infantería pesada.' },
  { tipo: 'bombardero_brea', icono: '🛢', donde: 'Señorío de la Brea', texto: 'Lanza barriles de brea encendida. Daño enorme pero lento al recargar.' },
  { tipo: 'legionario_ceniza', icono: '🛡', donde: 'Legión de Ceniza', texto: 'Infantería veterana con armadura ennegrecida. Siempre en grupo.' },
  { tipo: 'dirigible_guerra', icono: '🎈', donde: 'Capitales y ciudades grandes', texto: 'Dirigible artillado. Vuela: solo lo alcanzan tiradores, torres y voladores.' },
  { tipo: 'archimago', icono: '🔮', donde: 'Capitales del Cónclave, la Legión y la Corona', texto: 'Señor del éter. Tormenta de rayos y una vida enorme.' },
  { tipo: 'salamandra_ceniza', icono: '🦎', donde: 'Campos de ceniza', texto: 'Lagarto incandescente que muerde quemando.' },
  { tipo: 'polilla_arcana', icono: '🦋', donde: 'Bosques arcanos', texto: 'Enjambre de polillas que brillan con éter. Vuelan.' },
  { tipo: 'cangrejo_cristal', icono: '🦀', donde: 'Campos de cristales', texto: 'Caparazón de cristal: muy duro contra disparos.' },
  { tipo: 'cieno_brea', icono: '🫧', donde: 'Pozos de brea', texto: 'Brea viva que engulle. Lento y con muchísima vida.' },
  { tipo: 'rata_chatarra', icono: '🐀', donde: 'Chatarrales', texto: 'Ratas mecánicas en manada. Débiles, pero muchas.' },
];

/** El Rey pisa tierra de un reino: si es la primera vez, devuelve el aviso de descubrimiento. */
export function pisar(e: EstadoReinos, x: number, y: number): string | null {
  if (!enReinadas(x)) return null;
  const id = reinoEn(x, y);
  if (e.conocidos.includes(id)) return null;
  e.conocidos.push(id);
  const d = DEF_REINO[id];
  return `${d.icono} Entras en tierras de la ${d.nombre}: «${d.lema}» ${d.desc} Aquí no puedes fundar: solo asaltar sus ciudades.`;
}
/** Qué criatura y con qué dureza había en un grupo de fauna (por su clave). */
export function faunaDe(clave: string): { tipo: TipoU; tier: number } | null {
  const m = /^fauna:(\d+),(\d+)$/.exec(clave);
  if (!m) return null;
  const i = Number(m[1]), j = Number(m[2]);
  const x = i * CELDA_FAUNA + 6 + Math.floor(azar(i, j, 7802) * (CELDA_FAUNA - 12)), y = j * CELDA_FAUNA + 6 + Math.floor(azar(i, j, 7803) * (CELDA_FAUNA - 12));
  const f = FAUNA[tipoEn(x, y)];
  return f ? { tipo: f[Math.floor(azar(i, j, 7804) * f.length)].tipo, tier: tierEn(x) } : null;
}
