// v0.99.169-170 — RETRATOS DE LAS PRINCESAS DEL NORTE. v0.99.170 (pedido del usuario): con el mismo generador que las princesas
// de los modos historia (render/retratos.ts), pero como el SIGUIENTE TIER: tocado propio (corona de picos de hielo, diadema de oro
// con ámbar sobre una capucha de piel de mamut blanca, corona de luces de aurora, cabeza de loba con luna de plata), vestido de
// gala con bordados, joyas y colgante, fondo de su reino y marco de plata y hielo con gemas.
import type { IdHielo } from '../juego/reinosHielo';
import { retrato, PRINCESAS_NORTE } from './retratos';

export function retratoPrincesa(id: IdHielo): HTMLCanvasElement { return retrato(PRINCESAS_NORTE[id], 'norte:' + id); }
