/** v0.99.90: ACOGIDA (lógica pura): inmigrantes de otros biomas con leyes de acogida, refugiados de ciudades caídas, tensión entre
 *  vecinos, MARCA de la ciudad (a qué se dedica) y CEREMONIAS del Rey. */
export type Ley = 'abierta' | 'selectiva' | 'cerrada';
export interface Acogida { ley: Ley; tension: number; origenes: Record<string, number>; t: number; refugiados: number; rechazados: number; ceremoniaFin: number; ceremonias: number }
export const nuevaAcogida = (): Acogida => ({ ley: 'selectiva', tension: 0, origenes: {}, t: 0, refugiados: 0, rechazados: 0, ceremoniaFin: 0, ceremonias: 0 });
export const normalizarAco = (x?: Partial<Acogida>): Acogida => ({ ...nuevaAcogida(), ...(x ?? {}), origenes: x?.origenes ?? {} });
export const ORIGENES = ['desierto', 'selva', 'montaña', 'tundra', 'pantano', 'costa'] as const;
export const NOMBRE_LEY: Record<Ley, string> = { abierta: 'Puertas abiertas', selectiva: 'Acogida selectiva', cerrada: 'Fronteras cerradas' };
export interface Ent { niv: Record<string, number>; poblacion: number; vivienda: number; felicidad: number; policia: number; era: number; nivelCastillo: number; soldados: number }
const n = (c: Ent, ...t: string[]) => t.reduce((a, k) => a + (c.niv[k] ?? 0), 0);
export const diversidad = (a: Acogida) => Object.values(a.origenes).filter((v) => v >= 1).length;
export const bonoDiversidad = (a: Acogida) => Math.min(0.08, 0.015 * diversidad(a));
/** Cuántos refugiados acoge el castillo aunque no haya casas. */
export const refugioCastillo = (c: Ent) => 3 * c.nivelCastillo + Math.round(8 * n(c, 'refugio'));

export interface Res { avisos: string[]; pob: number; oro: number }
export function tick(a: Acogida, c: Ent, dt: number, azar: () => number = Math.random): Res {
  const r: Res = { avisos: [], pob: 0, oro: 0 };
  if (c.poblacion < 4) return r;
  a.t += dt;
  const libres = Math.max(0, c.vivienda - c.poblacion);
  const cada = a.ley === 'abierta' ? 70 : a.ley === 'selectiva' ? 140 : Infinity;
  if (a.t >= cada) {
    a.t = 0;
    if (a.ley === 'selectiva' && c.felicidad < 50) { a.rechazados++; r.avisos.push('🧳 Unos forasteros llegan, pero tu acogida selectiva los rechaza: el pueblo no está contento.'); }
    else if (libres < 1) { a.rechazados++; r.avisos.push('🧳 Llegan forasteros, pero no hay casas libres: se marchan.'); }
    else {
      const k = Math.min(libres, 1 + Math.floor(azar() * 3)), o = ORIGENES[Math.floor(azar() * ORIGENES.length)];
      a.origenes[o] = (a.origenes[o] ?? 0) + k; r.pob += k;
      r.avisos.push(`🧳 ${k > 1 ? `Llegan ${k} vecinos` : 'Llega un vecino'} de ${o}${diversidad(a) >= 3 ? ' · tu ciudad es cada vez más diversa' : ''}.`);
    }
  }
  // refugiados: ciudades que caen en el mundo
  if (azar() < 0.012 * (dt / 60)) {
    const k = 4 + Math.floor(azar() * 7), cabe = libres + refugioCastillo(c);
    if (a.ley === 'cerrada') { a.rechazados += k; r.avisos.push(`🏚 ${k} refugiados de una ciudad caída llaman a tus puertas. Con las fronteras cerradas, los rechazas.`); a.tension = Math.max(0, a.tension - 1); }
    else if (cabe >= k) { r.pob += k; a.refugiados += k; r.avisos.push(`🏚 Acoges a ${k} refugiados de una ciudad caída (castillo y casas libres).`); }
    else { const ok = Math.max(0, Math.floor(cabe)); r.pob += ok; a.refugiados += ok; a.rechazados += k - ok; r.avisos.push(`🏚 Llegan ${k} refugiados: solo caben ${ok}. Más casas o un castillo mayor acogen a más.`); }
  }
  // tensión: mucha mezcla con descontento y poca policía; baja con templos y policía
  const calma = 0.4 * c.policia + 0.3 * n(c, 'templo', 'plaza', 'taberna') + 0.3 * n(c, 'puerta_ciudad') + (c.felicidad >= 60 ? 1 : 0);
  const sube = a.ley === 'cerrada' ? 0 : diversidad(a) >= 3 && c.felicidad < 55 ? 1.2 : 0;
  a.tension = Math.max(0, Math.min(100, a.tension + (sube - calma * 0.5) * (dt / 20)));
  if (a.tension >= 80 && azar() < 0.05 * (dt / 20)) { r.avisos.push('😠 Peleas entre barrios: la tensión entre vecinos de distintos lugares se desborda. Más policía, plazas y templos la calman.'); a.tension -= 15; }
  return r;
}
/** La marca de la ciudad: a qué se dedica más. */
export function marca(c: Ent): { id: string; nombre: string; icono: string; oro: number; prod: number; ataque: number; animo: number } {
  const p: Record<string, number> = {
    militar: n(c, 'cuartel', 'torre', 'muralla', 'arsenal', 'herreria', 'campo_tiro') + c.soldados / 10,
    comerciante: n(c, 'mercado', 'puerto', 'banco', 'estacion', 'despensa'),
    sabia: n(c, 'biblioteca', 'universidad', 'academia', 'laboratorio', 'observatorio', 'escuela'),
    devota: n(c, 'templo') * 2,
    industrial: n(c, 'fabrica', 'aceria', 'latoneria', 'fundicion', 'forja', 'taller', 'cantera', 'mina'),
    jardin: n(c, 'parque', 'fuente', 'plaza', 'teatro', 'banos') ,
  };
  const [id, v] = Object.entries(p).sort((x, y) => y[1] - x[1])[0];
  const base = { id: 'ninguna', nombre: 'Aldea sin fama', icono: '🏘', oro: 0, prod: 1, ataque: 0, animo: 0 };
  if (v < 6) return base;
  const t = { militar: { nombre: 'Ciudad militar', icono: '⚔', ataque: 0.04 }, comerciante: { nombre: 'Ciudad comerciante', icono: '💰', oro: 0.04 }, sabia: { nombre: 'Ciudad sabia', icono: '📚', prod: 1.02, oro: 0.02 },
    devota: { nombre: 'Ciudad devota', icono: '⛪', animo: 4 }, industrial: { nombre: 'Ciudad industrial', icono: '🏭', prod: 1.04 }, jardin: { nombre: 'Ciudad jardín', icono: '🌳', animo: 3, oro: 0.02 } }[id]!;
  return { ...base, id, ...t };
}
export const COSTE_CEREMONIA = (era: number) => 150 * era;
export const DURACION_CEREMONIA = 5 * 60_000;
export function celebrar(a: Acogida, oro: number, era: number, ahora: number): { ok: boolean; coste: number; aviso: string } {
  const coste = COSTE_CEREMONIA(era);
  if (a.ceremoniaFin > ahora) return { ok: false, coste: 0, aviso: 'Ya hay una ceremonia en curso.' };
  if (oro < coste) return { ok: false, coste: 0, aviso: `Una ceremonia cuesta ${coste} de oro.` };
  a.ceremoniaFin = ahora + DURACION_CEREMONIA; a.ceremonias++;
  return { ok: true, coste, aviso: '👑 ¡Ceremonia real! Música, banderas y pan para todos: el pueblo está eufórico unos minutos.' };
}
export function efectos(a: Acogida, c: Ent, ahora: number, apunta?: (causa: string, v: number, ir?: string) => void) {
  const m = marca(c); let animo = 0; const s = (causa: string, v: number, ir?: string) => { animo += v; if (v) apunta?.(causa, v, ir); };
  s(`Fama: ${m.nombre.toLowerCase()}`, m.animo); s('Ceremonia real', a.ceremoniaFin > ahora ? 12 : 0); s('Peleas con los recién llegados', a.tension >= 60 ? -Math.round((a.tension - 50) / 5) : 0, 'ap:acogida');
  return { oro: m.oro + (a.ceremoniaFin > ahora ? 0.05 : 0), prod: m.prod * (1 + bonoDiversidad(a)), ataque: m.ataque, animo };
}
