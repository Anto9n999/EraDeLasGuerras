/** v0.99.256 (petición del usuario): LOS HIJOS DEL REY. Cada esposa da como mucho un hijo y una hija (el primero de sexo
 *  al azar, el segundo del otro). Lo buenos que salen depende de la madre: damas del pueblo < damas nobles < nobles
 *  rescatadas del Poniente < princesas de las Tierras Reinadas < princesas del norte.
 *  Hijos de madre NOBLE: valen para todo (oficiales, héroes, bodas). De madre PLEBEYA: solo para lo que no es guerra
 *  (bodas, y con la mitad de efecto). Los chicos nobles pueden ser OFICIALES del ejército o HÉROES (un héroe por esposa:
 *  su hijo). Hijos e hijas se casan para la diplomacia: con nobles, mercaderes, un reino vecino u otro jugador.
 *  (Nota interna: el heredero que toma la corona al morir el Rey NO es uno de estos hijos; eso va aparte.) */
export type Destino = 'oficial' | 'heroe' | 'nobles' | 'mercaderes' | 'reino' | 'jugador';
export interface Hijo { id: number; nombre: string; mujer: boolean; madre: string; madreNombre: string; nivel: number; destino?: Destino; con?: string }
export interface EstadoHijos { lista: Hijo[]; t: Record<string, number>; sig: number }
export const nuevo = (): EstadoHijos => ({ lista: [], t: {}, sig: 1 });
export function normalizar(x?: Partial<EstadoHijos> | null): EstadoHijos {
  const e = { ...nuevo(), ...(x ?? {}) };
  e.lista = (e.lista ?? []).filter((h) => h && typeof h.id === 'number' && typeof h.madre === 'string');
  e.t = e.t ?? {}; return e;
}
/** Minutos de matrimonio para cada hijo (1.º y 2.º). */
export const NACE = [10 * 60, 20 * 60];
/** Nivel de la madre (1-5) según de dónde viene. `tipo` y `id` son los del harén. */
export function nivelMadre(tipo: 'historia' | 'corte', id: string): number {
  if (tipo === 'historia') return 4; // princesas de las historias de los reinos
  if (id.startsWith('norte_')) return 5; // princesas del norte
  if (id.startsWith('cautiva_')) return 3; // nobles rescatadas del Poniente
  if (id === 'noble' || id === 'extranjera') return 2;
  return 1; // pueblo, mercader, veterano, sabia
}
export const esNoble = (h: Hijo) => h.nivel >= 2;
export const NOMBRES_H = ['Alarico', 'Bermudo', 'Ciro', 'Darío', 'Elías', 'Fadrique', 'Gonzalo', 'Héctor', 'Íñigo', 'Julián', 'León', 'Martín', 'Nuño', 'Osorio', 'Pelayo', 'Rodrigo', 'Sancho', 'Tristán'];
export const NOMBRES_M = ['Aldonza', 'Blanca', 'Constanza', 'Dulce', 'Elvira', 'Fátima', 'Guiomar', 'Inés', 'Jimena', 'Leonor', 'Mencía', 'Nuria', 'Oria', 'Sancha', 'Teresa', 'Urraca', 'Violante', 'Ximena'];
export interface Madre { clave: string; tipo: 'historia' | 'corte'; id: string; nombre: string }
/** Avanza el tiempo de matrimonio de cada esposa y hace nacer a sus hijos. Devuelve los recién nacidos. */
export function tick(e: EstadoHijos, madres: Madre[], dt: number, r: () => number): Hijo[] {
  const out: Hijo[] = [];
  for (const m of madres) {
    const suyos = e.lista.filter((h) => h.madre === m.clave);
    if (suyos.length >= 2) continue;
    const t = (e.t[m.clave] = (e.t[m.clave] ?? 0) + dt);
    if (t < NACE[suyos.length]) continue;
    const mujer = suyos.length ? !suyos[0].mujer : r() < 0.5;
    const ns = mujer ? NOMBRES_M : NOMBRES_H, usados = new Set(e.lista.map((h) => h.nombre));
    const libres = ns.filter((n) => !usados.has(n)), nombre = (libres.length ? libres : ns)[Math.floor(r() * (libres.length || ns.length))];
    const h: Hijo = { id: e.sig++, nombre, mujer, madre: m.clave, madreNombre: m.nombre, nivel: nivelMadre(m.tipo, m.id) };
    e.lista.push(h); out.push(h);
  }
  return out;
}
export const DESTINOS: Record<Destino, { nombre: string; icono: string; guerra: boolean; soloChico?: boolean; texto: (n: number) => string }> = {
  oficial: { nombre: 'Oficial del ejército', icono: '🎖', guerra: true, soloChico: true, texto: (n) => `+${n} % de ataque de tus tropas` },
  heroe: { nombre: 'Héroe', icono: '⚔', guerra: true, soloChico: true, texto: (n) => `el Rey +${2 * n} de ataque y +${15 * n} de vida (lucha a su lado)` },
  nobles: { nombre: 'Boda con una casa noble', icono: '🎖', guerra: false, texto: (n) => `los nobles se calman: +${n} de felicidad` },
  mercaderes: { nombre: 'Boda con mercaderes', icono: '💰', guerra: false, texto: (n) => `+${n} % de impuestos` },
  reino: { nombre: 'Boda con un reino vecino', icono: '🏰', guerra: false, texto: (n) => `dote de ${150 * n} oro y +${n} % de obras` },
  jugador: { nombre: 'Boda con la corte de otro jugador', icono: '🕊', guerra: false, texto: (n) => `dote de ${200 * n} oro y +${n} % de ataque de tus tropas` },
};
export const ORDEN_DESTINOS = Object.keys(DESTINOS) as Destino[];
/** Fuerza de un hijo para un destino: los plebeyos valen la mitad (y no van a la guerra). */
export const fuerza = (h: Hijo) => (esNoble(h) ? h.nivel : 0.5);
export function motivoNo(e: EstadoHijos, h: Hijo, d: Destino, junto: string | null): string | null {
  const D = DESTINOS[d];
  if (h.destino) return 'Ya tiene su destino.';
  if (D.soloChico && h.mujer) return 'Solo los chicos.';
  if (D.guerra && !esNoble(h)) return 'Su madre no es noble: no sirve para la guerra.';
  if (d === 'heroe' && e.lista.some((x) => x.madre === h.madre && x.destino === 'heroe')) return 'Cada esposa da un solo héroe.';
  if (d === 'jugador' && !junto) return 'Lleva al Rey junto al castillo de otro jugador.';
  return null;
}
/** Le da su destino. Devuelve la dote en oro (las bodas con reinos y jugadores la traen). */
export function asignar(e: EstadoHijos, h: Hijo, d: Destino, junto: string | null): { no?: string; dote: number } {
  const no = motivoNo(e, h, d, junto); if (no) return { no, dote: 0 };
  h.destino = d; if (d === 'jugador') h.con = junto!;
  const n = fuerza(h);
  return { dote: d === 'reino' ? Math.round(150 * n) : d === 'jugador' ? Math.round(200 * n) : 0 };
}
export interface Efectos { tropas: number; ataqueRey: number; vidaRey: number; felicidad: number; impuestos: number; obras: number }
export function efectos(e?: EstadoHijos | null): Efectos {
  const t: Efectos = { tropas: 0, ataqueRey: 0, vidaRey: 0, felicidad: 0, impuestos: 0, obras: 0 };
  for (const h of e?.lista ?? []) {
    const n = fuerza(h);
    if (h.destino === 'oficial' || h.destino === 'jugador') t.tropas += 0.01 * n;
    else if (h.destino === 'heroe') { t.ataqueRey += 2 * n; t.vidaRey += 15 * n; }
    else if (h.destino === 'nobles') t.felicidad += n;
    else if (h.destino === 'mercaderes') t.impuestos += 0.01 * n;
    else if (h.destino === 'reino') t.obras += 0.01 * n;
  }
  return t;
}
