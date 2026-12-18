/** v0.99.179 (Frostpunk H, G, D + Gran Ventisca + exploradores + refugiados): la vida en las colonias del norte.
 *  Módulo puro; main.ts lo engancha al Concejo de cada colonia y a la caldera.
 *  · FACCIONES: Ardientes (fuego y dragones) y Escarchados (adaptarse al frío). Cada rato una pide algo con plazo:
 *    cumplirlo calma a todas las colonias; ignorarlo las enfada. Con mucho apoyo dan un bono.
 *  · DILEMAS: decisiones morales con consecuencias. SOLO salen mientras el Rey está en la colonia o la cámara encima.
 *  · CONGELACIÓN: algunos accidentes en el frío son congelaciones: el colono pierde un brazo y no trabaja hasta que el
 *    Taller de Prótesis de latón (módulo de la colonia) le pone uno de latón.
 *  · GRAN VENTISCA: cada mucho rato, avisada con tiempo. Mientras dura, la caldera tiene que dar MÁS calor (sobrecárgala
 *    o pon un dragón mejor) y hay más accidentes. Se puede prever: el aviso llega minutos antes.
 *  · EXPLORADORES: salen colonos a la nieve; vuelven con supervivientes o materiales… o no vuelven.
 *  · REFUGIADOS: llegan a la puerta; solo entran los que caben (tope de colonos), y alguno viene herido. */

// ---------------- facciones (H) ----------------
export type Faccion = 'ardientes' | 'escarchados';
export const FACCIONES: Record<Faccion, { nombre: string; icono: string; desc: string; bono: string }> = {
  ardientes: { nombre: 'Ardientes', icono: '🔥', desc: 'Creen en el fuego y en los dragones: quieren calderas al rojo.', bono: 'con apoyo ≥ 70: las colonias sacan un 10 % más' },
  escarchados: { nombre: 'Escarchados', icono: '❄', desc: 'Quieren aprender a vivir con el frío: cuidar a la gente y no forzarla.', bono: 'con apoyo ≥ 70: el descontento baja solo (−0,5 %/min)' },
};
export type IdPeticion = 'sobrecargar' | 'carbon' | 'albo' | 'sin_frio' | 'enfermeria' | 'turno_corto' | 'comida' | 'ley_muertos';
export interface DefPeticion { faccion: Faccion; texto: string; /** se paga con un botón (si no, se cumple sola cuando se da la condición) */ paga?: Partial<Record<string, number>> }
export const PETICIONES: Record<IdPeticion, DefPeticion> = {
  sobrecargar: { faccion: 'ardientes', texto: 'Sobrecarga la caldera de alguna colonia' },
  carbon: { faccion: 'ardientes', texto: 'Entrega 300 de carbón para las hogueras', paga: { carbon: 300 } },
  albo: { faccion: 'ardientes', texto: 'Ten un dragón albo (blanco) en alguna caldera' },
  sin_frio: { faccion: 'ardientes', texto: 'Que todas las colonias tengan calor de caldera' },
  enfermeria: { faccion: 'escarchados', texto: 'Ten una enfermería polar en todas las colonias' },
  turno_corto: { faccion: 'escarchados', texto: 'Que ninguna colonia trabaje más de 8 horas' },
  comida: { faccion: 'escarchados', texto: 'Entrega 400 de comida caliente', paga: { comida: 400 } },
  ley_muertos: { faccion: 'escarchados', texto: 'Firma el Cementerio o la Fosa en la nieve' },
};
export const IDS_PETICION = Object.keys(PETICIONES) as IdPeticion[];
/** Lo que main.ts sabe de las colonias para ver si se cumple una petición. */
export interface CtxPeticion { sobrecargadas: number; albos: number; colonias: number; conCalor: number; conEnfermeria: number; maxTrabajo: number; leyes: readonly string[] }
export function cumple(id: IdPeticion, c: CtxPeticion): boolean {
  switch (id) {
    case 'sobrecargar': return c.sobrecargadas > 0;
    case 'albo': return c.albos > 0;
    case 'sin_frio': return c.colonias > 0 && c.conCalor >= c.colonias;
    case 'enfermeria': return c.colonias > 0 && c.conEnfermeria >= c.colonias;
    case 'turno_corto': return c.maxTrabajo <= 8;
    case 'ley_muertos': return c.leyes.includes('cementerio') || c.leyes.includes('fosa_nieve');
    default: return false; // las de pagar se cumplen con el botón
  }
}
export const PLAZO_PET = 8 * 60, CADA_PET = 6 * 60;
export const PREMIO_PET = { apoyo: 20, calma: 15, celos: 5 }, CASTIGO_PET = { apoyo: 15, enfado: 12 };

// ---------------- dilemas (G) ----------------
export interface Opcion { texto: string; descontento: number; coste?: Partial<Record<string, number>>; muertos?: number; heridos?: number; colonos?: number; curar?: boolean; apoyo?: Partial<Record<Faccion, number>> }
export interface Dilema { titulo: string; texto: string; a: Opcion; b: Opcion }
export const DILEMAS: Record<string, Dilema> = {
  nino: { titulo: 'El niño perdido', texto: 'Un niño ha salido a jugar y la ventisca lo ha tragado. Su madre suplica que salgan a buscarlo.', a: { texto: 'Mandar una partida de búsqueda (uno puede volver herido)', descontento: -12, heridos: 1, apoyo: { escarchados: 8 } }, b: { texto: 'No arriesgar a nadie más', descontento: 15, muertos: 1, apoyo: { escarchados: -8 } } },
  ancianos: { titulo: 'Los ancianos piden calor', texto: 'Los más viejos no aguantan en las chozas y piden dormir junto a la caldera.', a: { texto: 'Dejarles la sala de la caldera (150 de carbón extra)', descontento: -8, coste: { carbon: 150 }, apoyo: { escarchados: 6 } }, b: { texto: 'La caldera es para el dragón', descontento: 10, apoyo: { ardientes: 6, escarchados: -6 } } },
  ladron: { titulo: 'El ladrón de carbón', texto: 'Pillan a un padre robando carbón para su familia.', a: { texto: 'Perdonarle y darle el carbón (60)', descontento: -5, coste: { carbon: 60 }, apoyo: { escarchados: 5 } }, b: { texto: 'Castigo público', descontento: 8, apoyo: { ardientes: 4, escarchados: -4 } } },
  mineros: { titulo: 'Mineros atrapados', texto: 'Un derrumbe en el hielo ha atrapado a dos colonos.', a: { texto: 'Rescatarlos (80 de hierro para apuntalar; uno sale herido)', descontento: -6, coste: { hierro: 80 }, heridos: 1 }, b: { texto: 'Sellar el túnel', descontento: 14, muertos: 2 } },
  boda: { titulo: 'Una boda en la nieve', texto: 'Dos colonos se quieren casar y piden una fiesta.', a: { texto: 'Fiesta con banquete (150 de comida)', descontento: -12, coste: { comida: 150 } }, b: { texto: 'No hay tiempo para fiestas', descontento: 6 } },
  curandera: { titulo: 'La curandera', texto: 'Llega una curandera con remedios de las tribus del hielo. Los Ardientes desconfían de ella.', a: { texto: 'Dejarla curar (cura a todos los heridos)', descontento: -4, curar: true, apoyo: { escarchados: 8, ardientes: -6 } }, b: { texto: 'Echarla', descontento: 2, apoyo: { ardientes: 6, escarchados: -6 } } },
  dragon_miedo: { titulo: 'Miedo al dragón', texto: 'Las madres temen que el dragón de la caldera se coma a los niños.', a: { texto: 'Poner una reja de latón (40 de latón)', descontento: -8, coste: { laton: 40 }, apoyo: { escarchados: 4 } }, b: { texto: 'El dragón nos da la vida: que se acostumbren', descontento: 7, apoyo: { ardientes: 8 } } },
  forasteros: { titulo: 'Forasteros hambrientos', texto: 'Tres desconocidos piden comida a cambio de trabajar.', a: { texto: 'Acogerlos (100 de comida, +3 colonos si caben)', descontento: -3, coste: { comida: 100 }, colonos: 3 }, b: { texto: 'Cerrar la puerta', descontento: 5, apoyo: { escarchados: -5 } } },
};
export const IDS_DILEMA = Object.keys(DILEMAS);
/** Segundos de presencia (Rey o cámara) entre dilema y dilema en una colonia. */
export const CADA_DILEMA = 4 * 60;

// ---------------- congelación y prótesis (D) ----------------
/** Parte de los accidentes en el frío (sin calor bastante) que son congelaciones. */
export const CONGELA = 0.5;
export const COSTE_TALLER = { hierro: 300, laton: 200, oro: 400 };
export const COSTE_PROTESIS = { laton: 30, hierro: 20 };

// ---------------- Gran Ventisca ----------------
export const CADA_VENTISCA = 45 * 60, AVISO_VENTISCA = 5 * 60, DURA_VENTISCA = 4 * 60;
/** Calor mínimo que necesita la caldera durante la Gran Ventisca (un ascuas normal da 1-3; sobrecargado, el doble). */
export const CALOR_VENTISCA = 2.5;
export interface Ventisca { t: number }
/** Fase según los segundos acumulados `t` del ciclo. */
export function faseVentisca(v: Ventisca): { fase: 'calma' | 'aviso' | 'ventisca'; falta: number } {
  const c = ((v.t % CADA_VENTISCA) + CADA_VENTISCA) % CADA_VENTISCA, ini = CADA_VENTISCA - DURA_VENTISCA;
  if (c >= ini) return { fase: 'ventisca', falta: CADA_VENTISCA - c };
  if (c >= ini - AVISO_VENTISCA) return { fase: 'aviso', falta: ini - c };
  return { fase: 'calma', falta: ini - AVISO_VENTISCA - c };
}

// ---------------- exploradores ----------------
export const DURA_EXPEDICION = 4 * 60, MUERE_EXPLORADOR = 0.15;
export interface Expedicion { n: number; t: number }
export interface Botin { vuelven: number; muertos: number; supervivientes: number; mat: number }
/** Qué traen al volver (`ventisca` = salieron con la Gran Ventisca: el doble de riesgo). */
export function volver(n: number, ventisca: boolean, azar: () => number = Math.random): Botin {
  let muertos = 0;
  for (let i = 0; i < n; i++) if (azar() < MUERE_EXPLORADOR * (ventisca ? 2 : 1)) muertos++;
  const vuelven = n - muertos, r = azar();
  const supervivientes = vuelven && r < 0.45 ? 1 + Math.floor(azar() * 3) : 0;
  const mat = vuelven ? (r >= 0.45 && r < 0.85 ? 2 + Math.floor(azar() * 3) * vuelven : 0) : 0;
  return { vuelven, muertos, supervivientes, mat };
}

// ---------------- refugiados ----------------
export const CADA_REFUGIADOS = 10 * 60, ESPERAN_S = 5 * 60;
export interface Refugiados { n: number; heridos: number; t: number }
export function llegan(azar: () => number = Math.random): Refugiados { const n = 2 + Math.floor(azar() * 5); return { n, heridos: Math.floor(azar() * Math.min(3, n)), t: 0 }; }
/** Cuántos pueden entrar: solo hasta el tope (los heridos ocupan plaza igual). */
export const caben = (r: Refugiados, libres: number) => Math.max(0, Math.min(r.n, libres));

// ---------------- estado ----------------
export interface ColNorte { taller?: boolean; mancos?: number; presencia?: number; dilema?: string | null; exp?: Expedicion | null; refug?: Refugiados | null; refT?: number }
export interface EstadoNorte { apoyo: Record<Faccion, number>; pet: { id: IdPeticion; t: number } | null; petT: number; vent: Ventisca; ventAviso?: string }
export const nuevoNorte = (): EstadoNorte => ({ apoyo: { ardientes: 50, escarchados: 50 }, pet: null, petT: CADA_PET / 2, vent: { t: 0 } });
export function normalizarNorte(x?: Partial<EstadoNorte> | null): EstadoNorte {
  const n = nuevoNorte(); if (!x) return n;
  const ap = (v: unknown) => (typeof v === 'number' ? Math.max(0, Math.min(100, v)) : 50);
  return { apoyo: { ardientes: ap(x.apoyo?.ardientes), escarchados: ap(x.apoyo?.escarchados) }, pet: x.pet && IDS_PETICION.includes(x.pet.id) ? { id: x.pet.id, t: x.pet.t ?? 0 } : null, petT: typeof x.petT === 'number' ? x.petT : n.petT, vent: { t: typeof x.vent?.t === 'number' ? x.vent.t : 0 }, ventAviso: x.ventAviso };
}
export function normalizarCol(x?: Partial<ColNorte> | null): ColNorte {
  if (!x) return {};
  return { taller: !!x.taller, mancos: Math.max(0, x.mancos ?? 0), presencia: x.presencia ?? 0, dilema: x.dilema && DILEMAS[x.dilema] ? x.dilema : null, exp: x.exp && x.exp.n > 0 ? { n: x.exp.n, t: x.exp.t ?? 0 } : null, refug: x.refug && x.refug.n > 0 ? { n: x.refug.n, heridos: x.refug.heridos ?? 0, t: x.refug.t ?? 0 } : null, refT: x.refT ?? CADA_REFUGIADOS / 2 };
}
export const bonoArdientes = (e: EstadoNorte) => (e.apoyo.ardientes >= 70 ? 1.1 : 1);
export const calmaEscarchados = (e: EstadoNorte) => (e.apoyo.escarchados >= 70 ? 0.5 : 0);

/** Avanza la petición de las facciones. Devuelve qué ha pasado. */
export function tickPeticion(e: EstadoNorte, dt: number, ctx: CtxPeticion, azar: () => number = Math.random): { nueva?: IdPeticion; cumplida?: IdPeticion; fallida?: IdPeticion } {
  if (ctx.colonias <= 0) return {};
  if (e.pet) {
    if (cumple(e.pet.id, ctx)) return resolver(e, true);
    e.pet.t += dt;
    if (e.pet.t >= PLAZO_PET) return resolver(e, false);
    return {};
  }
  e.petT -= dt;
  if (e.petT > 0) return {};
  // la facción con menos apoyo pide con más ganas
  const f: Faccion = azar() < (e.apoyo.ardientes <= e.apoyo.escarchados ? 0.65 : 0.35) ? 'ardientes' : 'escarchados';
  const ops = IDS_PETICION.filter((id) => PETICIONES[id].faccion === f && !cumple(id, ctx));
  if (!ops.length) { e.petT = CADA_PET / 2; return {}; }
  const id = ops[Math.floor(azar() * ops.length)];
  e.pet = { id, t: 0 };
  return { nueva: id };
}
export function resolver(e: EstadoNorte, ok: boolean): { cumplida?: IdPeticion; fallida?: IdPeticion } {
  if (!e.pet) return {};
  const id = e.pet.id, f = PETICIONES[id].faccion, otra: Faccion = f === 'ardientes' ? 'escarchados' : 'ardientes';
  if (ok) { e.apoyo[f] = Math.min(100, e.apoyo[f] + PREMIO_PET.apoyo); e.apoyo[otra] = Math.max(0, e.apoyo[otra] - PREMIO_PET.celos); }
  else e.apoyo[f] = Math.max(0, e.apoyo[f] - CASTIGO_PET.apoyo);
  e.pet = null; e.petT = CADA_PET;
  return ok ? { cumplida: id } : { fallida: id };
}
/** Aplica el apoyo de un dilema. */
export function apoyar(e: EstadoNorte, a: Partial<Record<Faccion, number>> = {}) { for (const [f, v] of Object.entries(a)) e.apoyo[f as Faccion] = Math.max(0, Math.min(100, e.apoyo[f as Faccion] + (v ?? 0))); }
