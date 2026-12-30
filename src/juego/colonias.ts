/** v0.78: la colonia minera como miniciudad.
 *  Cada colonia tiene sus propios colonos (salen de la capital), su guarnición de tropas y su almacén.
 *  Los edificios dentro de su territorio trabajan con SUS colonos y guardan lo producido en SU almacén.
 *  Un convoy va y viene a la capital: lleva a la colonia la comida y la madera justas para aguantar hasta
 *  el siguiente viaje (con un pequeño margen) y trae a la capital todo lo que sobra. */
import { COME } from './racion';
import type { Recurso } from './economia';
import { bonos as bonosVirrey, type Virrey } from './virrey';

export type Almacen = Partial<Record<Recurso, number>>;
export interface Colonia {
  colonos: number;
  tropas: number;
  alm: Almacen;
  /** segundos desde que salió el convoy de la capital */
  viaje: number;
  /** lo que trajo y llevó el último convoy */
  ult?: { aCiudad: Almacen; aColonia: Almacen; asalto?: boolean; aereo?: boolean };
  /** segundos acumulados de hambre (cada HAMBRE_T se va un colono o deserta un soldado) */
  hambre?: number;
  /** rendimiento de su mano de obra (lo calcula economia.ts) */
  ef?: number;
  /** hay camino de la colonia al castillo: el convoy va más rápido (lo pone main.ts) */
  camino?: boolean;
  /** tipos de los soldados de la guarnición, para devolverlos a la capital (main.ts) */
  tipos?: string[];
  /** v0.89: segundos hasta el próximo ataque de bandidos a la colonia */
  bandidos?: number;
  /** v0.99.329: segundos hasta la próxima incursión del Imperio Topo (solo colonias bajo tierra) */
  topos?: number;
  /** v0.89: resultado del último ataque */
  ultAtaque?: { rechazado: boolean; fuerza: number; defensa: number; robado: Almacen; caidos: number };
  /** v0.90: carro a la colonia hermana (lo lleva la de id menor): segundos de viaje y último reparto */
  ruta?: number;
  ultRuta?: { a: number; ida: Almacen; vuelta: Almacen };
  /** v0.99.59: vida de la fortaleza colonial (si llega a 0, se pierde la colonia) */
  fortaleza?: number;
  /** v0.99.59: la fortaleza ha caído (economia.ts borra la colonia) */
  caida?: boolean;
  /** v0.99.176: turno de trabajo, heridos, descontento y muertos recientes (turnos.ts) */
  tn?: import('./turnos').EstadoTurno;
  /** v0.99.294: el virrey que la gobierna (virrey.ts) */
  vir?: Virrey;
}

/** Comida por minuto de cada colono y de cada soldado (igual que en la capital). */
export const COME_COLONO = COME.vecino, COME_TROPA = COME.soldado;
/** Plazas para colonos que da el núcleo de la colonia (más las casas de su territorio). */
export const PLAZAS_NUCLEO = 8;
/** v0.99.496: tierra virgen: lo que rinde de más una colonia. Con los colonos que pide, una básica se paga en unos 30-50 min de juego (antes 42-68, y con solo los 4 colonos del núcleo, más de 3 horas). */
export const TIERRA_VIRGEN = 1.35;
/** Soldados de escolta para que los bandidos no asalten el convoy. */
export const ESCOLTA = 3;
/** Parte de la carga que roban los bandidos en un asalto. */
export const ROBO = 0.5;
/** La reserva cubre el viaje de ida y vuelta por este factor (margen para no pasar hambre). */
export const MARGEN = 1.5;
/** Mínimo de reserva en minutos (para viajes muy cortos). */
export const RESERVA_MIN = 1;
export const HAMBRE_T = 10;
/** Segundos que tarda en cargar y descargar el convoy. */
export const CARGA_T = 4;

export interface Convoy { nombre: string; carga: number; vel: number }
/** Convoy de cada era (siempre steampunk, nunca futurista). `vel` en casillas por segundo. */
export const CONVOYES: Convoy[] = [
  { nombre: 'Carro de lagartos', carga: 60, vel: 2 },
  { nombre: 'Carromato de caballos', carga: 100, vel: 2.8 },
  { nombre: 'Tractor de vapor con remolques', carga: 160, vel: 3.5 },
  { nombre: 'Tren minero de vapor', carga: 250, vel: 4.5 },
  { nombre: 'Tren de latón y éter', carga: 360, vel: 5.5 },
];
export const convoyDe = (era: number) => CONVOYES[Math.max(0, Math.min(CONVOYES.length - 1, era - 1))];
/** v0.79: con la tecnología «Dirigibles de carga» el convoy vuela: en línea recta, más rápido, más carga y sin bandidos. */
export const DIRIGIBLE = { nombre: 'Dirigible de carga', nombreEter: 'Dirigible de carga de éter', carga: 1.5, vel: 2, carbon: 2 };
export const nombreConvoy = (era: number, aereo = false) => (aereo ? (era >= 5 ? DIRIGIBLE.nombreEter : DIRIGIBLE.nombre) : convoyDe(era).nombre);
export const cargaConvoy = (era: number, aereo = false) => Math.round(convoyDe(era).carga * (aereo ? DIRIGIBLE.carga : 1));
/** Por camino el convoy va más rápido. */
export const BONO_CAMINO = 1.6;

export const nueva = (colonos = 0): Colonia => ({ colonos, tropas: 0, alm: {}, viaje: 0 });

/** Duración de un viaje completo (ida, vuelta y carga) en segundos. */
export const duracion = (dist: number, era: number, camino = false, aereo = false) => (2 * dist) / (convoyDe(era).vel * (aereo ? DIRIGIBLE.vel : camino ? BONO_CAMINO : 1)) + 2 * CARGA_T;

/** Lo que consume la colonia por minuto: comida de colonos y tropas, y madera de puntales de sus minas. */
export function consumo(c: Colonia, puntales: number): Almacen {
  return { comida: c.colonos * COME_COLONO + c.tropas * COME_TROPA, madera: puntales };
}

/** Reserva justa: lo que se come hasta que vuelva el convoy, con margen. */
export function reserva(c: Colonia, puntales: number, durSeg: number): Almacen {
  const min = Math.max(RESERVA_MIN, (durSeg / 60) * MARGEN), k = consumo(c, puntales), o: Almacen = {};
  for (const r of Object.keys(k) as Recurso[]) if ((k[r] ?? 0) > 0) o[r] = Math.ceil((k[r] ?? 0) * min);
  return o;
}

/** Rendimiento de la mano de obra de la colonia: colonos / puestos de sus edificios. */
export const manoObra = (colonos: number, puestos: number) => (puestos <= 0 ? 1 : Math.max(0, Math.min(1, colonos / puestos)));

const suma = (a: Almacen) => Object.values(a).reduce((s, v) => s + (v ?? 0), 0);

/** Calcula el intercambio de un convoy.
 *  - A la colonia: lo que le falta para tener la reserva justa (si la capital lo tiene).
 *  - A la capital: todo lo que pase de la reserva. Primero lo más valioso (`valor`), hasta llenar el convoy. */
export function intercambio(c: Colonia, res: Almacen, capital: Partial<Record<Recurso, number>>, carga: number, valor: Partial<Record<Recurso, number>> = {}) {
  const aColonia: Almacen = {}, aCiudad: Almacen = {};
  let hueco = carga;
  for (const r of Object.keys(res) as Recurso[]) {
    const falta = Math.max(0, (res[r] ?? 0) - (c.alm[r] ?? 0)), q = Math.floor(Math.min(falta, capital[r] ?? 0, hueco));
    if (q > 0) { aColonia[r] = q; hueco -= q; }
  }
  hueco = carga;
  const sobras = (Object.keys(c.alm) as Recurso[]).map((r) => [r, Math.floor((c.alm[r] ?? 0) - (res[r] ?? 0))] as const).filter(([, v]) => v > 0)
    .sort((a, b) => (valor[b[0]] ?? 1) - (valor[a[0]] ?? 1));
  for (const [r, v] of sobras) { const q = Math.min(v, hueco); if (q > 0) { aCiudad[r] = q; hueco -= q; } }
  return { aColonia, aCiudad };
}

/** Avanza la colonia dt segundos: guarda lo producido, consume, pasa hambre y mueve el convoy.
 *  `prod` = unidades por minuto que producen sus edificios. `capital` = recursos de la capital (se modifican).
 *  Devuelve avisos y los colonos que vuelven a la capital (por hambre). */
export function paso(c: Colonia, nombre: string, prod: Almacen, puntales: number, dt: number, durSeg: number, carga: number,
  capital: Record<Recurso, number>, capMax: number, valor: Partial<Record<Recurso, number>>, azar: () => number, aereo = false) {
  const avisos: string[] = [];
  let vuelven = 0;
  for (const r of Object.keys(prod) as Recurso[]) c.alm[r] = (c.alm[r] ?? 0) + ((prod[r] ?? 0) * dt) / 60;
  const k = consumo(c, puntales);
  for (const r of Object.keys(k) as Recurso[]) c.alm[r] = Math.max(0, (c.alm[r] ?? 0) - ((k[r] ?? 0) * dt) / 60);
  // hambre: si no queda comida, cada HAMBRE_T segundos vuelve un colono a la capital (o deserta un soldado)
  if ((k.comida ?? 0) > 0 && (c.alm.comida ?? 0) <= 0) {
    c.hambre = (c.hambre ?? 0) + dt;
    if (c.hambre >= HAMBRE_T * bonosVirrey(c.vir).hambre) {
      c.hambre = 0;
      if (c.colonos > 0) { c.colonos--; vuelven++; avisos.push(`🍞 ¡Hambre en ${nombre}! Un colono vuelve a la capital.`); }
      else if (c.tropas > 0) { c.tropas--; c.tipos?.pop(); avisos.push(`🍞 ¡Hambre en ${nombre}! Un soldado de la guarnición deserta.`); }
    }
  } else c.hambre = 0;
  // convoy: al completar el viaje se hace el intercambio
  c.viaje += dt;
  if (c.viaje >= durSeg) {
    c.viaje = 0;
    const res = reserva(c, puntales, durSeg), x = intercambio(c, res, capital, carga, valor);
    // la carga sale del almacén de la colonia; si no hay escolta suficiente, los bandidos pueden robar parte por el camino
    for (const r of Object.keys(x.aCiudad) as Recurso[]) c.alm[r] = (c.alm[r] ?? 0) - (x.aCiudad[r] ?? 0);
    const escolta = bonosVirrey(c.vir).escolta && c.tropas >= 1 ? 0 : ESCOLTA; // v0.99.294: un oficial de virrey escolta con un soldado
    const asalto = !aereo && c.tropas < escolta && suma(x.aCiudad) > 0 && azar() < 0.4 * (1 - c.tropas / ESCOLTA);
    if (asalto) {
      for (const r of Object.keys(x.aCiudad) as Recurso[]) x.aCiudad[r] = Math.floor((x.aCiudad[r] ?? 0) * (1 - ROBO));
      avisos.push(`🗡 ¡Bandidos asaltan el convoy de ${nombre}! Roban la mitad de la carga. Deja al menos ${ESCOLTA} soldados de escolta.`);
    }
    for (const r of Object.keys(x.aColonia) as Recurso[]) { capital[r] -= x.aColonia[r] ?? 0; c.alm[r] = (c.alm[r] ?? 0) + (x.aColonia[r] ?? 0); }
    for (const r of Object.keys(x.aCiudad) as Recurso[]) capital[r] = r === 'oro' ? capital[r] + (x.aCiudad[r] ?? 0) : Math.min(Math.max(capMax, capital[r]), capital[r] + (x.aCiudad[r] ?? 0));
    if (aereo) capital.carbon = Math.max(0, capital.carbon - DIRIGIBLE.carbon); // el dirigible quema carbón en cada viaje
    c.ult = { ...x, asalto, aereo };
  }
  return { avisos, vuelven };
}

/** Colonos que hay que enviar para cubrir justo los puestos de trabajo (sin pasarse de las plazas). */
export const colonosJustos = (c: Colonia, puestos: number, plazas: number) => Math.max(0, Math.min(plazas, puestos) - c.colonos);

// ---------------- v0.89: BANDIDOS CONTRA LA COLONIA ----------------
/** Segundos (de media) entre ataques de bandidos a una colonia. */
export const BANDIDOS_T = 420;
/** Segundos de aviso antes del ataque (para mandar tropas). */
export const AVISO_BANDIDOS = 45;
/** Parte del almacén que se llevan si ganan. */
export const ROBO_COLONIA = 0.4;
/** Defensa de cada torre (o ballesta) dentro de la colonia. */
export const DEF_TORRE = 3;
/** Cuanto más rica es la colonia, más bandidos vienen. */
export const fuerzaBandidos = (c: Colonia) => 2 + Math.floor(suma(c.alm) / 150);
/** v0.99.59: la fortaleza colonial: vida, lo que defiende por sí sola, daño por cada bandido de más y lo que se repara por minuto. */
export const VIDA_FORTALEZA = 100, DEF_FORTALEZA = 4, DANO_BANDIDO = 12, REPARA_MIN = 4;
export const defensaColonia = (c: Colonia, torres: number) => c.tropas + DEF_TORRE * torres + DEF_FORTALEZA + bonosVirrey(c.vir).defensa;
const nuevoPlazo = (azar: () => number) => BANDIDOS_T * (0.7 + 0.6 * azar());

/** Avanza el reloj de los bandidos. Avisa AVISO_BANDIDOS segundos antes; al llegar, se mide fuerza contra defensa:
 *  si la colonia aguanta, los echa (quizá cae un soldado); si no, roban ROBO_COLONIA del almacén y cae un soldado. */
export function bandidos(c: Colonia, nombre: string, torres: number, dt: number, azar: () => number): string[] {
  const av: string[] = [];
  if (c.bandidos === undefined) c.bandidos = nuevoPlazo(azar);
  const antes = c.bandidos;
  c.bandidos -= dt;
  c.fortaleza = Math.min(VIDA_FORTALEZA, (c.fortaleza ?? VIDA_FORTALEZA) + (REPARA_MIN * bonosVirrey(c.vir).repara * dt) / 60); // v0.99.59: los colonos la reparan poco a poco
  const f = fuerzaBandidos(c), d = defensaColonia(c, torres);
  if (antes > AVISO_BANDIDOS && c.bandidos <= AVISO_BANDIDOS)
    av.push(`🗡 Se ven bandidos cerca de ${nombre}: unos ${f}. Su defensa es ${d}${d >= f ? ' (debería aguantar)' : ': ¡manda soldados o levanta torres!'}.`);
  if (c.bandidos > 0) return av;
  c.bandidos = nuevoPlazo(azar);
  if (suma(c.alm) < 20 && c.colonos === 0 && c.tropas === 0) return av; // nada que robar: pasan de largo
  const robado: Almacen = {};
  let caidos = 0;
  if (d >= f) {
    if (c.tropas > 0 && azar() < f / (2 * Math.max(1, d))) { c.tropas--; c.tipos?.pop(); caidos = 1; }
    av.push(`🛡 ${nombre[0].toUpperCase() + nombre.slice(1)} rechaza a ${f} bandidos${caidos ? ' (cae un soldado)' : ''}.`);
  } else {
    for (const r of Object.keys(c.alm) as Recurso[]) { const q = Math.floor((c.alm[r] ?? 0) * ROBO_COLONIA); if (q > 0) { robado[r] = q; c.alm[r] = (c.alm[r] ?? 0) - q; } }
    if (c.tropas > 0) { c.tropas--; c.tipos?.pop(); caidos = 1; }
    av.push(`🔥 ¡${f} bandidos saquean ${nombre}! Se llevan el ${Math.round(ROBO_COLONIA * 100)} % de su almacén. Defensa: ${d}.`);
    c.fortaleza = (c.fortaleza ?? VIDA_FORTALEZA) - DANO_BANDIDO * (f - d); // v0.99.59: y golpean la fortaleza
    if (c.fortaleza <= 0) { c.fortaleza = 0; c.caida = true; av.push(`💀 ¡Los bandidos han DERRIBADO la fortaleza colonial de ${nombre}! La colonia se ha perdido entera.`); }
    else av.push(`🏰 La fortaleza colonial de ${nombre} queda al ${Math.round(c.fortaleza)} %: ${c.fortaleza < 40 ? '¡si cae, se pierde la colonia! Manda soldados ya.' : 'manda soldados o levanta torres.'}`);
  }
  c.ultAtaque = { rechazado: d >= f, fuerza: f, defensa: d, robado, caidos };
  return av;
}

// ---------------- v0.99.329: INCURSIONES DEL IMPERIO TOPO CONTRA LAS COLONIAS BAJO TIERRA ----------------
/** Segundos (de media) entre incursiones y de aviso antes de que lleguen (salen de los túneles). */
export const TOPOS_T = 600, AVISO_TOPOS = 60;
/** Fuerza de la incursión: más que unos bandidos; `mult` crece cuanto más fuerte está el Imperio (y cerca de él). */
export const fuerzaTopos = (c: Colonia, mult: number) => Math.max(1, Math.round((3 + Math.floor(suma(c.alm) / 150)) * mult));
/** Avanza el reloj de los topos. Con `mult` 0 (tregua, imperio caído o colonia en la superficie) no vienen. Como los bandidos:
 *  si la defensa aguanta los echa; si no, se llevan la mitad del almacén, cae un soldado y golpean la fortaleza colonial. */
export function incursionTopos(c: Colonia, nombre: string, torres: number, mult: number, dt: number, azar: () => number): string[] {
  const av: string[] = [];
  if (mult <= 0) { c.topos = undefined; return av; }
  if (c.topos === undefined) c.topos = TOPOS_T * (0.7 + 0.6 * azar());
  const antes = c.topos; c.topos -= dt;
  const f = fuerzaTopos(c, mult), d = defensaColonia(c, torres);
  if (antes > AVISO_TOPOS && c.topos <= AVISO_TOPOS)
    av.push(`Se oyen tambores bajo la roca: una incursión del Imperio Topo (unos ${f}) va hacia ${nombre}. Su defensa es ${d}${d >= f ? ' (debería aguantar)' : ': manda soldados, levanta torres o paga tributo al Emperador.'}`);
  if (c.topos > 0) return av;
  c.topos = TOPOS_T * (0.7 + 0.6 * azar());
  if (suma(c.alm) < 20 && c.colonos === 0 && c.tropas === 0) return av;
  const robado: Almacen = {}; let caidos = 0;
  if (d >= f) {
    if (c.tropas > 0 && azar() < f / (2 * Math.max(1, d))) { c.tropas--; c.tipos?.pop(); caidos = 1; }
    av.push(`${nombre[0].toUpperCase() + nombre.slice(1)} rechaza la incursión de ${f} topos${caidos ? ' (cae un soldado)' : ''}.`);
  } else {
    for (const r of Object.keys(c.alm) as Recurso[]) { const q = Math.floor((c.alm[r] ?? 0) * 0.5); if (q > 0) { robado[r] = q; c.alm[r] = (c.alm[r] ?? 0) - q; } }
    if (c.tropas > 0) { c.tropas--; c.tipos?.pop(); caidos = 1; }
    av.push(`¡${f} topos salen del suelo y saquean ${nombre}! Se llevan la mitad del almacén. Defensa: ${d}.`);
    c.fortaleza = (c.fortaleza ?? VIDA_FORTALEZA) - DANO_BANDIDO * (f - d);
    if (c.fortaleza <= 0) { c.fortaleza = 0; c.caida = true; av.push(`¡El Imperio Topo ha DERRIBADO la fortaleza colonial de ${nombre}! La colonia se ha perdido entera.`); }
    else av.push(`La fortaleza colonial de ${nombre} queda al ${Math.round(c.fortaleza)} %.`);
  }
  c.ultAtaque = { rechazado: d >= f, fuerza: f, defensa: d, robado, caidos };
  return av;
}

// ---------------- v0.90: COLONIAS QUE SE ABASTECEN ENTRE SÍ ----------------
/** Distancia máxima (casillas) para que dos colonias se hagan hermanas y se presten comida y madera. */
export const DIST_HERMANA = 120;
/** Recursos que se prestan entre colonias (lo que necesitan para vivir y apuntalar las minas). */
export const PRESTABLES: Recurso[] = ['comida', 'madera'];

/** La colonia hermana de cada una: la más cercana a menos de DIST_HERMANA. */
export function hermanaDe(nucleos: { id: number; x: number; y: number }[], id: number): { id: number; dist: number } | null {
  const yo = nucleos.find((n) => n.id === id);
  if (!yo) return null;
  let mejor: { id: number; dist: number } | null = null;
  for (const n of nucleos) {
    if (n.id === id) continue;
    const d = Math.hypot(n.x - yo.x, n.y - yo.y);
    if (d <= DIST_HERMANA && (!mejor || d < mejor.dist)) mejor = { id: n.id, dist: d };
  }
  return mejor;
}

/** Lo que `de` puede dar a `a` sin quedarse por debajo de su reserva, hasta cubrir lo que le falta a `a`. */
export function prestamo(de: Colonia, resDe: Almacen, a: Colonia, resA: Almacen, carga: number): Almacen {
  const out: Almacen = {};
  let hueco = carga;
  for (const r of PRESTABLES) {
    const sobra = Math.floor((de.alm[r] ?? 0) - (resDe[r] ?? 0)), falta = Math.ceil((resA[r] ?? 0) - (a.alm[r] ?? 0));
    const q = Math.min(Math.max(0, sobra), Math.max(0, falta), hueco);
    if (q > 0) { out[r] = q; hueco -= q; de.alm[r] = (de.alm[r] ?? 0) - q; a.alm[r] = (a.alm[r] ?? 0) + q; }
  }
  return out;
}
