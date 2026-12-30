// v0.99.503 (H084): EL REY SOLO. Mirando la ciudad nadie lleva al Rey: si lo atacaban lejos, moría sin que nada lo dijera (482 de vida en 26 segundos).
// Ahora avisa al primer golpe, se defiende de lo que tiene pegado y, a media vida, vuelve andando a casa. Lógica pura (sin DOM).
export interface Solo { /** vida la última vez que se miró */ vida: number; /** segundos desde el último golpe */ calma: number; /** segundos desde el último aviso */ aviso: number; peligro: boolean; vuelve: boolean }
export const nuevo = (): Solo => ({ vida: 0, calma: 1e9, aviso: 1e9, peligro: false, vuelve: false });
/** segundos sin golpes para darlo por pasado · por debajo de esta parte de la vida se vuelve a casa (antes, si le rodean) · segundos entre avisos con campana */
export const OLVIDA = 12, VUELVE = 0.5, VUELVE_MUCHOS = 0.75, REPITE = 120;
/** cuántos enemigos ya son demasiados para ir a por ellos · lo más que se aparta persiguiendo a uno que tira de lejos */
export const MUCHOS = 4, CORREA = 6;
export interface Ctx { /** el jugador lo lleva, está muerto, a cubierto o en una escena */ atendido: boolean; vida: number; max: number; /** está a la puerta del castillo */ enCasa: boolean;
  /** enemigos despiertos alrededor */ cerca?: number; /** H090: el aire le quita vida poco a poco: también es peligro, aunque nadie le pegue */ ahoga?: boolean; /** ya se sabe que atacan la ciudad y el Rey está en ella: solo se avisa cuando se retira */ sabido?: boolean }
export function tick(s: Solo, c: Ctx, dt: number): { avisa: boolean; pelea: boolean; anda: boolean; llega: boolean } {
  const golpe = !c.atendido && (c.vida < s.vida - 0.5 || (!!c.ahoga && c.vida < s.vida)); s.vida = c.vida; s.aviso += dt;
  if (c.atendido) { s.calma = 1e9; s.peligro = s.vuelve = false; return { avisa: false, pelea: false, anda: false, llega: false }; }
  const antes = s.vuelve; s.calma = golpe ? 0 : s.calma + dt; s.peligro = s.calma < OLVIDA;
  // una vez que da la vuelta, no para hasta la puerta: a medio camino, malherido y en tierra de nadie, lo mataba el siguiente que pasara
  if (s.peligro && c.vida < c.max * ((c.cerca ?? 0) >= MUCHOS ? VUELVE_MUCHOS : VUELVE)) s.vuelve = true;
  const avisa = (golpe && !c.sabido && s.aviso >= REPITE) || (s.vuelve && !antes && !c.enCasa); if (avisa) s.aviso = 0;
  const llega = s.vuelve && c.enCasa; if (llega) s.vuelve = false;
  return { avisa, pelea: s.peligro, anda: s.vuelve, llega };
}
const RUMBO = ['al este', 'al sureste', 'al sur', 'al suroeste', 'al oeste', 'al noroeste', 'al norte', 'al noreste'];
/** Dónde está, visto desde la ciudad. */
export const donde = (dx: number, dy: number) => (Math.hypot(dx, dy) < 14 ? 'en la ciudad' : `${RUMBO[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8]} de la ciudad`);
