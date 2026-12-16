/** v1.9.7: detectives. Si el crimen sube, se abren casos (robos, sabotajes, asesinatos). Cada caso tiene 3 pistas repartidas por la ciudad:
 *  los detectives de la Comisaría avanzan solos, y el Rey puede ir en persona a las pistas para resolverlo mucho antes (lógica pura). */
export type TipoCaso = 'robo' | 'sabotaje' | 'asesinato';
export interface Pista { x: number; y: number; hallada: boolean; texto: string }
export interface Caso {
  id: number; tipo: TipoCaso; t0: number; limite: number;
  /** 0-100: a 100 se resuelve */
  progreso: number; pistas: Pista[]; titulo: string; sospechoso: string;
  estado: 'abierto' | 'resuelto' | 'fallido';
}
export interface Detectives { casos: Caso[]; sigId: number; resueltos: number; fallidos: number }
export const nuevosDetectives = (): Detectives => ({ casos: [], sigId: 1, resueltos: 0, fallidos: 0 });
export function normalizarDetectives(x: Partial<Detectives> | undefined): Detectives { return { ...nuevosDetectives(), ...(x ?? {}), casos: x?.casos ?? [] }; }

export const MAX_CASOS = 3;
export const DURACION_MS = 10 * 60_000;
/** Cuánto avanza un caso por cada pista que encuentra el Rey (3 pistas = 90 %). */
export const PROGRESO_PISTA = 30;
/** Avance por segundo, en %, por cada detective (la Comisaría tiene 1 por nivel, más con la era). */
export const VEL_DETECTIVE = 0.2;
/** Avance por segundo sin detectives (la policía de a pie, muy lento). */
export const VEL_BASE = 0.04;
export const DIST_PISTA = 1.4;

const TITULOS: Record<TipoCaso, string[]> = {
  robo: ['Robo en el almacén', 'Carteristas en el mercado', 'Asalto a un carro de impuestos', 'Saqueo de una casa'],
  sabotaje: ['Sabotaje en una obra', 'Fuego provocado', 'Veneno en el pozo', 'Engranajes manipulados'],
  asesinato: ['Un vecino aparece muerto', 'Desaparición misteriosa', 'Crimen en el callejón', 'Envenenamiento en la taberna'],
};
const PISTAS: Record<TipoCaso, string[]> = {
  robo: ['huellas de barro', 'un saco roto con monedas', 'un testigo nervioso', 'una ganzúa olvidada'],
  sabotaje: ['restos de aceite', 'una mecha quemada', 'una nota sin firma', 'una herramienta ajena'],
  asesinato: ['una mancha oscura', 'un pañuelo con iniciales', 'un testigo que calla', 'un arma limpiada a toda prisa'],
};
const SOSPECHOSOS = ['el Zurdo', 'la Viuda Negra', 'Pies de Gato', 'el Tuerto', 'Dama Escarlata', 'el Cojo', 'Manos Largas', 'el Barón sin Tierra', 'Ojos de Búho', 'la Sombra del Puerto'];

/** Probabilidad por minuto de que se abra un caso nuevo (el crimen bajo no abre ninguno). */
export const probCaso = (crimen: number) => (crimen < 10 ? 0 : Math.min(0.5, ((crimen - 5) / 100) * 0.35));
export const abiertos = (d: Detectives) => d.casos.filter((c) => c.estado === 'abierto');

export interface Efecto { t: 'oro' | 'pob' | 'incendio' | 'crimen' | 'detenido'; v: number }
export interface Resultado { avisos: string[]; efectos: Efecto[] }
export interface Ciudad { x: number; y: number; radio: number }

/** Abre un caso. `pos(i)` da un punto andable de la ciudad para la pista i. */
export function abrirCaso(d: Detectives, tipo: TipoCaso, ahora: number, azar: () => number, pos: (i: number) => [number, number]): Caso {
  const pick = <T>(a: T[]) => a[Math.min(a.length - 1, Math.floor(azar() * a.length))];
  const textos = [...PISTAS[tipo]].sort(() => azar() - 0.5);
  const pistas: Pista[] = [0, 1, 2].map((i) => { const [x, y] = pos(i); return { x, y, hallada: false, texto: textos[i] }; });
  const c: Caso = { id: d.sigId++, tipo, t0: ahora, limite: ahora + DURACION_MS, progreso: 0, pistas, titulo: pick(TITULOS[tipo]), sospechoso: pick(SOSPECHOSOS), estado: 'abierto' };
  d.casos.push(c);
  return c;
}
/** Pista sin encontrar al alcance de (x, y), si la hay. */
export function pistaCerca(d: Detectives, x: number, y: number, dist = DIST_PISTA): { caso: Caso; i: number } | null {
  for (const caso of d.casos) {
    if (caso.estado !== 'abierto') continue;
    for (let i = 0; i < caso.pistas.length; i++) { const p = caso.pistas[i]; if (!p.hallada && Math.hypot(p.x - x, p.y - y) <= dist) return { caso, i }; }
  }
  return null;
}
/** El Rey encuentra una pista: avanza el caso. Devuelve cuántas pistas lleva. */
export function hallarPista(caso: Caso, i: number): number {
  const p = caso.pistas[i];
  if (!p || p.hallada || caso.estado !== 'abierto') return caso.pistas.filter((q) => q.hallada).length;
  p.hallada = true;
  caso.progreso = Math.min(100, caso.progreso + PROGRESO_PISTA);
  return caso.pistas.filter((q) => q.hallada).length;
}
const PREMIO: Record<TipoCaso, number> = { robo: 60, sabotaje: 90, asesinato: 130 };

/**
 * Avanza `dt` segundos. `detectives` = detectives de la Comisaría (0 si no hay). `crimen` 0-100.
 * Devuelve avisos y efectos para la ciudad (oro en fracción si |v| < 1, si no absoluto; ver `main`).
 */
export function tick(d: Detectives, o: { detectives: number; crimen: number; edificios: number; poblacion: number }, dt: number, ahora: number, azar: () => number, pos: (i: number) => [number, number]): Resultado {
  const r: Resultado = { avisos: [], efectos: [] };
  const min = dt / 60;
  if (abiertos(d).length < MAX_CASOS && azar() < probCaso(o.crimen) * min) {
    const ok: TipoCaso[] = ['robo'];
    if (o.edificios > 0) ok.push('sabotaje');
    if (o.poblacion >= 10) ok.push('asesinato');
    const tipo = ok[Math.min(ok.length - 1, Math.floor(azar() * ok.length))];
    const c = abrirCaso(d, tipo, ahora, azar, pos);
    r.avisos.push(`🕵 Nuevo caso: «${c.titulo}». Busca las 🔍 pistas por la ciudad${o.detectives ? ' o deja trabajar a tus detectives' : ' (¡no tienes detectives! Mejora la Comisaría)'}.`);
  }
  for (const c of d.casos) {
    if (c.estado !== 'abierto') continue;
    c.progreso = Math.min(100, c.progreso + (o.detectives * VEL_DETECTIVE + VEL_BASE) * dt);
    if (c.progreso >= 100) {
      c.estado = 'resuelto'; d.resueltos++;
      r.efectos.push({ t: 'oro', v: PREMIO[c.tipo] }, { t: 'crimen', v: -6 }, { t: 'detenido', v: 1 });
      r.avisos.push(`🕵 ¡Caso resuelto! «${c.titulo}»: detenido ${c.sospechoso}. +${PREMIO[c.tipo]} oro de botín y recompensa.`);
    } else if (ahora > c.limite) {
      c.estado = 'fallido'; d.fallidos++;
      r.efectos.push({ t: 'crimen', v: 8 });
      if (c.tipo === 'robo') r.efectos.push({ t: 'oro', v: -0.1 });
      else if (c.tipo === 'sabotaje') r.efectos.push({ t: 'incendio', v: 1 });
      else r.efectos.push({ t: 'pob', v: -2 });
      r.avisos.push(`🕵 Caso sin resolver: «${c.titulo}». ${c.sospechoso} sigue libre.${c.tipo === 'robo' ? ' Pierdes oro.' : c.tipo === 'sabotaje' ? ' ¡Se declara un incendio!' : ' Cae la población.'}`);
    }
  }
  // se guardan solo los últimos casos cerrados
  const cerrados = d.casos.filter((c) => c.estado !== 'abierto');
  if (cerrados.length > 4) d.casos = d.casos.filter((c) => c.estado === 'abierto' || cerrados.slice(-4).includes(c));
  return r;
}
