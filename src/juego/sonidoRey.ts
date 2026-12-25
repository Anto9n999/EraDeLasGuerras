// v0.99.301: SONIDO DEL MODO REY. Pisadas según el suelo y un fondo ambiente según el bioma y la hora.
// Todo se sintetiza (sin archivos): `audio.ts` sabe sonar cada Superficie y cada Fondo.
import { T } from '../mundo/mundo';

export type Superficie = 'hierba' | 'tierra' | 'arena' | 'nieve' | 'roca' | 'agua' | 'madera' | 'ceniza' | 'cristal' | 'barro';
export type Fondo = 'pajaros' | 'grillos' | 'viento' | 'olas' | 'ranas' | 'cuervos' | 'brasas' | 'cristal' | 'silencio';

const S: Record<number, Superficie> = {
  [T.PRADERA]: 'hierba', [T.SABANA]: 'hierba', [T.BOSQUE]: 'hierba', [T.SELVA]: 'hierba', [T.ESTEPA]: 'hierba', [T.SECUOYAS]: 'hierba',
  [T.COLINA]: 'tierra', [T.TIERRAS_ROJAS]: 'tierra', [T.CANON]: 'roca', [T.ISLA_ACANTILADO]: 'roca',
  [T.ARENA]: 'arena', [T.DESIERTO]: 'arena', [T.TUNDRA]: 'nieve', [T.TAIGA]: 'nieve', [T.BOSQUE_ESCARCHA]: 'nieve', [T.ESTEPA_MAMUT]: 'nieve',
  [T.TURBERA_HELADA]: 'nieve', [T.GLACIAR]: 'nieve', [T.MONTANA_HIELO]: 'nieve', [T.AGUJAS_HIELO]: 'nieve', [T.ICEBERG]: 'nieve', [T.MAR_HELADO]: 'nieve',
  [T.MONTANA]: 'roca', [T.ALTA_MONTANA]: 'roca', [T.CUMBRE]: 'roca', [T.ACANTILADO]: 'roca', [T.ESCALERA]: 'roca', [T.PILAR]: 'roca', [T.GRIETA_DRAGONES]: 'roca',
  [T.VOLCAN]: 'ceniza', [T.CENIZA]: 'ceniza', [T.ISLA_VOLCANICA]: 'ceniza', [T.GEISERES]: 'ceniza', [T.CHATARRAL]: 'roca', [T.BREA]: 'barro',
  [T.CRISTALES]: 'cristal', [T.BOSQUE_ARCANO]: 'hierba', [T.BOSQUE_PILARES]: 'roca',
  [T.CALZADA]: 'madera', [T.CIENAGA]: 'barro', [T.MANGLAR]: 'barro',
  [T.COSTA]: 'agua', [T.LAGO]: 'agua', [T.RIO]: 'agua', [T.ARRECIFE]: 'agua', [T.PROFUNDO]: 'agua', [T.CASCADA]: 'agua', [T.PRADO_MARINO]: 'agua', [T.BOSQUE_SUMERGIDO]: 'agua',
};
/** Suelo que pisa el Rey. Lo construido (calles, puentes, suelo de edificio) suena a madera/piedra: lo decide quien llama con `construido`. */
export const superficieDe = (tipo: number, construido = false): Superficie => (construido ? 'madera' : S[tipo] ?? 'tierra');
/** Segundos entre pisadas: más rápidas al correr. */
export const ritmoPaso = (correr: boolean) => (correr ? 0.24 : 0.38);

/** Fondo ambiente: qué se oye de fondo según el bioma y si es de noche. */
export function fondoDe(tipo: number, noche: boolean): Fondo {
  switch (tipo) {
    case T.BOSQUE: case T.SELVA: case T.PRADERA: case T.SABANA: case T.SECUOYAS: case T.BOSQUE_ARCANO: return noche ? 'grillos' : 'pajaros';
    case T.CIENAGA: case T.MANGLAR: return noche ? 'grillos' : 'ranas';
    case T.COSTA: case T.ARENA: case T.ARRECIFE: case T.PRADO_MARINO: case T.PROFUNDO: return 'olas';
    case T.MONTANA: case T.ALTA_MONTANA: case T.CUMBRE: case T.CANON: case T.PILAR: case T.TUNDRA: case T.TAIGA: case T.GLACIAR: case T.MONTANA_HIELO:
    case T.AGUJAS_HIELO: case T.ESTEPA_MAMUT: case T.BOSQUE_ESCARCHA: case T.ICEBERG: case T.MAR_HELADO: case T.ESTEPA: case T.DESIERTO: return 'viento';
    case T.VOLCAN: case T.CENIZA: case T.ISLA_VOLCANICA: case T.GRIETA_DRAGONES: case T.GEISERES: return 'brasas';
    case T.CRISTALES: return 'cristal';
    case T.TIERRAS_ROJAS: case T.CHATARRAL: case T.BREA: return 'cuervos';
    default: return noche ? 'grillos' : 'silencio';
  }
}
/** Segundos hasta el próximo sonido del fondo (al azar `r` en 0..1): entre 20 y 40, más seguido de noche (cada pocos segundos cansaba). */
export const esperaFondo = (noche: boolean, r: number) => (noche ? 16 : 20) + r * (noche ? 14 : 20);
