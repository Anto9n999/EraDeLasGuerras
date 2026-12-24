// v0.99.369: el Rey Rival. Un señor de la guerra con nombre propio que se fija en tu reino y no te olvida: te escribe
// cartas que recuerdan lo que has hecho (tu fama de justo o cruel, tu clase, tu ciudad, las veces que le venciste) y
// cada cierto tiempo ataca tu ciudad en persona. Cada vez que cae huye malherido y vuelve más fuerte; a la tercera le
// capturas y decides: ejecutarle (su heredero jurará venganza), perdonarle (se une a ti) o desterrarle.
// Lógica pura: los tiempos son segundos de juego activo.

export interface Rival {
  nombre: string; gen: number; nivel: number; vencido: number; ganadas: number; rencor: number;
  /** cosas que recuerda de ti (texto corto, la más nueva al final) */
  memoria: string[];
  fase: 'espera' | 'carta' | 'asalto' | 'preso' | 'fin';
  /** segundos de juego (con ciudad) contados por el propio Rival, y segundo en que pasa lo siguiente */
  reloj: number; t: number;
  final?: 'ejecutado' | 'perdonado' | 'desterrado';
  /** la última carta que mandó */
  carta?: string;
  padre?: string;
}

const NOMBRES = ['Vorgath', 'Sskarra', 'Drevka', 'Ulrak', 'Kessir', 'Morvane', 'Thraxa', 'Gulmar', 'Zhessa', 'Brakkus', 'Ishvra', 'Rogmar'];
const APODOS = ['Colmillo Negro', 'Mano de Hierro', 'Ojo de Ceniza', 'Sangre Fría', 'Corona Rota', 'Escama Gris', 'Rompemuros', 'Lengua de Plata'];
function hash(s: string): number { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }

/** Primer ataque: no antes de 50 min de juego; luego cada 35-45 min (más a menudo cuanto más rencor). */
export const PRIMERO_S = 50 * 60, CADA_S = 40 * 60, CARTA_ANTES_S = 5 * 60, HEREDERO_S = 60 * 60;
export const VECES_PARA_CAPTURAR = 3;

export function nuevo(semilla: string, gen = 1, padre?: string): Rival {
  const h = hash(semilla + ':' + gen);
  const nombre = gen > 1 && padre ? `${NOMBRES[h % NOMBRES.length]}, heredero de ${padre.split(' ')[0]}` : `${NOMBRES[h % NOMBRES.length]} ${APODOS[(h >>> 8) % APODOS.length]}`;
  return { nombre, gen, nivel: gen, vencido: 0, ganadas: 0, rencor: gen > 1 ? 60 : 10, memoria: gen > 1 && padre ? [`ejecutaste a mi padre, ${padre}`] : [], fase: 'espera', reloj: 0, t: gen > 1 ? HEREDERO_S : PRIMERO_S, padre };
}
export function normalizar(r: Partial<Rival> | undefined, semilla: string): Rival {
  if (!r || typeof r.nombre !== 'string') return nuevo(semilla);
  const b = nuevo(semilla, r.gen ?? 1, r.padre);
  const fase = r.fase === 'asalto' ? 'carta' : (['espera', 'carta', 'preso', 'fin'] as const).includes(r.fase as never) ? r.fase! : 'espera'; // si se cerró en mitad del asalto, vuelve
  return { ...b, ...r, fase, memoria: Array.isArray(r.memoria) ? r.memoria.filter((m) => typeof m === 'string').slice(-8) : [], reloj: Number(r.reloj) || 0, t: Number(r.t) || b.t };
}
export function recordar(r: Rival, hecho: string) { if (r.fase === 'fin' || r.memoria[r.memoria.length - 1] === hecho) return; r.memoria.push(hecho); if (r.memoria.length > 8) r.memoria.shift(); }

/** Fuerza del asalto: tropas y multiplicador. */
export function tropas(r: Rival, era: number): { n: number; mult: number; multJefe: number } {
  return { n: 4 + 2 * era + r.nivel, mult: (1 + 0.3 * (era - 1)) * (1 + 0.12 * (r.nivel - 1)), multJefe: (3 + 0.8 * r.nivel) * (1 + 0.3 * (era - 1)) };
}

export type Suceso = 'carta' | 'asalto' | null;
/** Avanza el reloj. `puede` = no hay otra horda ni asedio. */
export function tick(r: Rival, dt: number, puede: boolean): Suceso {
  r.reloj += dt; const tAct = r.reloj;
  if (r.fase === 'espera' && tAct >= r.t) { r.fase = 'carta'; r.t = tAct + CARTA_ANTES_S; return 'carta'; }
  if (r.fase === 'carta' && tAct >= r.t && puede) { r.fase = 'asalto'; return 'asalto'; }
  return null;
}
/** El Rival cae en el asalto. Devuelve true si queda preso (hay que decidir qué hacer con él). */
export function cae(r: Rival): boolean {
  const tAct = r.reloj;
  r.vencido++; r.rencor = Math.min(100, r.rencor + 20);
  if (r.vencido >= VECES_PARA_CAPTURAR) { r.fase = 'preso'; return true; }
  r.nivel++; r.fase = 'espera'; r.t = tAct + CADA_S * (1 - r.rencor / 400);
  recordar(r, r.vencido === 1 ? 'me hiciste huir de tus murallas' : 'me venciste otra vez');
  return false;
}
/** El asalto termina sin que el Rival caiga (se retira con botín). */
export function seRetira(r: Rival) {
  const tAct = r.reloj; r.ganadas++; r.rencor = Math.max(0, r.rencor - 10); r.fase = 'espera'; r.t = tAct + CADA_S; recordar(r, 'no pudiste conmigo'); }
/** Cómo acaba su asalto: `salio` = se fue vivo (saqueó y huyó). Antes se adivinaba con la última vida vista (C006). */
export function acaba(r: Rival, salio: boolean): 'gana' | 'preso' | 'huye' {
  if (salio) { seRetira(r); return 'gana'; }
  return cae(r) ? 'preso' : 'huye';
}
export function decidir(r: Rival, d: 'ejecutado' | 'perdonado' | 'desterrado') { r.final = d; r.fase = 'fin'; }
/** Si ejecutaste al Rival, su heredero aparece al cabo de un tiempo. */
export const heredero = (r: Rival, semilla: string): Rival | null => r.final === 'ejecutado' && r.gen < 3 ? nuevo(semilla, r.gen + 1, r.nombre) : null;

export interface Contexto { titulo: string; clase: string | null; ciudad: string; vocacion: string | null; era: number }
/** La carta que manda antes de cada asalto: recuerda lo que has hecho. */
export function carta(r: Rival, c: Contexto, azar = Math.random()): string {
  const saludo = r.gen > 1 ? `A ${c.titulo === 'el Nuevo' ? 'el Rey' : `«${c.titulo}»`}, asesino de mi padre:` : r.vencido === 0 || c.titulo === 'el Nuevo' ? `Al que se hace llamar Rey de ${c.ciudad}:` : `Rey ${c.titulo}:`;
  const recuerdos: string[] = [];
  const m = r.memoria[r.memoria.length - 1]; if (m) recuerdos.push(`No olvido que ${m}.`);
  if (c.titulo === 'el Cruel' || c.titulo === 'el Severo') recuerdos.push('Hasta en mis tierras te llaman cruel. Bien: así nadie llorará cuando caigas.');
  else if (c.titulo === 'el Justo' || c.titulo === 'el Bienamado') recuerdos.push('Dicen que eres justo. La justicia no detiene una espada.');
  else if (c.titulo === 'el Astuto') recuerdos.push('Juegas a dos bandas. Yo solo juego a una: la mía.');
  if (c.clase) recuerdos.push(`Me cuentan que ahora te entrenas como ${c.clase.toLowerCase()}. Te hará falta.`);
  if (c.vocacion) recuerdos.push(`Tu ${c.vocacion.toLowerCase()} será mi botín.`);
  if (r.ganadas) recuerdos.push(`Ya saqueé tus calles ${r.ganadas === 1 ? 'una vez' : `${r.ganadas} veces`}.`);
  const amenaza = r.vencido >= 2 ? 'Esta vez no huiré. O tú o yo.' : r.rencor >= 50 ? 'Voy a por ti con todo lo que tengo.' : 'Prepara tus murallas: en unos minutos llamo a tu puerta.';
  const i = Math.floor(azar * Math.max(1, recuerdos.length));
  const elegidos = recuerdos.length > 2 ? [recuerdos[0], recuerdos[1 + (i % (recuerdos.length - 1))]] : recuerdos;
  return [saludo, ...elegidos, amenaza].join(' ') + ` — ${r.nombre}`;
}
export const FRASE_CAE = ['¡Esto no acaba aquí! ¡Volveré!', '¡Maldito seas! ¡La próxima vez arderá tu castillo!', 'Me rindo... haz conmigo lo que quieras.'];
