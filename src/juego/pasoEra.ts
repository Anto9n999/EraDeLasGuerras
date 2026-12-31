// v0.99.502 (H081): el paso a la era siguiente. Dice si ya se puede, si solo queda juntar recursos o qué falta, para que «Qué hago ahora»
// lo ponga lo primero y el castillo lleve al sitio donde se hace. Lógica pura (sin DOM).
import * as E from './economia';

export interface PasoEra {
  /** la era a la que se pasa y su nombre */ era: number; nombre: string;
  /** lista: ya se puede · recursos: solo falta juntarlos · falta: aún hay algo que construir o mejorar */ estado: 'lista' | 'recursos' | 'falta';
  /** lo que pide, uno por uno; `rec`, los recursos que faltan */ pide: { ok: boolean; texto: string; /** el servicio que es */ ed?: E.TipoEd; /** es un recurso */ r?: boolean }[]; rec: [E.Recurso, number][];
  /** la Biblioteca (o la Plaza, en la Tribal) donde se hace; null si no está hecha */ sitio: number | null; lugar: 'plaza' | 'biblioteca';
}
/** Dónde se pasa de era. En la Tribal, la Plaza. */
export function sitioEra(e: E.Economia): { sitio: number | null; lugar: 'plaza' | 'biblioteca' } {
  const de = (t: E.TipoEd) => e.edificios.find((b) => b.tipo === t && E.activo(b)), p = E.eraDe(e) === 1 ? de('plaza') : undefined, b = de('biblioteca');
  return { sitio: (p ?? b)?.id ?? null, lugar: E.eraDe(e) === 1 && (p || !b) ? 'plaza' : 'biblioteca' };
}
/** `llama`: lo que pide capturar la Llama (doma.ts, `pideLlama`), para verlo antes de ir a por ella (H089) */
export function pasoEra(e: E.Economia, ciudad: E.Ciudad, llama: { ok: boolean; texto: string }[] = []): PasoEra | null {
  const n = E.eraDe(e), sig = E.ERAS[n]; if (!sig) return null;
  const s = sitioEra(e), q = sig.requiere, no = E.motivoNoEra(e, ciudad), mayus = (t: string) => t[0].toUpperCase() + t.slice(1);
  const rec = (Object.entries(sig.coste) as [E.Recurso, number][]).filter(([r, v]) => (e.rec[r] ?? 0) < v).map(([r, v]): [E.Recurso, number] => [r, Math.ceil(v - (e.rec[r] ?? 0))]);
  const pide: PasoEra['pide'] = [
    { ok: ciudad.nivel >= sig.castillo, texto: `Castillo nivel ${sig.castillo}${ciudad.nivel < sig.castillo ? ` (tienes ${ciudad.nivel})` : ''}` },
    { ok: s.sitio !== null, texto: mayus(E.DEF[s.lugar].nombre.toLowerCase()), ed: s.lugar }, // H121: con su «se abre con N vecinos más»
    ...(q && q !== s.lugar ? [{ ok: e.edificios.some((b) => b.tipo === q && E.activo(b)), texto: mayus(E.DEF[q].nombre.toLowerCase()), ed: q }] : []),
    ...E.SERVICIOS_ERA[n].filter((t) => t !== q).map((t) => ({ ok: E.tieneServicio(e, t), texto: E.DEF[t].nombre, ed: t })),
    ...(n === 4 ? [{ ok: e.llamaLlamas !== false, texto: 'Llama de llamas en el establo' }, ...(e.llamaLlamas === false ? llama.map((q) => ({ ok: q.ok, texto: `Para la Llama: ${q.texto[0].toLowerCase() + q.texto.slice(1)}` })) : [])] : []),
    ...(Object.entries(sig.coste) as [E.Recurso, number][]).map(([r, v]) => ({ ok: (e.rec[r] ?? 0) >= v, r: true, texto: `${v.toLocaleString('es-ES')} de ${E.NOMBRE_RECURSO[r].toLowerCase()}${(e.rec[r] ?? 0) < v ? ` (tienes ${Math.floor(e.rec[r] ?? 0).toLocaleString('es-ES')})` : ''}` })),
  ];
  return { era: n + 1, nombre: sig.nombre, estado: !no ? 'lista' : no === 'Te faltan recursos.' ? 'recursos' : 'falta', pide, rec, ...s };
}
/** v0.99.531 (H081): ¿toca anunciar que ya se puede pasar? Una sola vez por era: lo apunta en la partida. */
export function porAnunciar(e: E.Economia, p: PasoEra | null): boolean { if (p?.estado !== 'lista' || (e.eraAvisada ?? 0) >= p.era) return false; e.eraAvisada = p.era; return true; }
/** ¿Está cerca de pasar? (para enseñar lo que pide sin adelantarlo demasiado): le queda un nivel de castillo o menos. */
export const cercaDeEra = (e: E.Economia, ciudad: E.Ciudad) => { const sig = E.ERAS[E.eraDe(e)]; return !!sig && ciudad.nivel >= sig.castillo - 1; };
