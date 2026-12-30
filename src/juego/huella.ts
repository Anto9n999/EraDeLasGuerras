/** v0.99.108: HUELLA de los edificios (lógica pura). Cada edificio ocupa un rectángulo de casillas (por defecto 2×2).
 *  Los importantes (guerra, emergencias, gobierno) son más grandes. Al GIRAR 90° (rot 1 o 3) el rectángulo se gira:
 *  lo que de frente era 4×3 pasa a 3×4. El punto (x, y) es siempre la esquina de arriba a la izquierda y la puerta
 *  queda en la fila de abajo. */
export const HUELLA: Record<string, [number, number]> = {
  // guerra
  pozo_mina: [3, 3], bloque_pisos: [2, 2], mansion: [3, 3], taller_amuletos: [4, 4], fabrica_bombas: [4, 3], sastreria: [4, 3], taller_real: [5, 4], conserveria_imperial: [5, 3], fabrica_locomotoras: [6, 4],
  tablonera: [4, 3], ebanisteria: [4, 3], molino_vapor: [3, 3], conservera: [4, 2], laminadora: [5, 2], fabrica_maquinaria: [4, 3], terminal_carga: [4, 3],
  plataforma_secuoya: [4, 4], cuartel: [4, 3], fuerte_ladrillo: [4, 3], hilanderia: [4, 2], galeria_comercial: [3, 3], colegio_eter: [3, 3], destileria_eter: [3, 3], jardin_flotante: [3, 3], bastion_nieve: [4, 3], invernadero_termal: [4, 2], banos_termales: [3, 3], // v0.99.290
  arsenal: [3, 3], academia: [3, 3], campo_tiro: [4, 3], plaza_armas: [6, 5], cuerpo_guardia: [3, 2], hangar: [4, 3], aeropuerto: [6, 3], santuario_norte: [3, 3], pabellon_princesas: [4, 3], fabrica_automatas: [3, 3], taller_zepelines: [5, 2], garaje: [3, 2], cochera: [3, 2],
  fortaleza_templaria: [3, 3], orden_caballeros: [3, 3], taller: [3, 2],
  // emergencias y salud
  central_bomberos: [4, 3], jefatura: [4, 3], hospital_general: [4, 3], hospital: [3, 2], bomberos: [3, 2], comisaria: [3, 2], hospicio: [3, 2],
  // gobierno y ciudad
  trono: [4, 3], ayuntamiento: [3, 3], teatro: [3, 3], universidad: [3, 3], biblioteca: [3, 2], banco: [3, 2], mercado: [3, 2], almacen: [3, 2],
  fabrica: [3, 3], hipodromo: [4, 3], embajada: [3, 2], gremio: [3, 2], aduana: [3, 2], escuela_naval: [3, 2], calabozo: [3, 2], molino_coral: [3, 2], faro_costa: [3, 2], puerta_ciudad: [3, 2], cementerio: [3, 3], crematorio: [3, 2], puesto_socorro: [2, 2], hospital_militar: [4, 3],
  // industria
  fundicion: [3, 2], forja: [3, 2], aceria: [3, 2], herreria: [3, 2], aserradero: [3, 2], cantera: [3, 2], bodega: [3, 2], telar: [3, 2], joyeria: [3, 2],
  // fe
  catedral: [3, 3], basilica: [3, 3], monasterio: [3, 3], panteon_caidos: [3, 3], sala_reliquias: [3, 3], templo: [3, 2], templo_sol: [3, 2], templo_luna: [3, 2],
  templo_guerra: [3, 2], templo_dragon: [3, 2], templo_escamas: [3, 2], templo_engranajes: [3, 2], templo_eclipse: [3, 2], abadia: [3, 3], monumento: [3, 3],
};
type Con = { tipo: string; rot?: number };
export const tam = (b: Con, rot = b.rot ?? 0): [number, number] => { const [w, h] = HUELLA[b.tipo] ?? [2, 2]; return rot % 2 ? [h, w] : [w, h]; };
export interface Rect { x: number; y: number; w: number; h: number }
export const rectDe = (b: Con & { x: number; y: number }, rot = b.rot ?? 0): Rect => { const [w, h] = tam(b, rot); return { x: b.x, y: b.y, w, h }; };
/** Casillas de la puerta (2 de ancho, centradas) justo debajo del edificio. */
export const puertaRect = (b: Con & { x: number; y: number }, rot = b.rot ?? 0): Rect => { const [w, h] = tam(b, rot); return { x: b.x + Math.floor((w - 2) / 2), y: b.y + h, w: 2, h: 1 }; };
/** Punto de la puerta (para los que entran y salen) y centro del edificio. */
export const puertaPunto = (b: Con & { x: number; y: number }, dy = 0.4) => { const [w, h] = tam(b); return { x: b.x + w / 2, y: b.y + h + dy }; };
export const centro = (b: Con & { x: number; y: number }) => { const [w, h] = tam(b); return { x: b.x + w / 2, y: b.y + h / 2 }; };
export const casillas = (b: Con & { x: number; y: number }): [number, number][] => { const [w, h] = tam(b), out: [number, number][] = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.push([b.x + i, b.y + j]); return out; };
export const contiene = (b: Con & { x: number; y: number }, x: number, y: number) => { const [w, h] = tam(b); return x >= b.x && x < b.x + w && y >= b.y && y < b.y + h; };
