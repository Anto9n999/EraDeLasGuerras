// v0.99.150 — Z4 fase 2: LOS REINOS DEL HIELO. El continente helado del norte (y < 0, pasada la banquisa) es de cuatro
// reinos hostiles que no negocian, como los del Confín (reinos.ts): sus ciudades son fortalezas con guarnición que se
// pueden asaltar y saquear. v0.99.152: al saquear su capital el reino SE RINDE (respeto, no destrucción): deja de
// atacarte, te deja fundar una colonia y te da una recompensa según el orden. Con las CUATRO rendidas se consigue la tecnología de VUELO POLAR (z4.vuelo): no deja
// volar sola, pero permite acondicionar los voladores que ya tienes y entrenar tropas nacidas para las turbulencias.
// Todo es determinista (la semilla del mundo). Lógica pura.
import { mirarCelda, PC, TERRENO } from './presupuestoCelda';
import { ANCHO, X_MIN, NORTE, BANQUISA, VELOCIDAD, azar, esAgua, tipoEn } from '../mundo/mundo';
import { deArticulo } from './imperios';
import type { TipoU } from './combate';
import { MINUTOS_BOTIN, multTier, type Rango } from './reinos';
import type { IdMat, Materiales } from './confin';

export type IdHielo = 'escarcha' | 'mamut' | 'aurora' | 'colmillo';
export interface ReinoHielo {
  id: IdHielo; nombre: string; icono: string; color: string; lema: string; desc: string;
  /** centro de su territorio (x) */
  cx: number;
  guardia: Record<Rango, TipoU[]>;
  silabas: [string[], string[]];
}
const Y_SEM = -(BANQUISA + 3500);
const ANCHO_N = ANCHO - (X_MIN + 2000), N_REINOS = 4, x4 = (i: number) => Math.round(X_MIN + 2000 + ANCHO_N * (i + 0.5) / N_REINOS);
const G = (inf: TipoU, tir: TipoU, el: TipoU): Record<Rango, TipoU[]> => ({
  puesto: [inf, inf, tir, tir],
  ciudad: [inf, inf, inf, tir, tir, tir, el],
  capital: [inf, inf, inf, inf, tir, tir, tir, tir, el, el, el],
});
export const REINOS_HIELO: ReinoHielo[] = [
  { id: 'escarcha', nombre: 'Trono de Escarcha', icono: '❄', color: '#9ad8ff', lema: 'El invierno no se rinde.', cx: x4(0),
    desc: 'Un reino de lanceros vestidos de pieles blancas y magos que congelan el aire. Su reina nunca ha visto el verano.',
    guardia: G('lancero_escarcha', 'arquero_escarcha', 'mago_escarcha'),
    silabas: [['Nieve', 'Escar', 'Gela', 'Albo', 'Brum', 'Crista'], ['lia', 'mar', 'dal', 'vik', 'heim', 'nor']] },
  { id: 'mamut', nombre: 'Clanes del Mamut', icono: '🦣', color: '#b08a5a', lema: 'Lo que pisa el mamut, es del clan.', cx: x4(1),
    desc: 'Clanes de cazadores con hachas de hueso, jabalinas y osos de guerra blancos. Viven en ciudades de troncos y colmillos.',
    guardia: G('hachero_mamut', 'jabalinero_mamut', 'jinete_oso'),
    silabas: [['Colmi', 'Hueso', 'Tundra', 'Pelaje', 'Rug', 'Mamu'], ['gard', 'vald', 'stad', 'rok', 'hal', 'mund']] },
  { id: 'aurora', nombre: 'Teocracia de la Aurora', icono: '✶', color: '#7affc8', lema: 'La luz del norte nos guía.', cx: x4(2),
    desc: 'Sacerdotes que leen la aurora boreal. Sus videntes lanzan rayos de luz verde y sus gólems de hielo no sienten nada.',
    guardia: G('guardian_aurora', 'vidente_aurora', 'golem_hielo'),
    silabas: [['Aurí', 'Lumen', 'Boreal', 'Clari', 'Vela', 'Astra'], ['dia', 'sis', 'ora', 'nis', 'quia', 'lis']] },
  { id: 'colmillo', nombre: 'Horda del Colmillo Blanco', icono: '🐺', color: '#c8d0d8', lema: 'La manada caza unida.', cx: x4(3),
    desc: 'Saqueadores que montan lobos gigantes y disparan ballestas de hueso. Atacan en manada y no dejan nada atrás.',
    guardia: G('saqueador_colmillo', 'ballestero_colmillo', 'jinete_lobo'),
    silabas: [['Aull', 'Garra', 'Lobo', 'Fauce', 'Ventis', 'Hiel'], ['grim', 'fang', 'olf', 'mark', 'ulf', 'skar']] },
];
export const DEF_HIELO = Object.fromEntries(REINOS_HIELO.map((r) => [r.id, r])) as Record<IdHielo, ReinoHielo>;
export const ORDEN_HIELO = REINOS_HIELO.map((r) => r.id);

/** Reino del hielo de un punto del norte (por franjas de este a oeste). */
export function reinoHieloEn(x: number): IdHielo {
  const i = Math.max(0, Math.min(N_REINOS - 1, Math.floor((x - (X_MIN + 2000)) / (ANCHO_N / N_REINOS))));
  return REINOS_HIELO[i].id;
}
/** Dureza: el norte es la zona más dura del mundo (3-4; más al norte, más fuerte). */
export const tierHielo = (y: number) => (-y > BANQUISA + 4200 ? 4 : 3);

export const CELDA_HIELO = 1400;
/** v0.99.194: las ciudades del hielo son el DOBLE de grandes que las del resto del mundo (radio de su muralla); los puestos, aldeas amuralladas. */
export const RADIO_HIELO: Record<Rango, number> = { capital: 30, ciudad: 22, puesto: 16 };
export const rangoCiudad = (r: Rango): 'capital' | 'ciudad' | 'aldea' => (r === 'puesto' ? 'aldea' : r);
export interface CiudadHielo { clave: string; reino: IdHielo; nombre: string; x: number; y: number; rango: Rango; tier: number }
/** al dibujar, si ese terreno aún no está hecho lo calcula otro hilo y la ciudad sale en cuanto llega (aquí mismo daba tirones de medio segundo) */
const firme = (x: number, y: number) => { if (PC.enCelda) TERRENO.mira?.(x, y); const t = tipoEn(x, y); return VELOCIDAD[t] > 0 && !esAgua(t); };
/** Un sitio firme de 7×7 en la celda (o null). */
function sitio(i: number, j: number, intentos: number): [number, number] | null {
  const x0 = i * CELDA_HIELO, y0 = j * CELDA_HIELO;
  for (let k = 0; k < intentos; k++) {
    const x = x0 + 120 + Math.floor(azar(i, j, 9702 + (k % 18)) * (CELDA_HIELO - 240));
    const y = y0 + 120 + Math.floor(azar(i, j, 9740 + k) * (CELDA_HIELO - 240));
    let ok = true;
    for (let dy = -3; dy <= 3 && ok; dy += 3) for (let dx = -3; dx <= 3 && ok; dx += 3) ok = firme(x + dx, y + dy);
    if (ok) return [x, y];
  }
  return null;
}
const celdaValida = (i: number, j: number) => {
  const x0 = i * CELDA_HIELO, y0 = j * CELDA_HIELO;
  return x0 >= X_MIN + 2000 && x0 + CELDA_HIELO <= ANCHO && y0 >= -NORTE + 400 && y0 + CELDA_HIELO <= -(BANQUISA + 600);
};
/** Celda de la capital de cada reino: la más cercana a su centro donde haya sitio (en espiral). */
const cacheCap = new Map<IdHielo, [number, number] | null>();
export function celdaCapital(id: IdHielo): [number, number] | null {
  if (cacheCap.has(id)) return cacheCap.get(id)!;
  const r = DEF_HIELO[id], ci = Math.floor(r.cx / CELDA_HIELO), cj = Math.floor(Y_SEM / CELDA_HIELO);
  let out: [number, number] | null = null;
  for (let rad = 0; rad <= 5 && !out; rad++)
    for (let dj = -rad; dj <= rad && !out; dj++) for (let di = -rad; di <= rad && !out; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== rad) continue;
      const i = ci + di, j = cj + dj;
      if (celdaValida(i, j) && reinoHieloEn(i * CELDA_HIELO + CELDA_HIELO / 2) === id && sitio(i, j, 40)) out = [i, j];
    }
  cacheCap.set(id, out);
  return out;
}
function nombreCiudad(r: ReinoHielo, i: number, j: number) {
  const [a, b] = r.silabas;
  return a[Math.floor(azar(i, j, 9711) * a.length)] + b[Math.floor(azar(i, j, 9712) * b.length)];
}
const cacheCelda = new Map<string, CiudadHielo | null>();
/** La ciudad del hielo de una celda (o null). */
export function ciudadHieloDeCelda(i: number, j: number): CiudadHielo | null {
  const k = `${i},${j}`;
  if (cacheCelda.has(k)) return cacheCelda.get(k)!;
  let out: CiudadHielo | null = null;
  if (celdaValida(i, j)) {
    const reino = reinoHieloEn(i * CELDA_HIELO + CELDA_HIELO / 2), cap = celdaCapital(reino), capital = !!cap && cap[0] === i && cap[1] === j;
    if (capital || azar(i, j, 9701) < 0.5) {
      const s = sitio(i, j, capital ? 40 : 6);
      if (s) {
        const tier = capital ? 4 : tierHielo(s[1]);
        out = { clave: `hielo:${reino}:${i},${j}`, reino, nombre: nombreCiudad(DEF_HIELO[reino], i, j), x: s[0] + 0.5, y: s[1] + 0.5, tier,
          rango: capital ? 'capital' : azar(i, j, 9703) < 0.3 ? 'ciudad' : 'puesto' };
      }
    }
  }
  cacheCelda.set(k, out);
  return out;
}
/** Ciudades del hielo dentro de un rectángulo. */
export function ciudadesHieloEn(x0: number, y0: number, x1: number, y1: number): CiudadHielo[] {
  const out: CiudadHielo[] = [];
  if (y0 > -BANQUISA) return out;
  for (let j = Math.floor(y0 / CELDA_HIELO); j <= Math.floor(Math.min(-1, y1) / CELDA_HIELO); j++)
    for (let i = Math.floor(Math.max(X_MIN, x0) / CELDA_HIELO); i <= Math.floor(Math.min(ANCHO - 1, x1) / CELDA_HIELO); i++) {
      const k = `${i},${j}`;
      if (!cacheCelda.has(k) && !mirarCelda(cacheCelda, k, () => ciudadHieloDeCelda(i, j))) continue;
      const c = cacheCelda.get(k);
      if (c && c.x >= x0 && c.x <= x1 && c.y >= y0 && c.y <= y1) out.push(c);
    }
  return out;
}
export function ciudadHieloDe(clave: string): CiudadHielo | null {
  const m = /^hielo:\w+:(-?\d+),(-?\d+)$/.exec(clave);
  return m ? ciudadHieloDeCelda(Number(m[1]), Number(m[2])) : null;
}
/** La capital de un reino (o null si el mapa no le dejó sitio). */
export function capitalDe(id: IdHielo): CiudadHielo | null { const c = celdaCapital(id); return c ? ciudadHieloDeCelda(c[0], c[1]) : null; }

// ---------------- guarniciones y botín ----------------
export function guarnicionHielo(c: CiudadHielo): TipoU[] {
  const base = [...DEF_HIELO[c.reino].guardia[c.rango]];
  for (let t = 1; t < c.tier; t++) base.push(base[t % base.length]);
  return [...base, ...base.slice(0, Math.ceil(base.length / 2))]; // v0.99.459 (D016): ciudad doble, guarnición y media (con el doble no había quien pudiera)
}
export const REPOBLAR_MIN: Record<Rango, number> = { puesto: 25, ciudad: 50, capital: 150 };
export function botinHielo(c: CiudadHielo, porMin: Partial<Record<'oro' | 'hierro' | 'carbon' | 'comida', number>> = {}): { oro: number; hierro: number; carbon: number; comida: number } {
  const k = { puesto: 1, ciudad: 2.5, capital: 7 }[c.rango] * (1 + 0.5 * (c.tier - 1));
  const v = (r: keyof typeof porMin, base: number) => Math.round(Math.max(base * k, (porMin[r] ?? 0) * MINUTOS_BOTIN[c.rango])); // v0.99.495 (H017)
  return { oro: v('oro', 220), hierro: v('hierro', 70), carbon: v('carbon', 50), comida: v('comida', 60) };
}

/** v0.99.152: los 5 materiales de cada reino del hielo (4 reinos → los 20 materiales del norte). */
export const MAT_HIELO: Record<IdHielo, [IdMat, IdMat, IdMat, IdMat, IdMat]> = {
  escarcha: ['escarcha', 'plata_glacial', 'zafiro_hielo', 'sal_nieve', 'cobre_glacial'],
  mamut: ['marfil', 'lana_mamut', 'ambar_fosil', 'hueso_fosil', 'petroleo'],
  aurora: ['polvo_aurora', 'cuarzo_boreal', 'eter_frio', 'opalo_verde', 'gas_grieta'],
  colmillo: ['piel_lobo', 'grasa_morsa', 'hierro_meteorico', 'barba_ballena', 'antracita'],
};
/** v0.99.496 (H038): un puesto da para una hoguera y sobra algo.
 *  v0.99.151: materiales del norte del saqueo (v0.99.152: los dos primeros de los cuatro de su reino). */
export function materialesHielo(c: CiudadHielo): Materiales {
  const n = { puesto: 5, ciudad: 9, capital: 16 }[c.rango] + (c.tier - 3), [a, b] = MAT_HIELO[c.reino];
  return { [a]: n, [b]: Math.ceil(n / 2) };
}

/** v0.99.152: lo que te da cada reino según el ORDEN en que se rinde (el 1.º, el 2.º…). */
export const RECOMPENSAS: { icono: string; nombre: string; desc: string }[] = [
  { icono: '🚜', nombre: 'Transportes de vapor para la nieve', desc: 'Trineo, oruga de transporte, tanque rompenieves y obús de orugas: no se hunden en la nieve ni rompen el hielo. En el Garaje de blindados, con petróleo de dinosaurio.' },
  { icono: '🚆', nombre: 'Tren polar', desc: 'La locomotora «Mamut de vapor», la única que funciona en el norte: une tus colonias (cada una es una estación, pulsa E en ella) y te lleva a las puertas de los reinos helados. Vagones de mercancías (recogen solos lo de las colonias), cisterna de petróleo, colonos, blindado, artillado y de tropas.' },
  { icono: '⚓', nombre: 'Barcos de la Z4', desc: 'Corbeta, destructor, crucero de batalla rápido y carguero (trae lo de las colonias): todos rompehielos, tier 4, en el Astillero con petróleo de dinosaurio.' },
  { icono: '🛩', nombre: 'Dirigibles crucero y vuelo polar', desc: 'Dirigible de mercancías y su hermano artillado para convoyes aéreos hasta la capital (necesitan aeropuerto), y la tecnología de vuelo polar.' },
];
/** ¿Tienes ya la recompensa número `n` (1-4)? = ¿se te han rendido ya `n` reinos? */
export const recompensa = (e: { capitales: IdHielo[] }, n: number) => e.capitales.length >= n;

// ---------------- colonias del norte ----------------
/** Una colonia en las tierras de un reino rendido: produce sus cinco materiales y los guarda hasta que vas a por ellos. */
export interface ColoniaHielo { reino: IdHielo; x: number; y: number; alm: Materiales; t: number }
export const PERIODO_COLONIA = 120, TOPE_COLONIA = 30, RADIO_COLONIA = 10, LEJOS_CIUDAD = 50; // v0.99.194: ciudades dobles
export const COSTE_COLONIA = { mat: { marfil: 6 } as Materiales, rec: { madera: 800, piedra: 600, comida: 600, oro: 1500 } } as const;
/** Avanza la producción de la colonia hasta `ahora` (ms): +1 de cada material cada PERIODO_COLONIA s, hasta el tope. */
export function producirColonia(c: ColoniaHielo, ahora: number, mult = 1) { // v0.99.155: `mult` = coches de colonos del tren polar
  const per = (PERIODO_COLONIA * 1000) / Math.max(0.1, mult), n = Math.floor((ahora - c.t) / per);
  if (n <= 0) return;
  for (const m of MAT_HIELO[c.reino]) c.alm[m] = Math.min(TOPE_COLONIA, (c.alm[m] ?? 0) + n);
  c.t = MAT_HIELO[c.reino].every((m) => (c.alm[m] ?? 0) >= TOPE_COLONIA) ? ahora : c.t + n * per;
}
/** Vacía el almacén de la colonia (lo que se lleva el Rey o un convoy). */
export function recogerColonia(c: ColoniaHielo): Materiales { const a = c.alm; c.alm = {}; return a; }
export const coloniaEn = (e: EstadoHielo, x: number, y: number, r = RADIO_COLONIA) => e.colonias.find((c) => Math.hypot(c.x - x, c.y - y) <= r) ?? null;
/** Por qué no se puede fundar aquí una colonia (null = se puede). */
export function motivoColonia(e: EstadoHielo, x: number, y: number, tierra: boolean): string | null {
  if (y > -BANQUISA) return 'Las colonias del norte se fundan en el continente helado.';
  const id = reinoHieloEn(x), d = DEF_HIELO[id];
  if (!e.capitales.includes(id)) return `Estas tierras son ${deArticulo(d.nombre)}: primero tiene que rendirse (saquea su capital).`;
  if (e.colonias.some((c) => c.reino === id)) return `Ya tienes la colonia que te concedió el ${d.nombre}.`;
  if (!tierra) return 'Hace falta tierra firme.';
  if (ciudadesHieloEn(x - LEJOS_CIUDAD, y - LEJOS_CIUDAD, x + LEJOS_CIUDAD, y + LEJOS_CIUDAD).length) return 'Demasiado cerca de una ciudad del reino: aléjate un poco.';
  return null;
}
export function fundarColonia(e: EstadoHielo, x: number, y: number, ahora: number): ColoniaHielo {
  const c: ColoniaHielo = { reino: reinoHieloEn(x), x: Math.floor(x) + 0.5, y: Math.floor(y) + 0.5, alm: {}, t: ahora };
  e.colonias.push(c);
  return c;
}

// ---------------- estado ----------------
/** `capitales` va en el orden en que se rindieron (→ RECOMPENSAS). */
export interface EstadoHielo { arrasadas: Record<string, number>; victorias: Partial<Record<IdHielo, number>>; capitales: IdHielo[]; conocidos: IdHielo[]; colonias: ColoniaHielo[] }
export const nuevoHielo = (): EstadoHielo => ({ arrasadas: {}, victorias: {}, capitales: [], conocidos: [], colonias: [] });
export function normalizarHielo(e?: Partial<EstadoHielo> | null): EstadoHielo {
  const ok = (l: unknown) => (Array.isArray(l) ? l.filter((x): x is IdHielo => ORDEN_HIELO.includes(x)) : []);
  const cols = (Array.isArray(e?.colonias) ? e!.colonias : []).filter((c) => c && ORDEN_HIELO.includes(c.reino) && Number.isFinite(c.x) && Number.isFinite(c.y))
    .map((c) => ({ reino: c.reino, x: c.x, y: c.y, alm: { ...(c.alm ?? {}) }, t: Number.isFinite(c.t) ? c.t : 0 }));
  return { arrasadas: { ...(e?.arrasadas ?? {}) }, victorias: { ...(e?.victorias ?? {}) }, capitales: [...new Set(ok(e?.capitales))], conocidos: ok(e?.conocidos),
    colonias: cols.filter((c, i) => cols.findIndex((o) => o.reino === c.reino) === i) };
}
export const arrasadaHielo = (e: EstadoHielo, clave: string, ahora: number) => (e.arrasadas[clave] ?? 0) > ahora;
/** ¿Se te han rendido los cuatro reinos? (→ tecnología de vuelo polar) */
export const rendido = (e: EstadoHielo, id: IdHielo) => e.capitales.includes(id);
export const todosVencidos = (e: EstadoHielo) => ORDEN_HIELO.every((id) => e.capitales.includes(id));
/** El Rey ha vencido a la guarnición. Devuelve el aviso y si con esto caen todos los reinos (primera vez). */
export function saquearHielo(e: EstadoHielo, c: CiudadHielo, ahora: number): { texto: string; vuelo: boolean } {
  e.arrasadas[c.clave] = ahora + REPOBLAR_MIN[c.rango] * 60 * 1000;
  e.victorias[c.reino] = (e.victorias[c.reino] ?? 0) + 1;
  const d = DEF_HIELO[c.reino], antes = todosVencidos(e);
  if (c.rango === 'capital' && !e.capitales.includes(c.reino)) {
    e.capitales.push(c.reino);
    const faltan = ORDEN_HIELO.length - e.capitales.length, n = e.capitales.length, rc = RECOMPENSAS[n - 1];
    return { texto: `🏳 ¡${c.nombre} ha caído! El ${d.nombre} se rinde ante tu fuerza: no es una conquista, es respeto. Sus ciudades ya no te atacarán, te dejan fundar UNA colonia en sus tierras (pulsa E en tierra firme, lejos de sus ciudades) y su princesa sabrá quién eres.`
      + (rc ? ` Por ser el ${n}.º reino que se te rinde: ${rc.icono} ${rc.nombre}.` : '') + (faltan ? ` Quedan ${faltan} reino${faltan === 1 ? '' : 's'} del hielo.` : ''), vuelo: !antes && todosVencidos(e) };
  }
  return { texto: `${d.icono} ¡${c.rango === 'puesto' ? 'Puesto' : 'Ciudad'} de ${c.nombre} (${d.nombre}) ${c.rango === 'puesto' ? 'saqueado' : 'saqueada'}!`, vuelo: false };
}
/** Ciudades con guarnición cerca (para el combate: como campamentos). */
export function hostilesHielo(e: EstadoHielo, cerca: { x: number; y: number }, radio: number, ahora: number) {
  if (cerca.y - radio > -BANQUISA) return [];
  return ciudadesHieloEn(cerca.x - radio, cerca.y - radio, cerca.x + radio, cerca.y + radio)
    .filter((c) => !rendido(e, c.reino) && !arrasadaHielo(e, c.clave, ahora) && Math.hypot(c.x - cerca.x, c.y - cerca.y) <= radio)
    .map((c) => ({ clave: c.clave, x: c.x, y: c.y, nivel: 4, guardia: guarnicionHielo(c), mult: multTier(c.tier) }));
}
/** El Rey pisa tierra de un reino del hielo: la primera vez, aviso de descubrimiento. */
export function pisarHielo(e: EstadoHielo, x: number, y: number, tierra: boolean): string | null {
  if (y > -BANQUISA || !tierra) return null;
  const id = reinoHieloEn(x);
  if (e.conocidos.includes(id)) return null;
  e.conocidos.push(id);
  const d = DEF_HIELO[id];
  return `${d.icono} Entras en tierras ${deArticulo(d.nombre)}: «${d.lema}» ${d.desc} ${rendido(e, id) ? 'Este reino ya se te rindió: aquí eres respetado.' : 'Son hostiles. Si saqueas su capital, el reino se rinde: te deja fundar una colonia y te da una recompensa según el orden (el 1.º, el 2.º…).'}`;
}
