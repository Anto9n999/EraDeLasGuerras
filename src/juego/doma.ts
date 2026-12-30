// v0.99.522 (U041): domar se gana. Qué pide cada bestia salvaje (nivel del Rey y casa donde meterla) y lo fuerte que es suelta. Lógica pura.
import { CASA_FAMILIA, DEFE, LEGENDARIA, RAREZAS, type Especie, type Familia } from './bestias';
import { activo, type Economia } from './economia';

/** Nivel que debe tener el Rey para domar un ejemplar común de cada especie. */
export const NIVEL_DOMA: Partial<Record<Especie, number>> = {
  raptor: 2, camaleon: 3, iguana: 4, basilisco: 4, pterodactilo: 5, varano_gigante: 5,
  triceratops: 7, estegosaurio: 8, braquiosaurio: 10, espinosaurio: 11, trex: 12,
  wyvern_cresta: 11, grifo: 12, manticora: 13, quimera: 14, hidra: 14, fenix: 15, llama_llamas: 12,
};
const NIVEL_FAMILIA: Record<Familia, number> = { lagarto: 5, dinosaurio: 9, dragon: 15, mitico: 13 };
const TOPE = 20;
/** Cada rareza por encima de la común pide un nivel más, y desde «Rara», otro. */
/** v0.99.527 (H089): la Llama no la suma: es siempre legendaria y es la llave de la Era del Éter; con la rareza pedía un Rey de nivel 19. */
export const nivelDoma = (especie: Especie, rareza = 0) => especie === 'llama_llamas' ? NIVEL_DOMA.llama_llamas! : Math.min(TOPE, (NIVEL_DOMA[especie] ?? NIVEL_FAMILIA[DEFE[especie].familia]) + rareza + (rareza >= 2 ? 1 : 0));
/** Desde esta rareza hace falta la Casa del domador. */
export const RAREZA_DOMADOR = 2;
const NOMBRE_CASA = { criadero: 'un Criadero de reptiles', establo: 'un Establo de raptores', corral: 'un Corral de dinosaurios', nido_dragones: 'un Nido de dragones', domador: 'la Casa del domador' } as const;
type Casa = keyof typeof NOMBRE_CASA;
/** Edificios que hacen falta. Los lagartos comunes caben en el Criadero; dinosaurios, dragones y míticos piden su propia casa. */
export function casasDoma(especie: Especie, rareza = 0): Casa[] {
  const f = DEFE[especie].familia, r: Casa[] = [f === 'lagarto' ? 'criadero' : CASA_FAMILIA[f]];
  if (rareza >= RAREZA_DOMADOR) r.push('domador');
  return r;
}
/** Lo que falta para domarla, o null si ya se puede. */
export function motivoNoDomar(eco: Pick<Economia, 'edificios'>, nivelRey: number, especie: string, rareza = 0): string | null {
  if (!(especie in DEFE)) return null;
  const e = especie as Especie, n = nivelDoma(e, rareza), falta: string[] = [];
  if (nivelRey < n) falta.push(`que tu Rey sea de nivel ${n} (tiene ${nivelRey})`);
  for (const c of casasDoma(e, rareza)) if (!eco.edificios.some((b) => b.tipo === c && activo(b))) falta.push(NOMBRE_CASA[c]);
  if (!falta.length) return null;
  return `Para domar esta bestia (${DEFE[e].nombre.toLowerCase()}${rareza ? `, ${RAREZAS[rareza].toLowerCase()}` : ''}) hace falta ${falta.length > 1 ? `${falta.slice(0, -1).join(', ')} y ${falta[falta.length - 1]}` : falta[0]}.`;
}

/** H089: lo que pide capturar la Llama, uno por uno, para enseñarlo ANTES de ir (en la Biblioteca, en el objetivo y junto al guía). */
export function pideLlama(eco: Pick<Economia, 'edificios'>, nivelRey: number, mascara: boolean): { ok: boolean; texto: string }[] {
  const n = nivelDoma('llama_llamas'), nom = (c: Casa) => { const t = NOMBRE_CASA[c].replace(/^(un|la) /, ''); return t[0].toUpperCase() + t.slice(1); };
  return [{ ok: mascara, texto: 'Máscara de éter' }, { ok: nivelRey >= n, texto: `Rey de nivel ${n}${nivelRey < n ? ` (tiene ${nivelRey})` : ''}` },
    ...casasDoma('llama_llamas', LEGENDARIA).map((c) => ({ ok: eco.edificios.some((b) => b.tipo === c && activo(b)), texto: nom(c) }))];
}

/** Lo que pega y aguanta de más una bestia suelta (la domada y la del ejército no lo llevan: se quedan con los números de su ficha). */
export function fuerzaSalvaje(vida: number, ataque: number): { ataque: number; vida: number } {
  if (vida < 60) return { ataque: 1.6, vida: 1.5 };
  if (vida < 150) return { ataque: 2.1, vida: 1.7 };
  return ataque >= 40 ? { ataque: 2, vida: 1.6 } : { ataque: 2.6, vida: 1.8 };
}
