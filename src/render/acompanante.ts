/** v0.99.140: la protagonista de la historia caminando por el mapa (16×16, 4 direcciones × 2 pasos), con los colores y el
 *  peinado de su retrato (retratos.ts DAMAS). Dirección: 0 abajo, 1 arriba, 2 derecha, 3 izquierda (como el Rey). */
import { DAMAS, tono, type Ficha } from './retratos';

const cache = new Map<string, HTMLCanvasElement[][]>();

function figura(f: Ficha, dir: number, paso: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = 16; c.height = 16;
  const g = c.getContext('2d')!;
  const R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const lado = dir >= 2, espalda = dir === 1, saurio = f.especie === 'saurio';
  const piel = saurio ? f.piel : f.piel, pelo = f.pelo, ropa = f.ropa, ropaL = tono(ropa, 0.25), ropaO = tono(ropa, -0.3), ribete = f.ropa2;
  const largo = f.torso === 'vestido' || f.torso === 'capa' || f.torso === 'tunica' || f.torso === 'gala';
  // piernas (dos pasos)
  const pz = '#2a2018';
  if (!largo) { if (paso) { R(pz, 5, 13, 2, 2); R(pz, 9, 12, 2, 2); } else { R(pz, 5, 12, 2, 2); R(pz, 9, 13, 2, 2); } }
  else { R(pz, paso ? 5 : 6, 14, 2, 1); R(pz, paso ? 9 : 8, 14, 2, 1); }
  // cuerpo
  if (f.torso === 'armadura') { R('#8a8a96', 4, 7, 8, 6); R('#b8b8c4', 5, 7, 2, 5); R(ribete, 4, 9, 8, 1); R(ropa, 4, 12, 8, 1); }
  else if (largo) { R(ropa, 4, 7, 8, 4); R(ropa, 3, 10, 10, 4); R(ropaL, lado ? 5 : 4, 8, 2, 6); R(ribete, 3, 13, 10, 1); if (f.torso === 'capa') { R(ropaO, espalda ? 3 : 2, 7, 2, 7); R(ropaO, 12, 7, 2, 7); if (espalda) R(ropaO, 4, 7, 8, 7); } }
  else if (f.torso === 'harapos') { R(ropa, 4, 7, 8, 6); R(ropaO, 5, 12, 1, 1); R(ropaO, 9, 12, 2, 1); R(ribete, 4, 8, 8, 1); }
  else { R(ropa, 4, 7, 8, 6); R(ropaL, 5, 7, 2, 5); R(ribete, 7, 7, 2, 6); R(tono(ropa, -0.45), 4, 11, 8, 1); }
  // brazos
  if (!lado) { R(ropaO, 3, 8, 1, 4); R(ropaO, 12, 8, 1, 4); R(piel, 3, 11 + (paso ? 1 : 0), 1, 1); R(piel, 12, 12 - (paso ? 1 : 0), 1, 1); }
  else R(ropaO, dir === 2 ? 7 : 8, 8 + (paso ? 1 : 0), 2, 4);
  // cabeza
  R(piel, 5, 2, 6, 5);
  if (saurio) { R(tono(piel, -0.25), 5, 5, 6, 1); if (lado) R(piel, dir === 2 ? 11 : 3, 4, 2, 2); }
  // ojos
  if (!espalda) {
    const ojo = f.ojos;
    if (lado) R(ojo, dir === 2 ? 9 : 6, 4, 1, 1);
    else { R(ojo, 6, 4, 1, 1); R(ojo, 9, 4, 1, 1); R('#c8706a', 7, 6, 2, 1); }
  }
  // pelo según peinado
  const P = f.peinado;
  if (P !== 'calvo') {
    R(pelo, 5, 1, 6, 2);
    if (espalda) R(pelo, 5, 2, 6, P === 'corto' ? 3 : 5);
    else if (lado) R(pelo, dir === 2 ? 5 : 9, 2, 2, 3);
    else { R(pelo, 4, 2, 1, 3); R(pelo, 11, 2, 1, 3); }
    const pl = tono(pelo, 0.25);
    switch (P) {
      case 'recogido': R(pelo, 6, 0, 4, 1); R(pl, 7, 0, 2, 1); if (!espalda) { R(pelo, 4, 3, 1, 4); R(pelo, 11, 3, 1, 4); } else R(pelo, 6, 2, 4, 2); R(ribete, 9, 0, 1, 1); break;
      case 'dobleMono': R(pelo, 3, 0, 3, 3); R(pelo, 10, 0, 3, 3); R(pl, 4, 0, 1, 1); R(pl, 11, 0, 1, 1); R(ribete, 4, 2, 2, 1); R(ribete, 10, 2, 2, 1); break;
      case 'trenzaCorona': R(pl, 5, 1, 6, 1); R(pelo, 5, 2, 1, 1); R(pelo, 10, 2, 1, 1); if (espalda) R(pelo, 5, 3, 6, 5); else if (!lado) { R(pelo, 4, 4, 1, 5); R(pelo, 11, 4, 1, 5); } break;
      case 'ondas':
      case 'largo': case 'melena': if (!lado) { R(pelo, 4, 4, 1, P === 'melena' ? 5 : 6); R(pelo, 11, 4, 1, P === 'melena' ? 5 : 6); } else R(pelo, dir === 2 ? 4 : 10, 3, 2, 6); if (espalda) R(pelo, 4, 6, 8, 4); break;
      case 'trenza': if (espalda) R(pelo, 7, 7, 2, 6); else if (lado) R(pelo, dir === 2 ? 4 : 11, 5, 1, 6); else R(pelo, 11, 5, 1, 6); R(pl, 7, 1, 2, 1); break;
      case 'coleta': R(pelo, lado ? (dir === 2 ? 3 : 11) : 7, espalda ? 4 : 1, 2, espalda ? 5 : 1); break;
      case 'mono': R(pelo, 6, 0, 4, 2); R(pl, 7, 0, 2, 1); break;
      case 'rizos': R(pelo, 4, 1, 8, 2); R(pl, 5, 1, 1, 1); R(pl, 8, 1, 1, 1); R(pelo, 4, 4, 1, 2); R(pelo, 11, 4, 1, 2); break;
      case 'capucha': R(ropaO, 4, 0, 8, 3); R(ropaO, 4, 3, 1, 4); R(ropaO, 11, 3, 1, 4); break;
      default: break;
    }
  }
  // detalles
  const ex = f.extras ?? [];
  if (ex.includes('corona')) { R('#f2c230', 5, 0, 6, 1); R('#f2c230', 10, 0, 1, 1); }
  if (ex.includes('tiara')) R('#e8e8f8', 6, 1, 4, 1);
  if (ex.includes('tricornio')) { R('#1a1a24', 3, 0, 10, 2); R(ribete, 3, 1, 10, 1); }
  if (ex.includes('cuernos')) { R('#e8d8b0', 4, 0, 1, 2); R('#e8d8b0', 11, 0, 1, 2); }
  if (ex.includes('flor') && !espalda) R('#ff9ac8', 10, 1, 2, 2);
  if (ex.includes('gafas') && !espalda) R('#c8963a', 5, 1, 6, 1);
  if (ex.includes('pluma')) R('#c83a2a', 10, 0, 1, 3);
  if (ex.includes('engranaje') && !espalda) R('#d8b040', 7, 9, 2, 2);
  if (ex.includes('llave') && !espalda) R('#f2c230', 9, 9, 1, 2);
  return c;
}

/** Cuadros [dir][paso] de la protagonista de una historia (null si no tiene ficha). */
export function spriteDama(id: string): HTMLCanvasElement[][] | null {
  const f = DAMAS[id]; if (!f) return null;
  return spriteFicha(id, f);
}
/** v0.99.332: cuadros [dir][paso] de cualquier ficha (la princesa arcana en su cita). */
export function spriteFicha(id: string, f: Ficha): HTMLCanvasElement[][] {
  const ya = cache.get(id); if (ya) return ya;
  const izq = (s: HTMLCanvasElement) => { const c = document.createElement('canvas'); c.width = 16; c.height = 16; const g = c.getContext('2d')!; g.translate(16, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); return c; };
  const d0 = [figura(f, 0, 0), figura(f, 0, 1)], d1 = [figura(f, 1, 0), figura(f, 1, 1)], d2 = [figura(f, 2, 0), figura(f, 2, 1)];
  const r = [d0, d1, d2, d2.map(izq)]; cache.set(id, r); return r;
}
