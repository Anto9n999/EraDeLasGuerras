/** v0.99.31: medallas de ciudad. Metas de gestión (población, mansiones, ánimo, techo para todos, luz,
 *  distritos, transporte, barrios completos…) que dan una mejora pequeña MIENTRAS se cumplen (v0.99.37). */
import { coma } from './numeros';
import type { TipoEd } from './economia';

/** Foto de la ciudad que hace main.ts cada segundo. */
export interface Foto {
  pob: number; mansiones: number; sinTecho: number; animo: number; sinComida: boolean; luz: number; casas: number;
  distritos: number; lineas: number; edificios: number; torres: number; tiene: (t: TipoEd) => boolean;
}
export interface Bono { oro?: number; prod?: number; comida?: number; animo?: number; ataque?: number }
type Cond = { t: 'ya'; f: (x: Foto) => boolean } | { t: 'dia'; racha: 'techo' | 'feliz' | 'comida'; f: (x: Foto) => boolean; dias: number };
export interface DefMedalla { nombre: string; icono: string; desc: string; bono: Bono; c: Cond }
const ya = (f: (x: Foto) => boolean): Cond => ({ t: 'ya', f });
const todos = (x: Foto, ts: TipoEd[]) => ts.every((t) => x.tiene(t));
export const MEDALLAS: Record<string, DefMedalla> = {
  aldea: { icono: '🏘', nombre: 'Treinta vecinos', desc: '30 vecinos', bono: { oro: 0.02 }, c: ya((x) => x.pob >= 30) },
  villa: { icono: '🏙', nombre: 'Cien vecinos', desc: '100 vecinos', bono: { oro: 0.03 }, c: ya((x) => x.pob >= 100) },
  ciudad: { icono: '🌆', nombre: 'Doscientos cincuenta vecinos', desc: '250 vecinos', bono: { oro: 0.05 }, c: ya((x) => x.pob >= 250) },
  capital: { icono: '👑', nombre: 'Quinientos vecinos', desc: '500 vecinos', bono: { oro: 0.05, animo: 3 }, c: ya((x) => x.pob >= 500) },
  mansiones: { icono: '🏛', nombre: 'Barrio noble', desc: '10 casas convertidas en mansión', bono: { animo: 3, oro: 0.03 }, c: ya((x) => x.mansiones >= 10) },
  techo: { icono: '🛏', nombre: 'Un techo para todos', desc: 'Un día entero sin nadie sin techo (con 20 vecinos o más)', bono: { animo: 3 }, c: { t: 'dia', racha: 'techo', f: (x) => x.pob >= 20 && x.sinTecho === 0, dias: 1 } },
  feliz: { icono: '😊', nombre: 'Reino feliz', desc: 'Un día entero con el ánimo al 85 % o más', bono: { prod: 0.05 }, c: { t: 'dia', racha: 'feliz', f: (x) => x.pob >= 15 && x.animo >= 85, dias: 1 } },
  despensa: { icono: '🥖', nombre: 'Despensa llena', desc: '3 días seguidos sin quedarte sin comida (con 20 vecinos o más)', bono: { comida: 0.05 }, c: { t: 'dia', racha: 'comida', f: (x) => x.pob >= 20 && !x.sinComida, dias: 3 } },
  luz: { icono: '💡', nombre: 'Ciudad de la luz', desc: 'El 90 % de las casas iluminadas (con 15 casas o más)', bono: { animo: 2 }, c: ya((x) => x.casas >= 15 && x.luz >= 0.9) },
  distritos: { icono: '🗺', nombre: 'Urbanista', desc: '3 distritos con sus normas', bono: { prod: 0.03 }, c: ya((x) => x.distritos >= 3) },
  lineas: { icono: '🚋', nombre: 'Red de transporte', desc: '2 líneas de transporte', bono: { prod: 0.03 }, c: ya((x) => x.lineas >= 2) },
  ocio: { icono: '🎭', nombre: 'Ciudad del ocio', desc: 'Plaza, taberna, teatro, parque y baños', bono: { animo: 4 }, c: ya((x) => todos(x, ['plaza', 'taberna', 'teatro', 'parque', 'banos'])) },
  monumentos: { icono: '⛲', nombre: 'Ciudad monumental', desc: 'Estatua, fuente, templo y observatorio', bono: { animo: 3, oro: 0.02 }, c: ya((x) => todos(x, ['estatua', 'fuente', 'templo', 'observatorio'])) },
  comercio: { icono: '⚖', nombre: 'Plaza de comercio', desc: 'Mercado, puerto, banco y gremio', bono: { oro: 0.05 }, c: ya((x) => todos(x, ['mercado', 'puerto', 'banco', 'gremio'])) },
  industria: { icono: '🏭', nombre: 'Corazón industrial', desc: 'Fábrica, fundición, latonería y acería', bono: { prod: 0.05 }, c: ya((x) => todos(x, ['fabrica', 'fundicion', 'latoneria', 'aceria'])) },
  saber: { icono: '📚', nombre: 'Ciudad del saber', desc: 'Biblioteca, academia, universidad y laboratorio', bono: { prod: 0.03, oro: 0.02 }, c: ya((x) => todos(x, ['biblioteca', 'academia', 'universidad', 'laboratorio'])) },
  servicios: { icono: '🚒', nombre: 'Servicios públicos', desc: 'Bomberos, comisaría, hospital y cuerpo de guardia', bono: { animo: 3 }, c: ya((x) => todos(x, ['bomberos', 'comisaria', 'hospital', 'cuerpo_guardia'])) },
  baluarte: { icono: '🏰', nombre: 'Baluarte', desc: '12 torres, ballestas, cañones o torres tesla', bono: { ataque: 0.05 }, c: ya((x) => x.torres >= 12) },
  cien: { icono: '🧱', nombre: 'Cien edificios', desc: '100 edificios terminados', bono: { oro: 0.03 }, c: ya((x) => x.edificios >= 100) },
};
export const ORDEN_MEDALLAS = Object.keys(MEDALLAS);
export const DIA_S = 24 * 60; // un día del juego en segundos
/** `tiene` = medallas en vigor AHORA (v0.99.37: solo dan su mejora mientras se cumplen); `ganadas` = alguna vez. */
export interface EstadoMedallas { tiene: string[]; ganadas: string[]; rachas: { techo: number; feliz: number; comida: number }; fuera: Record<string, number> }
export const nuevo = (): EstadoMedallas => ({ tiene: [], ganadas: [], rachas: { techo: 0, feliz: 0, comida: 0 }, fuera: {} });
export const normalizar = (e?: Partial<EstadoMedallas>): EstadoMedallas => {
  const tiene = (e?.tiene ?? []).filter((m) => m in MEDALLAS);
  return { tiene, ganadas: [...new Set([...(e?.ganadas ?? []), ...tiene])].filter((m) => m in MEDALLAS), rachas: { techo: 0, feliz: 0, comida: 0, ...(e?.rachas ?? {}) }, fuera: { ...(e?.fuera ?? {}) } };
};
/** Margen (s) antes de perder una medalla «de momento» al dejar de cumplirla: evita que parpadee (p. ej. 100 ↔ 99 vecinos). */
export const MARGEN_S = 30;
export interface Cambios { nuevas: string[]; recuperadas: string[]; perdidas: string[] }
/** Avanza las rachas `dt` segundos: gana, recupera o pierde medallas según se cumplan o no. */
export function tick(e: EstadoMedallas, x: Foto, dt: number): Cambios {
  const r: Cambios = { nuevas: [], recuperadas: [], perdidas: [] };
  const rs = new Set<string>();
  for (const id of ORDEN_MEDALLAS) {
    const d = MEDALLAS[id];
    if (d.c.t === 'dia' && !rs.has(d.c.racha)) { rs.add(d.c.racha); e.rachas[d.c.racha] = d.c.f(x) ? e.rachas[d.c.racha] + dt : 0; }
    const ok = d.c.t === 'ya' ? d.c.f(x) : e.rachas[d.c.racha] >= d.c.dias * DIA_S;
    const en = e.tiene.includes(id);
    if (ok) {
      delete e.fuera[id];
      if (!en) { e.tiene.push(id); if (e.ganadas.includes(id)) r.recuperadas.push(id); else { e.ganadas.push(id); r.nuevas.push(id); } }
    } else if (en) {
      // las de racha se pierden al romperla; las demás tras un pequeño margen
      const t = d.c.t === 'dia' ? MARGEN_S : (e.fuera[id] ?? 0) + dt;
      if (t >= MARGEN_S) { e.tiene = e.tiene.filter((m) => m !== id); delete e.fuera[id]; r.perdidas.push(id); } else e.fuera[id] = t;
    }
  }
  return r;
}
/** Progreso 0-1 de las medallas por días (para el panel). */
export const progresoDia = (e: EstadoMedallas, id: string) => { const d = MEDALLAS[id]; return d.c.t === 'dia' ? Math.min(1, e.rachas[d.c.racha] / (d.c.dias * DIA_S)) : 0; };
export function bonos(e: EstadoMedallas): Required<Bono> {
  const s = { oro: 0, prod: 0, comida: 0, animo: 0, ataque: 0 };
  for (const id of e.tiene) for (const [k, v] of Object.entries(MEDALLAS[id].bono) as [keyof Bono, number][]) s[k] += v;
  return s;
}
export function textoBono(b: Bono): string {
  const t: string[] = [];
  if (b.oro) t.push(`+${Math.round(b.oro * 100)} % oro`); if (b.prod) t.push(`+${Math.round(b.prod * 100)} % producción`);
  if (b.comida) t.push(`+${Math.round(b.comida * 100)} % comida`); if (b.ataque) t.push(`+${Math.round(b.ataque * 100)} % ataque`);
  if (b.animo) t.push(`+${coma(b.animo)} ánimo`);
  return t.join(' · ');
}
