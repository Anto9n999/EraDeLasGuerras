// v0.99.69 — CABALLERÍA DE DINOSAURIOS del ejército del reino (idea del usuario). Diez órdenes montadas, cada una con
// su dinosaurio, su papel y su habilidad propia (la aplica combate.ts):
// · CARGA: el primer golpe tras 5 s sin pelear pega ×N (choque contra formaciones, emboscadas).
// · ÁREA: cada golpe salpica a los enemigos de alrededor (aplastar filas, artillería).
// · REMATE: pega más a los enemigos heridos (persecución de los que huyen).
// · ESCOLTA: cerca del Rey pega más (juramento de proteger la corona).
// · ANFIBIO: cruza ríos y ciénagas sin frenarse y pega más desde el agua.
// Todas necesitan un Criadero de reptiles. Lógica pura.
import type { DefU, TipoU } from './combate';

export type TipoDino = 'jinete_tirano' | 'flanqueador' | 'rompedor' | 'guardia_alosaurio' | 'orden_cielo'
  | 'lomo_polvora' | 'montaraz_pantano' | 'agente_sombra' | 'cuerpo_asedio' | 'desgarrador_rio';
export interface Especial { carga?: number; area?: number; remate?: number; escolta?: number; anfibio?: boolean }
export interface DefDino extends DefU { montura: true; dino: string; papel: string; esp: Especial }

const INFANTERIA = ['lancero', 'espadachin', 'saqueador', 'bruto', 'rodelero', 'alabardero', 'legionario_ceniza'] as TipoU[];
const TIRADORES = ['hondero', 'arquero', 'ballestero', 'lanzador', 'chaman', 'mosquetero', 'fusilero', 'arcabucero'] as TipoU[];
const MAQUINAS = ['catapulta', 'artilleria', 'obus', 'ariete', 'tanque', 'tanque_ligero', 'tanque_pesado', 'mecha', 'golem_laton', 'canonero_bastion'] as TipoU[];
const AIRE = ['pterodactilo', 'wyvern', 'jinete_wyvern', 'ornitoptero', 'globo_saurio', 'aeronave_saurio', 'globo_bombas', 'dirigible_guerra'] as TipoU[];
const AGUA = ['pirata', 'pirata_tierra', 'capitan_pirata', 'marino_bastion', 'naufrago', 'kraken', 'leviatan', 'dragon_marino', 'acechador'] as TipoU[];

/** Con su nombre, para la Guía del Jugador. */
export const GRUPOS_DINO: [string, TipoU[]][] = [['infantería', INFANTERIA], ['tiradores', TIRADORES], ['máquinas de guerra', MAQUINAS], ['voladores', AIRE], ['gente y monstruos del agua', AGUA]];

export const CABALLERIA_DINO: Record<TipoDino, DefDino> = {
  jinete_tirano: { nombre: 'Jinete tirano', dino: 'tiranosaurio', papel: 'Caballería de choque', desc: 'Tiranosaurios con jinetes de choque: entran en las formaciones enemigas y las aplastan. CARGA ×2,5 y cada mordisco salpica a los de al lado.',
    vida: 620, ataque: 34, alcance: 1.7, vel: 4.6, cd: 1.4, coste: { comida: 420, hierro: 120, acero: 40, oro: 260 }, entreno: 40, era: 3, montura: true, fuerte: INFANTERIA, esp: { carga: 2.5, area: 0.5 } },
  flanqueador: { nombre: 'Flanqueador', dino: 'deinonychus', papel: 'Caballería ligera de flanco', desc: 'Deinonychus rapidísimos: rodean al enemigo, atacan por los flancos y persiguen a los que huyen. REMATE: ×1,8 a los heridos (menos de media vida).',
    vida: 150, ataque: 15, alcance: 1.2, vel: 8.2, cd: 0.7, coste: { comida: 130, hierro: 40, oro: 70 }, entreno: 16, era: 2, montura: true, fuerte: TIRADORES, esp: { remate: 1.8, carga: 1.5 } },
  rompedor: { nombre: 'Rompedor', dino: 'triceratops', papel: 'Caballería pesada de brecha', desc: 'Triceratops con barda de placas: rompen murallas, empalizadas y defensas. Cuenta ×3 al asaltar ciudades y su embestida (CARGA ×2) aplasta máquinas.',
    vida: 780, ataque: 22, alcance: 1.6, vel: 3.4, cd: 1.6, coste: { comida: 380, hierro: 160, piedra: 120, oro: 220 }, entreno: 38, era: 3, montura: true, asedio: 3, pvp: 2, fuerte: MAQUINAS, esp: { carga: 2 } },
  guardia_alosaurio: { nombre: 'Guardia real de alosaurios', dino: 'alosaurio', papel: 'Élite: guardia de la Corona', desc: 'Jinetes de élite sobre alosaurios, jurados a proteger al Rey: cerca de él (6 casillas) pegan un 70 % más. ESCOLTA.',
    vida: 520, ataque: 28, alcance: 1.5, vel: 5.4, cd: 1, coste: { comida: 360, acero: 120, laton: 60, oro: 480 }, entreno: 42, era: 4, montura: true, fuerte: [...INFANTERIA, 'jefe', 'capitan_pirata'] as TipoU[], esp: { escolta: 1.7 } },
  orden_cielo: { nombre: 'Orden de Lomocielo', dino: 'tapejara', papel: 'Caballería aérea', desc: 'Jinetes de tapejara: exploran desde el aire y caen en picado sobre el enemigo (CARGA ×2). Vuelan sobre ríos, murallas y acantilados.',
    vida: 200, ataque: 17, alcance: 1.4, vel: 8, cd: 0.9, coste: { comida: 160, laton: 40, oro: 140 }, entreno: 24, era: 3, montura: true, vuela: true, fuerte: [...AIRE, ...TIRADORES] as TipoU[], esp: { carga: 2 } },
  lomo_polvora: { nombre: 'Lomopólvora', dino: 'paraceratherium', papel: 'Artillería montada', desc: 'Paraceratherium gigantes con un cañón a lomos: fuego de apoyo devastador desde muy lejos. Cada disparo salpica (ÁREA) y cuenta doble al asaltar.',
    vida: 480, ataque: 36, alcance: 10, vel: 2.8, cd: 3.2, coste: { comida: 300, hierro: 160, carbon: 80, laton: 80, oro: 300 }, entreno: 36, era: 4, montura: true, distancia: true, asedio: 2, fuerte: [...INFANTERIA, ...MAQUINAS] as TipoU[], esp: { area: 0.6 } },
  montaraz_pantano: { nombre: 'Montaraz del pantano', dino: 'baryonyx', papel: 'Incursores anfibios', desc: 'Guerreros sobre baryonyx: cruzan ríos y ciénagas sin frenarse y desde el agua pegan un 40 % más. ANFIBIO y emboscada (CARGA ×1,6).',
    vida: 260, ataque: 18, alcance: 1.3, vel: 5.6, cd: 0.9, coste: { comida: 200, hierro: 60, oro: 110 }, entreno: 22, era: 2, montura: true, fuerte: [...AGUA, ...TIRADORES] as TipoU[], esp: { anfibio: true, carga: 1.6 } },
  agente_sombra: { nombre: 'Agente de la sombra', dino: 'troodon', papel: 'Operaciones encubiertas', desc: 'Espías con troodontes listísimos: se infiltran y exploran. Su primer golpe, por sorpresa, pega ×4 (CARGA) y rematan a los heridos.',
    vida: 110, ataque: 14, alcance: 1.2, vel: 7.4, cd: 0.8, coste: { comida: 90, hierro: 30, oro: 120 }, entreno: 18, era: 2, montura: true, fuerte: [...TIRADORES, 'jefe', 'chaman'] as TipoU[], esp: { carga: 4, remate: 1.5 } },
  cuerpo_asedio: { nombre: 'Cuerpo de asedio', dino: 'brontosaurio', papel: 'Plataforma de asedio', desc: 'Brontosaurios con sillas fortificadas llenas de soldados y arqueros: disparan desde lo alto, aguantan muchísimo y cuentan ×3 al asaltar ciudades.',
    vida: 1400, ataque: 20, alcance: 6, vel: 2.4, cd: 1.4, coste: { comida: 600, madera: 300, hierro: 160, oro: 380 }, entreno: 50, era: 3, montura: true, distancia: true, asedio: 3, pvp: 2.5, fuerte: INFANTERIA, esp: { area: 0.3 } },
  desgarrador_rio: { nombre: 'Desgarrador de río', dino: 'espinosaurio', papel: 'Caballería pesada fluvial', desc: 'Espinosaurios con jinetes pesados: asaltos por los ríos y guerra en la costa. ANFIBIO, CARGA ×2 y mordiscos que salpican.',
    vida: 700, ataque: 30, alcance: 1.7, vel: 4.4, cd: 1.3, coste: { comida: 460, hierro: 140, acero: 60, oro: 300 }, entreno: 42, era: 4, montura: true, fuerte: [...AGUA, ...INFANTERIA] as TipoU[], esp: { anfibio: true, carga: 2, area: 0.4 } },
};
export const ORDEN_DINO = Object.keys(CABALLERIA_DINO) as TipoDino[];
export const defusDino = (): Record<TipoDino, DefU> => CABALLERIA_DINO;
export const especialDe = (t: string): Especial | undefined => (CABALLERIA_DINO as Record<string, DefDino>)[t]?.esp;
export const ESCOLTA_RADIO = 6, CARGA_RESET_MS = 5000, AREA_RADIO = 1.6, BONO_AGUA = 1.4;

/** Multiplicador de daño por la habilidad de la unidad en este golpe (sin el área, que se reparte aparte). */
export function factorEspecial(e: Especial, u: { cargaT?: number }, ahora: number, vidaObj: number, distRey: number, enAgua: boolean): number {
  let f = 1;
  if (e.carga && (u.cargaT === undefined || ahora - u.cargaT > CARGA_RESET_MS)) f *= e.carga;
  u.cargaT = ahora;
  if (e.remate && vidaObj < 0.5) f *= e.remate;
  if (e.escolta && distRey <= ESCOLTA_RADIO) f *= e.escolta;
  if (e.anfibio && enAgua) f *= BONO_AGUA;
  return f;
}
