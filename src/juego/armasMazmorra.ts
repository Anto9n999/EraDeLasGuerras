/** v0.99.271: ARMAS DE MAZMORRA. 10 tipos de arma nuevos (no existen en la herrería) con 30 variantes cada uno = 300.
 *  Son las mejores armas del juego. NO se fabrican: solo salen de los cofres y jefes de las mazmorras errantes,
 *  y cada tipo sale solo en una zona (3 en el Continente, 3 en el Poniente, 2 en las Reinadas y 2 en el Norte).
 *  Se dan a los hijos (sobre todo a héroes y oficiales) o las lleva el Rey. Solo lógica. */
import type { Zona } from './bestiarioMazmorras';

export type TipoArmaMaz = 'latigo' | 'guadana' | 'mangual' | 'arpon' | 'ancla' | 'sable_pistola' | 'lanza_canon' | 'guantelete' | 'chakram' | 'baculo_aurora';
export type Don = 'vida' | 'tropas' | 'ataque' | 'botin';
export interface DefTipoMaz { nombre: string; zona: Zona; don: Don; desc: string; modelos: [string, string, string, string, string]; color: string }
export const TIPOS_MAZ: Record<TipoArmaMaz, DefTipoMaz> = {
  latigo: { nombre: 'Látigo de cadenas', zona: 1, don: 'tropas', color: '#8a8a92', desc: 'Llega lejos y marca el ritmo a la tropa.', modelos: ['Cadena del capataz', 'Azote de veta', 'Sierpe de hierro', 'Lengua de grilletes', 'Látigo del Rey minero'] },
  guadana: { nombre: 'Guadaña de guerra', zona: 1, don: 'ataque', color: '#c8c8d0', desc: 'Siega varias filas de enemigos de un tajo.', modelos: ['Hoz del jardinero', 'Segadora de esporas', 'Luna creciente', 'Guadaña del osario', 'Segadora de reyes'] },
  mangual: { nombre: 'Mangual de bola', zona: 1, don: 'vida', color: '#7a6a5a', desc: 'Una bola con pinchos atada a una cadena: rompe escudos.', modelos: ['Bola de vagoneta', 'Mangual del guardia', 'Estrella del alba', 'Mazo de tumba', 'Mangual de la corona'] },
  arpon: { nombre: 'Arpón de abordaje', zona: 2, don: 'botin', color: '#5a8aa0', desc: 'Engancha al enemigo y lo arrastra; trae botín del mar.', modelos: ['Arpón de ballenero', 'Garfio de pecio', 'Diente de morena', 'Arpón de nácar', 'Arpón del leviatán'] },
  ancla: { nombre: 'Ancla de guerra', zona: 2, don: 'vida', color: '#4a5a6a', desc: 'Un ancla que se blande como un martillo: pesa y aguanta.', modelos: ['Ancla de bote', 'Ancla de galeón', 'Ancla de coral', 'Ancla del faro', 'Ancla del abismo'] },
  sable_pistola: { nombre: 'Sable-pistola', zona: 2, don: 'ataque', color: '#c8a84a', desc: 'Sable con un cañón en la guarda: corta y dispara.', modelos: ['Sable de cubierta', 'Tajo de pólvora', 'Sable del contramaestre', 'Trueno de la cala', 'Sable del almirante'] },
  lanza_canon: { nombre: 'Lanza-cañón', zona: 3, don: 'ataque', color: '#a86a3a', desc: 'Lanza con un cañón de vapor en la punta.', modelos: ['Lanza de asedio', 'Pica de caldera', 'Lanza de la ciudadela', 'Lanza del general', 'Lanza del último señor'] },
  guantelete: { nombre: 'Guantelete de pistones', zona: 3, don: 'tropas', color: '#c8963a', desc: 'Un puño de latón con pistones: cada golpe es una explosión.', modelos: ['Puño de autómata', 'Guante de caldera', 'Pistón tesla', 'Puño del doctor', 'Guantelete del Gran Autómata'] },
  chakram: { nombre: 'Chakram de escarcha', zona: 4, don: 'botin', color: '#a8d8f0', desc: 'Un aro afilado de hielo que vuelve a la mano.', modelos: ['Aro de carámbano', 'Rueda de ventisca', 'Disco del palacio', 'Chakram de la dama', 'Corona del invierno'] },
  baculo_aurora: { nombre: 'Báculo de aurora', zona: 4, don: 'vida', color: '#6affc8', desc: 'Un bastón que guarda la luz de la aurora: cura y golpea.', modelos: ['Vara boreal', 'Báculo cantor', 'Cetro de luz', 'Báculo del vigilante', 'Báculo de las estrellas'] },
};
export const ORDEN_TIPOS_MAZ = Object.keys(TIPOS_MAZ) as TipoArmaMaz[];
export const tiposDeZona = (z: Zona) => ORDEN_TIPOS_MAZ.filter((t) => TIPOS_MAZ[t].zona === z);

/** 6 calidades x 5 modelos = 30 variantes por tipo. */
export const CALIDADES = ['Antigua', 'Rúnica', 'Ancestral', 'Sagrada', 'Mítica', 'Divina'] as const;
export const COLOR_CALIDAD = ['#c8c0b0', '#6ab0ff', '#8aff6a', '#ffd84a', '#ff8a3a', '#ff4ae8'];
export interface ArmaMaz { id: string; tipo: TipoArmaMaz; nombre: string; calidad: number; modelo: number; grado: number; ataque: number; vida: number; tropas: number; botin: number; zona: Zona }
const ZONA_EXTRA: Record<Zona, number> = { 1: 0, 2: 4, 3: 8, 4: 12 };
export const ARMAS_MAZ: ArmaMaz[] = ORDEN_TIPOS_MAZ.flatMap((tipo) => {
  const d = TIPOS_MAZ[tipo];
  return Array.from({ length: 30 }, (_, i) => {
    const calidad = Math.floor(i / 5), modelo = i % 5, grado = i + 1, z = ZONA_EXTRA[d.zona];
    const ataque = Math.round(24 + grado * 2.4 + z + (d.don === 'ataque' ? grado * 0.8 : 0));
    return { id: `${tipo}_${grado}`, tipo, nombre: `${d.modelos[modelo]} ${CALIDADES[calidad].toLowerCase()}`, calidad, modelo, grado, zona: d.zona, ataque,
      vida: d.don === 'vida' ? Math.round(40 + grado * 8 + z * 3) : Math.round(grado * 2),
      tropas: d.don === 'tropas' ? Math.round(3 + grado * 0.4 + z * 0.2) : 0,
      botin: d.don === 'botin' ? Math.round(5 + grado * 0.8) : 0 };
  });
});
export const ARMA_MAZ: Record<string, ArmaMaz> = Object.fromEntries(ARMAS_MAZ.map((a) => [a.id, a]));
export const textoArma = (a: ArmaMaz) => [`+${a.ataque} ataque`, a.vida ? `+${a.vida} vida` : '', a.tropas ? `+${a.tropas} % tropas` : '', a.botin ? `+${a.botin} % oro de mazmorras` : ''].filter(Boolean).join(' · ');

/** Botín: un arma de un tipo de la zona; el nivel de la mazmorra sube la calidad. El jefe da mejores. */
export function botin(zona: Zona, nivel: number, jefe: boolean, u1: number, u2: number, u3: number): ArmaMaz {
  const tipos = tiposDeZona(zona), tipo = tipos[Math.floor(u1 * tipos.length) % tipos.length];
  const tope = Math.min(5, Math.floor(nivel / 3) + (jefe ? 1 : 0));
  const calidad = Math.max(0, Math.min(5, tope - (u2 < 0.55 ? 1 : 0) - (u2 < 0.2 ? 1 : 0) + (u2 > 0.95 ? 1 : 0)));
  return ARMA_MAZ[`${tipo}_${calidad * 5 + Math.floor(u3 * 5) % 5 + 1}`];
}
/** Probabilidad de que un cofre normal traiga un arma (el jefe siempre da una). */
export const PROB_COFRE = 0.12;

// ---------------- lo que tienes ----------------
/** `tengo`: ids de las armas (puede haber repetidas); `rey`: la que lleva el Rey; `hijo`: id de hijo -> arma. */
export interface EstadoArmasMaz { tengo: string[]; rey: string | null; hijo: Record<string, string> }
export const nuevo = (): EstadoArmasMaz => ({ tengo: [], rey: null, hijo: {} });
export function normalizar(e?: Partial<EstadoArmasMaz> | null): EstadoArmasMaz {
  const n = { ...nuevo(), ...(e ?? {}) };
  n.tengo = (n.tengo ?? []).filter((id) => ARMA_MAZ[id]); n.hijo = n.hijo ?? {};
  if (n.rey && !ARMA_MAZ[n.rey]) n.rey = null;
  return n;
}
/** Cuántas copias de un arma están libres (sin llevarlas el Rey ni un hijo). */
export function libres(e: EstadoArmasMaz, id: string): number {
  const total = e.tengo.filter((x) => x === id).length, usadas = (e.rey === id ? 1 : 0) + Object.values(e.hijo).filter((x) => x === id).length;
  return total - usadas;
}
export function equiparRey(e: EstadoArmasMaz, id: string | null): string | null {
  if (id === null) { e.rey = null; return null; }
  if (!ARMA_MAZ[id]) return 'Esa arma no existe.';
  if (e.rey !== id && libres(e, id) < 1) return 'No te queda ninguna libre: quítasela a un hijo.';
  e.rey = id; return null;
}
export function darAHijo(e: EstadoArmasMaz, hijo: number, id: string | null): string | null {
  const k = String(hijo);
  if (id === null) { delete e.hijo[k]; return null; }
  if (!ARMA_MAZ[id]) return 'Esa arma no existe.';
  if (e.hijo[k] !== id && libres(e, id) < 1) return 'No te queda ninguna libre.';
  e.hijo[k] = id; return null;
}
/** Bonos del arma que lleva el Rey. */
export function bonoRey(e: EstadoArmasMaz): { ataque: number; vida: number; tropas: number; botin: number } {
  const a = e.rey ? ARMA_MAZ[e.rey] : null;
  return a ? { ataque: a.ataque, vida: a.vida, tropas: a.tropas, botin: a.botin } : { ataque: 0, vida: 0, tropas: 0, botin: 0 };
}
/** Un hijo con arma: si es héroe, el Rey recibe la mitad del ataque y la vida del arma; si es oficial, sus tropas %.
 *  Por eso son «para los hijos»: un héroe armado suma lo suyo y lo del arma. */
export function bonoHijo(id: string | undefined, destino?: string): { ataqueRey: number; vidaRey: number; tropas: number } {
  const a = id ? ARMA_MAZ[id] : null;
  if (!a) return { ataqueRey: 0, vidaRey: 0, tropas: 0 };
  if (destino === 'heroe') return { ataqueRey: Math.round(a.ataque * 0.6), vidaRey: Math.round(a.vida * 0.6), tropas: a.tropas * 0.005 };
  if (destino === 'oficial' || destino === 'jugador') return { ataqueRey: 0, vidaRey: 0, tropas: (a.tropas + a.ataque * 0.1) * 0.01 };
  return { ataqueRey: 0, vidaRey: 0, tropas: 0 };
}
