/** v0.99.460 (D009): RECADOS del pueblo. Cada 6-8 minutos, si no hay otra petición ni una horda encima, un vecino pide algo pequeño que se hace en un rato:
 *  entregar material del almacén o ir con el Rey a talar, picar o cazar. No cumplirlo no castiga. Lógica pura. */
export type TipoRecado = 'madera' | 'piedra' | 'comida' | 'hierro' | 'talar' | 'picar' | 'cazar' | 'recoger';
export interface Recado { tipo: TipoRecado; meta: number; hecho: number; t: number; quien: string; oro: number }
export interface Estado { actual: Recado | null; espera: number; hechos: number; ultimo?: TipoRecado }
export const PLAZO = 420, CADA: [number, number] = [360, 480], HORDA_CERCA = 240;
export const nuevo = (): Estado => ({ actual: null, espera: CADA[0], hechos: 0 });
export function normalizar(x: Partial<Estado> | undefined | null): Estado {
  const n = nuevo(); if (!x || typeof x !== 'object') return n; const a = x.actual;
  return { ...n, ...x, actual: a && a.tipo in DEF && a.meta > 0 && a.t > 0 ? a : null };
}
interface Def { entrega: boolean; desde: number; n: [number, number]; texto: (n: number) => string; boton?: string; gracias: string }
export const DEF: Record<TipoRecado, Def> = {
  madera: { entrega: true, desde: 1, n: [60, 100], texto: (n) => `Se nos ha caído el cobertizo. Con ${n} de madera lo levantamos hoy mismo.`, gracias: 'El cobertizo ya está en pie.' },
  piedra: { entrega: true, desde: 1, n: [40, 80], texto: (n) => `El brocal del pozo se hunde. ¿Nos dais ${n} de piedra?`, gracias: 'El pozo ya no da miedo.' },
  comida: { entrega: true, desde: 1, n: [60, 120], texto: (n) => `Hay boda en el barrio y falta de todo: harían falta ${n} de comida.`, gracias: 'En la boda han brindado por el Rey.' },
  hierro: { entrega: true, desde: 2, n: [20, 40], texto: (n) => `Las herramientas están melladas. Con ${n} de hierro el herrero las deja nuevas.`, gracias: 'Las herramientas cortan otra vez.' },
  talar: { entrega: false, desde: 1, n: [3, 5], texto: (n) => `Unos árboles viejos amenazan los tejados. ¿Cortaría el Rey ${n}?`, gracias: 'Ya se puede dormir tranquilo.' },
  picar: { entrega: false, desde: 1, n: [2, 3], texto: (n) => `Un derrumbe corta la senda. Si el Rey pica ${n} piedras, volvemos a pasar.`, gracias: 'La senda está abierta.' },
  cazar: { entrega: false, desde: 1, n: [2, 3], texto: (n) => `Algo se come las gallinas. ¿Podría el Rey cazar ${n} animales?`, gracias: 'Las gallinas ponen otra vez.' },
  recoger: { entrega: false, desde: 1, n: [3, 5], texto: (n) => `La curandera se ha quedado sin hierbas. Le hacen falta ${n} plantas.`, gracias: 'La curandera tiene su botica llena.' },
};
const TIPOS = Object.keys(DEF) as TipoRecado[];
const NOMBRES = ['Lope, el carretero', 'Aldonza, la molinera', 'Tello, el pastor', 'Mencía, la tejedora', 'Gonzalo, el tonelero', 'Jimena, la panadera', 'Nuño, el alguacil viejo', 'Brianda, la partera'];
export interface Entorno { era: number; pob: number; /** segundos hasta la próxima horda, o 0 si ya hay una */ horda: number; /** hay otra petición esperando */ ocupado: boolean }
/** avanza el tiempo; devuelve lo que acaba de pasar */
export function tick(e: Estado, en: Entorno, dt: number, azar: () => number = Math.random): 'nuevo' | 'caduca' | null {
  if (e.actual) { e.actual.t -= dt; if (e.actual.t > 0) return null; e.actual = null; e.espera = CADA[0] + azar() * (CADA[1] - CADA[0]); return 'caduca'; }
  e.espera -= dt; if (e.espera > 0 || en.pob < 8 || en.ocupado || en.horda < HORDA_CERCA) return null;
  const l = TIPOS.filter((t) => DEF[t].desde <= en.era && t !== e.ultimo), tipo = l[Math.floor(azar() * l.length) % l.length], d = DEF[tipo], x = d.n[0] + azar() * (d.n[1] - d.n[0]);
  const meta = d.entrega ? Math.round((x * en.era) / 5) * 5 : Math.round(x);
  e.actual = { tipo, meta, hecho: 0, t: PLAZO, quien: NOMBRES[Math.floor(azar() * NOMBRES.length) % NOMBRES.length], oro: (d.entrega ? 35 : 50) * en.era }; e.ultimo = tipo; return 'nuevo';
}
/** el Rey ha hecho algo (los mismos tipos que los encargos del día): devuelve el recado si con eso se cumple */
export function alHacer(e: Estado, tipo: string, n = 1): Recado | null {
  const a = e.actual; if (!a || a.tipo !== tipo || DEF[a.tipo].entrega) return null; a.hecho = Math.min(a.meta, a.hecho + n); return a.hecho >= a.meta ? cumplir(e) : null;
}
export function cumplir(e: Estado, azar: () => number = Math.random): Recado | null {
  const a = e.actual; if (!a) return null; e.actual = null; e.hechos++; e.espera = CADA[0] + azar() * (CADA[1] - CADA[0]); return a;
}
