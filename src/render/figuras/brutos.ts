// FIGURAS: todos los brutos y los bichos de patas largas, juntos
import { JEFES_FIG } from './jefes';
import { NORTE_FIG, NORTE_BICHOS } from './norte';
import { NOCHE_FIG, NOCHE_BICHOS } from './noche';
import type { Bruto } from './bruto';
import type { Bicho } from './bicho';
export const BRUTOS: Record<string, Bruto> = { ...JEFES_FIG, ...NORTE_FIG, ...NOCHE_FIG };
export const BICHOS: Record<string, Bicho> = { ...NORTE_BICHOS, ...NOCHE_BICHOS };
