import { describe, it, expect } from 'vitest';
import * as H from './historias';
import { DEF } from './economia';
import { IMPERIOS } from './imperios';
import { DEFU } from './combate';
import { REINOS } from './reinos';
const ctx = (x: Partial<H.Ctx> = {}): H.Ctx => ({ pob: 0, soldados: 0, eds: () => 0, rel: () => 0, pacto: () => 'ninguno', hordas: 0, abatidos: 0, era: 1, rec: {}, enPersona: () => false, hostil: () => false, reyCerca: () => false, tropasEn: () => 0, reySoloEn: () => false, victorias: () => 0, capitalReino: () => false, plazas: () => 0, sometido: () => false, capitales: 0, ...x });
const todo = (x: Partial<H.Ctx> = {}) => ctx({ pob: 999, soldados: 99, eds: () => 9, rel: () => 99, pacto: () => 'alianza', era: 5, rec: { oro: 9999, madera: 9999, piedra: 9999, hierro: 9999, comida: 9999, laton: 9999, cobre: 9999, eter: 9999, acero: 9999, carbon: 9999 }, enPersona: () => true, tropasEn: () => 99, reySoloEn: () => true, victorias: () => 99, capitalReino: () => true, plazas: () => 99, sometido: () => true, capitales: 99, ...x });
function descubrir(s: H.Historias) { H.tick(s, ctx({ reyCerca: () => true }), 0); }
function jugar(id: H.IdHist, eleccion: ('a' | 'b')[]) {
  const s = H.nuevasHistorias(); descubrir(s); let c = todo(); expect(H.empezar(s, id, c)).toBeNull();
  let k = 0, vueltas = 0;
  while (s.activa && vueltas++ < 80) {
    const cap = H.capituloDe(s, id)!;
    c = todo({ hordas: vueltas * 10, abatidos: vueltas * 100, azar: () => 0 });
    if (cap.obj.t === 'decidir') H.decidir(s, c, eleccion[k++]);
    else if (cap.obj.t === 'entregar') H.entregar(s, c);
    else if (cap.obj.t === 'batalla') H.campamentoVencido(s, H.batallaActiva(s)!.clave, cap.obj.solo ? { ...c, tropasEn: () => 0 } : c);
    else if (cap.obj.t === 'operacion') { H.lanzarOperacion(s, c); H.tick(s, c, 1000); }
    else if (cap.obj.t === 'asalto') { H.tick(s, c, 1000); if (H.asaltoPendiente(s)) { H.asaltoLanzado(s); H.asaltoAcabado(s, false, c); } }
    else H.tick(s, c, 1000);
  }
  return s;
}
describe('modos historia', () => {
  it('cada historia: reino real, 5 finales con exactamente 3 bodas, 2 decisiones; edificios y tropas existen', () => {
    for (const id of H.IDS) {
      const h = H.HISTORIAS[id];
      expect(h.imperio.startsWith('reino:') ? REINOS.some((r) => 'reino:' + r.id === h.imperio) : IMPERIOS.some((d) => d.id === h.imperio)).toBe(true);
      expect(H.FINALES.filter((f) => h.finales[f].esposa).length).toBe(3);
      expect(h.finales.tragico.esposa).toBe(false);
      expect(h.caps.filter((c) => c.obj.t === 'decidir').length).toBe(2);
      expect(h.encuentro.length).toBeGreaterThan(40);
      for (const c of h.caps) {
        if (c.obj.t === 'edificio') expect(DEF[c.obj.tipo as keyof typeof DEF]).toBeTruthy();
        if (c.obj.t === 'batalla') for (const t of c.obj.guardia) expect(DEFU[t as keyof typeof DEFU], t).toBeTruthy();
        if (c.obj.t === 'asalto') for (const t of c.obj.tropas) expect(DEFU[t as keyof typeof DEFU], t).toBeTruthy();
        if (c.obj.t === 'operacion') for (const a of c.obj.ayuda) expect(DEF[a.tipo as keyof typeof DEF], a.tipo).toBeTruthy();
        if (c.obj.t === 'pacto' && c.obj.con) expect(IMPERIOS.some((d) => d.id === (c.obj as { con: string }).con)).toBe(true);
      }
    }
  });
  it('las de ayuda militar tienen batallas y guarniciones en su reino', () => {
    for (const id of H.IDS.filter((i) => H.HISTORIAS[i].dinamica === 'ayuda')) {
      const cs = H.HISTORIAS[id].caps;
      expect(cs.filter((c) => c.obj.t === 'batalla').length).toBeGreaterThanOrEqual(2);
      expect(cs.some((c) => c.obj.t === 'guarnicion')).toBe(true);
    }
  });
  it('Rey aventurero: estancias y peleas sólo con el Rey solo', () => {
    for (const id of H.IDS.filter((i) => H.HISTORIAS[i].dinamica === 'rpg')) {
      const cs = H.HISTORIAS[id].caps;
      expect(cs.filter((c) => c.obj.t === 'estancia').length).toBeGreaterThanOrEqual(2);
      expect(cs.filter((c) => c.obj.t === 'batalla' && c.obj.solo).length).toBeGreaterThanOrEqual(2);
      expect(H.HISTORIAS[id].hostil).toBe(true); expect(cs.length).toBe(10);
    }
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'brea', todo());
    const b = H.batallaActiva(s)!; expect(b.solo).toBe(true);
    const r = H.campamentoVencido(s, b.clave, todo()); // con tropas cerca: no cuenta y cambia la clave
    expect(r.avisos[0].tipo).toBe('mal'); expect(s.prog.brea!.cap).toBe(0); expect(H.batallaActiva(s)!.clave).not.toBe(b.clave);
    H.campamentoVencido(s, H.batallaActiva(s)!.clave, todo({ tropasEn: () => 0 })); expect(s.prog.brea!.cap).toBe(1);
    H.tick(s, todo({ reySoloEn: () => false }), 500); expect(s.prog.brea!.t).toBe(0);
    H.tick(s, todo({ reySoloEn: () => true }), 500); expect(s.prog.brea!.cap).toBe(2);
  });
  it('enemistad desde casa: operaciones, asaltos a tu ciudad y un gran choque final', () => {
    const ids = H.IDS.filter((i) => H.HISTORIAS[i].dinamica === 'enemistad');
    expect(ids.sort()).toEqual(['draconis', 'legion', 'tormenta']);
    for (const id of ids) {
      const cs = H.HISTORIAS[id].caps, ult = cs[cs.length - 1].obj.t;
      expect(H.HISTORIAS[id].hostil).toBe(true);
      expect(cs.filter((c) => c.obj.t === 'operacion').length).toBeGreaterThanOrEqual(2);
      expect(cs.filter((c) => c.obj.t === 'asalto').length).toBeGreaterThanOrEqual(2);
      expect(cs.some((c) => c.obj.t === 'asalto' && c.obj.asesinos)).toBe(true);
      expect(cs.some((c) => c.obj.t === 'pacto' && c.obj.con)).toBe(true);
      expect(['batalla', 'capitalReino', 'sometido']).toContain(ult);
    }
    expect(H.HISTORIAS.draconis.caps.length).toBeGreaterThan(Math.max(...H.IDS.filter((i) => i !== 'draconis' && i !== 'corona').map((i) => H.HISTORIAS[i].caps.length)));
  });
  it('mixtas (Ámbar y Corona): incógnito, ejército en su reino y enemistad desde casa; la Corona es el gran final', () => {
    for (const id of ['ambar', 'corona'] as const) {
      const cs = H.HISTORIAS[id].caps, ts = cs.map((c) => c.obj);
      expect(H.HISTORIAS[id].dinamica).toBe('mixta');
      expect(ts.some((o) => o.t === 'estancia')).toBe(true);
      expect(ts.some((o) => o.t === 'batalla' && o.solo)).toBe(true);
      expect(ts.some((o) => (o.t === 'batalla' && !o.solo) || o.t === 'guarnicion')).toBe(true);
      expect(ts.some((o) => o.t === 'operacion')).toBe(true);
      expect(ts.some((o) => o.t === 'asalto')).toBe(true);
    }
    const c = H.HISTORIAS.corona;
    expect(c.hostil).toBe(true); expect(c.tam).toBe('imperio');
    expect(c.caps.length).toBeGreaterThanOrEqual(Math.max(...H.IDS.map((i) => H.HISTORIAS[i].caps.length)));
    expect(c.caps.some((k) => k.obj.t === 'era' && k.obj.n === 5)).toBe(true);
  });
  it('operación secreta: se paga, tarda, y si falla se pierde y se reintenta', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'tormenta', todo());
    s.prog.tormenta!.cap = 2; // «Ojos en la Ciudadela»
    const pobre = ctx({ rec: { oro: 10 } });
    expect(H.lanzarOperacion(s, pobre).no).toBeTruthy();
    const c = todo({ azar: () => 0.99, eds: () => 0 });
    expect(H.lanzarOperacion(s, c).coste).toEqual({ oro: 150 });
    expect(H.lanzarOperacion(s, c).no).toBeTruthy(); // ya en marcha
    H.tick(s, c, 30); expect(s.prog.tormenta!.op).toBeGreaterThan(0);
    const r = H.tick(s, c, 100); expect(r.rel).toBe(-5); expect(s.prog.tormenta!.cap).toBe(2); expect(s.prog.tormenta!.op).toBeUndefined();
    H.lanzarOperacion(s, c); H.tick(s, { ...c, azar: () => 0 }, 100); expect(s.prog.tormenta!.cap).toBe(3);
    // los edificios que ayudan suben la probabilidad
    const o = H.HISTORIAS.tormenta.caps[2].obj as Extract<H.Obj, { t: 'operacion' }>;
    expect(H.probOperacion(o, ctx({ eds: () => 1 }))).toBeCloseTo(o.prob + 0.12 * o.ayuda.length);
  });
  it('asalto a tu ciudad: avisa, se lanza una vez; si te saquean vuelve; rechazado avanza', () => {
    const s = H.nuevasHistorias(); descubrir(s); const c = todo(); H.empezar(s, 'tormenta', c);
    s.prog.tormenta!.cap = 4; // «Rayos sobre tu costa»: 2 oleadas
    expect(H.asaltoPendiente(s)).toBeNull(); // aún avisando
    H.tick(s, c, H.AVISO_ASALTO); expect(H.asaltoPendiente(s)?.tropas.length).toBeGreaterThan(3);
    H.asaltoLanzado(s); expect(H.asaltoPendiente(s)).toBeNull();
    H.asaltoAcabado(s, true, c); expect(s.prog.tormenta!.ola).toBe(0); // saqueo: vuelven
    expect(H.asaltoPendiente(s)).toBeNull(); H.tick(s, c, H.AVISO_ASALTO); H.asaltoLanzado(s);
    H.asaltoAcabado(s, false, c); expect(s.prog.tormenta!.ola).toBe(1);
    H.tick(s, c, H.AVISO_ASALTO); H.asaltoLanzado(s);
    H.asaltoPerdido(s); expect(H.asaltoPendiente(s)).toBeNull(); // recarga: se vuelve a lanzar tras un aviso corto
    H.tick(s, c, 20); expect(H.asaltoPendiente(s)).not.toBeNull(); H.asaltoLanzado(s); H.asaltoAcabado(s, false, c); expect(s.prog.tormenta!.cap).toBe(5);
  });
  it('H018: el asalto llega por reloj, con aviso, y perderlo repite solo ese capítulo (en todas las historias)', () => {
    let vistos = 0; for (const id of H.IDS) H.HISTORIAS[id].caps.forEach((cap, k) => {
      if (cap.obj.t !== 'asalto') return; vistos++;
      const s = H.nuevasHistorias(); descubrir(s); const c = todo(); expect(H.empezar(s, id, c)).toBeNull();
      const p = s.prog[id]!; p.cap = k; H.tick(s, c, H.AVISO_ASALTO - 61); expect(H.progreso(cap.obj, p, 'x', c).texto).toContain('1:01');
      expect(H.tick(s, c, 1).avisos.some((a) => a.texto.includes('en un minuto') && a.texto.includes('torres'))).toBe(true); expect(H.asaltoPendiente(s)).toBeNull();
      expect(H.golpe(s, 'Han saqueado tu ciudad', c).avisos).toHaveLength(0); // una horda normal durante la cuenta no cuenta
      H.tick(s, c, 60); expect(H.asaltoPendiente(s)).not.toBeNull(); H.asaltoLanzado(s); p.ola = cap.obj.oleadas - 1; H.asaltoLanzado(s);
      H.golpe(s, 'Han saqueado tu ciudad', c); const pe = H.asaltoAcabado(s, true, c).perdida!; expect(pe.sigue).toContain(`${cap.obj.oleadas > 1 ? "Sigues en" : "Repites"} el capítulo ${k + 1}`);
      expect(s.activa).toBe(id); expect(s.prog[id]!.cap).toBe(k); expect(s.prog[id]!.ola).toBe(cap.obj.oleadas - 1); /* H074: los asaltos ganados se conservan */ expect(H.reinicios(s.prog[id]!)).toBe(0); expect(H.asaltoPendiente(s)).toBeNull();
    });
    expect(vistos).toBeGreaterThan(12);
  });
  it('H018: tras un capítulo lejano, el asalto espera mientras hay tregua y luego avisa la cuenta entera', () => {
    const con = H.IDS.filter((id) => H.HISTORIAS[id].caps.some((c, k) => k > 0 && c.obj.t === 'asalto' && H.lejos(H.HISTORIAS[id].caps[k - 1].obj))); for (const id of ['laton', 'ceniza', 'brea', 'eter', 'corona'] as const) expect(con).toContain(id);
    for (const id of con) {
      const s = H.nuevasHistorias(); descubrir(s); const c = todo(), T = { ...c, tregua: true }; expect(H.empezar(s, id, c)).toBeNull(); const p = s.prog[id]!, caps = H.HISTORIAS[id].caps;
      p.cap = caps.findIndex((q, k) => k > 0 && q.obj.t === 'asalto' && H.lejos(caps[k - 1].obj)); H.tick(s, T, 5000); expect(p.t).toBe(0); expect(H.asaltoPendiente(s)).toBeNull(); expect(H.progreso(caps[p.cap].obj, p, id, T).texto).toContain('tregua');
      expect(H.tick(s, c, 1).avisos[0].texto).toContain('2:30'); H.tick(s, T, H.AVISO_ASALTO); expect(H.asaltoPendiente(s)).not.toBeNull(); // empezada la cuenta, volver a irse no la para
    }
  });
  it('H073: una historia que empieza con un asalto a casa espera si el Rey está lejos, lo avisa antes y sobrevive a guardar', () => {
    const l = H.IDS.filter((id) => H.HISTORIAS[id].caps[0].obj.t === 'asalto'); expect(l).toContain('draconis');
    for (const id of l) {
      const s = H.nuevasHistorias(); descubrir(s); const c = todo(), T = { ...c, tregua: true }; expect(H.avisoAsalto(s, id, true)).toContain('vuelvas'); H.empezar(s, id, { ...T, lejosCasa: true });
      const g = H.normalizarHistorias(JSON.parse(JSON.stringify(s))); expect(H.capituloLejos(g)).toBe(true); H.tick(g, T, 3000); expect(H.asaltoPendiente(g)).toBeNull(); expect(H.asaltoEnCamino(g)).toBe(false);
      H.tick(g, c, H.AVISO_ASALTO); expect(H.asaltoPendiente(g)).not.toBeNull();
      const e = H.nuevasHistorias(); descubrir(e); H.empezar(e, id, c); expect(H.capituloLejos(e)).toBe(false); // empezada en casa, sin tregua
    }
  });
  it('H018: el primer reintento de un asalto perdido llega a los 2:30 y los demás a los 10:00', () => {
    const s = H.nuevasHistorias(); descubrir(s); const c = todo(); H.empezar(s, 'tormenta', c); const p = s.prog.tormenta!; p.cap = 4;
    const pierde = () => { H.tick(s, c, H.AVISO_ASALTO - p.t); expect(H.asaltoPendiente(s)).not.toBeNull(); H.asaltoLanzado(s); return H.asaltoAcabado(s, true, c).perdida!.sigue; };
    expect(pierde()).toContain('2:30'); expect(pierde()).toContain('10:00'); H.tick(s, c, 599); expect(H.asaltoPendiente(s)).toBeNull(); H.tick(s, c, 1); expect(H.asaltoPendiente(s)).not.toBeNull();
  });
  it('H018: una partida guardada a mitad de cuenta carga y sigue; una de antes de la tregua, con el aviso entero', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'tormenta', todo()); s.prog.tormenta!.cap = 4; s.prog.tormenta!.t = 34; expect(H.normalizarHistorias(JSON.parse(JSON.stringify(s))).prog.tormenta!.t).toBe(0); s.tregua = H.normalizarHistorias({}).tregua;
    const g = H.normalizarHistorias(JSON.parse(JSON.stringify(s))); H.tick(g, todo(), H.AVISO_ASALTO - 35); expect(H.asaltoPendiente(g)).toBeNull(); H.tick(g, todo(), 1); expect(H.asaltoPendiente(g)).not.toBeNull();
  });
  it('E106 y E107: guardar a mitad de un asalto lo conserva (rechazarlo cuenta) y no repite la carta leída', () => {
    const s = H.nuevasHistorias(); descubrir(s); const c = todo(); H.empezar(s, 'tormenta', c);
    s.prog.tormenta!.cap = 4; s.prog.tormenta!.visto = 4; H.tick(s, c, H.AVISO_ASALTO); H.asaltoLanzado(s);
    const g = H.normalizarHistorias(JSON.parse(JSON.stringify(s)));
    expect(g.prog.tormenta!.visto).toBe(4); expect(H.asaltoPendiente(g)).toBeNull();
    H.asaltoAcabado(g, false, c); expect(g.prog.tormenta!.ola).toBe(1);
  });
  it('E109: si se cierra el juego antes de ver la carta del final, sale al volver; las antiguas no', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'tormenta', todo()); const p = s.prog.tormenta!;
    p.fin = true; p.final = 'aa'; const vuelve = () => H.finalPorVer(H.normalizarHistorias(JSON.parse(JSON.stringify(s))));
    expect(vuelve()).toBeNull(); p.porVer = true; expect(vuelve()).toEqual({ id: 'tormenta', fin: 'aa' });
  });
  it('perder una batalla reinicia la historia desde el capítulo 1', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'laton', todo());
    const k = H.HISTORIAS.laton.caps.findIndex((x) => x.obj.t === 'batalla');
    s.prog.laton!.cap = k; s.prog.laton!.ola = 1;
    const r = H.golpe(s, 'Han saqueado tu ciudad', todo());
    expect(r.avisos[0].tipo).toBe('mal'); expect(r.perdida!.titulo).toBe('Has perdido la historia'); expect(r.perdida!.texto).toContain(`capítulo ${k + 1}`); expect(s.prog.laton!.cap).toBe(0); expect(s.prog.laton!.ola).toBe(0);
    expect(H.reinicios(s.prog.laton!)).toBe(1); expect(s.activa).toBe('laton'); expect(s.prog.laton!.fin).toBe(false);
  });
  it('H109: solo cuenta la batalla del capítulo y ya empezada: ni la horda, ni la luna roja, ni un rival, ni la noche', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'laton', todo()); s.prog.laton!.cap = H.HISTORIAS.laton.caps.findIndex((x) => x.obj.t === 'batalla');
    const clave = H.batallaActiva(s)!.clave, rey = { x: 500, y: 500 }, u = (o: object) => ({ x: 505, y: 500, vida: 10, bando: 'horda', ...o });
    expect(H.enBatalla(s, rey, [])).toBe(false); // el capítulo está abierto, pero no ha empezado
    for (const o of [{ horda: true }, { horda: true, nocturno: true }, { horda: true, imperio: 'draconia', rival: true }, { campamento: '3,4' }]) expect(H.enBatalla(s, rey, [u(o)])).toBe(false);
    expect(H.enBatalla(s, rey, [u({ campamento: clave })])).toBe(true); expect(H.enBatalla(s, rey, [u({ campamento: clave, vida: 0 })])).toBe(false);
    expect(H.enBatalla(s, { x: 0, y: 0 }, [u({ campamento: clave })])).toBe(false); // el Rey, en casa
    s.prog.laton!.cap = H.HISTORIAS.laton.caps.findIndex((x) => x.obj.t !== 'batalla'); expect(H.enBatalla(s, rey, [u({ campamento: clave })])).toBe(false);
  });
  it('perder fuera de un capítulo de combate no reinicia nada', () => {
    const s = H.nuevasHistorias(); descubrir(s); H.empezar(s, 'jade', todo());
    const k = H.HISTORIAS.jade.caps.findIndex((x) => x.obj.t !== 'batalla' && x.obj.t !== 'asalto'); s.prog.jade!.cap = k;
    expect(H.golpe(s, 'x', todo()).avisos.length).toBe(0); expect(s.prog.jade!.cap).toBe(k);
  });
  it('la Reina da el bono entero (escalado por el tamaño del reino), las demás un tercio', () => {
    const s = jugar('ambar', ['b', 'b']); const s2 = jugar('vapor', ['b', 'a']);
    s.prog.vapor = s2.prog.vapor; s.esposas.push('vapor');
    expect(s.reina).toBe('ambar');
    const e = H.efectos(s); expect(e.oro).toBeCloseTo(0.18 * 1.6); expect(e.prod).toBeCloseTo((0.18 * 1.3) / 3);
    expect(H.coronar(s, 'vapor', 100)).toBeNull(); expect(H.efectos(s).prod).toBeCloseTo(0.18 * 1.3);
    expect(H.coronar(s, 'ambar', 200)).toMatch(/Espera/);
  });
  it('v0.99.131: el puerto que pide Tormenta se cambia por un cuartel si tu ciudad no da al mar', () => {
    const cap = H.HISTORIAS.tormenta.caps.find((c) => c.obj.t === 'edificio')!, o = cap.obj, p = { cap: 0, t: 0, base: { hordas: 0, abatidos: 0 }, marcas: [], fin: false, ola: 0, golpes: 0 } as unknown as H.Prog;
    const eds = (t: string) => (t === 'cuartel' ? 1 : 0);
    expect(H.cumplido(o, p, 'tormenta', ctx({ eds }))).toBe(false);
    expect(H.cumplido(o, p, 'tormenta', ctx({ eds, sinCosta: true }))).toBe(true);
    expect(H.progreso(o, p, 'tormenta', ctx({ eds, sinCosta: true })).texto).toContain('Cuartel');
  });
  it('v0.99.408: si pide algo que tu era aún no tiene, dice en qué era llega', () => {
    const p = { cap: 0, t: 0, base: { hordas: 0, abatidos: 0 }, marcas: [], fin: false, ola: 0, golpes: 0, intento: 0 } as H.Prog;
    const de = (id: H.IdHist, t: string) => H.HISTORIAS[id].caps.find((c) => c.obj.t === t)!.obj;
    const fuente = de('jade', 'edificio'), eter = de('eter', 'entregar'), op = de('legion', 'operacion');
    expect(H.progreso(fuente, p, 'jade', ctx({ era: 1 })).texto).toContain('Era del Hierro');
    expect(H.progreso(fuente, p, 'jade', ctx({ era: 2 })).texto).not.toContain('desde la');
    expect(H.progreso(eter, p, 'eter', ctx({ era: 3 })).texto).toContain('éter: desde la Era del Éter');
    expect(H.progreso(eter, p, 'eter', ctx({ era: 3, rec: { eter: 99, oro: 999 } })).texto).not.toContain('desde la');
    expect(H.progreso(op, p, 'legion', ctx({ era: 1 })).texto).toContain('hierro: desde la Era del Hierro');
  });
});
