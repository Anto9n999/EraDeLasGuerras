/** v0.99.114: PUEBLOS NEUTRALES. Aldeas libres de la comarca que no son de ningún imperio. Los bandidos las asaltan:
 *  puedes AYUDARLAS (comida y madera → más lealtad y vecinos), PROTEGERLAS (pagar guardia unos minutos: rechaza a los
 *  bandidos) o ANEXIONARLAS como colonia tributaria cuando confían en ti. Si las dejas solas pierden lealtad y vecinos,
 *  y acaban abandonadas (vuelven más tarde). Todo se evita con previsión. Lógica pura. */
export interface Aldea { id: number; nombre: string; pob: number; lealtad: number; guardia: number; anexada: boolean; raid: number; abandonada: number; saqueos: number }
export interface Neutrales { aldeas: Aldea[]; visibles: number }
const NOMBRES = ['Valle Quieto', 'Puente de Mimbre', 'Colina del Pastor', 'Vado de las Garzas', 'Hoyo Salado'];
export const MIN_POB = 25, POR_ALDEA = 40; // con 25 vecinos se descubre la primera; cada 40 más, otra
export const AYUDA = { comida: 40, madera: 30 }, GUARDIA = { oro: 60, seg: 420 }, ANEXION = { oro: 150, piedra: 80, comida: 50, lealtad: 70 };
export const RAID_MIN = 360, RAID_MAX = 540, ABANDONO_T = 900;
export const nuevoNeutrales = (): Neutrales => ({ aldeas: NOMBRES.map((nombre, id) => ({ id, nombre, pob: 8 + id * 2, lealtad: 20, guardia: 0, anexada: false, raid: RAID_MIN + id * 60, abandonada: 0, saqueos: 0 })), visibles: 0 });
export function normalizarNeutrales(x?: Partial<Neutrales>): Neutrales {
  const b = nuevoNeutrales();
  return { visibles: x?.visibles ?? 0, aldeas: b.aldeas.map((a, i) => ({ ...a, ...(x?.aldeas?.[i] ?? {}) })) };
}
export const visibles = (poblacion: number) => poblacion < MIN_POB ? 0 : Math.min(NOMBRES.length, 1 + Math.floor((poblacion - MIN_POB) / POR_ALDEA));
/** Tributo por minuto de una aldea anexada (si no confía en ti, da menos). */
export const tributo = (a: Aldea) => a.anexada ? { oro: a.pob * 0.35 * (a.lealtad >= 40 ? 1 : 0.4), comida: a.pob * 0.2 * (a.lealtad >= 40 ? 1 : 0.4) } : { oro: 0, comida: 0 };
export const fuerzaBandidos = (a: Aldea) => 3 + Math.floor(a.pob / 6) + a.saqueos;
export interface Resultado { avisos: { texto: string; tipo: 'bien' | 'mal' }[]; oro: number; comida: number }
export function tick(s: Neutrales, poblacion: number, dt: number, rnd: () => number = Math.random): Resultado {
  const r: Resultado = { avisos: [], oro: 0, comida: 0 };
  s.visibles = Math.max(s.visibles, visibles(poblacion));
  for (const a of s.aldeas.slice(0, s.visibles)) {
    if (a.abandonada > 0) { a.abandonada -= dt; if (a.abandonada <= 0) { a.abandonada = 0; a.pob = 6; a.lealtad = 15; a.saqueos = 0; r.avisos.push({ texto: `🏘 Vuelven colonos a ${a.nombre}.`, tipo: 'bien' }); } continue; }
    if (a.guardia > 0) a.guardia = Math.max(0, a.guardia - dt);
    const t = tributo(a); r.oro += (t.oro * dt) / 60; r.comida += (t.comida * dt) / 60;
    a.raid -= dt;
    if (a.raid > 0) continue;
    a.raid = RAID_MIN + rnd() * (RAID_MAX - RAID_MIN);
    if (a.guardia > 0) { a.lealtad = Math.min(100, a.lealtad + 4); r.avisos.push({ texto: `🛡 Tu guardia rechazó a los bandidos en ${a.nombre}.`, tipo: 'bien' }); continue; }
    a.saqueos++; a.lealtad = Math.max(0, a.lealtad - 12); a.pob = Math.max(2, a.pob - 2);
    if (a.anexada) r.oro -= Math.min(30, a.pob * 3);
    r.avisos.push({ texto: `🏴 Bandidos asaltan ${a.nombre}${a.anexada ? ' (tu colonia)' : ''}: pierden lealtad y vecinos. Paga una guardia.`, tipo: 'mal' });
    if (a.lealtad <= 0 || (a.anexada && a.lealtad < 25)) { a.abandonada = ABANDONO_T; a.anexada = false; a.guardia = 0; r.avisos.push({ texto: `💨 ${a.nombre} queda abandonada.`, tipo: 'mal' }); }
  }
  return r;
}
export type Rec = { comida: number; madera: number; piedra: number; oro: number };
export interface Acc { ok: boolean; coste?: Partial<Rec>; aviso: string }
const falta = (rec: Rec, c: Partial<Rec>) => (Object.keys(c) as (keyof Rec)[]).some((k) => rec[k] < (c[k] ?? 0));
export function ayudar(a: Aldea, rec: Rec): Acc {
  if (a.abandonada > 0) return { ok: false, aviso: 'Está abandonada.' };
  if (falta(rec, AYUDA)) return { ok: false, aviso: `Necesitas ${AYUDA.comida} comida y ${AYUDA.madera} madera.` };
  a.lealtad = Math.min(100, a.lealtad + 15); a.pob += 2;
  return { ok: true, coste: AYUDA, aviso: `Ayudas a ${a.nombre}: +15 lealtad y 2 vecinos más.` };
}
export function proteger(a: Aldea, rec: Rec): Acc {
  if (a.abandonada > 0) return { ok: false, aviso: 'Está abandonada.' };
  if (falta(rec, { oro: GUARDIA.oro })) return { ok: false, aviso: `La guardia cuesta ${GUARDIA.oro} de oro.` };
  a.guardia = GUARDIA.seg; a.lealtad = Math.min(100, a.lealtad + 3);
  return { ok: true, coste: { oro: GUARDIA.oro }, aviso: `Guardia pagada en ${a.nombre} (${GUARDIA.seg / 60} min).` };
}
export function anexionar(a: Aldea, rec: Rec): Acc {
  if (a.anexada) return { ok: false, aviso: 'Ya es tuya.' };
  if (a.abandonada > 0) return { ok: false, aviso: 'Está abandonada.' };
  if (a.lealtad < ANEXION.lealtad) return { ok: false, aviso: `Aún no confían en ti (lealtad ${Math.round(a.lealtad)}/${ANEXION.lealtad}). Ayúdalos y protégelos.` };
  const c = { oro: ANEXION.oro, piedra: ANEXION.piedra, comida: ANEXION.comida };
  if (falta(rec, c)) return { ok: false, aviso: `Anexionar cuesta ${c.oro} oro, ${c.piedra} piedra y ${c.comida} comida.` };
  a.anexada = true; a.lealtad = 60;
  return { ok: true, coste: c, aviso: `${a.nombre} es ahora tu colonia tributaria.` };
}
