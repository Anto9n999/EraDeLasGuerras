// v0.99.12: BESTIARIO NOCTURNO. Monstruos propios del juego (inspirados en la idea de una ciudadela que se
// defiende de la noche, no copiados de ningún libro). Cada noche se acercan más, según los días desde la fundación.
// Cada uno tiene su contra: luz, murallas con foso, guardias con Elixir de la verdad o un ejército de verdad.
import { DIA_MS } from './clima';
import { INFILTRADOS, ORDEN_INF, type TipoInf } from './infiltrados';

export type TipoNoc = 'lamesombras' | 'trepatejados' | 'cambiapiel' | 'acechador' | 'polilla' | 'bruma' | 'rata_sombra' | 'tizon' | 'madre_camada' | 'aullador' | 'animero' | 'desenterrador' | 'corrupto_sed' | 'tejedor' | 'ladron_campanas' | 'golem_escarcha' | 'hechicera_luna' | 'coloso_marea' | 'rey_noche' | TipoInf;
export interface DefNoc { nombre: string; icono: string; desc: string; contra: string; dia: number }
export const NOCTURNOS: Record<TipoNoc, DefNoc> = {
  lamesombras: { nombre: 'Lamesombras', icono: '🌑', dia: 2, desc: 'Manchas de sombra con ojos que reptan por las calles a oscuras y roban comida de las casas.', contra: 'La luz: huyen en cuanto entran en el círculo de una farola, el castillo o una taberna.' },
  trepatejados: { nombre: 'Trepatejados', icono: '🦎', dia: 6, desc: 'Lagartos negros de garras largas: suben murallas en un suspiro y saltan de tejado en tejado.', contra: 'Fosos junto a las murallas (los frenan) y luz (también la temen).' },
  cambiapiel: { nombre: 'Cambiapiel', icono: '🎭', dia: 4, desc: 'Se cuela entre los colonos que llegan con otra cara. Cada noche se lleva a un vecino.', contra: 'Un Cuerpo de guardia con Elixir de la verdad: los guardias lo desenmascaran y lo cazan.' },
  acechador: { nombre: 'Acechador del pantano', icono: '🐊', dia: 12, desc: 'Una bestia enorme que sale de las ciénagas cada pocas noches. La luz no le asusta.', contra: 'Torres, guardias y tu ejército. Con Sangre de toro, tus guardias le pegan un 60 % más.' },
  // v0.99.19: más monstruos (plan de 100 horas)
  polilla: { nombre: 'Polilla de brasa', icono: '🦋', dia: 8, desc: 'Polillas grandes como gatos con las alas encendidas. La luz las ATRAE: vuelan a las farolas y las queman hasta el amanecer.', contra: 'Son frágiles: torres y guardias cerca de las farolas. Cuantas más farolas, más repartidas van.' },
  bruma: { nombre: 'Bruma ciega', icono: '🌫', dia: 10, desc: 'Una niebla viva que avanza despacio. Las farolas que toca se apagan, y entonces vuelven los lamesombras.', contra: 'Los golpes la atraviesan (recibe un tercio del daño) salvo los de guardias con Ojo de lechuza.' },
  // v0.99.295: más monstruos, cada uno con su mecánica (llegan con más habitantes)
  rata_sombra: { nombre: 'Ratas de sombra', icono: '🐀', dia: 9, desc: 'Una plaga de ratas negras de ojos rojos. Son flojas, pero muchas: mientras haya ratas dentro de la ciudad, se comen la comida de tus almacenes.', contra: 'Matarlas deprisa (torres y guardias) o el Humo de azufre del Cuerpo de guardia: esa noche se asfixian poco a poco.' },
  tizon: { nombre: 'Espectro de la fragua', icono: '🔥', dia: 11, desc: 'Un fantasma de brasas y hollín. No va a por los vecinos: PRENDE FUEGO a los edificios que toca, uno tras otro.', contra: 'Bomberos y pozos para apagar, y cazarlo antes de que llegue a las casas (murallas, fosos y torres en las afueras).' },
  madre_camada: { nombre: 'Madre de la camada', icono: '🕷', dia: 15, desc: 'Una araña-lagarto enorme y lenta con la espalda llena de crías. Cuando muere, SUELTA 4 CRÍAS rápidas que siguen atacando.', contra: 'Torres con cañón o tesla (daño en área) y tropas esperando a las crías.' },
  aullador: { nombre: 'Aullador del campanario', icono: '🦇', dia: 18, desc: 'Un murciélago-lagarto que vuela por encima de las murallas. Cada pocos segundos AÚLLA: tus soldados de alrededor se quedan aturdidos sin atacar.', contra: 'Torres y tiradores desde lejos (el aullido solo llega a 4 casillas) o Tapones de cera para los guardias.' },
  animero: { nombre: 'Ánima del osario', icono: '💀', dia: 22, desc: 'Un espíritu de huesos que se queda detrás de los demás y CURA a los monstruos que tiene cerca. Ataca desde lejos.', contra: 'Matarla la primera: jinetes y tiradores que lleguen hasta ella. Sin ella, los demás caen mucho antes.' },
  // v0.99.319: más monstruos nocturnos, cada uno con su mecánica nueva
  desenterrador: { nombre: 'Desenterrador', icono: '⛏', dia: 13, desc: 'Un topo-lagarto enorme que sale por DEBAJO de las murallas: aparece en medio de la ciudad, junto a un almacén o una fábrica, y los destroza. No lo frenan muros ni fosos.', contra: 'Guardias y torres repartidos por el centro. Con muchas murallas (cimientos de piedra) salen la mitad. Oído a la tierra (guardias): los obliga a salir por las afueras.' },
  corrupto_sed: { nombre: 'Corrupto de la sed', icono: '🧪', dia: 14, desc: 'Una criatura de cieno que ENVENENA los pozos y las fuentes: mientras siga viva, los vecinos enferman y mueren poco a poco.', contra: 'Matarlo deprisa. Un hospital frena mucho la enfermedad. Agua clara (guardias) purifica los pozos esa noche.' },
  tejedor: { nombre: 'Tejedor de pesadillas', icono: '🕸', dia: 16, desc: 'Un fantasma de telaraña que se acerca a las casas y DUERME a sus vecinos: al día siguiente no trabajan (-15 % de producción). Matarlo despierta a todos.', contra: 'Farolas y templos cerca de las casas las protegen. Infusión de vigilia (guardias): nadie se duerme esa noche.' },
  ladron_campanas: { nombre: 'Ladrón de campanas', icono: '🔔', dia: 17, desc: 'Un duende alto y flaco que se cuela hasta una taberna, un templo o una plaza y SE LLEVA EL EDIFICIO ENTERO a cuestas. Si llega a las afueras, lo pierdes para siempre.', contra: 'Torres con tiradores y soldados a caballo que lo alcancen. Si lo matas, recuperas el edificio.' },
  golem_escarcha: { nombre: 'Gólem de hielo nocturno', icono: '🧊', dia: 20, desc: 'Solo en invierno. Un gigante de escarcha que CONGELA las calles: mientras esté en la ciudad, los transportes se atascan (-20 % de producción).', contra: 'Fuego: bomberos y cañones lo funden rápido. Sal de calzada (guardias): las calles no se congelan esa noche.' },
  hechicera_luna: { nombre: 'Hechicera de la luna roja', icono: '🔮', dia: 21, desc: 'Solo en noches de luna roja. Cada monstruo que cae mientras ella viva se LEVANTA una vez como esqueleto.', contra: 'Matarla la primera: sus esqueletos caen con ella. Mazas y fuego contra los esqueletos.' },
  coloso_marea: { nombre: 'Coloso de la marea', icono: '🌊', dia: 24, desc: 'Solo si tienes puerto. Un gigante de algas y coral que sale del mar junto a tu puerto: destroza los muelles uno a uno y deja charcos que frenan a tus tropas.', contra: 'Cañones de costa y barcos de guerra en el puerto; tropas a distancia desde los muelles.' },
  rey_noche: { nombre: 'Rey de la noche', icono: '👑', dia: 30, desc: 'JEFE: cada 10 días llega él solo con su escolta. Fase 1: invoca lamesombras. Fase 2: se vuelve etéreo (los golpes le hacen la mitad). Fase 3: en 60 s EXPLOTA si no lo matas, prendiendo fuego a la ciudad. Su botín es único.', contra: 'Todo el ejército, guardias con Sangre de toro y torres. Mátalo en menos de un minuto cuando se enfurece.' },
  // v0.99.68: los infiltrados (como el cambiapiel, se esconden en la ciudad): infiltrados.ts
  ...(Object.fromEntries(ORDEN_INF.map((t) => { const d = INFILTRADOS[t]; return [t, { nombre: d.nombre, icono: d.icono, dia: d.dia, desc: `${d.entra} ${d.hace}`, contra: `${d.remedio.icono} ${d.remedio.nombre} (Cuerpo de guardia): ${d.remedio.desc}` }]; })) as Record<TipoInf, DefNoc>),
};
export const ORDEN_NOC = Object.keys(NOCTURNOS) as TipoNoc[];
/** Los que no soportan la luz (huyen al entrar en ella). */
export const TEMEN_LUZ = new Set<string>(['lamesombras', 'trepatejados']);
/** v0.99.19: radio (casillas) en el que una Bruma ciega apaga las farolas. */
export const RADIO_BRUMA = 3.5;
/** Daño que se quita la Bruma ciega (divisor) sin Ojo de lechuza. */
export const ESQUIVA_BRUMA = 3;

// ---------------- v0.99.295: los monstruos llegan con los HABITANTES ----------------
/** «Nivel de la noche» según los habitantes del pueblo (hace el papel del antiguo día del reino): cuanta más gente,
 *  más monstruos y más distintos. Puntos (habitantes → nivel). */
const NIVEL_POB: [number, number][] = [[0, 1], [15, 2], [30, 4], [50, 6], [80, 8], [100, 9], [120, 10], [140, 11], [160, 12], [220, 15], [300, 18], [400, 22], [600, 30]];
export function nivelNoche(pob: number): number {
  const p = Math.max(0, pob);
  for (let i = 1; i < NIVEL_POB.length; i++) {
    const [p0, n0] = NIVEL_POB[i - 1], [p1, n1] = NIVEL_POB[i];
    if (p < p1) return Math.floor(n0 + ((p - p0) / (p1 - p0)) * (n1 - n0));
  }
  const [pu, nu] = NIVEL_POB[NIVEL_POB.length - 1];
  return Math.floor(nu + (p - pu) / 25);
}
/** Habitantes que hacen falta para un nivel (para el bestiario: «aparece con N habitantes»). */
export function pobDeNivel(nivel: number): number {
  for (let p = 0; p < 5000; p++) if (nivelNoche(p) >= nivel) return p;
  return 5000;
}
export const pobDe = (t: TipoNoc) => pobDeNivel(NOCTURNOS[t].dia);

/** Día de tu reino (1 = el de la fundación). Un día del juego = DIA_MS. */
export const diaDe = (fundada: number, ahora: number) => (fundada > 0 ? 1 + Math.max(0, Math.floor((ahora - fundada) / DIA_MS)) : 1);

/** Cuántos de cada uno vienen esta noche. `dia` = nivel de la noche (v0.99.295: sale de los habitantes, `nivelNoche`);
 *  `cal` = día del calendario (los que no vienen todas las noches se turnan con él). */
export function incursion(dia: number, cal = dia, invierno = false): Partial<Record<TipoNoc, number>> {
  const r: Partial<Record<TipoNoc, number>> = {};
  if (dia >= NOCTURNOS.lamesombras.dia) r.lamesombras = Math.min(24, 2 + Math.floor(dia * 0.8));
  if (dia >= NOCTURNOS.trepatejados.dia) r.trepatejados = Math.min(14, 1 + Math.floor((dia - 6) * 0.5));
  if (dia >= NOCTURNOS.acechador.dia && cal % 3 === 0) r.acechador = Math.min(4, 1 + Math.floor((dia - 12) / 9));
  if (dia >= NOCTURNOS.polilla.dia && cal % 2 === 0) r.polilla = Math.min(16, 3 + Math.floor((dia - 8) * 0.6));
  if (dia >= NOCTURNOS.bruma.dia && cal % 4 === 2) r.bruma = Math.min(5, 1 + Math.floor((dia - 10) / 8));
  if (dia >= NOCTURNOS.rata_sombra.dia) r.rata_sombra = Math.min(30, 4 + Math.floor((dia - 9) * 1.2));
  if (dia >= NOCTURNOS.tizon.dia && cal % 2 === 1) r.tizon = Math.min(6, 1 + Math.floor((dia - 11) / 4));
  if (dia >= NOCTURNOS.madre_camada.dia && cal % 3 === 1) r.madre_camada = Math.min(3, 1 + Math.floor((dia - 15) / 10));
  if (dia >= NOCTURNOS.aullador.dia && cal % 2 === 0) r.aullador = Math.min(3, 1 + Math.floor((dia - 18) / 8));
  if (dia >= NOCTURNOS.animero.dia && cal % 3 === 2) r.animero = Math.min(2, 1 + Math.floor((dia - 22) / 12));
  if (dia >= NOCTURNOS.desenterrador.dia && cal % 3 === 0) r.desenterrador = Math.min(5, 1 + Math.floor((dia - 13) / 7));
  if (dia >= NOCTURNOS.corrupto_sed.dia && cal % 3 === 1) r.corrupto_sed = Math.min(3, 1 + Math.floor((dia - 14) / 10));
  if (dia >= NOCTURNOS.tejedor.dia && cal % 2 === 1) r.tejedor = Math.min(4, 1 + Math.floor((dia - 16) / 8));
  if (dia >= NOCTURNOS.coloso_marea.dia && cal % 4 === 3) r.coloso_marea = Math.min(2, 1 + Math.floor((dia - 24) / 12));
  if (dia >= NOCTURNOS.rey_noche.dia && cal % REY_NOCHE_CADA === 0) return { rey_noche: 1, lamesombras: 6, trepatejados: 3, madre_camada: 1, aullador: 1 }; // el jefe viene con su escolta, en lugar del resto
  if (dia >= NOCTURNOS.ladron_campanas.dia && cal % 2 === 0) r.ladron_campanas = Math.min(3, 1 + Math.floor((dia - 17) / 9));
  if (invierno && dia >= NOCTURNOS.golem_escarcha.dia) r.golem_escarcha = Math.min(3, 1 + Math.floor((dia - 20) / 10));
  return r;
}
// ---- v0.99.319: mecánicas de desenterrador, corrupto de la sed y tejedor (funciones puras) ----
export const DESENT_MUROS = 40; // con tantas casillas de muro, sale la mitad
export const cuantosDesenterradores = (k: number, muros: number) => (muros >= DESENT_MUROS ? Math.max(1, Math.ceil(k / 2)) : k);
export const SED_T = 20, SED_T_HOSPITAL = 60; // segundos entre vecinos enfermos
export const REY_NOCHE_CADA = 10, REY_FASE2 = 0.66, REY_FASE3 = 0.33, REY_EXPLOTA_S = 60, REY_INVOCA_S = 15, REY_ESCUDO = 2;
/** Fase del Rey de la noche según su vida (0-1): 1, 2 o 3. */
export const faseRey = (frac: number) => (frac > REY_FASE2 ? 1 : frac > REY_FASE3 ? 2 : 3);
/** v0.99.529: lo más que da el Rey de la noche, por era. Crecía con los días sin techo (12.000 de oro el día 280, más de la mitad del paso a la última era). Siempre más que una luna roja. */
export const TOPE_REY = [300, 1400, 2800, 4200, 6000];
/** Botín único del Rey de la noche (oro y esquirlas de luna) según el día y la era. */
export const botinRey = (dia: number, era: number) => ({ oro: Math.min(TOPE_REY[Math.max(1, Math.min(TOPE_REY.length, era)) - 1], 800 + 40 * dia), esquirlas: 5 });
export const COLOSO_MUELLE_T = 12, COLOSO_CHARCO_R = 4, COLOSO_DIST = 12;
export const GOLEM_PROD = 0.8, SERVICIOS_LADRON = ['taberna', 'templo', 'plaza'];
export const TEJE_T = 10, TEJE_RADIO = 6, PESADILLA_PROD = 0.85, TEJE_FAROLA = 5, TEJE_TEMPLO = 12;
/** Casas que duerme un tejedor en `u` (las que tienen una farola a ≤5 o un templo a ≤12 no se duermen). */
export function casasDormidas(casas: { x: number; y: number }[], u: { x: number; y: number }, farolas: { x: number; y: number }[], templos: { x: number; y: number }[]): number {
  let n = 0;
  for (const c of casas) {
    if (Math.hypot(c.x - u.x, c.y - u.y) > TEJE_RADIO) continue;
    if (farolas.some((f) => Math.hypot(f.x - c.x, f.y - c.y) <= TEJE_FAROLA) || templos.some((t) => Math.hypot(t.x - c.x, t.y - c.y) <= TEJE_TEMPLO)) continue;
    n++;
  }
  return n;
}

// ---------------- impostores (cambiapieles entre los colonos) ----------------
export interface Noche { impostores: number; elixir: number; vistos: string[]; cazados: number; victimas: number; pobAyer: number; ultimaNoche: number; /** v0.99.19: dosis de cada pócima */ pocimas: Partial<Record<IdPocima, number>>; /** v0.99.319: la producción baja hoy (un tejedor durmió a los vecinos) */ pesadilla?: number; /** v0.99.26: lunas rojas superadas y esquirlas de luna ganadas */ lunas?: number; esquirlas?: number; /** v0.99.27: guardianes legendarios reclutados y tipos nocturnos abatidos */ guardianes?: string[]; abatidos?: string[];
  /** v0.99.503 (H083): una luna roja que cayó en tregua sale la primera noche sin ella */ lunaDebe?: boolean; /** las criaturas que la tregua dejó fuera esta noche: llegan si se acaba antes del amanecer */ resto?: Partial<Record<TipoNoc, number>>; /** v0.99.68: infiltrados escondidos y dosis de sus remedios */ inf?: Partial<Record<TipoInf, number>>; rem?: Partial<Record<TipoInf, number>> }
export const nuevaNoche = (): Noche => ({ impostores: 0, elixir: 0, vistos: [], cazados: 0, victimas: 0, pobAyer: 0, ultimaNoche: 0, pocimas: {} });
export const normalizar = (n?: Partial<Noche> | null): Noche => ({ ...nuevaNoche(), ...(n ?? {}), pocimas: { ...(n?.pocimas ?? {}) }, inf: { ...(n?.inf ?? {}) }, rem: { ...(n?.rem ?? {}) } });

// ---------------- v0.99.19: pócimas de los guardias (cada una contra un monstruo) ----------------
export type IdPocima = 'sal' | 'lechuza' | 'toro' | 'sabueso' | 'azufre' | 'cera' | 'sismo' | 'pozo' | 'vigilia';
export interface DefPocima { nombre: string; icono: string; contra: TipoNoc; desc: string; coste: Partial<Record<'comida' | 'oro' | 'madera' | 'hierro' | 'piedra', number>> }
export const POCIMAS: Record<IdPocima, DefPocima> = {
  lechuza: { nombre: 'Ojo de lechuza', icono: '🦉', contra: 'bruma', desc: 'Vista nocturna: los guardias ven dentro de la Bruma ciega y le hacen daño completo.', coste: { comida: 40, oro: 60 } },
  toro: { nombre: 'Sangre de toro', icono: '🐂', contra: 'acechador', desc: 'Valor: esa noche tus guardias pegan un 60 % más (lo justo para tumbar a un Acechador).', coste: { comida: 80, oro: 70 } },
  azufre: { nombre: 'Humo de azufre', icono: '💨', contra: 'rata_sombra', desc: 'Los guardias ahúman los almacenes: esa noche las ratas de sombra se asfixian poco a poco.', coste: { comida: 30, oro: 50, piedra: 20 } },
  cera: { nombre: 'Tapones de cera', icono: '🕯', contra: 'aullador', desc: 'Los soldados se tapan los oídos: esa noche el aullido no los aturde.', coste: { comida: 20, oro: 60 } },
  sal: { nombre: 'Sal de calzada', icono: '🧂', contra: 'golem_escarcha', desc: 'Los guardias esparcen sal: esa noche las calles no se congelan.', coste: { comida: 30, oro: 50, piedra: 30 } },
  sismo: { nombre: 'Oído a la tierra', icono: '👂', contra: 'desenterrador', desc: 'Los guardias escuchan el subsuelo: esa noche los desenterradores salen por las afueras, no en medio de la ciudad.', coste: { comida: 40, oro: 60, piedra: 20 } },
  pozo: { nombre: 'Agua clara', icono: '💧', contra: 'corrupto_sed', desc: 'Los guardias purifican pozos y fuentes: esa noche nadie enferma por el agua.', coste: { comida: 30, oro: 60 } },
  vigilia: { nombre: 'Infusión de vigilia', icono: '☕', contra: 'tejedor', desc: 'Los vecinos beben infusión: esa noche no se duermen y mañana trabajan igual.', coste: { comida: 40, oro: 50 } },
  sabueso: { nombre: 'Hocico de sabueso', icono: '🐕', contra: 'cambiapiel', desc: 'Olfato: +25 % de probabilidad de oler a un cambiapiel (y lo huelen incluso sin Elixir, a medias).', coste: { comida: 50, oro: 50 } },
};
export const ORDEN_POCIMAS = Object.keys(POCIMAS) as IdPocima[];
export const DOSIS_POCIMA = 3;
export const ATAQUE_TORO = 1.6;
/** La Sangre de toro se suma a lo que dé su oficial. Va marcada aparte porque el ataque de cada tropa se recalcula en cada fotograma y se perdía al instante (C009). */
export const conToro = (u: { toro?: boolean; fa?: number }) => { if (u.toro) u.fa = (u.fa ?? 1) * ATAQUE_TORO; };
/** Bebe una dosis si esta noche viene el monstruo contra el que sirve (y hay guardias). Devuelve las pócimas bebidas. */
export function beberPocimas(n: Noche, viene: Partial<Record<TipoNoc, number>>, guardias: number): IdPocima[] {
  const bebidas: IdPocima[] = [];
  if (guardias <= 0) return bebidas;
  for (const p of ORDEN_POCIMAS) {
    const hace = p === 'sabueso' ? n.impostores > 0 : (viene[POCIMAS[p].contra] ?? 0) > 0;
    if (hace && (n.pocimas[p] ?? 0) > 0) { n.pocimas[p]!--; bebidas.push(p); }
  }
  return bebidas;
}
export const COSTE_ELIXIR = { comida: 60, oro: 80 };
export const DOSIS_ELIXIR = 3;

/** Cuántos impostores se cuelan entre los vecinos nuevos (desde el día 4). */
export function llegaImpostor(dia: number, nuevos: number, azar: () => number) {
  if (dia < NOCTURNOS.cambiapiel.dia || nuevos <= 0) return 0;
  const p = Math.min(0.2, 0.04 + 0.004 * dia);
  let n = 0;
  for (let i = 0; i < Math.min(nuevos, 20); i++) if (azar() < p) n++;
  return n;
}
/** Probabilidad de desenmascarar a un impostor con `guardias` guardias y elixir. */
export const probCaza = (guardias: number, olfato = false) => Math.min(0.95, 0.3 + 0.15 * guardias + (olfato ? 0.25 : 0));
/** Lo que pasa con los impostores esta noche. Gasta 1 dosis de elixir si hay guardias e impostores.
 *  v0.99.19: con Hocico de sabueso (olfato) se cazan mejor, y sin elixir también, a la mitad. */
export function nocheImpostores(n: Noche, guardias: number, azar: () => number, olfato = false) {
  let desenmascarados = 0, victimas = 0;
  const conElixir = guardias > 0 && n.elixir > 0 && n.impostores > 0;
  if (conElixir) n.elixir--;
  const p = conElixir ? probCaza(guardias, olfato) : olfato && guardias > 0 ? probCaza(guardias, true) / 2 : 0;
  for (let i = 0; i < n.impostores; i++) {
    if (p > 0 && azar() < p) desenmascarados++;
    else if (azar() < 0.6) victimas++;
  }
  n.impostores -= desenmascarados;
  n.victimas += victimas;
  return { desenmascarados, victimas, conElixir };
}

// ---------------- v0.99.26: noches de luna roja ----------------
/** Cada 10 días (desde el 10) sale la luna roja: incursión enorme. */
export const esLunaRoja = (dia: number, cada = 10) => dia >= cada && dia % cada === 0;
/** Días que faltan hasta la próxima luna roja (0 = esta noche). */
export const diasHastaLuna = (dia: number, cada = 10) => (dia < cada ? cada - dia : (cada - (dia % cada)) % cada);
/** v0.99.503 (H083): con la tregua de la historia la noche solo trae unas pocas criaturas, de la clase más corriente: 36 se llevaban 50 vecinos con el Rey lejos. */
export const MAX_TREGUA = 3;
export function nocheDeTregua(inc: Partial<Record<TipoNoc, number>>): Partial<Record<TipoNoc, number>> {
  const l = (Object.entries(inc) as [TipoNoc, number][]).filter(([, k]) => k > 0).sort((a, b) => b[1] - a[1] || DEFN(a[0]) - DEFN(b[0]));
  return l.length ? { [l[0][0]]: Math.min(MAX_TREGUA, l[0][1]) } : {};
}
/** Las que se quedan fuera: vienen si el Rey vuelve antes del amanecer. */
export function restoDeTregua(inc: Partial<Record<TipoNoc, number>>): Partial<Record<TipoNoc, number>> | undefined {
  const v = nocheDeTregua(inc), r = Object.fromEntries((Object.entries(inc) as [TipoNoc, number][]).map(([t, k]) => [t, k - (v[t] ?? 0)]).filter(([, k]) => (k as number) > 0)) as Partial<Record<TipoNoc, number>>;
  return Object.keys(r).length ? r : undefined;
}
const DEFN = (t: TipoNoc) => NOCTURNOS[t].dia;
/** ¿Sale hoy la luna roja? En tregua no sale: se debe, y sale la primera noche que no la haya (irse de la ciudad no la quita de encima). */
export function saleLuna(n: Pick<Noche, 'lunaDebe'>, toca: boolean, tregua: boolean): boolean {
  if (tregua) { if (toca) n.lunaDebe = true; return false; }
  const sale = toca || !!n.lunaDebe; delete n.lunaDebe; return sale;
}
export const MULT_LUNA = 2.5, VIDA_LUNA = 1.3;
/** La incursión de una noche de luna roja: lo de siempre ×2,5 y, si no tocaba, al menos lamesombras y trepatejados. */
export function incursionLuna(dia: number, cal = dia, invierno = false): Partial<Record<TipoNoc, number>> {
  const base = incursion(dia, cal, invierno), out: Partial<Record<TipoNoc, number>> = {};
  for (const t of ORDEN_NOC) { const n = base[t] ?? 0, v = Math.round(n * MULT_LUNA); if (v) out[t] = v; }
  out.lamesombras = Math.max(out.lamesombras ?? 0, 8 + dia / 2 | 0);
  out.trepatejados = Math.max(out.trepatejados ?? 0, 3 + dia / 10 | 0);
  if (dia >= NOCTURNOS.hechicera_luna.dia) out.hechicera_luna = Math.min(2, 1 + Math.floor((dia - 21) / 10)); // v0.99.320: solo la luna roja
  return out;
}
/** v0.99.528 (H095): lo más que paga una luna roja, por era: unas 4 hordas rechazadas. Crecía con los días sin techo (7.170 de oro y 10 esquirlas el día 280, casi el paso de era). */
export const TOPE_LUNA = [300, 1200, 2000, 3200, 4500];
/** Premio al amanecer según la parte de criaturas abatidas (0-1). Con menos de un tercio, nada. */
export function premioLuna(dia: number, era: number, abatidas: number): { oro: number; esquirlas: number } {
  if (abatidas < 1 / 3) return { oro: 0, esquirlas: 0 };
  const f = abatidas >= 0.8 ? 1 : 0.5, e = Math.max(1, Math.min(TOPE_LUNA.length, era));
  return { oro: Math.round(Math.min(TOPE_LUNA[e - 1], (150 + dia * 8) * e) * f), esquirlas: Math.max(1, Math.round(Math.min(e, 1 + Math.floor(dia / 30)) * f)) };
}

// ---------------- v0.99.295: las mecánicas de los monstruos nuevos ----------------
/** Comida por segundo que se come cada rata de sombra dentro de la ciudad; vida por segundo que pierde con Humo de azufre. */
export const RATA_COME = 0.4, RATA_AZUFRE = 4;
/** El Espectro de la fragua prende un edificio a esta distancia y espera este tiempo para el siguiente. */
export const TIZON_DIST = 1.6, TIZON_T = 12;
/** Crías que suelta la Madre de la camada al morir. */
export const CRIAS = 4;
/** Aullido: cada cuánto, a qué distancia y cuánto tiempo deja aturdidos a tus soldados. */
export const AULLIDO_T = 6, AULLIDO_R = 4, AULLIDO_ATURDE = 2.5;
/** Ánima del osario: radio y vida por segundo que cura a los monstruos de alrededor. */
export const ANIMA_R = 4.5, ANIMA_CURA = 6;
/** Aullido: ¿quedan aturdidos los soldados a esta distancia? */
export const aturde = (d: number, cera: boolean) => !cera && d <= AULLIDO_R;
/** Cura del ánima a un monstruo: no pasa de su vida máxima ni cura a otras ánimas ni a sí misma. */
export function curaAnima(vida: number, max: number, d: number, dt: number) { return d > ANIMA_R ? vida : Math.min(max, vida + ANIMA_CURA * dt); }
