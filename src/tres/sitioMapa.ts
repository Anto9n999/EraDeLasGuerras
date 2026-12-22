import type { Sitio } from './vista';
/** un sitio del mapa con su letrero: lo que sale de buscarSitios3D (main.ts) y de sitios (mazmorraViva.ts) */
export interface SitioMapa extends Sitio { alto: number; rot?: (x: number, y: number) => void }
