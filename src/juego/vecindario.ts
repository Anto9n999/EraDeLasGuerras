// v0.99.2 — VECINOS CON NOMBRE Y PENSAMIENTOS. Cada persona que anda por la ciudad tiene nombre (siempre el mismo para
// el mismo vecino) y piensa en voz alta lo que le pasa DE VERDAD: le falta agua en casa, hay humo, tiene hambre, hace
// frío, está contento con su casa nueva… Los bocadillos son la forma más rápida de que el jugador sepa qué falla.
// Lógica pura (sin DOM).
import type { Necesidad } from './confort';

const NOMBRES = ['Aldo', 'Berta', 'Ciro', 'Dalia', 'Elio', 'Fermina', 'Gael', 'Hilda', 'Íñigo', 'Jimena', 'Lope', 'Mencía', 'Nuño', 'Oria', 'Pelayo', 'Quiteria',
  'Rodrigo', 'Sancha', 'Tello', 'Urraca', 'Vela', 'Ximena', 'Yago', 'Zoila', 'Bermudo', 'Elvira', 'Fruela', 'Goda', 'Munio', 'Toda', 'Oveco', 'Leodegunda'];
const APODOS: [string, string][] = [['el Paciente', 'la Paciente'], ['el Risueño', 'la Risueña'], ['el Callado', 'la Callada'], ['el Madrugador', 'la Madrugadora'],
  ['el Tozudo', 'la Tozuda'], ['el Listo', 'la Lista'], ['el Tuerto', 'la Tuerta'], ['el Valiente', 'la Valiente'], ['el Glotón', 'la Glotona'], ['el Cantor', 'la Cantora'],
  ['el Escamado', 'la Escamada'], ['el de las Iguanas', 'la de las Iguanas'], ['el Manitas', 'la Manitas'], ['el Rápido', 'la Rápida'], ['el Despistado', 'la Despistada'],
  ['el Fuerte', 'la Fuerte'], ['el del Vapor', 'la del Vapor'], ['el Soñador', 'la Soñadora']];
const azar = (n: number, k: number) => { let h = Math.imul(n ^ 0x9e3779b9, 2654435761) ^ k; h = Math.imul(h ^ (h >>> 15), 2246822507); return ((h ^ (h >>> 13)) >>> 0); };
const ES_ELLA = NOMBRES.map((n) => /a$/.test(n) && n !== 'Vela' && n !== 'Fruela');
export const esElla = (id: number) => ES_ELLA[azar(id, 1) % NOMBRES.length];
/** v0.99.383: qué clase de dibujo (sprites.ts, CLASE_HAB) le toca a cada vecino, según su nombre, su edad, la era y dónde trabaja. */
export function claseVecino(id: number, era: number, campo = false, nino = false): number {
  const q = azar(id, 7) % 100, ella = esElla(id);
  if (nino) return ella ? (q < 50 ? 6 : 3) : q < 70 ? 0 : 8;
  if (ella) { // 3 melena, 4 moño y delantal, 5 pañuelo, 6 trenzas, 11 sombrero de dama
    if (campo) return q < 60 ? 5 : q < 80 ? 6 : 4;
    if (era >= 3 && q < 25) return 11;
    return q < 50 ? 3 : q < 72 ? 4 : q < 86 ? 6 : 5;
  }
  if (azar(id, 3) % 3 === 2 && q < 70) return 9; // mayor: barba blanca
  if (campo) return q < 65 ? 1 : 0;
  if (era >= 4 && q < 22) return 10; // chistera
  if (era >= 3 && q < 55) return 8; // boina de obrero
  return q < 72 ? 0 : q < 86 ? 7 : era <= 2 ? 2 : 0;
}
/** Nombre de un vecino (determinista por su número). */
export function nombre(id: number): string {
  const n = NOMBRES[azar(id, 1) % NOMBRES.length];
  const fem = esElla(id), ap = APODOS[azar(id, 2) % APODOS.length][fem ? 1 : 0];
  return `${n} ${ap}`;
}
export const EDAD = ['niño', 'joven', 'adulto', 'mayor'] as const;
export const edadDe = (id: number, nino?: boolean) => (nino ? (esElla(id) ? 'niña' : 'niño') : EDAD[1 + (azar(id, 3) % 3)]);

export interface Contexto {
  faltan: Necesidad[]; // necesidades que su casa NO tiene cerca
  categoria: string; // Choza…Mansión
  felicidad: number; hambre: boolean; frio: boolean; humo: number; horda: boolean; parado: boolean;
  fiesta: boolean; oficio?: string; trabajoBueno?: boolean;
}
export interface Pensamiento { icono: string; texto: string; malo: boolean }
const NEC: Record<Necesidad, Pensamiento> = {
  agua: { icono: '💧', texto: 'Tengo que andar mucho para coger agua. Ojalá hubiera una fuente cerca.', malo: true },
  comida: { icono: '🧺', texto: 'No hay dónde comprar comida cerca de casa: un mercado o una despensa.', malo: true },
  fe: { icono: '🙏', texto: 'Echo de menos un templo en el barrio.', malo: true },
  ocio: { icono: '🍺', texto: 'Aquí no hay nada que hacer después del trabajo. ¿Una taberna? ¿Una plaza?', malo: true },
  educacion: { icono: '📚', texto: 'Mis hijos no tienen escuela cerca. ¡Quiero que aprendan a leer!', malo: true },
};
/** Lo que piensa un vecino ahora. `r` (0..1) elige entre varias cosas que le preocupan. */
export function pensar(c: Contexto, r: number): Pensamiento {
  const malos: Pensamiento[] = [];
  if (c.hambre) malos.push({ icono: '🍞', texto: '¡Tengo hambre! En el almacén no queda comida.', malo: true });
  if (c.horda) malos.push({ icono: '😱', texto: '¡Vienen los saurios! Que el Rey nos proteja.', malo: true });
  if (c.frio) malos.push({ icono: '🥶', texto: 'Qué frío… no queda leña para la chimenea.', malo: true });
  if (c.humo >= 8) malos.push({ icono: '🔥', texto: 'Este humo de las forjas no me deja respirar.', malo: true });
  if (c.parado) malos.push({ icono: '🔨', texto: 'Busco trabajo. ¿Nadie necesita manos?', malo: true });
  for (const n of c.faltan) malos.push(NEC[n]);
  if (c.felicidad < 35) malos.push({ icono: '😠', texto: 'Esta ciudad va de mal en peor.', malo: true });
  // las urgencias (hambre, horda, frío) siempre primero; si no, una de las demás
  if (malos.length && (c.hambre || c.horda || c.frio || r < 0.75)) return malos[c.hambre || c.horda || c.frio ? 0 : Math.floor(r * malos.length) % malos.length];
  const buenos: Pensamiento[] = [
    { icono: '😊', texto: c.categoria === 'Mansión' ? '¡Vivo en una mansión! Quién me lo iba a decir.' : `Me gusta mi ${c.categoria.toLowerCase()}.`, malo: false },
    { icono: '😊', texto: 'Hoy es un buen día.', malo: false },
  ];
  if (c.fiesta) buenos.push({ icono: '🎉', texto: '¡Fiesta en la plaza!', malo: false });
  if (c.felicidad >= 80) buenos.push({ icono: '👑', texto: '¡Larga vida al Rey!', malo: false });
  if (c.trabajoBueno) buenos.push({ icono: '💪', texto: `Me gusta mi trabajo${c.oficio ? ` de ${c.oficio}` : ''}.`, malo: false });
  return buenos[Math.floor(r * buenos.length) % buenos.length];
}
