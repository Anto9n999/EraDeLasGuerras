/** v0.99.122: ESPOSAS DE LA CORTE. Otra forma de casar al Rey sin modo historia: una hija del pueblo, de un mercader, una
 *  dama noble, la hija de un veterano, una sabia o una dama de la corte de otro jugador. Cada origen pide algo de tu ciudad
 *  (y el cortejo tarda: su reloj sólo corre mientras lo sigas cumpliendo). Sus bonos son PEQUEÑOS a propósito: las esposas
 *  de los modos historia son siempre mejores. Una de todas las esposas es la Reina (bono entero); las demás, un tercio.
 *  Lógica pura (sin DOM). */
import type { Bono } from './historias';
import * as PRN from './princesasNorte';
import * as NC from './noblesCautivos';
import * as PA from './princesaArcana';

export type Origen = 'pueblo' | 'mercader' | 'noble' | 'veterano' | 'sabia' | 'extranjera' | PRN.OrigenNorte | NC.OrigenCautiva | typeof PA.ORIGEN;
/** Las de la corte que se cortejan aquí (las princesas del norte se piden en su Pabellón: v0.99.169). */
export const ORIGENES: Origen[] = ['pueblo', 'mercader', 'noble', 'veterano', 'sabia', 'extranjera'];
export const ORIGENES_NORTE: Origen[] = PRN.ORDEN_PRINCESAS.map(PRN.origenDe);
const TODOS: Origen[] = [...ORIGENES, ...ORIGENES_NORTE, ...NC.ORIGENES_CAUTIVAS, PA.ORIGEN];
/** Lo que el cortejo necesita saber de la partida. */
export interface Ctx {
  pob: number; felicidad: number; eds: (tipo: string) => number; nivel: number; abatidos: number; oro: number;
  /** nombre de la ciudad de otro jugador junto a la que está ahora el Rey (o null) */
  extranjera: string | null;
}
export interface DefOrigen {
  icono: string; titulo: string; texto: string; req: string; cond: (c: Ctx) => boolean;
  /** oro que cuesta el cortejo (fiesta, regalos) y dote que trae la boda */
  coste: number; dote: number; bono: Bono; nombres: string[];
}
export const DEF: Record<Origen, DefOrigen> = {
  pueblo: { icono: '🌾', titulo: 'hija del pueblo', texto: 'Una muchacha de tu propia ciudad. El pueblo adora que su Rey se case con uno de los suyos.', req: '25 vecinos y felicidad del 60 % o más', cond: (c) => c.pob >= 25 && c.felicidad >= 60, coste: 150, dote: 0, bono: { animo: 2 }, nombres: ['Marta la Panadera', 'Inés del Molino', 'Lucía Trigal', 'Rosa la Tejedora', 'Clara del Pozo'] },
  mercader: { icono: '💰', titulo: 'hija de mercader', texto: 'La hija del mercader más rico de tu ciudad. Trae una buena dote y contactos en todos los puertos.', req: 'un Mercado y un Gremio de mercaderes', cond: (c) => c.eds('mercado') > 0 && c.eds('gremio') > 0, coste: 0, dote: 300, bono: { oro: 0.05 }, nombres: ['Beatriz Monedero', 'Olivia Sedafina', 'Leonor de la Balanza', 'Vera Cofredoro'] },
  noble: { icono: '🎖', titulo: 'dama noble', texto: 'Una dama de una casa antigua de tu reino. Los nobles se calman cuando su sangre entra en palacio.', req: 'un castillo de nivel 8 o más', cond: (c) => c.nivel >= 8, coste: 400, dote: 0, bono: { prod: 0.03, animo: 1 }, nombres: ['Doña Isabela de Torrealta', 'Doña Mencía Valcastro', 'Doña Urraca de Peñaescama', 'Doña Elvira Montehierro'] },
  veterano: { icono: '⚔', titulo: 'hija de un veterano', texto: 'La hija de tu capitán más veterano. Creció en el cuartel: tus soldados la respetan como a una de ellos.', req: 'una Academia de oficiales y 150 enemigos abatidos', cond: (c) => c.eds('academia') > 0 && c.abatidos >= 150, coste: 100, dote: 0, bono: { ataque: 0.05 }, nombres: ['Sancha Hojafirme', 'Aldonza Escudoviejo', 'Jimena Lanzarrota', 'Toda Garrafiel'] },
  sabia: { icono: '📚', titulo: 'sabia de la corte', texto: 'Una erudita de tu biblioteca o tu universidad. Ordena los talleres y los almacenes como si fueran libros.', req: 'una Biblioteca o una Universidad', cond: (c) => c.eds('biblioteca') > 0 || c.eds('universidad') > 0, coste: 200, dote: 0, bono: { prod: 0.05 }, nombres: ['Maestra Hipatia Lumbre', 'Maestra Oria Tintaclara', 'Maestra Brígida Estrellera', 'Maestra Ada Engranaje'] },
  ...(Object.fromEntries(PRN.ORDEN_PRINCESAS.map((id) => { const p = PRN.PRINCESAS[id]; return [PRN.origenDe(id), { icono: '❄', titulo: p.titulo.toLowerCase(), texto: p.desc, req: 'cumplir sus tres encargos en el Pabellón de las Princesas', cond: () => false, coste: 0, dote: 5000, bono: p.bono, nombres: [p.nombre] }]; })) as unknown as Record<PRN.OrigenNorte, DefOrigen>),
  // v0.99.255: nobles rescatadas de los piratas del Poniente (boda al rescatarlas)
  ...(Object.fromEntries(NC.ORDEN_CAUTIVOS.map((id) => { const c = NC.CAUTIVOS[id]; return [NC.origenDe(id), { icono: '⚓', titulo: c.titulo, texto: c.desc, req: 'rescatarla de los piratas (pistas del Calabozo)', cond: () => false, coste: 0, dote: Math.round(c.oro / 2), bono: c.bono, nombres: [NC.novia(id)] } as DefOrigen]; })) as Record<NC.OrigenCautiva, DefOrigen>),
  // v0.99.332: la princesa arcana del subsuelo (la mejor esposa del juego)
  arcana: { icono: '✦', titulo: PA.TITULO.toLowerCase(), texto: PA.DESC, req: 'tener 1 princesa de la era polar y 4 de la zona 3, liberarla del imperio topo y cumplir sus seis caprichos', cond: () => false, coste: 0, dote: 25000, bono: PA.BONO, nombres: [PA.NOMBRE] },
  extranjera: { icono: '🕊', titulo: 'dama de un reino vecino', texto: 'Una dama de la corte de otro jugador. La conoces si tu Rey visita su castillo: la boda abre caminos entre los dos reinos.', req: 'el Rey junto al castillo de otro jugador', cond: (c) => !!c.extranjera, coste: 300, dote: 0, bono: { oro: 0.03, ataque: 0.03 }, nombres: ['Dama Aurora', 'Dama Celeste', 'Dama Violante', 'Dama Brisa'] },
};
/** Segundos de cortejo (sólo corren mientras se cumple lo que pide su origen). */
export const CORTEJO_T = 180;
export interface Esposa { origen: Origen; nombre: string }
export interface Corte { esposas: Esposa[]; cortejo: { origen: Origen; nombre: string; t: number } | null; reina: Origen | null; /** v0.99.169: princesas del norte */ norte?: PRN.EstadoPN; /** v0.99.332: la princesa arcana */ arcana?: PA.EstadoPA }
export const nuevaCorte = (): Corte => ({ esposas: [], cortejo: null, reina: null, norte: PRN.nuevoPN(), arcana: PA.nuevoPA() });
export function normalizarCorte(x?: Partial<Corte>): Corte {
  const ok = (o: unknown): o is Origen => TODOS.includes(o as Origen);
  const esposas = (x?.esposas ?? []).filter((e) => e && ok(e.origen) && typeof e.nombre === 'string');
  const cj = x?.cortejo && ORIGENES.includes(x.cortejo.origen as Origen) && !esposas.some((e) => e.origen === x.cortejo!.origen) ? { origen: x.cortejo.origen, nombre: String(x.cortejo.nombre), t: +x.cortejo.t || 0 } : null;
  return { esposas, cortejo: cj, reina: ok(x?.reina) && esposas.some((e) => e.origen === x!.reina) ? x!.reina! : null, norte: PRN.normalizarPN(x?.norte), arcana: PA.normalizarPA(x?.arcana) };
}
export const casada = (s: Corte, o: Origen) => s.esposas.some((e) => e.origen === o);
export function motivoNo(s: Corte, o: Origen, c: Ctx): string | null {
  const d = DEF[o];
  if (casada(s, o)) return `Ya te casaste con una ${d.titulo}.`;
  if (s.cortejo) return s.cortejo.origen === o ? 'Ya la estás cortejando.' : 'Ya estás cortejando a otra dama: acaba ese cortejo primero.';
  if (!d.cond(c)) return `Necesitas ${d.req}.`;
  if (c.oro < d.coste) return `Te falta oro (${d.coste}).`;
  return null;
}
/** Empieza el cortejo: devuelve el oro que cuesta (o un motivo). `nombre` lo elige quien llama (al azar de la lista). */
export function cortejar(s: Corte, o: Origen, c: Ctx, azar: () => number = Math.random): { coste?: number; no?: string; nombre?: string } {
  const no = motivoNo(s, o, c); if (no) return { no };
  const ns = DEF[o].nombres, base = ns[Math.floor(azar() * ns.length) % ns.length];
  const nombre = o === 'extranjera' ? `${base} de ${c.extranjera}` : base;
  s.cortejo = { origen: o, nombre, t: 0 }; return { coste: DEF[o].coste, nombre };
}
/** v0.99.169: boda con una princesa del norte (cuando ha recibido sus tres encargos). */
export function casarNorte(s: Corte, id: import('./reinosHielo').IdHielo): Esposa | null {
  const o = PRN.origenDe(id); if (casada(s, o) || !s.norte || !PRN.encargosHechos(s.norte, id)) return null;
  const e = { origen: o, nombre: PRN.PRINCESAS[id].nombre }; s.esposas.push(e); return e;
}
/** v0.99.255: boda con una noble rescatada de los piratas. */
export function casarCautiva(s: Corte, id: NC.IdCautivo): Esposa | null {
  const o = NC.origenDe(id); if (casada(s, o)) return null;
  const e = { origen: o, nombre: NC.novia(id) }; s.esposas.push(e); return e;
}
/** v0.99.332: boda con la princesa arcana (cuando ha cumplido sus seis caprichos). */
export function casarArcana(s: Corte): Esposa | null {
  if (casada(s, PA.ORIGEN) || !s.arcana || !PA.todoHecho(s.arcana)) return null;
  const e = { origen: PA.ORIGEN, nombre: PA.NOMBRE }; s.esposas.push(e); s.arcana.casada = true; return e;
}
export function abandonar(s: Corte) { s.cortejo = null; }
/** Avanza el cortejo. La dama extranjera no necesita que el Rey se quede allí: basta con haberla conocido. */
export function tick(s: Corte, c: Ctx, dt: number): { boda?: Esposa; dote: number } {
  const k = s.cortejo; if (!k) return { dote: 0 };
  if (k.origen === 'extranjera' || DEF[k.origen].cond(c)) k.t += dt;
  if (k.t < CORTEJO_T) return { dote: 0 };
  const e = { origen: k.origen, nombre: k.nombre }; s.esposas.push(e); s.cortejo = null;
  return { boda: e, dote: DEF[k.origen].dote };
}
/** Bonificación de las esposas de la corte: la Reina (si es de la corte) entera; las demás, un tercio. */
export function efectos(s: Corte, deLuto: (o: Origen) => boolean = () => false): Required<Bono> {
  const t: Required<Bono> = { prod: 0, oro: 0, comida: 0, ataque: 0, animo: 0, consumo: 0 };
  for (const e of s.esposas) {
    const k = deLuto(e.origen) ? 0 : e.origen === s.reina ? 1 : 1 / 3; // v0.99.136: de luto no ayuda
    for (const [key, v] of Object.entries(DEF[e.origen].bono)) t[key as keyof Bono] += (v ?? 0) * k;
  }
  t.animo = Math.round(t.animo); return t;
}
