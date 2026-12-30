import { describe, expect, it } from 'vitest';
import * as RS from './reySolo';
const c = (vida: number, mas: Partial<RS.Ctx> = {}): RS.Ctx => ({ atendido: false, vida, max: 480, enCasa: false, ...mas });
describe('v0.99.503 (H084): el Rey solo mientras miras la ciudad', () => {
  it('avisa al primer golpe, una vez por pelea, y se defiende', () => {
    const s = RS.nuevo(); s.vida = 480; expect(RS.tick(s, c(480), 0.1).avisa).toBe(false);
    const a = RS.tick(s, c(463), 0.1); expect(a.avisa && a.pelea).toBe(true); expect(a.anda).toBe(false); expect(RS.tick(s, c(450), 0.1).avisa).toBe(false);
    RS.tick(s, c(450), RS.OLVIDA + 1); expect(s.peligro).toBe(false); expect(RS.tick(s, c(440), 0.1).avisa).toBe(false); // otra escaramuza enseguida: sin campana
    RS.tick(s, c(440), RS.REPITE); expect(RS.tick(s, c(430), 0.1).avisa).toBe(true); expect(RS.tick(s, c(230), 0.1).avisa).toBe(true); // y siempre al retirarse
  });
  it('a media vida vuelve a casa, y no para hasta llegar, aunque le dejen en paz', () => {
    const s = RS.nuevo(); s.vida = 250; expect(RS.tick(s, c(230), 0.1).anda).toBe(true); expect(RS.tick(s, c(230), 1).anda).toBe(true); expect(RS.tick(s, c(230, { enCasa: true }), 0.1).llega).toBe(true);
    const q = RS.nuevo(); q.vida = 250; RS.tick(q, c(200), 0.1); const r = RS.tick(q, c(200), RS.OLVIDA * 5); expect(r.anda).toBe(true); expect(r.pelea).toBe(false);
  });
  it('rodeado se va antes, y en una horda a la ciudad no toca la campana hasta que se retira', () => {
    const s = RS.nuevo(); s.vida = 400; expect(RS.tick(s, c(350, { cerca: 2 }), 0.1).anda).toBe(false); expect(RS.tick(s, c(340, { cerca: RS.MUCHOS }), 0.1).anda).toBe(true);
    const q = RS.nuevo(); q.vida = 480; expect(RS.tick(q, c(400, { sabido: true }), 0.1).avisa).toBe(false); expect(RS.tick(q, c(230, { sabido: true }), 0.1).avisa).toBe(true); expect(RS.tick(q, c(220, { sabido: true }), 0.1).avisa).toBe(false);
  });
  it('si lo lleva el jugador no hace nada, y al dejarlo no cuenta los golpes de antes', () => {
    const s = RS.nuevo(); s.vida = 480; expect(RS.tick(s, c(100, { atendido: true }), 0.1)).toEqual({ avisa: false, pelea: false, anda: false, llega: false }); expect(RS.tick(s, c(100), 0.1).avisa).toBe(false);
  });
  it('dice dónde está', () => { expect(RS.donde(-50, 50)).toBe('al suroeste de la ciudad'); expect(RS.donde(3, 2)).toBe('en la ciudad'); });
  it('H090: el aire envenenado también avisa y le saca, aunque quite muy poco de cada vez', () => {
    const s = RS.nuevo(); s.vida = 480; expect(RS.tick(s, c(479.8, { ahoga: true }), 0.02).avisa).toBe(true); expect(RS.tick(s, c(239, { ahoga: true }), 0.02).anda).toBe(true);
    const q = RS.nuevo(); q.vida = 480; expect(RS.tick(q, c(479.8), 0.02).avisa).toBe(false);
  });
});
