import { describe, it, expect } from 'vitest';
import * as C from './combate';
import * as HO from './hordas';
import { FRIO_POR_SEG } from './z4';

const llano = () => true;
const env = (extra: Partial<C.Entorno> = {}): C.Entorno => ({
  rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: llano, ahora: 0, ...extra,
});
const poner = (c: C.Combate, tipo: C.TipoU, bando: C.Bando, x: number, y: number, extra: Partial<C.Unidad> = {}) =>
  c.unidades.push({ id: c.sigId++, tipo, bando, x, y, vida: C.DEFU[tipo].vida, cd: 0, flip: false, paso: 0, golpe: 0, ...extra });
const correr = (c: C.Combate, e: C.Entorno, seg: number) => {
  const s: C.Suceso[] = [];
  for (let t = 0; t < seg; t += 0.1) s.push(...C.actualizarCombate(c, e, 0.1));
  return s;
};

describe('combate', () => {
  it('matar a quien ataca la ciudad se cuenta aparte, como defensa (E068)', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999;
    poner(c, 'raptor', 'horda', 5030, 5000, { horda: true, vida: 0 }); poner(c, 'raptor', 'horda', 5032, 5000, { vida: 0 });
    const x = correr(c, env(), 0.05).find((q) => q.tipo === 'xp')!;
    expect([x.bajas, x.defensa]).toEqual([2, 1]);
  });
  it('se sabe quién trajo la última horda, no quién traerá la siguiente (E065)', () => {
    const ciudad = { x: 5000, y: 5000, radio: 8, nivel: 3 }, origen = { x: 9000, y: 5000 };
    const lanza = (imperio: string, texto: string) => { const c = C.nuevoCombate(); c.horda.proxima = 0.05; c.horda.clan = 'ceniza'; const s = correr(c, env({ ciudad, planOleada: () => ({ mult: 1, origen, imperio, texto }) }), 0.3); return { c, s: s.find((x) => x.tipo === 'horda')! }; };
    const a = lanza('draconis', 'el Imperio Draconiano (Draconia Magna)');
    expect(a.c.horda.quien).toBe(`el clan ${HO.CLANES.find((x) => x.id === a.s.clan)!.nombre}`);
    expect(lanza('marfil', 'el Reino de Marfil (Marfilia)').c.horda.quien).toBe('el ejército del Reino de Marfil');
    expect(lanza('jade', 'las Ciudades de Jade (Jadeópolis)').c.horda.quien).toBe('el ejército de las Ciudades de Jade');
  });

  it('H110: una criatura de mazmorra repetida da menos experiencia', () => {
    const xp = (p?: number) => { const c = C.nuevoCombate(); c.horda.proxima = 1e9; for (let i = 0; i < 9; i++) poner(c, 'jefe', 'horda', 5400 + i, 5000, { vida: 0, parteXp: p }); return correr(c, env(), 0.05).find((q) => q.tipo === 'xp')!.xp!; };
    expect(xp(0.15) / xp()).toBeCloseTo(0.15, 1);
  });
  it('v0.99.531: el ejército de otro reino trae más vida con cada horda, no más golpe (tiraba 28 edificios en 90 s)', () => {
    const ciudad = { x: 5000, y: 5000, radio: 8, nivel: 8 }, origen = { x: 9000, y: 5000 }, us = (n: number) => { const c = C.nuevoCombate(); c.horda.proxima = 0.05; c.horda.oleada = n; correr(c, env({ ciudad, era: 4, planOleada: () => ({ mult: 1, origen, imperio: 'tormenta', texto: 'x' }) }), 0.3); return c.unidades.filter((u) => u.tipo === 'marinero_tormenta'); };
    const [a, b] = [us(5)[0], us(25)[0]], golpe = (u: C.Unidad) => { let v = 0; const e = env({ rey: { x: 5300, y: 5000 }, ciudad, era: 4, casa: { blanco: (x, y) => ({ x, y, id: 1 }), golpear: (_id, d) => { v = d; } } }), c = C.nuevoCombate(); c.horda.proxima = 1e9; Object.assign(u, { x: 5000, y: 5004, cd: 0 }); c.unidades = [u]; correr(c, e, 0.3); return v; };
    expect(C.vidaMax(b)).toBeGreaterThan(C.vidaMax(a) * 1.3); expect(golpe(a)).toBeGreaterThan(0); expect(golpe(b)).toBeCloseTo(golpe(a));
  });
  it('la horda rodea un acantilado largo aunque haya que buscar mucho (E061)', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999;
    const muro = (x: number, y: number) => (x === 5015 && Math.abs(y - 5000) <= 60) || (Math.abs(y - 5000) === 60 && x >= 5015 && x < 5075); // ensenada: hay que salir hacia atrás
    poner(c, 'raptor', 'horda', 5030.5, 5000.5, { horda: true });
    const e = env({ rey: { x: 0, y: 0 }, ciudad: { x: 5000, y: 5000, radio: 4, nivel: 1 }, transitable: (x, y) => !muro(Math.floor(x), Math.floor(y)) }), u = c.unidades[0]; let pasa = false;
    for (let t = 0; t < 200 && !pasa; t += 0.1) { correr(c, e, 0.05); pasa = u.x < 5014; }
    expect(pasa).toBe(true);
  });

  it('los que no tienen salida no dejan sin camino a los demás (E059)', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999;
    // ocho encerrados en cajas de 1 casilla y, detrás en la lista, tres con un muro delante que se puede rodear
    const caja = (x: number, y: number) => y >= 5039 && y <= 5041 && !(y === 5040 && x % 3 === 0);
    const muro = (x: number, y: number) => x === 5015 && Math.abs(y - 5000) <= 6;
    const transitable = (x: number, y: number) => !caja(Math.floor(x), Math.floor(y)) && !muro(Math.floor(x), Math.floor(y));
    for (let i = 0; i < 8; i++) poner(c, 'raptor', 'horda', 4980 - (4980 % 3) + i * 3 + 0.5, 5040.5, { horda: true });
    for (let i = 0; i < 3; i++) poner(c, 'raptor', 'horda', 5020.5, 4999.5 + i, { horda: true });
    const e = env({ rey: { x: 0, y: 0 }, ciudad: { x: 5000, y: 5000, radio: 4, nivel: 1 }, transitable }), libres = c.unidades.slice(-3), pasan = new Set<C.Unidad>();
    for (let t = 0; t < 15; t += 0.1) { correr(c, e, 0.05); for (const u of libres) if (u.x < 5014) pasan.add(u); }
    expect(pasan.size).toBe(3);
  });

  it('seis lanceros con su Rey vencen a tres saqueadores', () => {
    const c = C.nuevoCombate();
    for (let i = 0; i < 6; i++) poner(c, 'lancero', 'rey', 5000 + i * 0.5, 5000);
    for (let i = 0; i < 3; i++) poner(c, 'saqueador', 'horda', 5004 + i * 0.5, 5000);
    correr(c, env(), 30);
    expect(c.unidades.filter((u) => u.bando === 'horda')).toHaveLength(0);
    expect(c.unidades.filter((u) => u.bando === 'rey').length).toBeGreaterThan(3);
  });

  it('los lanceros pegan más fuerte a las monturas', () => {
    const c = C.nuevoCombate();
    poner(c, 'lancero', 'rey', 100, 100);
    poner(c, 'raptor', 'horda', 100.8, 100);
    C.actualizarCombate(c, env({ rey: { x: 90, y: 100 } }), 0.01); // Rey lejos: sin bono de mando
    const raptor = c.unidades.find((u) => u.tipo === 'raptor')!;
    expect(C.DEFU.raptor.vida - raptor.vida).toBeCloseTo(6 * 1.6);
  });

  it('la horda llega cuando toca y saquea si nadie defiende', () => {
    const c = C.nuevoCombate();
    c.horda.proxima = 0.05;
    const ciudad = { x: 5000, y: 5000, radio: 14, nivel: 1 };
    const s = correr(c, env({ rey: { x: 0, y: 0 }, ciudad }), 60);
    expect(s.some((x) => x.tipo === 'horda')).toBe(true);
    expect(s.some((x) => x.tipo === 'saqueo')).toBe(true);
  });

  it('H018: con el Rey lejos la horda llega igual; con tregua, su reloj se para y sigue por donde iba', () => {
    const c = C.nuevoCombate(), ciudad = { x: 5000, y: 5000, radio: 14, nivel: 1 }, lejos = { rey: { x: 0, y: 0 }, ciudad }; c.horda.proxima = 200;
    C.actualizarCombate(c, env({ ...lejos, tregua: true }), 1); expect(c.horda.proxima).toBe(200); C.actualizarCombate(c, env(lejos), 1); expect(c.horda.proxima).toBe(199);
    c.horda.proxima = 0.05; expect(correr(c, env(lejos), 5).some((x) => x.tipo === 'horda')).toBe(true);
  });
  it('H018: la ciudad se defiende sola: con el Rey lejos, torres y guarnición acaban con la horda', () => {
    const c = C.nuevoCombate(), ciudad = { x: 5000, y: 5000, radio: 14, nivel: 1 }; c.orden = 'defender'; c.horda.proxima = 0.05; for (let i = 0; i < 8; i++) poner(c, 'espadachin', 'rey', 5000 + i * .5, 5004);
    const torres = [0, 1, 2, 3].map((i) => ({ x: 5000 + Math.cos(i * 1.57) * 6, y: 5000 + Math.sin(i * 1.57) * 6, nivel: 2 })), s = correr(c, env({ rey: { x: 0, y: 0 }, ciudad, torres }), 90);
    expect(s.some((x) => x.tipo === 'horda')).toBe(true); expect(c.unidades.some((u) => u.horda && u.vida > 0)).toBe(false);
  });
  it('las torres frenan a la horda', () => {
    // v0.99.10: es azar: se mira la media de varias hordas (v0.99.65: 12 en vez de 5, que alguna vez rozaba el límite)
    let saqueos = 0;
    for (let k = 0; k < 12; k++) {
      const c = C.nuevoCombate();
      c.horda.proxima = 0.05;
      const ciudad = { x: 5000, y: 5000, radio: 14, nivel: 1 };
      const torres = [0, 1, 2, 3].map((i) => ({ x: 5000 + Math.cos(i * 1.57) * 6, y: 5000 + Math.sin(i * 1.57) * 6, nivel: 2 }));
      saqueos += correr(c, env({ rey: { x: 0, y: 0 }, ciudad, torres }), 60).filter((x) => x.tipo === 'saqueo').length;
    }
    expect(saqueos / 12).toBeLessThan(1.2);
  });

  it('la trampa hiere a los enemigos que la pisan y tarda en rearmarse', () => {
    const c = C.nuevoCombate();
    poner(c, 'bruto', 'horda', 5000.5, 5000);
    poner(c, 'bruto', 'horda', 5030, 5000); // lejos: no le afecta
    const e = env({ rey: { x: 0, y: 0 }, torres: [{ x: 5000, y: 5000, nivel: 1, trampa: true }] });
    C.actualizarCombate(c, e, 0.01);
    const [cerca, lejos] = c.unidades;
    const max = C.DEFU.bruto.vida;
    expect(cerca.vida).toBeCloseTo(max - 45);
    expect(lejos.vida).toBe(max);
    C.actualizarCombate(c, e, 1); // aún rearmándose (7 s): no repite el golpe
    expect(cerca.vida).toBeCloseTo(max - 45);
  });

  it('la torre de vigía pega más fuerte y llega más lejos con la era', () => {
    let sitio = 7000; // la espera de cada torre se guarda por posición: una distinta en cada prueba
    const golpe = (era: number, dist: number) => {
      const c = C.nuevoCombate();
      sitio += 100;
      poner(c, 'bruto', 'horda', sitio + dist, sitio);
      C.actualizarCombate(c, env({ rey: { x: 0, y: 0 }, torres: [{ x: sitio, y: sitio, nivel: 1, era }] }), 0.01);
      return C.DEFU.bruto.vida - c.unidades[0].vida;
    };
    expect(golpe(1, 6)).toBeCloseTo(8);
    expect(golpe(5, 6)).toBeCloseTo(32);
    expect(golpe(1, 12)).toBe(0); // fuera de alcance en la era 1 (10)
    expect(golpe(5, 12)).toBeCloseTo(32); // la era 5 llega a 14
  });

  it('el cuartel entrena más rápido con la era', () => {
    const tiempo = (vel: number) => {
      const c = C.nuevoCombate();
      c.cola.push({ tipo: 'lancero', t: 10 });
      C.actualizarCombate(c, env({ cuartel: { x: 5000, y: 5000 }, velEntreno: vel, rey: { x: 0, y: 0 } }), 1);
      return c.cola.length ? c.cola[0].t : 0;
    };
    expect(tiempo(1)).toBeCloseTo(9);
    expect(tiempo(1 / 0.6)).toBeCloseTo(10 - 1 / 0.6);
  });

  it('arrasar un campamento da botín', () => {
    const c = C.nuevoCombate();
    const k = C.campamentosEn(0, 0, 1500, 1500, llano)[0];
    expect(k).toBeTruthy();
    const e = env({ rey: { x: k.x, y: k.y + 6 } });
    C.actualizarCombate(c, e, 0.01); // aparecen los guardias
    expect(c.unidades.some((u) => u.campamento === k.clave)).toBe(true);
    for (const u of c.unidades) if (u.campamento) u.vida = 0;
    const s = C.actualizarCombate(c, e, 0.01);
    expect(s.some((x) => x.tipo === 'botin')).toBe(true);
    expect(c.arrasados[k.clave]).toBeGreaterThan(0);
  });

  it('al vencer a la guarnición de una plaza NPC se avisa de que ha sido tomada', () => {
    const c = C.nuevoCombate();
    const plaza = { clave: 'plaza:draconis:1', x: 5010, y: 5000, nivel: 2 };
    C.actualizarCombate(c, env({ pasos: [plaza] }), 0.01);
    const guardias = c.unidades.filter((u) => u.campamento === plaza.clave);
    expect(guardias.length).toBeGreaterThan(0);
    for (const g of guardias) g.vida = 0;
    const s = C.actualizarCombate(c, env({ pasos: [plaza] }), 0.01);
    expect(s.some((x) => x.tipo === 'plaza-tomada' && x.clave === plaza.clave)).toBe(true);
  });

  it('un tirador rezagado en el borde de la correa no deja la oleada abierta para siempre', () => {
    const ciudad = { x: 5000, y: 5000, radio: 14, nivel: 5 };
    for (const duro of [30, 1e9]) {
      const c = C.nuevoCombate(); c.horda.proxima = 1e9;
      for (let i = 0; i < 8; i++) poner(c, 'espadachin', 'rey', 5013.8, 4998 + i * 0.5, { vida: 9999 });
      for (let i = 0; i < 2; i++) poner(c, 'tirador_ceniza', 'horda', 5018 + i, 5000 + i, { horda: true, vida: duro });
      let cerca = 99; for (let k = 0; k < 60; k++) { correr(c, env({ rey: { x: 5000, y: 5003 }, ciudad }), 1); for (const u of c.unidades) if (u.horda) cerca = Math.min(cerca, Math.hypot(u.x - 5000, u.y - 5000)); }
      if (duro === 30) expect(c.unidades.filter((u) => u.horda)).toHaveLength(0);
      else expect(cerca).toBeLessThan(12); // avanza aunque nadie lo eche
    }
  });
});

describe('v0.99.438 informes y oleadas de más', () => {
  it('con el Rey caído no sale un informe por cada instante de pelea', () => {
    const c = C.nuevoCombate(); c.rey.muerto = 30; let n = 0;
    for (let i = 0; i < 6; i++) { poner(c, 'lancero', 'rey', 5000 + i * 0.3, 5000); poner(c, 'saqueador', 'horda', 5001 + i * 0.3, 5000); }
    for (let i = 0; i < 400; i++) n += C.actualizarCombate(c, env(), 0.05).filter((s) => s.tipo === 'informe').length;
    expect(n).toBeLessThanOrEqual(1);
  });
  it('H034: si caen todos los que atacaban la ciudad, es victoria aunque cueste más bajas; si alguno se lleva botín, no', () => {
    const parte = (huye: boolean) => { const c = C.nuevoCombate(); c.horda.proxima = 9999; c.rey.muerto = 9999;
      for (let i = 0; i < 6; i++) poner(c, 'lancero', 'rey', 5030, 5000 + i); poner(c, 'saqueador', 'horda', 5031, 5002); if (huye) poner(c, 'saqueador', 'horda', 5031, 5003);
      for (const u of c.unidades) if (u.bando === 'horda') u.horda = true;
      C.actualizarCombate(c, env(), 0.05); expect(c.batalla).toBeTruthy();
      const mios = c.unidades.filter((u) => u.bando === 'rey'), suyos = c.unidades.filter((u) => u.bando === 'horda'); for (const u of mios.slice(0, 4)) u.vida = 0; suyos[0].vida = 0; if (huye) { suyos[1].vida = 0; suyos[1].fuera = true; }
      for (let i = 0; i < 200 && !c.informes?.length; i++) C.actualizarCombate(c, env(), 0.05); return c.informes![0]; };
    expect(parte(false)).toMatchObject({ resultado: 'victoria', costosa: true }); expect(parte(true).resultado).toBe('derrota');
  });
  it('la invasión de temporada solo engorda la próxima horda', () => {
    const tam = (extra?: number) => { const c = C.nuevoCombate(); c.horda.oleada = 6; c.horda.proxima = 0.01; c.horda.extra = extra; C.actualizarCombate(c, env({ ciudad: { x: 5000, y: 5000, radio: 14, nivel: 1 } }), 0.05); return [c.horda.inicial!, c.horda.oleada, c.horda.extra] as const; };
    let con = 0, sin = 0; for (let i = 0; i < 12; i++) { con += tam(4)[0]; sin += tam()[0]; }
    expect(con).toBeGreaterThan(sin); expect(tam(4)[1]).toBe(7); expect(tam(4)[2]).toBeUndefined();
  });
  it('con frío mortal el Rey no se cura solo: aguanta lo mismo sea débil o fuerte (C020)', () => {
    const aguanta = (extra: number) => { const c = C.nuevoCombate(); c.horda.proxima = 9999; c.reyExtra = { vida: extra, ataque: 0 }; c.rey.vida = C.vidaRey(c); const v = C.vidaRey(c); for (let t = 0; t < 600; t++) { c.rey.vida -= v * FRIO_POR_SEG; C.actualizarCombate(c, env({ helado: true }), 1); if (c.rey.muerto > 0) return t; } return 600; };
    expect(aguanta(0)).toBeLessThan(180); expect(Math.abs(aguanta(0) - aguanta(400))).toBeLessThan(5);
  });
  it('v0.99.496 (H038): quien muere de frío se dice aparte de quien cae peleando', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999; for (let i = 0; i < 3; i++) C.crearUnidad(c, 'mosquetero', 'rey', 5000 + i, 5000);
    c.unidades[0].vida = 0; c.unidades[0].helado = true; c.unidades[1].vida = 0; const t = C.actualizarCombate(c, env(), 0.05).map((s) => s.texto);
    expect(t).toContain('Un soldado (mosquetero) ha muerto de frío'); expect(t).toContain('Ha caído un mosquetero');
  });
  it('una tropa parada al lado de su sitio no busca caminos; si está lejos, sí (C017)', () => {
    const muro = (x: number, y: number) => !(x >= 5001 && x < 5003 && y > 4990 && y < 5010), n0 = C.rutasBuscadas.n;
    const c = C.nuevoCombate(); c.horda.proxima = 9999; C.crearUnidad(c, 'mosquetero', 'rey', 5000.5, 5000, { orden: { x: 5002, y: 5000 } });
    for (let t = 0; t < 300; t++) C.actualizarCombate(c, env({ transitable: muro }), 0.1);
    expect(C.rutasBuscadas.n - n0).toBe(0);
    c.unidades[0].orden = { x: 5006, y: 5000 }; for (let t = 0; t < 600; t++) C.actualizarCombate(c, env({ transitable: muro }), 0.1);
    expect(C.rutasBuscadas.n - n0).toBeGreaterThan(0); expect(Math.hypot(c.unidades[0].x - 5006, c.unidades[0].y - 5000)).toBeLessThan(2.6);
  });
  it('ante una muralla cerrada no busca camino en cada fotograma; si se abre brecha, entra (E080)', () => {
    let brecha = false; const n0 = C.rutasBuscadas.n;
    const muro = (x: number, y: number) => { const d = Math.max(Math.abs(x - 5020), Math.abs(y - 5000)); return !(d >= 8 && d < 10) || (brecha && x > 5020 && Math.abs(y - 5000) < 1.5); };
    const c = C.nuevoCombate(); c.horda.proxima = 9999; for (let i = 0; i < 12; i++) C.crearUnidad(c, 'mosquetero', 'rey', 5000.5, 4994 + i, { orden: { x: 5020, y: 5000 } });
    for (let t = 0; t < 600; t++) C.actualizarCombate(c, env({ transitable: muro }), 0.1); // un minuto
    expect(C.rutasBuscadas.n - n0).toBeLessThan(60); // antes, 119 entre los doce (y con la muralla grande, cada una unos 100 ms)
    brecha = true; for (let t = 0; t < 600; t++) C.actualizarCombate(c, env({ transitable: muro }), 0.1);
    expect(Math.hypot(c.unidades[0].x - 5020, c.unidades[0].y - 5000)).toBeLessThan(3);
  });
  it('las tropas que se quedan a miles de casillas del Rey no buscan caminos sin parar, y siguen acercándose (E080)', () => {
    const c = C.nuevoCombate(), n0 = C.rutasBuscadas.n; c.horda.proxima = 9999;
    const muro = (x: number, y: number) => !(((x % 40) + 40) % 40 < 2 && ((y % 30) + 30) % 30 > 4); // vallas con huecos: la línea recta nunca está libre
    for (let i = 0; i < 20; i++) C.crearUnidad(c, 'mosquetero', 'rey', 5010 + i * 0.5, 5000);
    const rey = { x: 5000, y: -15000 }, d0 = c.unidades[0].y;
    for (let t = 0; t < 600; t++) C.actualizarCombate(c, env({ transitable: muro, rey }), 0.1);
    expect(C.rutasBuscadas.n - n0).toBeLessThan(20 * 12); expect(c.unidades[0].y).toBeLessThan(d0 - 40);
  });
  it('los de espada alcanzan al chamán que retrocede: no se escapa para siempre (C024)', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999; const vi = HO.VARIANTES.findIndex((v) => v.papel.id === 'chaman');
    for (let i = 0; i < 6; i++) poner(c, 'guardia_real', 'rey', 5000 + i * 0.6, 5001);
    poner(c, HO.VARIANTES[vi].papel.base, 'horda', 5001, 4996, { zona: 'asalto:x', var: vi });
    correr(c, env({ rey: { x: 5000, y: 5003 } }), 40);
    expect(c.unidades.some((u) => u.bando !== 'rey')).toBe(false);
  });
  it('los heridos acorralados junto al Rey se defienden (C025)', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999; const rey = { x: 5000, y: 5000 };
    for (let i = 0; i < 10; i++) poner(c, 'coracero_acero', 'rey', 4999 + (i % 4) * 0.6, 5000.6 + Math.floor(i / 4) * 0.5, { vida: C.DEFU.coracero_acero.vida * 0.2 });
    for (let i = 0; i < 4; i++) poner(c, 'saqueador', 'horda', 4999 + i * 0.5, 4998, { zona: 'asalto:x' });
    correr(c, env({ rey }), 25);
    expect(c.unidades.filter((u) => u.bando !== 'rey').length).toBe(0);
  });
});
