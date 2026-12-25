import { describe, expect, it } from 'vitest';
import { ARMAS_MAZ } from '../../juego/armasMazmorra';
import { PIEZAS_REY } from '../../juego/arsenalRey';
import { ESCUDOS } from '../../juego/equipoRey';
import { IDS_ITEMS, ITEMS } from '../../juego/flora';
import { HACHAS } from '../../juego/herramientas';
import { RAREZAS } from '../../juego/rarezas';
import { IDS_MINERALES, PICOS } from '../../juego/minerales';
import { EQUIPO } from '../../juego/heroes';
import { medidaExacta, obraDe, vistaPieza } from './indice';
import { GESTOS_DIB } from './gestos';
import type { Lado, Obra } from './obra';

/** Las listas reales del juego: lo que se añada a ellas entra solo en la prueba. */
const TODOS = [...new Set([...PIEZAS_REY.map((p) => p.id), ...Object.keys(EQUIPO), ...ESCUDOS.map((e) => e.id), ...ARMAS_MAZ.map((a) => a.id), ...IDS_ITEMS.filter((id) => ITEMS[id].tipo !== 'ingrediente'), ...IDS_MINERALES.map((m) => 'min_' + m), ...Object.keys(RAREZAS).map((r) => 'rareza_' + r), ...GESTOS_DIB.map((g) => 'hab_' + g), ...HACHAS.map((h) => 'hacha_n' + h.nivel), ...PICOS.map((q) => 'pico_n' + q.nivel), ...[0, 1, 2, 3].flatMap((r) => [`cofre_${r}`, `cofre_${r}_abierto`])])];
function pega(o: Obra | null, id: string): string | null {
  if (!o) return `${id}: sin dibujo`;
  if (o.fuera) return `${id}: cortado (${o.fuera} píxeles fuera)`;
  const f = o.fin(), L: number = o.L, llenos = o.p.filter(Boolean).length, colores = new Set(f.filter(Boolean).map((c) => c!.join())).size;
  if (llenos < L * L * 0.05) return `${id}: vacío o casi (${llenos} píxeles)`;
  if (colores < 8) return `${id}: demasiado plano (${colores} colores)`;
  let x0 = L, x1 = 0, y0 = L, y1 = 0; o.p.forEach((q, i) => { if (q) { x0 = Math.min(x0, i % L); x1 = Math.max(x1, i % L); y0 = Math.min(y0, (i / L) | 0); y1 = Math.max(y1, (i / L) | 0); } });
  if (Math.max(x1 - x0, y1 - y0) < L * 0.6) return `${id}: se queda pequeño en su cuadro`;
  if (Math.abs(x0 + x1 - (L - 1)) > 2 || Math.abs(y0 + y1 - (L - 1)) > 2) return `${id}: descentrado`;
  return null;
}
describe('dibujos de los objetos', () => {
  for (const L of [48, 32] as Lado[]) it(`cada arma, armadura, escudo, amuleto, poción, plato y cofre del juego tiene su dibujo entero a ${L}×${L}`, () => {
    expect(TODOS.length).toBeGreaterThan(800);
    expect(TODOS.map((id) => pega(obraDe(id, L), id)).filter(Boolean)).toEqual([]);
  }, 600000);
  it('no hay dos tipos, materiales o calidades con el mismo dibujo', () => {
    const v = new Map<string, string>(), rep: string[] = [];
    for (const id of ['ra_espada_hierro', 'ra_espada_acero', 'ra_espada_laton', 'ra_hacha_hierro', 'ra_coraza_hierro', 'ra_placas_hierro', 're_quemadura_1', 're_veneno_1', 're_sangrado_1', 're_congelar_1', ...ARMAS_MAZ.map((a) => a.id), ...ESCUDOS.map((e) => e.id)]) {
      const k = JSON.stringify(obraDe(id, 48)!.fin()), o = v.get(k); if (o) rep.push(`${o} = ${id}`); v.set(k, id);
    }
    expect(rep).toEqual([]);
  }, 600000);
  it('el color del estandarte se ve en los escudos con blasón', () => {
    for (const f of ['cometa', 'heraldico', 'paves', 'torre', 'rodela']) { const id = ESCUDOS.find((e) => e.forma === f)!.id; expect(JSON.stringify(obraDe(id, 48, '#b8322e')!.fin())).not.toBe(JSON.stringify(obraDe(id, 48, '#2a6ab8')!.fin())); }
  });
  it('la figura del Rey sabe vestir todas las armas y armaduras', () => {
    expect(Object.entries(EQUIPO).filter(([id, e]) => e.hueco !== 'amuleto' && vistaPieza(id)?.hueco !== e.hueco).map(([id]) => id)).toEqual([]);
  });
  it('en el mapa, siempre a un múltiplo exacto', () => { for (let t = 10; t < 300; t += 7) { const m = medidaExacta(t); expect(m.t % m.L).toBe(0); expect(Math.abs(m.t - t)).toBeLessThanOrEqual(t < 32 ? 22 : 16); } });
});
