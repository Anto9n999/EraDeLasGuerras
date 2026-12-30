/** v0.99.88: FAMILIAS de la ciudad (lógica pura): vecinos con nombre que se casan, tienen hijos, envejecen y mueren; algunos se hacen
 *  famosos. Árbol genealógico de los vecinos y de la dinastía del Rey (herederos). Un año del juego = 120 s. */
export interface Persona { id: number; nombre: string; familia: string; sexo: 'm' | 'f'; edad: number; oficio: string; pareja?: number; padres?: [number, number]; vivo: boolean; fama: number; realeza?: boolean; /** v0.99.93: cómo lo trata el Rey (coaccion.ts) */ trato?: 'esclavo' | 'amenazado' | 'sobornado'; /** v0.99.239: el Rey del jugador (y los que lo fueron) */ /** v0.99.483: hijo o hija del Rey de verdad (id en hijos.ts) y nombre de su madre */ hijo?: number; madre?: string; esRey?: boolean; fueRey?: boolean }
export interface Familias { gente: Persona[]; sig: number; t: number; hist: string[]; bodasReales: number }
export const nuevasFamilias = (): Familias => ({ gente: [], sig: 1, t: 0, hist: [], bodasReales: 0 });
/** El Rey y su familia: no se les puede esclavizar, amenazar ni sobornar. */
const deLaCasa = (p: Persona) => !!(p.realeza || p.esRey || p.fueRey);
/** v0.99.502 (H079): esposa del Rey (del que reina o de uno anterior): sigue en Tu familia, así que ni se casa con un vecino ni muere de vieja */
export const esposaDelRey = (p: Persona) => !!p.realeza && p.sexo === 'f' && !p.padres && p.hijo === undefined && p.oficio === 'Reina';
/** H079: deshace las bodas de esposas del Rey con vecinos que hicieron las partidas anteriores */
function descasar(f: Familias): Familias {
  for (const p of f.gente) { if (!p.vivo || !esposaDelRey(p)) continue; const pa = porId(f, p.pareja); if (!pa || pa.esRey || pa.fueRey) continue; p.pareja = undefined; if (pa.pareja === p.id) pa.pareja = undefined; }
  return f;
}
export const normalizarFam = (x?: Partial<Familias>): Familias => descasar({ ...nuevasFamilias(), ...(x ?? {}), gente: (x?.gente ?? []).map((p) => ({ ...p, oficio: oficioPara(p.oficio, p.sexo), ...(p.trato && deLaCasa(p) ? { trato: undefined } : {}) })), hist: x?.hist ?? [] });
export const AÑO_S = 120;
const M = ['Aldo', 'Berto', 'Cael', 'Dorian', 'Edric', 'Fenn', 'Garrick', 'Hugo', 'Ivo', 'Joren', 'Kael', 'Loren', 'Marek', 'Nilo', 'Orin', 'Pedro'];
const F = ['Alda', 'Brisa', 'Clara', 'Dara', 'Elena', 'Faye', 'Gala', 'Hilda', 'Iris', 'Jade', 'Kira', 'Lena', 'Mara', 'Nora', 'Olia', 'Perla'];
const A = ['Escama', 'Hierro', 'Vapor', 'Piedra', 'Brasa', 'Rocío', 'Colmillo', 'Engranaje', 'Ceniza', 'Trigo', 'Cobre', 'Bruma'];
/** cada oficio, en masculino y en femenino (en este orden se sortean) */
const PARES: [m: string, f: string][] = [['herrero', 'herrera'], ['panadero', 'panadera'], ['tejedor', 'tejedora'], ['cantero', 'cantera'], ['cazador', 'cazadora'], ['boticario', 'boticaria'], ['tabernero', 'tabernera'], ['maestro', 'maestra'], ['cartero', 'cartera'], ['pescador', 'pescadora'], ['alquimista', 'alquimista'], ['cartógrafo', 'cartógrafa'], ['domador de dragones', 'domadora de dragones'], ['relojero', 'relojera']];
const OFICIOS = PARES.slice(0, 10).map((p) => p[0]);
/** el oficio dicho como toca para esa persona; lo que no es un oficio (Rey, Reina…) se deja igual */
export const oficioPara = (oficio: string, sexo: 'm' | 'f') => { const p = PARES.find((q) => q.includes(oficio)); return p ? p[sexo === 'm' ? 0 : 1] : oficio; };
/** Profesiones raras: pocos vecinos las tienen y cada una aporta un pequeño bono propio. */
export const RARAS: Record<string, { oro: number; prod: number }> = { alquimista: { oro: 0.012, prod: 0 }, cartógrafo: { oro: 0.01, prod: 0.005 }, 'domador de dragones': { oro: 0, prod: 0.015 }, relojero: { oro: 0, prod: 0.012 } };
const pick = <T,>(l: T[], a: () => number) => l[Math.floor(a() * l.length)];
export const vivos = (f: Familias) => f.gente.filter((p) => p.vivo);
export const porId = (f: Familias, id?: number) => (id === undefined ? undefined : f.gente.find((p) => p.id === id));
const nueva = (f: Familias, sexo: 'm' | 'f', edad: number, familia: string, azar: () => number, extra: Partial<Persona> = {}): Persona => {
  const p: Persona = { id: f.sig++, nombre: pick(sexo === 'm' ? M : F, azar), familia, sexo, edad, oficio: oficioPara(azar() < 0.08 ? pick(Object.keys(RARAS), azar) : pick(OFICIOS, azar), sexo), vivo: true, fama: 0, ...extra };
  f.gente.push(p); return p;
};
const apunta = (f: Familias, t: string) => { f.hist.unshift(t); f.hist.length = Math.min(f.hist.length, 8); };
export const MAX_VECINOS = 40;
export interface Res { avisos: string[]; animo: number; oro: number }
/** `reyVive`: ¿hay castillo? (permite la dinastía). `pob` población; `felicidad` 0-100. */
export function tick(f: Familias, dt: number, pob: number, felicidad: number, castillo: boolean, azar: () => number = Math.random): Res {
  const r: Res = { avisos: [], animo: 0, oro: 0 };
  if (pob < 8) return r;
  if (!f.gente.length) {
    for (let i = 0; i < 4; i++) { const fam = pick(A, azar); nueva(f, 'm', 20 + Math.floor(azar() * 15), fam, azar); nueva(f, 'f', 20 + Math.floor(azar() * 15), pick(A, azar), azar); }
  }
  f.t += dt;
  while (f.t >= AÑO_S) {
    f.t -= AÑO_S;
    for (const p of vivos(f)) {
      // v0.99.239: el Rey del jugador solo muere en combate · v0.99.438: su esposa tampoco muere de vieja (el juego la da por viva) y ninguno envejece más allá de los 60:
      // a las 3 horas la Reina «moría» cada 2 minutos y volvía a entrar en el árbol, con luto cada vez
      if (p.esRey || porId(f, p.pareja)?.esRey || esposaDelRey(p)) { p.edad = p.edad < 60 ? p.edad + 1 : 60; continue; }
      if (p.hijo !== undefined) { if (p.edad >= 18) p.edad = Math.max(p.edad, Math.min(EDAD_HIJO, p.edad + 1)); continue; } // los hijos del Rey no mueren por azar: heredan (los bebés crecen en sincronizarHijos)
      p.edad++;
      if (p.fama > 0 || p.edad > 25) p.fama = Math.min(100, p.fama + (azar() < 0.15 ? 1 : 0));
      const rm = p.edad > 60 ? (p.edad - 60) * 0.02 : 0.002;
      if (azar() < rm) {
        p.vivo = false; const pa = porId(f, p.pareja); if (pa) pa.pareja = undefined;
        const t = `✝ ${p.nombre} ${p.familia} muere a los ${p.edad} años${p.fama >= 40 ? ` (era muy ${p.sexo === 'f' ? 'querida' : 'querido'})` : ''}${p.realeza ? ' — luto en el reino' : ''}.`; apunta(f, t); r.avisos.push(t); if (p.fama >= 40 || p.realeza) r.animo -= 2;
      }
    }
    const v = vivos(f);
    // bodas
    const sm = v.filter((p) => !p.pareja && p.edad >= 18 && p.sexo === 'm' && !p.esRey && p.hijo === undefined), sf = v.filter((p) => !p.pareja && p.edad >= 18 && p.sexo === 'f' && p.hijo === undefined && !esposaDelRey(p));
    if (sm.length && sf.length && azar() < 0.5) {
      const a = pick(sm, azar), b = pick(sf, azar); a.pareja = b.id; b.pareja = a.id;
      const t = `💍 Boda: ${a.nombre} ${a.familia} ${/^H?[IÍ]/i.test(b.nombre) ? 'e' : 'y'} ${b.nombre} ${b.familia}.`; apunta(f, t); r.avisos.push(t); r.animo += 1;
    }
    // hijos
    if (v.length < Math.min(MAX_VECINOS, pob)) for (const m of v) if (m.sexo === 'f' && m.pareja && m.edad >= 18 && m.edad <= 42 && azar() < 0.18 + (felicidad > 60 ? 0.1 : 0)) {
      const pa = porId(f, m.pareja); if (!pa || !pa.vivo || pa.esRey) continue; // v0.99.483: los hijos del Rey solo nacen de verdad (hijos.ts); aquí salían herederos que no existían
      const h = nueva(f, azar() < 0.5 ? 'm' : 'f', 0, pa.familia, azar, { padres: [pa.id, m.id], realeza: m.realeza || pa.realeza });
      const t = `👶 Nace ${h.nombre} ${h.familia}, ${h.sexo === 'f' ? 'hija' : 'hijo'} de ${pa.nombre} ${/^H?[IÍ]/i.test(m.nombre) ? 'e' : 'y'} ${m.nombre}${h.realeza ? ' — ¡un heredero para el reino!' : '.'}`; apunta(f, t); r.avisos.push(t); r.animo += h.realeza ? 2 : 0;
    }
    // la dinastía: cuando hay castillo y suficiente gente, el Rey se casa
    if (castillo && pob >= 30 && !f.gente.some((p) => p.realeza) ) {
      const rey = nueva(f, 'm', 30, 'del Reino', azar, { nombre: 'El Rey', realeza: true, oficio: 'rey', fama: 60 }), rei = nueva(f, 'f', 27, 'de la Corte', azar, { nombre: pick(['Reina Alda', 'Reina Iris', 'Reina Mara'], azar), realeza: true, oficio: 'consorte', fama: 40 });
      rey.pareja = rei.id; rei.pareja = rey.id; f.bodasReales++;
      const t = '👑 ¡Boda real! El Rey toma consorte; la dinastía comienza.'; apunta(f, t); r.avisos.push(t); r.animo += 5;
    }
    if (f.gente.length > 150) f.gente = f.gente.filter((p) => p.vivo || p.fama >= 40 || p.realeza).slice(-120);
  }
  // los famosos dan oro (turistas y clientes)
  r.oro = 0;
  return r;
}
export const famosos = (f: Familias) => vivos(f).filter((p) => p.fama >= 25);
/** Los famosos con los que el Rey puede usar mano dura (todos menos su propia familia). */
export const tratables = (f: Familias) => famosos(f).filter((p) => !deLaCasa(p) && !porId(f, p.pareja)?.esRey);
export const bonoFamosos = (f: Familias) => Math.min(0.15, famosos(f).reduce((a, p) => a + 0.015 * (p.trato === 'esclavo' ? 2 : p.trato === 'sobornado' ? 1.3 : 1), 0));
export const herederos = (f: Familias) => vivos(f).filter((p) => p.realeza && p.padres);
/** Árbol: parejas con sus hijos debajo (solo las raíces: los que no tienen padres). */
export function arbol(f: Familias): { texto: string; nivel: number }[] {
  const out: { texto: string; nivel: number }[] = [], visto = new Set<number>();
  const nom = (p: Persona) => `${p.vivo ? '' : '✝ '}${p.nombre} ${p.familia} (${p.edad}, ${p.oficio})${p.fama >= 25 ? ' ⭐' : ''}`;
  const baja = (p: Persona, n: number) => {
    if (visto.has(p.id)) return; visto.add(p.id);
    const pa = porId(f, p.pareja); if (pa) visto.add(pa.id);
    out.push({ texto: `${nom(p)}${pa ? ` ⚭ ${nom(pa)}` : ''}`, nivel: n });
    for (const h of f.gente.filter((q) => q.padres && (q.padres[0] === p.id || q.padres[1] === p.id))) baja(h, n + 1);
  };
  for (const p of f.gente) if (!p.padres && (p.vivo || p.realeza || p.fama >= 40)) baja(p, 0);
  return out;
}

/** Bono de las profesiones raras (máx. +5 %). */
export const bonoOficios = (f: Familias) => { let oro = 0, prod = 0; for (const p of vivos(f)) { const r = RARAS[oficioPara(p.oficio, 'm')]; if (r && p.edad >= 16) { oro += r.oro; prod += r.prod; } } return { oro: Math.min(0.05, oro), prod: Math.min(0.05, prod) }; };

// v0.99.233: ÁRBOL GENEALÓGICO GRÁFICO: cada familia con sus parejas, hijos, nietos… (para dibujarlo como un árbol de verdad)
export interface NodoArbol { p: Persona; pa?: Persona; hijos: NodoArbol[] }
export interface RamaFamilia { familia: string; real: boolean; raices: NodoArbol[]; n: number; gen: number }
export function arbolesPorFamilia(f: Familias): RamaFamilia[] {
  const visto = new Set<number>();
  const hijosDe = (a: number, b?: number) => f.gente.filter((q) => q.padres && (q.padres.includes(a) || (b !== undefined && q.padres.includes(b))));
  const crea = (p: Persona): NodoArbol => {
    visto.add(p.id); const pa = porId(f, p.pareja); if (pa) visto.add(pa.id);
    return { p, pa, hijos: hijosDe(p.id, pa?.id).filter((h) => !visto.has(h.id)).sort((x, y) => y.edad - x.edad).map(crea) };
  };
  const cuenta = (n: NodoArbol): number => 1 + (n.pa ? 1 : 0) + n.hijos.reduce((s, h) => s + cuenta(h), 0);
  const prof = (n: NodoArbol): number => 1 + Math.max(0, ...n.hijos.map(prof));
  // raíces: sin padres conocidos (o con padres que ya no están en la lista)
  const raices = f.gente.filter((p) => !p.padres || !porId(f, p.padres[0]) && !porId(f, p.padres[1]));
  // primero los que más descendencia tienen, para que el árbol salga entero desde el más antiguo
  const desc = (p: Persona): number => { const hs = hijosDe(p.id, p.pareja); return hs.length + hs.reduce((s, h) => s + desc(h), 0); };
  raices.sort((a, b) => desc(b) - desc(a) || b.edad - a.edad);
  const por = new Map<string, RamaFamilia>();
  for (const r of raices) {
    if (visto.has(r.id)) continue;
    const n = crea(r), fam = r.familia;
    const rama = por.get(fam) ?? { familia: fam, real: false, raices: [], n: 0, gen: 0 };
    rama.raices.push(n); rama.n += cuenta(n); rama.gen = Math.max(rama.gen, prof(n)); rama.real ||= !!(r.realeza || n.pa?.realeza);
    por.set(fam, rama);
  }
  return [...por.values()].sort((a, b) => Number(b.real) - Number(a.real) || b.n - a.n);
}

/** v0.99.415: EL ÁRBOL DEL JUGADOR: solo los reyes que ha llevado, sus esposas y su descendencia (ni familias del pueblo ni otra realeza). */
export function arbolReal(f: Familias): { raices: NodoArbol[]; gente: Persona[]; n: number; gen: number; hist: string[] } {
  const casa = new Set<number>(), reyes = f.gente.filter((p) => p.esRey || p.fueRey), cola = [...reyes];
  while (cola.length) { const p = cola.pop()!; if (casa.has(p.id)) continue; casa.add(p.id); for (const h of f.gente) if (h.padres?.includes(p.id)) cola.push(h); }
  const visto = new Set<number>(), gente: Persona[] = [];
  const crea = (p: Persona): NodoArbol => {
    visto.add(p.id); gente.push(p); const madre = f.gente.find((q) => casa.has(q.id) && q.padres?.includes(p.id))?.padres?.find((k) => k !== p.id), q = porId(f, p.pareja) ?? porId(f, madre), pa = q && !visto.has(q.id) ? q : undefined;
    if (pa) { visto.add(pa.id); gente.push(pa); }
    return { p, pa, hijos: f.gente.filter((h) => casa.has(h.id) && !visto.has(h.id) && !!h.padres && h.padres.includes(p.id)).sort((x, y) => y.edad - x.edad).map((h) => crea(h)) };
  };
  const raices = f.gente.filter((p) => casa.has(p.id) && !p.padres?.some((k) => casa.has(k))).sort((x, y) => Number(!!x.esRey) - Number(!!y.esRey)).flatMap((p) => (visto.has(p.id) ? [] : [crea(p)]));
  const prof = (n: NodoArbol): number => 1 + Math.max(0, ...n.hijos.map(prof));
  return { raices, gente, n: gente.length, gen: Math.max(0, ...raices.map(prof)), hist: f.hist.filter((t) => gente.some((p) => t.includes(`${p.nombre} ${p.familia}`))) };
}

// v0.99.239: EL REY DEL JUGADOR en el árbol genealógico: él, su esposa (la Reina) y, cuando muere, su hijo como nuevo Rey.
export interface DatosReal { nombre: string; dinastia: string; esposa?: { nombre: string; titulo: string } | null }
export function sincronizarRey(f: Familias, d: DatosReal, azar: () => number = Math.random): Persona {
  let rey = f.gente.find((p) => p.esRey && p.vivo);
  if (!rey) rey = nueva(f, 'm', 30, d.dinastia, azar, { nombre: d.nombre, realeza: true, oficio: 'Rey', fama: 60, esRey: true });
  rey.nombre = d.nombre; rey.familia = d.dinastia; rey.oficio = 'Rey';
  if (d.esposa) {
    let e = porId(f, rey.pareja);
    if (!e || !e.vivo || e.nombre !== d.esposa.nombre) {
      { const de = d.esposa, dif = f.gente.filter((p) => !p.vivo && p.realeza && p.sexo === 'f' && p.nombre === de.nombre && p.familia === de.titulo && !f.gente.some((h) => h.padres?.includes(p.id))); if (dif.length) f.gente = f.gente.filter((p) => !dif.includes(p)); } // copias de partidas anteriores
      e = f.gente.find((p) => p.vivo && p.realeza && p.sexo === 'f' && p.nombre === d.esposa!.nombre) ?? nueva(f, 'f', Math.max(18, Math.min(57, rey.edad - 3)), d.esposa.titulo, azar, { nombre: d.esposa.nombre, realeza: true, oficio: 'Reina', fama: 40 });
      const vieja = porId(f, rey.pareja); if (vieja && vieja !== e && vieja.pareja === rey.id) vieja.pareja = undefined;
      rey.pareja = e.id; e.pareja = rey.id;
    }
  }
  return rey;
}
export const EDAD_HIJO = 35;
export interface HijoReal { id: number; nombre: string; mujer: boolean; madreNombre: string; /** de 0 (recién nacido) a 1 (18 años) */ crecido: number }
/** v0.99.483: los hijos de verdad del Rey (los que nacen en el Dormitorio) entran en el árbol, y se quitan los inventados de antes. */
export function sincronizarHijos(f: Familias, hijos: HijoReal[], azar: () => number = Math.random): void {
  const rey = f.gente.find((p) => p.esRey && p.vivo); if (!rey) return;
  const falsos = new Set(f.gente.filter((p) => p.hijo === undefined && !p.esRey && !p.fueRey && p.padres?.includes(rey.id) && !f.gente.some((h) => h.padres?.includes(p.id))).map((p) => p.id));
  if (falsos.size) { f.gente = f.gente.filter((p) => !falsos.has(p.id)); for (const p of f.gente) if (p.pareja !== undefined && falsos.has(p.pareja)) p.pareja = undefined; }
  for (const h of hijos) {
    const edad = Math.floor(18 * Math.max(0, Math.min(1, h.crecido))), reina = porId(f, rey.pareja);
    const p = f.gente.find((q) => q.hijo === h.id && !q.fueRey) ?? nueva(f, h.mujer ? 'f' : 'm', edad, rey.familia, azar, { hijo: h.id, realeza: true, madre: h.madreNombre, padres: [rey.id, reina?.nombre === h.madreNombre ? reina.id : rey.id] });
    if (p.esRey) continue;
    p.nombre = h.nombre; p.oficio = h.mujer ? 'Princesa' : 'Príncipe'; if (p.edad < 18 || edad < 18) p.edad = edad;
  }
}
/** El Rey cae: queda en el árbol como difunto y su hijo (con la Reina) pasa a ser el Rey. */
export function reyMuere(f: Familias, nuevoNombre: string, azar: () => number = Math.random, idHijo?: number, /** v0.99.500 (H064): sin hijos, reina su hermano menor */ hermano = false): Persona | null {
  const rey = f.gente.find((p) => p.esRey && p.vivo); if (!rey) return null;
  const madre = porId(f, rey.pareja);
  rey.vivo = false; rey.esRey = false; rey.fueRey = true;
  if (madre) madre.pareja = undefined;
  const suyo = idHijo === undefined ? undefined : f.gente.find((p) => p.vivo && p.hijo === idHijo && p.sexo === 'm');
  if (suyo) Object.assign(suyo, { nombre: nuevoNombre, edad: Math.max(16, Math.min(36, suyo.edad)), oficio: 'Rey', fama: 50, esRey: true });
  const hijo = suyo ?? nueva(f, 'm', Math.max(16, Math.min(36, rey.edad - (hermano ? 5 : 24))), rey.familia, azar, { nombre: nuevoNombre, realeza: true, oficio: 'Rey', fama: 50, esRey: true, ...(hermano ? { padres: rey.padres } : { padres: [rey.id, madre?.id ?? rey.id] as [number, number] }) });
  apunta(f, `👑 Muere el Rey ${rey.nombre}. Su ${hermano ? 'hermano' : 'hijo'} ${hijo.nombre} toma la corona.`);
  return hijo;
}
