/** v0.99.86: VALOR DEL SUELO, TURISMO, CENSO con educación y RUMORES (lógica pura, sobre la lista de edificios). */
export interface Ed { tipo: string; x: number; y: number; nivel: number }
export interface Datos { edificios: Ed[]; poblacion: number; ninos?: number; felicidad: number; crimen: number; oro: number }

/** Lo que sube el valor de las casas cercanas (decoración y servicios) y lo que lo baja (ruido y humo). */
const SUBE: Record<string, number> = { mansion: 0.08, parque: 0.10, fuente: 0.08, plaza: 0.08, estatua: 0.07, farola: 0.03, teatro: 0.08, templo: 0.06, escuela: 0.04, banos: 0.05, coloso: 0.12, fosil: 0.05 };
const BAJA: Record<string, number> = { fabrica: 0.12, mina: 0.08, mina_carbon: 0.1, mina_cobre: 0.08, aceria: 0.1, latoneria: 0.08, fundicion: 0.1, cantera: 0.06, aserradero: 0.04, cuartel: 0.04, forja: 0.06, taller: 0.05, canon: 0.05, estacion: 0.06 };
export const RADIO_SUELO = 9;

/** Valor del suelo de una casilla (1 = normal; entre 0,5 y 2,5). Cada edificio influye menos cuanto más lejos. */
export function valorSuelo(eds: Ed[], x: number, y: number): number {
  let v = 1;
  for (const b of eds) {
    const k = SUBE[b.tipo] ?? -(BAJA[b.tipo] ?? 0);
    if (!k) continue;
    const d = Math.hypot(b.x - x, b.y - y);
    if (d > RADIO_SUELO) continue;
    v += k * (1 - d / RADIO_SUELO) * (1 + 0.25 * (b.nivel - 1)) * 2;
  }
  return Math.max(0.5, Math.min(2.5, v));
}
export const sueloMedio = (eds: Ed[]) => {
  const cs = eds.filter((b) => b.tipo === 'casa');
  return cs.length ? cs.reduce((a, c) => a + valorSuelo(eds, c.x, c.y), 0) / cs.length : 1;
};
/** Atractivo turístico: monumentos y espectáculos. */
const ATRACTIVO: Record<string, number> = { estatua: 2, coloso: 6, teatro: 4, fuente: 1.5, parque: 2, plaza: 2, fosil: 3, faro: 2, observatorio: 3, templo: 2, universidad: 2, reloj: 2, hipodromo: 5 };
export const atractivo = (eds: Ed[]) => eds.reduce((a, b) => a + (ATRACTIVO[b.tipo] ?? 0) * b.nivel, 0);
/** Visitantes que se quedan a dormir y comer: sin posada, taberna o mercado casi no gastan. */
export function turismo(eds: Ed[]) {
  const at = atractivo(eds), hostal = eds.some((b) => b.tipo === 'posada') ? 1 : eds.some((b) => b.tipo === 'taberna' || b.tipo === 'mercado') ? 0.4 : 0.1;
  return { atractivo: at, visitantes: Math.round(at * 1.5 * hostal), bonoOro: Math.min(0.3, at * 0.006 * hostal) };
}
/** Bono de oro (fracción) por suelo caro: las casas en barrios bonitos pagan más impuestos; en barrios sucios, menos. */
export const bonoSuelo = (eds: Ed[]) => Math.max(-0.15, Math.min(0.4, (sueloMedio(eds) - 1) * 0.25));

/** Censo: niños, adultos y ancianos; con escuelas, los niños estudian y la ciudad produce más. */
export function censo(d: Datos, exacto = true) {
  const ni = d.ninos ?? Math.round(d.poblacion * 0.22), an = Math.round(d.poblacion * 0.16), ad = Math.max(0, d.poblacion - ni - an);
  const plazas = d.edificios.filter((b) => b.tipo === 'escuela').reduce((a, b) => a + 12 * b.nivel, 0) + d.edificios.filter((b) => b.tipo === 'universidad').reduce((a, b) => a + 8 * b.nivel, 0);
  const escolar = ni ? Math.min(1, plazas / ni) : 0;
  const nivel = escolar >= 1 ? 'Alto' : escolar >= 0.5 ? 'Medio' : escolar > 0 ? 'Bajo' : 'Analfabeto';
  return { ninos: ni, adultos: ad, ancianos: an, plazas, escolarizados: escolar, nivel, bonoProd: 0.12 * escolar };
}
/** Rumores de las calles según cómo va la ciudad (los ciudadanos hablan). */
export function rumores(d: Datos): string[] {
  const r: string[] = [], c = censo(d), t = turismo(d.edificios);
  if (d.felicidad < 35) r.push('«Dicen que el pueblo está harto y que habrá lío en la plaza.»');
  else if (d.felicidad > 80) r.push('«¡Qué bien se vive aquí! Hasta los viajeros se quedan.»');
  if (d.crimen > 40) r.push('«De noche no salgo sola: hay bandas en los callejones.»');
  if (d.oro < 40) r.push('«Las arcas están vacías; ya se murmura que no habrá sueldos.»');
  if (c.ninos > 5 && c.escolarizados === 0) r.push('«Los niños juegan en la calle: no hay escuela donde mandarlos.»');
  if (t.visitantes > 10) r.push('«Vienen visitantes de lejos a ver nuestros monumentos.»');
  if (sueloMedio(d.edificios) < 0.85) r.push('«Con tanto humo y ruido, nadie quiere vivir cerca de las fábricas.»');
  if (sueloMedio(d.edificios) > 1.4) r.push('«Los barrios con parques y fuentes se han puesto por las nubes.»');
  if (!r.length) r.push('«Todo tranquilo, por ahora.»');
  return r.slice(0, 4);
}
