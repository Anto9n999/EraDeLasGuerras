// B1 y B2: «ya no está» no es «vencido». Los enemigos con guarida (jefes, bandas de caravana) se quitan del mapa cuando el Rey se aleja
// (combate.ts), y el que paga el premio tiene que distinguir los dos casos. Para eso se guarda el grupo que salió, no solo su clave. Sin DOM.
export type Fin = 'pelea' | 'vencidos' | 'huida';
interface Enemigo { vida: number; /** se fue por su pie (al amanecer, por ejemplo) */ fuera?: boolean }
/** Cómo ha acabado un grupo: sigue alguno en el mapa, han muerto todos (premio) o alguno desapareció vivo (sin premio, se puede volver a intentar). */
export function comoAcaba(grupo: readonly Enemigo[] | undefined, enElMapa: readonly Enemigo[]): Fin {
  if (!grupo?.length) return 'huida';
  if (grupo.some((u) => u.vida > 0 && enElMapa.includes(u))) return 'pelea';
  return grupo.every((u) => u.vida <= 0 && !u.fuera) ? 'vencidos' : 'huida';
}
