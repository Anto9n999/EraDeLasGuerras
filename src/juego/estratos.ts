// v0.99.368: las tres clases sociales. Cada casa pertenece a una según su categoría (confort.ts): chozas, casas
// humildes y bloques de pisos son de TRABAJADORES; las casas normales, de la CLASE MEDIA; las acomodadas y las mansiones,
// de los RICOS. Cada clase tiene su propio ánimo, que sube o baja por cosas distintas, y si se enfada lo nota la ciudad:
// los ricos pagan menos, la clase media protesta y los trabajadores van a la huelga.

export type Estrato = 'ricos' | 'media' | 'obreros';
export const ESTRATOS: Estrato[] = ['ricos', 'media', 'obreros'];
export const NOMBRE: Record<Estrato, string> = { ricos: 'Ricos', media: 'Clase media', obreros: 'Trabajadores' };

/** Lo que pesa en el ánimo de cada clase (todo ya calculado fuera: este módulo es puro). */
export interface Foto {
  felicidad: number; // ánimo general de la ciudad (0-100)
  lujos: number; // cuántos de vino, seda y joyas hay en el almacén (0-3)
  conciencia: number; // -100..100
  paro: number; // fracción de vecinos sin trabajo (0-1)
  hambre: boolean;
  infantil: boolean;
  esclavos: number;
  servicios: number; // fracción media de casas bien atendidas por bomberos, guardia y sanidad (0-1)
  presuMedio: number; // presupuesto medio de los servicios (0,5-1,5)
  vocacion: string | null;
  mansiones: number;
}
export interface Causa { texto: string; valor: number }

export function causas(s: Estrato, f: Foto): Causa[] {
  const c: Causa[] = [];
  const add = (texto: string, valor: number) => { if (Math.round(valor)) c.push({ texto, valor: Math.round(valor) }); };
  if (s === 'ricos') {
    if (f.mansiones) add(f.lujos >= 2 ? 'Tienen vino, seda o joyas' : 'Les faltan lujos (vino, seda, joyas)', f.lujos >= 2 ? 6 : -8 + f.lujos * 3);
    add(f.conciencia <= -20 ? 'Les gusta la mano dura' : f.conciencia >= 60 ? 'Temen que el Rey reparta su riqueza' : '', f.conciencia <= -20 ? 4 : f.conciencia >= 60 ? -4 : 0);
    add('La ciudad vive del dinero', f.vocacion === 'financiera' || f.vocacion === 'comercial' ? 6 : 0);
    add(f.presuMedio > 1.1 ? 'Más guardias en sus calles' : '', f.presuMedio > 1.1 ? 3 : 0);
  } else if (s === 'media') {
    add(f.servicios >= 0.6 ? 'Los servicios funcionan' : 'Los servicios no llegan', (f.servicios - 0.5) * 16);
    add(f.presuMedio < 0.9 ? 'Recortes en los servicios' : '', f.presuMedio < 0.9 ? -6 : 0);
    add('Ciudad de ocio y estudios', f.vocacion === 'turistica' || f.vocacion === 'universitaria' ? 5 : 0);
    add(f.hambre ? 'Falta comida en el mercado' : '', f.hambre ? -6 : 0);
  } else {
    add(f.paro > 0.05 ? 'Hay paro' : 'Hay trabajo para todos', f.paro > 0.05 ? -Math.min(20, f.paro * 40) : 3);
    add(f.hambre ? 'Pasan hambre' : '', f.hambre ? -14 : 0);
    add(f.infantil ? 'Sus hijos trabajan en vez de estudiar' : '', f.infantil ? -6 : 0);
    add(f.esclavos ? 'Hay esclavos: temen ser los siguientes' : '', f.esclavos ? -Math.min(12, 4 + f.esclavos / 5) : 0);
    add(f.conciencia >= 20 ? 'El Rey es justo con los humildes' : f.conciencia <= -60 ? 'El Rey es cruel' : '', f.conciencia >= 20 ? 5 : f.conciencia <= -60 ? -8 : 0);
    add(f.vocacion === 'industrial' ? 'El humo de las fábricas' : f.vocacion === 'agricola' ? 'Vida tranquila en el campo' : '', f.vocacion === 'industrial' ? -4 : f.vocacion === 'agricola' ? 3 : 0);
  }
  return c;
}
export function animo(s: Estrato, f: Foto): number {
  return Math.max(0, Math.min(100, Math.round(f.felicidad + causas(s, f).reduce((a, x) => a + x.valor, 0))));
}

/** Qué pasa en la ciudad cuando una clase está enfadada. */
export const UMBRAL_ENFADO = 40, UMBRAL_HUELGA = 25;
export function efectos(an: Record<Estrato, number>, peso: Record<Estrato, number>): { oro: number; prod: number; animo: number; huelga: boolean } {
  const huelga = peso.obreros > 0.2 && an.obreros < UMBRAL_HUELGA;
  return {
    oro: peso.ricos > 0 && an.ricos < UMBRAL_ENFADO ? -0.08 : peso.ricos > 0 && an.ricos >= 75 ? 0.04 : 0,
    prod: huelga ? -0.2 : an.obreros >= 75 ? 0.04 : 0,
    animo: peso.media > 0.15 && an.media < UMBRAL_ENFADO ? -3 : 0,
    huelga,
  };
}

/** Frases de cada clase según su ánimo. */
export const FRASES: Record<Estrato, [string, string, string]> = {
  ricos: ['Si esto sigue así, nos llevaremos nuestro oro a otro reino.', 'Los negocios van, que no es poco.', 'Nunca hemos vivido mejor. Brindemos por el Rey.'],
  media: ['Pagamos impuestos y ¿para qué? Las calles están abandonadas.', 'Se vive bien, aunque todo podría ir mejor.', 'Buena ciudad para criar a los hijos.'],
  obreros: ['¡Basta! Si no nos escuchan, nadie trabaja mañana.', 'Trabajo duro, pero hay pan en la mesa.', 'Con este rey, hasta los humildes prosperamos.'],
};
export const frase = (s: Estrato, a: number) => FRASES[s][a < UMBRAL_ENFADO ? 0 : a < 70 ? 1 : 2];
