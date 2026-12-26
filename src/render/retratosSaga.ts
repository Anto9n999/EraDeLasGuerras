/** v0.99.376: caras de los personajes de las sagas (sagasDatos.ts), con el mismo dibujo que las historias de los reinos. */
import type { Ficha } from './retratos';
const F = (o: Partial<Ficha> & Pick<Ficha, 'peinado' | 'torso'>): Ficha => ({ piel: '#e8b890', pelo: '#5a3a1a', ojos: '#4a7aa8', ropa: '#6a4a8a', ropa2: '#e8c84a', fondo: '#3a3a5a', ...o });
export const ACTORES_SAGA: Record<string, Ficha> = {
  preso: F({ piel: '#c89068', pelo: '#2a1c14', ropa: '#5a4a3a', ropa2: '#8a2a20', fondo: '#26222a', peinado: 'melena', torso: 'harapos', extras: ['barba', 'parche', 'cicatriz'] }),
  tadeo: F({ piel: '#d8a078', pelo: '#d8d8d0', ojos: '#5a7a8a', ropa: '#3a4a5a', ropa2: '#c8a040', fondo: '#4a3420', peinado: 'corto', torso: 'harapos', extras: ['barba', 'arrugas'], viejo: true }),
  isaura: F({ mujer: true, piel: '#c88a60', pelo: '#e8e8ee', ojos: '#2a8a9a', ropa: '#1e1e26', ropa2: '#f0f0f0', fondo: '#3a7a92', peinado: 'trenza', torso: 'capa', extras: ['arrugas', 'pendientes'], viejo: true }),
  lastre: F({ piel: '#d8a888', pelo: '#8a8a92', ojos: '#4a4a5a', ropa: '#1c2236', ropa2: '#d8a83a', fondo: '#2a2430', peinado: 'corto', torso: 'uniforme', extras: ['tricornio', 'bigote', 'cicatriz', 'arrugas'] }),
  viuda: F({ mujer: true, piel: '#e8d0c0', pelo: '#1a1a20', ojos: '#6a6a7a', ropa: '#1a181e', ropa2: '#8d929b', fondo: '#3a3e46', peinado: 'mono', torso: 'uniforme', extras: ['tricornio', 'ojera'] }),
  ilse: F({ mujer: true, piel: '#f0d0b8', pelo: '#b8602a', ojos: '#3a7a5a', ropa: '#4a5a7a', ropa2: '#e8dcc0', fondo: '#7a98b8', peinado: 'coleta', torso: 'capa', extras: ['gafas'] }),
  chaman: F({ mujer: true, piel: '#b88058', pelo: '#f0f0ea', ojos: '#d8d8d8', ropa: '#6a4a2e', ropa2: '#e8dcc0', fondo: '#4a3a30', peinado: 'trenza', torso: 'capa', extras: ['pintura', 'collar', 'arrugas'], viejo: true }),
  vidente: F({ piel: '#e8d8d0', pelo: '#ffffff', ojos: '#8a7aff', ropa: '#1e4a5a', ropa2: '#7af0c8', fondo: '#0e2a3a', peinado: 'capucha', torso: 'tunica', extras: ['arrugas', 'ojera'], viejo: true }),
  cinco: F({ mujer: true, piel: '#d8a078', pelo: '#e8d8d0', ojos: '#e8862a', ropa: '#6a5a52', ropa2: '#e8862a', fondo: '#5a2e1a', peinado: 'melena', torso: 'harapos', extras: ['ojera', 'arrugas'] }),
  borrador: F({ piel: '#d8dce4', pelo: '#d8dce4', ojos: '#1a1a22', ropa: '#22242c', ropa2: '#8a92a0', fondo: '#4a525e', peinado: 'capucha', torso: 'capa' }),
  rezongo: F({ especie: 'topo', piel: '#7a5a48', pelo: '#4a342a', ojos: '#ffd24a', ropa: '#5a4a2a', ropa2: '#ffb84a', fondo: '#3a2414', peinado: 'calvo', torso: 'harapos', extras: ['gafas'] }),
  madre: F({ mujer: true, especie: 'topo', piel: '#8a3a2a', pelo: '#f0e0c8', ojos: '#ffb84a', ropa: '#a8682a', ropa2: '#ffe0a0', fondo: '#4a2a1a', peinado: 'mono', torso: 'vestido', extras: ['collar'] }),
  obrero: F({ especie: 'topo', piel: '#8a6a52', pelo: '#5a4234', ojos: '#d8c8a0', ropa: '#4a4a42', ropa2: '#c8842a', fondo: '#2a2018', peinado: 'calvo', torso: 'harapos', extras: ['casco', 'ojera'] }),
  voz: F({ especie: 'topo', piel: '#5a4a5a', pelo: '#2a1e2a', ojos: '#c8ff6a', ropa: '#5a1a2a', ropa2: '#f2c230', fondo: '#1a0e16', peinado: 'capucha', torso: 'gala', extras: ['collar'] }),
};
/** v0.99.499 (H045): los topos de la saga hablan con la cara que tienen en la escena: 128×128 píxeles del propio dibujo del capítulo (lámina, x, y).
 *  Los retratos de antes eran otros personajes (un burro, una dragona…). */
export const RECORTES: Record<string, [lamina: string, x: number, y: number]> = { rezongo: ['lam_topo0', 392, 34], madre: ['lam_topo3', 166, 18], obrero: ['lam_topo1', 344, 68], voz: ['lam_topo6', 304, 38] };
