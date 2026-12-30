// «Ejército» de la Guía del Jugador: qué edificio militar, módulo, tropa, defensa y bestia llega en cada momento y para qué sirve. Todo sale
// de combate.ts, modulos.ts, armada.ts, muros.ts y bestias.ts: una tropa nueva entra sola. El test avisa si algo del juego se queda fuera.
import { DEF, type TipoEd } from './economia';
import { DEFU, ENTRENABLES, MAQUINAS, NECESITA_CRIADERO, type TipoU } from './combate';
import { MODULOS, moduloDe, modulosDeEd, type IdModulo } from './modulos';
import { BARCOS, CASILLAS_AMARRE, SABERES_TIER2, esBarco } from './armada';
import { PREMIO, esZ4, MAT_Z4 } from './vehiculosZ4';
import { MIN_VEH_Z5, esVehZ5, textoMin as textoMineral } from './armasZ5';
import { POLAR_EN_RESERVA, esPolar } from './ascenso';
import { ESPECIALIDADES, GRUPOS_ENEMIGOS, TROPAS_NUEVAS } from './arsenal';
import { GRUPOS_DINO } from './caballeriaDino';
import { MATERIALES, type IdMat } from './confin';
import { NOMBRE_MURO, vidaMax, type Clase } from './muros';
import { NOMBRES_ERA } from './mejorasEra';
import { TEC } from './tecnologia';
import { APARTADOS } from './menuConstruir';
import { DEFE, ESPECIES, type Familia } from './bestias';
import { AL_EMPEZAR, EXPLORANDO, breve, juntas, lista, llegaEd, llegaEra, ordenar, type Cosa, type Fila, type Grupo, type Llega } from './guiaDatos';

export const CLASES_EJ = [
  { id: 'pie', nombre: 'A pie' }, { id: 'montura', nombre: 'Montadas' }, { id: 'maquina', nombre: 'Máquinas' }, { id: 'aire', nombre: 'Aire' }, { id: 'mar', nombre: 'Mar' }, { id: 'casa', nombre: 'Edificios' }, { id: 'defensa', nombre: 'Defensas' }];

/** módulos del cuartel donde se entrena a caballo de una bestia */
const DE_MONTAR = new Set<IdModulo>(['cuadras', 'foso']);
/** edificios cuya descripción del juego es larga o habla de otra cosa */
const TEXTO_ED: Partial<Record<TipoEd, string>> = { fabrica_bombas: 'Fabrica las bombas que abren las bocas de cueva selladas del sur. Gasta materiales de las colonias del norte.', sala_armas: 'Aquí el Rey elige su clase: guerrero, cazador, arcanista, caudillo… Cada una da bonos y un golpe especial.', cuartel: 'Aquí se entrena casi todo el ejército. Cada soldado es un ciudadano menos y come 0,75 de comida por minuto (0,45 en guerra). Sus módulos abren tropas nuevas.' };
const enDe = (t: TipoU) => (DEFU[t].en ?? 'cuartel') as TipoEd;
const materiales = (m: Partial<Record<IdMat, number>>) => Object.entries(m).map(([k, n]) => `${n} de ${MATERIALES[k as IdMat].nombre.toLowerCase()}`).join(', ');
const ordinal = (n: number) => `rendir ${n === 1 ? 'un reino' : `${n} reinos`} del hielo`;

/** «infantería, piratas, Jefe saurio»: los grupos enteros con su nombre y luego los sueltos. */
function contra(l: TipoU[]): string {
  const queda = new Set(l), s: string[] = [];
  for (const [n, g] of [...GRUPOS_DINO, ...GRUPOS_ENEMIGOS].sort((a, b) => b[1].length - a[1].length)) if (g.every((t) => l.includes(t)) && g.filter((t) => queda.has(t)).length > 1) { s.push(n); g.forEach((t) => queda.delete(t)); }
  return lista([...s, ...new Set([...queda].map((t) => DEFU[t].nombre.toLowerCase()))]);
}
/** Quién le hace más daño: primero los enemigos del mundo y luego las tropas de otros reyes. */
const leGanan = (t: TipoU) => { const l = (Object.keys(DEFU) as TipoU[]).filter((u) => DEFU[u].fuerte?.includes(t) && !(POLAR_EN_RESERVA as Set<string>).has(u)), mias = new Set(ENTRENABLES); return [...l.filter((u) => !mias.has(u)), ...l.filter((u) => mias.has(u))]; };

function fichaTropa(t: TipoU): Cosa {
  const d = DEFU[t], en = enDe(t), m = moduloDe(t), pide: string[] = [], l: Llega[] = [llegaEd(en), llegaEra(d.era ?? 1)], esp = (TROPAS_NUEVAS as Record<string, { esp?: string }>)[t]?.esp;
  if (m) { pide.push(MODULOS[m].nombre); l.push(llegaEra(MODULOS[m].era)); }
  if (d.tec) { pide.push(`investigar ${TEC[d.tec].nombre}`); l.push(llegaEd('biblioteca')); }
  if (NECESITA_CRIADERO.has(t)) { pide.push(DEF.criadero.nombre); l.push(llegaEd('criadero')); }
  if (esBarco(t)) {
    pide.push(`${CASILLAS_AMARRE} casillas de muelle libres`);
    if (BARCOS[t].tier === 2 || BARCOS[t].tier === 3) pide.push(`${SABERES_TIER2} saberes de las islas del Poniente`);
    if (BARCOS[t].mat) pide.push(materiales(BARCOS[t].mat!));
  }
  if (esZ4(t)) { pide.unshift(ordinal(PREMIO[t])); if (!esBarco(t)) pide.push(materiales(MAT_Z4[t])); l.push(EXPLORANDO); }
  if (esPolar(t)) { pide.unshift('el vuelo polar (' + ordinal(4) + ')'); l.push(EXPLORANDO); }
  if (esVehZ5(t)) pide.push('abrir una boca de cueva en el sur', textoMineral(MIN_VEH_Z5[t]));
  const base = breve(d.desc), bien = contra(d.fuerte ?? []), mal = contra(leGanan(t));
  const extra = [d.asedio && !/asalt|muralla/i.test(base) ? `Cuenta ×${String(d.asedio).replace('.', ',')} al asaltar ciudades.` : '', d.vuela && !esBarco(t) && !/vuel|aire|ciel/i.test(base) ? 'Vuela.' : '', esp === 'bioma' ? ESPECIALIDADES.bioma.desc : '', esp === 'pvp' ? 'Rinde más al asaltar ciudades de otros reyes.' : ''].filter(Boolean).join(' ');
  return { id: 'tr:' + t, clase: esBarco(t) || d.flota || esp === 'mar' || en === 'puerto' ? 'mar' : d.vuela ? 'aire' : MAQUINAS.has(t) || esZ4(t) ? 'maquina' : d.montura || (m && DE_MONTAR.has(m)) ? 'montura' : 'pie', nombre: d.nombre, foto: 'tr:' + t, llega: juntas(...l), pide, sabe: ['tr:' + t],
    texto: [base + (extra ? ' ' + extra : ''), bien && `Bien contra: ${bien}.`, mal && `Mal contra: ${mal}.`].filter(Boolean).join('\n') };
}
const fichaEd = (t: TipoEd, clase = 'casa', era = 0): Cosa => { const l = llegaEd(t); return { id: 'ed:' + t, clase, nombre: DEF[t].nombre, foto: `ed:${t}:${Math.min(5, era || l.era)}`, llega: l, pide: [], sabe: ['ed:' + t], texto: TEXTO_ED[t] ?? breve(DEF[t].desc, 190) }; };
function fichaModulo(m: IdModulo): Cosa {
  const M = MODULOS[m], ts = ENTRENABLES.filter((t) => moduloDe(t) === m);
  return { id: 'mo:' + m, clase: 'casa', nombre: M.nombre, foto: '', llega: juntas(llegaEd(M.ed as TipoEd), llegaEra(M.era)), pide: [`construirlo desde ${DEF[M.ed as TipoEd].nombre}`], sabe: null, texto: breve(M.desc) + (ts.length ? `\nTropas: ${ts.map((t) => DEFU[t].nombre).join(', ')}.` : '') };
}

// ---------------- qué edificios son militares ----------------
const eds = (id: string) => APARTADOS.find((a) => a.id === id)!.subs.flatMap((s) => s.eds);
const CON_TROPAS = [...new Set(ENTRENABLES.map(enDe))];
/** Los de los apartados de guerra del menú de construir, los que dan tropas y los que están en Industria pero son para la guerra. */
export const ED_MILITARES: TipoEd[] = [...new Set([...CON_TROPAS, ...eds('ejercito'), ...eds('defensa'), ...eds('bestias'), 'herreria', 'sala_armas', 'fabrica_bombas'] as TipoEd[])];
const CON_MODULOS = ED_MILITARES.filter((t) => modulosDeEd(t).length);

const FILAS: Fila[] = [];
/** la fila de un edificio en una era (se crea al pedirla) */
function fila(clave: string, nombre: string, era: number): Fila { const id = `${clave}-${era}`; let f = FILAS.find((x) => x.id === id); if (!f) FILAS.push(f = { id, era, nombre, llega: AL_EMPEZAR, grupos: [] }); return f; }
function grupo(f: Fila, cab?: Cosa): Grupo { let g = f.grupos.find((x) => x.cab?.id === cab?.id); if (!g) f.grupos.push(g = { cab, cosas: [] }); return g; }
for (const t of [...new Set([...CON_TROPAS, ...CON_MODULOS])]) { const c = fichaEd(t); grupo(fila(t, DEF[t].nombre, c.llega.era)).cosas.push(c); for (const m of modulosDeEd(t)) { const k = fichaModulo(m); grupo(fila(t, DEF[t].nombre, k.llega.era), k); } }
for (const t of ENTRENABLES) { const c = fichaTropa(t), m = moduloDe(t); grupo(fila(enDe(t), DEF[enDe(t)].nombre, c.llega.era), m ? fichaModulo(m) : undefined).cosas.push(c); }
const suelto = (clave: string, nombre: string, l: TipoEd[], clase: string) => { for (const t of l) if (!CON_TROPAS.includes(t) && !CON_MODULOS.includes(t)) { const c = fichaEd(t, clase); grupo(fila(clave, nombre, c.llega.era)).cosas.push(c); } };
suelto('defensa', 'Defensas de la ciudad', eds('defensa'), 'defensa'); suelto('bestias', 'Cría de bestias', eds('bestias'), 'casa');
suelto('apoyo', 'Apoyo al ejército', ED_MILITARES.filter((t) => !eds('defensa').includes(t) && !eds('bestias').includes(t)), 'casa');

// muros a tramos: las tres clases de tramo al principio y, en cada era, el muro nuevo (los que ya tienes mejoran solos)
const CLASES_MURO: Record<Clase, { nombre: string; ico: string; texto: string }> = {
  muro: { nombre: 'Muro', ico: 'muro', texto: 'Se traza en línea. Los enemigos no lo cruzan: lo rodean buscando un hueco o lo rompen.' }, puerta: { nombre: 'Puerta', ico: 'candado', texto: 'Los tuyos pasan y los enemigos no. Sin puertas, nadie entra ni sale.' }, torreon: { nombre: 'Torreón', ico: 'escudo', texto: 'Dispara desde lo alto como una torre de vigía, con más alcance.' }, piso: { nombre: 'Otro piso', ico: 'muro', texto: 'Un segundo piso encima de un muro o un torreón ya puesto: suma la vida de otro muro. Si el enemigo gasta esa vida, se viene abajo solo el piso de arriba.' }, escalera: { nombre: 'Escalera de la muralla', ico: 'muro', texto: 'Desde la segunda era, pegada a un muro por dentro: tú y tus soldados subís por ella y andáis por lo alto. Allí solo os alcanza quien dispara, vuela o trepa, y tus arqueros suben solos cuando atacan la ciudad.' } };
{
  const cuando = eds('defensa').map((t) => llegaEd(t as TipoEd)).sort((a, b) => a.pob - b.pob)[0]; // la herramienta sale con la primera defensa
  for (const k of Object.keys(CLASES_MURO) as Clase[]) grupo(fila('defensa', 'Defensas de la ciudad', k === 'escalera' ? 2 : cuando.era)).cosas.push({ id: 'mu:' + k, clase: 'defensa', nombre: CLASES_MURO[k].nombre, foto: 'ico:' + CLASES_MURO[k].ico, llega: k === 'escalera' ? llegaEra(2) : cuando, pide: [], sabe: ['ed:torre'], texto: `${CLASES_MURO[k].texto} Al principio aguanta ${vidaMax(k === 'escalera' ? 2 : 1, k)}.` });
  for (let e = 2; e <= NOMBRE_MURO.length; e++) grupo(fila('defensa', 'Defensas de la ciudad', e)).cosas.push({ id: 'mu:era' + e, clase: 'defensa', nombre: NOMBRE_MURO[e - 1], foto: 'ico:muro', llega: llegaEra(e), pide: [], sabe: ['ed:torre'], texto: `Los tramos nuevos y los que ya tenías aguantan ${vidaMax(e)} (antes ${vidaMax(e - 1)}); las puertas, ${vidaMax(e, 'puerta')}, y los torreones, ${vidaMax(e, 'torreon')}. La torre de vigía pasa a: ${NOMBRES_ERA.torre[e - 1].toLowerCase()}.` });
}
/** Cuarteles, módulos, tropas y defensas, por orden de llegada. */
export const EJERCITO: Fila[] = ordenar(FILAS);

// ---------------- bestias que se capturan ----------------
const FAMILIA: Record<Familia, string> = { lagarto: 'Lagartos', dinosaurio: 'Dinosaurios', dragon: 'Dragones', mitico: 'Bestias míticas' };
const ZONA: Record<string, string> = { 'pilares del Poniente': 'Aves de los pilares del Poniente', 'grieta de dragones': 'La grieta de los dragones' };
export const BESTIAS: Fila[] = (() => {
  const F = new Map<string, Fila>(), l = llegaEd('criadero');
  for (const s of ESPECIES) {
    const d = DEFE[s], n = ZONA[d.bioma] ?? FAMILIA[d.familia]; if (!F.has(n)) F.set(n, { id: 'be-' + F.size, era: 0, nombre: n, llega: l, nota: ZONA[d.bioma] ? 'explorando lejos' : 'explorando', grupos: [{ cosas: [] }] });
    F.get(n)!.grupos[0].cosas.push({ id: 'be:' + s, clase: d.montura.vuela ? 'aire' : 'montura', nombre: d.nombre, foto: 'tr:' + s, llega: l, pide: [`capturarla (vive en: ${d.bioma})`, 'sitio en el Criadero'], sabe: null, texto: `${d.tropa}${d.noMontable ? '\nDemasiado pequeña para montarla.' : d.montura.desc !== d.tropa ? `\nComo montura del Rey: ${d.montura.desc}` : '\nEl Rey puede montarla.'}` });
  }
  return [...F.values()];
})();
