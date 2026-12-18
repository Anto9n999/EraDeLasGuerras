// v0.99.173: DRAGONES DE CALDERA (idea tipo Frostpunk aprobada por el usuario, ver apuntes/FROSTPUNK.md punto 1).
// Las colonias en la nieve (las del norte, Z4) pueden levantar una GRAN CALDERA y meter dentro un dragón dormido que da calor:
// la colonia saca más. Hay DOS especies con la misma forma (cabeza de medio triángulo invertido): el dragón de ascuas, que se
// captura en las Tierras Reinadas (Z3), y el dragón albo, blanco y más grande, que vive en el norte (Z4) y da más calor; sus nidos
// solo aparecen cuando ya tienes una caldera encendida. La CALIDAD de cada dragón se ve en su cabeza: cuanto más pintada
// (10 %…100 %) y más amarilla (lisa → rojiza → rojo-naranja → degradado → naranja-amarillo → amarilla), mejor.
// Lógica pura: main.ts la usa y render/dragonCaldera.ts la dibuja.
import type { IdHielo } from './reinosHielo';

export type Especie = 'ascuas' | 'albo';
export type Tinte = 'liso' | 'rojizo' | 'rojo_naranja' | 'degradado' | 'naranja_amarillo' | 'amarillo';
export const TINTES: Tinte[] = ['liso', 'rojizo', 'rojo_naranja', 'degradado', 'naranja_amarillo', 'amarillo'];
/** Cuánto de la cabeza está pintado (en %). */
export const COBERTURAS = [10, 20, 30, 50, 60, 70, 80, 90, 100] as const;
/** Lo «amarillo» que es cada tinte (0 = nada, 1 = amarillo puro). */
export const AMARILLO: Record<Tinte, number> = { liso: 0, rojizo: 0.15, rojo_naranja: 0.35, degradado: 0.6, naranja_amarillo: 0.8, amarillo: 1 };
export const NOMBRE_TINTE: Record<Tinte, string> = {
  liso: 'cabeza lisa', rojizo: 'cabeza rojiza', rojo_naranja: 'cabeza al rojo', degradado: 'cabeza en degradado de fuego', naranja_amarillo: 'cabeza naranja y amarilla', amarillo: 'cabeza amarilla',
};
export interface DefEspecie { nombre: string; zona: string; desc: string; calor: number; come: number; tam: number }
export const ESPECIES: Record<Especie, DefEspecie> = {
  ascuas: { nombre: 'Dragón de ascuas', zona: 'Tierras Reinadas (Z3)', desc: 'Dragón pardo de las Reinadas que duerme enroscado sobre brasas. Calienta una colonia del norte si se le mete en una caldera.', calor: 1, come: 12, tam: 1 },
  albo: { nombre: 'Dragón albo', zona: 'Continente helado (Z4)', desc: 'El mismo dragón, pero blanco como la nieve y más grande: nació en el frío y arde por dentro mucho más. El mejor para las calderas.', calor: 1.7, come: 20, tam: 1.3 },
};
export interface DragonC { id: number; esp: Especie; tinte: Tinte; cob: number; nombre: string }

/** Calidad 0..1: lo pintada que está la cabeza por lo amarillo que es. */
export const calidad = (d: Pick<DragonC, 'tinte' | 'cob'>) => (d.tinte === 'liso' ? 0 : AMARILLO[d.tinte] * (d.cob / 100));
/** Estrellas (1..5) para enseñarlo. */
export const estrellas = (d: Pick<DragonC, 'tinte' | 'cob'>) => 1 + Math.floor(calidad(d) * 4.999);
/** Calor que da en la caldera (1 = un dragón de ascuas liso). */
export const calor = (d: DragonC) => ESPECIES[d.esp].calor * (1 + 2 * calidad(d));
/** Comida por minuto que se come dormido (los de más calidad comen un poco más). */
export const comida = (d: DragonC) => Math.round(ESPECIES[d.esp].come * (1 + 0.5 * calidad(d)));
/** Producción extra de la colonia con este calor (+30 % por punto; con sobrecarga, el doble). */
export const multColonia = (cal: number) => 1 + 0.3 * cal;

const NOMBRES = ['Brasa', 'Tizón', 'Rescoldo', 'Fogaril', 'Candela', 'Chispa', 'Hornaza', 'Calima', 'Fumarola', 'Ascua', 'Fragua', 'Centella', 'Pavesa', 'Hoguera', 'Lumbre', 'Solano'];
/** Saca un dragón al azar: lo normal es una cabeza lisa o poco pintada; los amarillos y muy pintados son rarísimos. */
export function generar(esp: Especie, id: number, azar: () => number): DragonC {
  const pesos: Record<Tinte, number> = { liso: 28, rojizo: 26, rojo_naranja: 19, degradado: 13, naranja_amarillo: 9, amarillo: 5 };
  let r = azar() * 100, tinte: Tinte = 'liso';
  for (const t of TINTES) { r -= pesos[t]; if (r <= 0) { tinte = t; break; } }
  const pc = [24, 20, 16, 12, 10, 8, 5, 3, 2]; let q = azar() * 100, i = 0;
  for (; i < pc.length - 1; i++) { q -= pc[i]; if (q <= 0) break; }
  if (esp === 'albo' && azar() < 0.35) i = Math.min(pc.length - 1, i + 1); // los albos salen algo mejores
  return { id, esp, tinte, cob: COBERTURAS[i], nombre: NOMBRES[Math.floor(azar() * NOMBRES.length)] };
}

// ---------------- calderas y jaula ----------------
export type Humor = 'dormido' | 'despierto' | 'enfadado';
export interface Caldera { dragon: number | null; sobreFin: number; enfadoFin: number; hambre: number }
export interface EstadoDC { sig: number; dragones: DragonC[]; calderas: Partial<Record<IdHielo, Caldera>>; nidos: Record<string, number>; pob?: Partial<Record<IdHielo, Pob>>;
  /** v0.99.174: el dragón que lleva el Rey encima (hay que llevarlo FÍSICAMENTE del castillo a la colonia). */
  llevando?: number | null }
export const nuevoDC = (): EstadoDC => ({ sig: 1, dragones: [], calderas: {}, nidos: {}, pob: {}, llevando: null });
export function normalizarDC(x?: Partial<EstadoDC> | null): EstadoDC {
  const e = { ...nuevoDC(), ...(x ?? {}) };
  e.dragones = (Array.isArray(e.dragones) ? e.dragones : []).filter((d) => d && (d.esp === 'ascuas' || d.esp === 'albo') && TINTES.includes(d.tinte));
  e.calderas = { ...(e.calderas ?? {}) }; e.nidos = { ...(e.nidos ?? {}) }; e.pob = { ...(e.pob ?? {}) };
  for (const c of Object.values(e.calderas)) if (c && c.dragon != null && !e.dragones.some((d) => d.id === c.dragon)) c.dragon = null;
  if (e.llevando == null || !e.dragones.some((d) => d.id === e.llevando) || enCaldera(e, e.llevando)) e.llevando = null;
  return e;
}
/** Dragones que caben en la jaula (los de las calderas también cuentan). */
export const JAULA = 6;
export const COSTE_CALDERA = { piedra: 1500, hierro: 600, laton: 400, carbon: 300 } as const;
export const SOBRECARGA_S = 180, ENFADO_S = 480, HAMBRE_ENFADO = 60;
export const dragonDe = (e: EstadoDC, id: number | null | undefined) => (id == null ? null : e.dragones.find((d) => d.id === id) ?? null);
export const enCaldera = (e: EstadoDC, id: number) => Object.values(e.calderas).some((c) => c?.dragon === id);
export function humor(c: Caldera | undefined, ahora: number): Humor { if (!c || c.dragon == null) return 'despierto'; if (c.enfadoFin > ahora) return 'enfadado'; return c.sobreFin > ahora ? 'despierto' : 'dormido'; }
/** Calor que da ahora la caldera de esa colonia (0 si no hay dragón o está enfadado). */
export function calorCaldera(e: EstadoDC, reino: IdHielo, ahora: number): number {
  const c = e.calderas[reino], d = dragonDe(e, c?.dragon); if (!c || !d || c.enfadoFin > ahora) return 0;
  return calor(d) * (c.sobreFin > ahora ? 2 : 1);
}
export function motivoConstruir(e: EstadoDC, reino: IdHielo, tieneColonia: boolean, recursos: (r: keyof typeof COSTE_CALDERA) => number): string | null {
  if (!tieneColonia) return 'Solo en las colonias del norte (en la nieve).';
  if (e.calderas[reino]) return 'Esta colonia ya tiene su Gran Caldera.';
  for (const [r, n] of Object.entries(COSTE_CALDERA)) if (recursos(r as keyof typeof COSTE_CALDERA) < n) return 'Faltan materiales.';
  return null;
}
export const construir = (e: EstadoDC, reino: IdHielo) => { e.calderas[reino] = { dragon: null, sobreFin: 0, enfadoFin: 0, hambre: 0 }; };
/** Mete en la caldera el dragón que lleva el Rey (tiene que haberlo traído él hasta la colonia). Devuelve el error o null. */
export function meter(e: EstadoDC, reino: IdHielo, id: number): string | null {
  const c = e.calderas[reino]; if (!c) return 'Primero hay que levantar la Gran Caldera.';
  if (e.llevando !== id) return 'Tienes que traerlo tú: cógelo en la jaula del castillo y llévalo hasta aquí.';
  if (c.dragon != null) return 'Primero saca el dragón que hay en la caldera.';
  c.dragon = id; c.sobreFin = 0; c.enfadoFin = 0; c.hambre = 0; e.llevando = null; return null;
}
/** El Rey coge un dragón de la jaula del castillo para llevárselo. */
export function coger(e: EstadoDC, id: number): string | null {
  if (e.llevando != null) return 'Ya llevas un dragón: déjalo antes en la jaula o mételo en una caldera.';
  if (!dragonDe(e, id)) return 'Ese dragón no está en tu jaula.';
  if (enCaldera(e, id)) return 'Ese dragón está calentando una colonia.';
  e.llevando = id; return null;
}
/** El Rey deja en la jaula el dragón que lleva. */
export function dejar(e: EstadoDC): string | null { if (e.llevando == null) return 'No llevas ningún dragón.'; e.llevando = null; return null; }
/** Saca el dragón de la caldera: el Rey se lo lleva encima (si no lleva ya otro). */
export function sacar(e: EstadoDC, reino: IdHielo): string | null {
  const c = e.calderas[reino]; if (!c || c.dragon == null) return 'No hay dragón en esta caldera.';
  if (e.llevando != null) return 'Ya llevas otro dragón encima.';
  e.llevando = c.dragon; c.dragon = null; return null;
}
/** Sobrecarga: el doble de calor un rato; al acabar puede despertarse ENFADADO (menos probable cuanto mejor es). */
export function sobrecargar(e: EstadoDC, reino: IdHielo, ahora: number): string | null {
  const c = e.calderas[reino]; if (!c || c.dragon == null) return 'No hay dragón en la caldera.';
  if (c.enfadoFin > ahora) return 'El dragón está enfadado: espera a que se calme.';
  if (c.sobreFin > ahora) return 'Ya está sobrecargada.';
  c.sobreFin = ahora + SOBRECARGA_S * 1000; return null;
}
export const riesgoEnfado = (d: DragonC) => Math.max(0.1, 0.45 - 0.3 * calidad(d));
/**
 * Avanza las calderas dt segundos: los dragones comen (si falta comida pasan hambre y, al rato, se enfadan) y al acabar una
 * sobrecarga se tira el dado del enfado. `comer(n)` quita n de comida y dice si había. Devuelve los avisos.
 */
export function tick(e: EstadoDC, dt: number, ahora: number, comer: (n: number) => boolean, azar: () => number): string[] {
  const out: string[] = [];
  for (const [reino, c] of Object.entries(e.calderas) as [IdHielo, Caldera][]) {
    const d = dragonDe(e, c.dragon); if (!d) continue;
    if (c.sobreFin && c.sobreFin <= ahora) { c.sobreFin = 0; if (azar() < riesgoEnfado(d)) { c.enfadoFin = ahora + ENFADO_S * 1000; out.push(`🐉 ¡${d.nombre} se ha despertado ENFADADO tras la sobrecarga! La caldera de la colonia no calentará en ${ENFADO_S / 60} minutos.`); } }
    if (comer((comida(d) * dt) / 60)) c.hambre = Math.max(0, c.hambre - dt);
    else { c.hambre += dt; if (c.hambre >= HAMBRE_ENFADO && c.enfadoFin <= ahora) { c.hambre = 0; c.enfadoFin = ahora + ENFADO_S * 1000; out.push(`🐉 ¡${d.nombre} tiene hambre y se ha enfadado! Hace falta comida en el granero para que vuelva a dormir.`); } }
    void reino;
  }
  return out;
}

// ---------------- nidos (campamentos para capturarlos) ----------------
export type ZonaNido = 'z3' | 'z4';
export const NIDO_REAPARECE_S = 1800;
export const TIPO_NIDO: Record<ZonaNido, 'dragon_ascuas' | 'dragon_albo'> = { z3: 'dragon_ascuas', z4: 'dragon_albo' };
export const ESP_NIDO: Record<ZonaNido, Especie> = { z3: 'ascuas', z4: 'albo' };
export const claveNido = (z: ZonaNido, i: number) => `caldera:${z}:${i}`;
export function nidoDeClave(clave: string): { z: ZonaNido; i: number } | null { const m = /^caldera:(z3|z4):(\d+)$/.exec(clave); return m ? { z: m[1] as ZonaNido, i: Number(m[2]) } : null; }
/** Los nidos del norte solo aparecen cuando ya tienes una caldera con dragón. */
export const nidosZ4Abiertos = (e: EstadoDC) => Object.values(e.calderas).some((c) => c?.dragon != null);
export const nidoActivo = (e: EstadoDC, clave: string, ahora: number) => (e.nidos[clave] ?? 0) <= ahora;
/** Captura: el dragón va a la jaula (si cabe). Devuelve el dragón o el motivo por el que no se pudo. */
export function capturar(e: EstadoDC, clave: string, ahora: number, azar: () => number): DragonC | string {
  const n = nidoDeClave(clave); if (!n) return 'No es un nido.';
  e.nidos[clave] = ahora + NIDO_REAPARECE_S * 1000;
  if (e.dragones.length >= JAULA) return `La jaula está llena (${JAULA} dragones): libera alguno en la Gran Caldera para capturar más.`;
  const d = generar(ESP_NIDO[n.z], e.sig++, azar); e.dragones.push(d);
  if (e.llevando == null) e.llevando = d.id; // rendido, se lo lleva el Rey; si ya lleva otro, va a la jaula del castillo
  return d;
}
export function liberar(e: EstadoDC, id: number) { if (e.llevando === id) e.llevando = null; for (const c of Object.values(e.calderas)) if (c?.dragon === id) c.dragon = null; e.dragones = e.dragones.filter((d) => d.id !== id); }
/** Busca un sitio transitable cerca de (x, y) desplazado (dx, dy). */
export function posNido(base: { x: number; y: number }, dx: number, dy: number, transitable: (x: number, y: number) => boolean): { x: number; y: number } | null {
  for (let r = 0; r <= 80; r += 4) for (let a = 0; a < 8; a++) {
    const x = Math.round(base.x + dx + Math.cos((a * Math.PI) / 4) * r), y = Math.round(base.y + dy + Math.sin((a * Math.PI) / 4) * r);
    if (transitable(x, y)) return { x: x + 0.5, y: y + 0.5 };
    if (r === 0) break;
  }
  return null;
}

/** Los dragones de los nidos como enemigos (hay que vencerlos para capturarlos: quedan rendidos, no muertos). */
export const DEF_DRAGON_CALDERA: Record<'dragon_ascuas' | 'dragon_albo', import('./combate').DefU> = {
  dragon_ascuas: { nombre: 'Dragón de ascuas', desc: 'Defiende su nido en las Tierras Reinadas. Si lo vences queda rendido y lo capturas para la Gran Caldera de una colonia del norte.', vida: 3200, ataque: 70, alcance: 3, vel: 4, cd: 1.5, vuela: true, distancia: true },
  dragon_albo: { nombre: 'Dragón albo', desc: 'El dragón blanco del norte, más grande y ardiente. Vencido, queda rendido y lo capturas: es el mejor para las calderas.', vida: 6200, ataque: 105, alcance: 3.4, vel: 4, cd: 1.5, vuela: true, distancia: true },
};

// ---------------- v0.99.173: el FRÍO en las colonias de la nieve (petición del usuario) ----------------
// Las colonias del norte están en la nieve: sin el calor de una caldera con su dragón dormido, los colonos se mueren de
// frío poco a poco y la colonia saca menos. Con calor vuelven colonos nuevos. Se evita levantando la caldera y cuidando
// al dragón (que no pase hambre, que no se enfade por una sobrecarga).
export const POB_MAX = 20, MUERE_S = 180, LLEGA_S = 120;
export interface Pob { n: number; frio: number; vuelta: number }
export const pobDe = (e: EstadoDC & { pob?: Partial<Record<IdHielo, Pob>> }, reino: IdHielo): Pob => {
  e.pob ??= {}; return (e.pob[reino] ??= { n: POB_MAX, frio: 0, vuelta: 0 });
};
/** Parte de la producción que se mantiene según los colonos que quedan. */
export const multPob = (e: EstadoDC, reino: IdHielo) => pobDe(e, reino).n / POB_MAX;
/** Avanza el frío de las colonias (`reinos` = las que existen). Devuelve los avisos. */
export function tickFrio(e: EstadoDC, reinos: IdHielo[], dt: number, ahora: number, minCalor: (r: IdHielo) => number = () => 0, tope: (r: IdHielo) => number = () => POB_MAX): string[] {
  const out: string[] = [];
  for (const r of reinos) {
    const p = pobDe(e, r), cal = calorCaldera(e, r, ahora), min = minCalor(r);
    if (cal <= min) { // v0.99.179: en la Gran Ventisca hace falta más calor (min > 0)
      p.vuelta = 0; if (p.n <= 0) continue;
      p.frio += dt;
      if (p.frio >= MUERE_S) { p.frio = 0; p.n--; out.push(p.n > 0 ? (cal > 0 ? `🌨 La Gran Ventisca se ha llevado a un colono: su caldera no calienta bastante (quedan ${p.n}/${POB_MAX}). ¡Sobrecárgala o pon un dragón mejor!` : `🥶 Un colono de la colonia del norte ha muerto de frío (quedan ${p.n}/${POB_MAX}). ¡Hace falta el calor de la Gran Caldera!`) : '🥶 La colonia del norte se ha quedado vacía: todos sus colonos han muerto de frío. Calienta la caldera para que vuelva gente.'); }
    } else {
      p.frio = 0; if (p.n >= tope(r)) continue;
      p.vuelta += dt * Math.min(3, cal);
      if (p.vuelta >= LLEGA_S) { p.vuelta = 0; p.n++; }
    }
  }
  return out;
}
