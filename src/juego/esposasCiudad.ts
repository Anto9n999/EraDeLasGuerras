/** v0.99.505 (pedido del usuario): LAS ESPOSAS DEL REY EN LA CIUDAD. La casa de todas es el castillo.
 *  - Las que tenían oficio (campesina, mercader, veterana, sabia, ingeniera…) siguen yendo a trabajar en horas de trabajo y vuelven al castillo.
 *  - Las princesas y las nobles se quedan en el castillo y de vez en cuando salen a dar un paseo.
 *  - De noche, con alarma o de luto, dentro. Andan por donde anda todo el mundo (andar.ts). No se guarda: se rehace al entrar.
 *  Lógica pura (sin DOM). */
import * as AN from './andar';
import * as HU from './huella';
import type { Edificio, TipoEd } from './economia';
import type { Fase } from './vida';
import type { Pisable } from './ruta';
import type { Consorte } from './harem';

interface Punto { x: number; y: number }
/** dónde trabaja cada una (por orden de preferencia); la que no está aquí es de palacio */
export const TRABAJA: Record<string, TipoEd[]> = {
  'c:pueblo': ['granja', 'ganaderia', 'telar', 'mercado'], 'c:mercader': ['mercado', 'gremio', 'almacen'], 'c:veterano': ['academia', 'cuartel'], 'c:sabia': ['biblioteca', 'universidad', 'escuela'],
  'h:escudo': ['cuartel', 'torre'], 'h:vapor': ['taller', 'herreria'], 'h:jade': ['templo', 'capilla'], 'h:sal': ['faro_costa', 'puerto'], 'h:ceniza': ['herreria', 'fundicion'],
  'h:laton': ['taller', 'herreria'], 'h:eter': ['laboratorio', 'biblioteca', 'universidad'], 'h:tormenta': ['puerto', 'astillero'], 'h:legion': ['cuartel', 'academia'],
};
export const PASEOS: TipoEd[] = ['plaza', 'parque', 'fuente', 'mercado', 'templo', 'teatro', 'estatua', 'monumento'];
export const dePalacio = (c: Pick<Consorte, 'clave' | 'madre'>) => !!c.madre || !TRABAJA[c.clave];

export interface Dama extends AN.Andante {
  clave: string; nombre: string; titulo: string; reina: boolean; palacio: boolean;
  estado: 'castillo' | 'anda' | 'trabaja' | 'pasea';
  /** segundos que le quedan en el castillo o en el sitio del paseo */ t: number;
  /** a dónde va o dónde está: la casilla de llegada y qué va a hacer */ meta?: Punto & { ed?: number; que: 'trabaja' | 'pasea' | 'castillo' };
}
export interface Ctx { eds: Edificio[]; /** la puerta del castillo */ puerta: Punto; fase: Fase; alarma: boolean; pisable: Pisable; azar: () => number }

const abierto = (b: Edificio) => b.obra <= 0 && b.colonia === undefined;
const lejos = (b: Edificio, p: Punto) => Math.hypot(b.x + 1 - p.x, b.y + 1 - p.y);
/** su edificio: el primero de su oficio que haya, el más cercano al castillo */
export function puestoDe(clave: string, eds: Edificio[], puerta: Punto): Edificio | null {
  for (const t of TRABAJA[clave] ?? []) { const l = eds.filter((b) => b.tipo === t && abierto(b)).sort((a, b) => lejos(a, puerta) - lejos(b, puerta)); if (l[0]) return l[0]; }
  return null;
}
const enPuerta = (b: Edificio, dx: number): Punto => { const p = HU.puertaPunto(b, 0.1); return { x: p.x + dx, y: p.y + 0.1 }; };
/** Pone al día quiénes son (bodas, nueva Reina, Reina Madre); las que ya estaban siguen donde iban. */
export function alinear(damas: Dama[], esposas: readonly Consorte[], puerta: Punto): Dama[] {
  return esposas.map((c, i) => {
    const d = damas.find((q) => q.clave === c.clave) ?? { clave: c.clave, x: puerta.x, y: puerta.y, estado: 'castillo' as const, t: 6 + i * 9, nombre: '', titulo: '', reina: false, palacio: true };
    return Object.assign(d, { nombre: c.nombre, titulo: c.madre ? 'Reina Madre' : c.reina ? 'Reina' : c.titulo, reina: c.reina, palacio: dePalacio(c) });
  });
}
/** Un paso de reloj. `luto`: las que no salen. */
export function actualizar(damas: Dama[], dt: number, c: Ctx, luto: (clave: string) => boolean = () => false): void {
  for (const d of damas) {
    d.t -= dt;
    const dentro = c.alarma || c.fase === 'sueno' || luto(d.clave), pt = d.palacio || c.fase !== 'trabajo' ? null : puestoDe(d.clave, c.eds, c.puerta);
    const va = (m: NonNullable<Dama['meta']>) => { d.meta = m; d.ruta = undefined; d.estado = 'anda'; };
    if (dentro) { if (d.estado !== 'castillo' && d.meta?.que !== 'castillo') va({ ...c.puerta, que: 'castillo' }); }
    else if (pt) { if (d.meta?.ed !== pt.id || d.meta.que !== 'trabaja') { if (d.estado !== 'castillo' || d.t <= 0) va({ ...enPuerta(pt, 0.5), ed: pt.id, que: 'trabaja' }); } }
    else if (d.meta?.que === 'trabaja') va({ ...c.puerta, que: 'castillo' }); // acabó la jornada (o ya no está su edificio)
    else if (d.estado === 'castillo' && d.t <= 0) { // de paseo a un sitio bonito que no quede lejos
      const l = c.eds.filter((b) => PASEOS.includes(b.tipo) && abierto(b) && lejos(b, c.puerta) < 40), b = l[Math.floor(c.azar() * l.length)];
      va(b ? { ...enPuerta(b, c.azar() * 1.2 - 0.6), ed: b.id, que: 'pasea' } : { x: c.puerta.x + c.azar() * 6 - 3, y: c.puerta.y + 1 + c.azar() * 2, que: 'pasea' });
    } else if (d.estado === 'pasea' && d.t <= 0) va({ ...c.puerta, que: 'castillo' });
    if (d.estado !== 'anda' || !d.meta) continue;
    const m = d.meta;
    if (Math.hypot(d.x - m.x, d.y - m.y) >= 0.15) {
      if (!d.ruta) { const r = AN.rumbo(d, m.x, m.y, c.pisable); if (r === 'espera') continue; if (r === 'no') { Object.assign(d, { x: c.puerta.x, y: c.puerta.y, estado: 'castillo', meta: undefined, ruta: undefined, t: 30 }); continue; } } // sin camino: se queda en casa
      if (!AN.avanzar(d, (dentro ? 1.6 : 1.05) * dt)) continue;
    }
    d.x = m.x; d.y = m.y; d.ruta = undefined;
    if (m.que === 'castillo') { d.estado = 'castillo'; d.meta = undefined; d.t = d.palacio ? 40 + c.azar() * 60 : 12 + c.azar() * 40; }
    else { d.estado = m.que; d.t = m.que === 'pasea' ? 8 + c.azar() * 14 : 0; }
  }
}
/** lo que está haciendo, para su cartel */
export function queHace(d: Dama, nombreEd: (id: number) => string | null): string {
  const n = d.meta?.ed === undefined ? null : nombreEd(d.meta.ed);
  if (d.estado === 'castillo') return 'está en el castillo';
  if (d.meta?.que === 'castillo') return 'vuelve al castillo';
  if (d.meta?.que === 'trabaja') return d.estado === 'trabaja' ? `trabajando${n ? ` (${n})` : ''}` : `va a trabajar${n ? ` (${n})` : ''}`;
  return `de paseo${n ? ` (${n})` : ''}`;
}
export const FRASES: Record<'palacio' | 'oficio', string[]> = {
  palacio: ['Necesitaba salir un rato: en el castillo todo son reverencias.', 'Qué bonita está la ciudad desde aquí.', 'Voy a dar una vuelta y vuelvo al castillo.', 'La gente me saluda por mi nombre. Me gusta.'],
  oficio: ['Vivo en el castillo, pero mi oficio no lo dejo.', 'Me casé contigo, no con el trono: hay faena.', 'Aquí me tratan como a una más, y así lo quiero.', 'Al acabar la jornada nos vemos en el castillo.'],
};
