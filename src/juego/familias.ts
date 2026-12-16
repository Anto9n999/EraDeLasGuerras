/** v0.99.88: FAMILIAS de la ciudad (lógica pura): vecinos con nombre que se casan, tienen hijos, envejecen y mueren; algunos se hacen
 *  famosos. Árbol genealógico de los vecinos y de la dinastía del Rey (herederos). Un año del juego = 120 s. */
export interface Persona { id: number; nombre: string; familia: string; sexo: 'm' | 'f'; edad: number; oficio: string; pareja?: number; padres?: [number, number]; vivo: boolean; fama: number; realeza?: boolean; /** v0.99.93: cómo lo trata el Rey (coaccion.ts) */ trato?: 'esclavo' | 'amenazado' | 'sobornado' }
export interface Familias { gente: Persona[]; sig: number; t: number; hist: string[]; bodasReales: number }
export const nuevasFamilias = (): Familias => ({ gente: [], sig: 1, t: 0, hist: [], bodasReales: 0 });
export const normalizarFam = (x?: Partial<Familias>): Familias => ({ ...nuevasFamilias(), ...(x ?? {}), gente: x?.gente ?? [], hist: x?.hist ?? [] });
export const AÑO_S = 120;
const M = ['Aldo', 'Berto', 'Cael', 'Dorian', 'Edric', 'Fenn', 'Garrick', 'Hugo', 'Ivo', 'Joren', 'Kael', 'Loren', 'Marek', 'Nilo', 'Orin', 'Pedro'];
const F = ['Alda', 'Brisa', 'Clara', 'Dara', 'Elena', 'Faye', 'Gala', 'Hilda', 'Iris', 'Jade', 'Kira', 'Lena', 'Mara', 'Nora', 'Olia', 'Perla'];
const A = ['Escama', 'Hierro', 'Vapor', 'Piedra', 'Brasa', 'Rocío', 'Colmillo', 'Engranaje', 'Ceniza', 'Trigo', 'Cobre', 'Bruma'];
const OFICIOS = ['herrero', 'panadera', 'tejedor', 'cantero', 'cazador', 'boticaria', 'tabernero', 'maestra', 'cartero', 'pescador'];
/** Profesiones raras: pocos vecinos las tienen y cada una aporta un pequeño bono propio. */
export const RARAS: Record<string, { oro: number; prod: number }> = { alquimista: { oro: 0.012, prod: 0 }, cartógrafo: { oro: 0.01, prod: 0.005 }, 'domador de dragones': { oro: 0, prod: 0.015 }, relojero: { oro: 0, prod: 0.012 } };
const pick = <T,>(l: T[], a: () => number) => l[Math.floor(a() * l.length)];
export const vivos = (f: Familias) => f.gente.filter((p) => p.vivo);
export const porId = (f: Familias, id?: number) => (id === undefined ? undefined : f.gente.find((p) => p.id === id));
const nueva = (f: Familias, sexo: 'm' | 'f', edad: number, familia: string, azar: () => number, extra: Partial<Persona> = {}): Persona => {
  const p: Persona = { id: f.sig++, nombre: pick(sexo === 'm' ? M : F, azar), familia, sexo, edad, oficio: azar() < 0.08 ? pick(Object.keys(RARAS), azar) : pick(OFICIOS, azar), vivo: true, fama: 0, ...extra };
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
      p.edad++;
      if (p.fama > 0 || p.edad > 25) p.fama = Math.min(100, p.fama + (azar() < 0.15 ? 1 : 0));
      const rm = p.edad > 60 ? (p.edad - 60) * 0.02 : 0.002;
      if (azar() < rm) {
        p.vivo = false; const pa = porId(f, p.pareja); if (pa) pa.pareja = undefined;
        const t = `✝ ${p.nombre} ${p.familia} muere a los ${p.edad} años${p.fama >= 40 ? ' (era muy querido)' : ''}${p.realeza ? ' — luto en el reino' : ''}.`; apunta(f, t); r.avisos.push(t); if (p.fama >= 40 || p.realeza) r.animo -= 2;
      }
    }
    const v = vivos(f);
    // bodas
    const sm = v.filter((p) => !p.pareja && p.edad >= 18 && p.sexo === 'm'), sf = v.filter((p) => !p.pareja && p.edad >= 18 && p.sexo === 'f');
    if (sm.length && sf.length && azar() < 0.5) {
      const a = pick(sm, azar), b = pick(sf, azar); a.pareja = b.id; b.pareja = a.id;
      const t = `💍 Boda: ${a.nombre} ${a.familia} y ${b.nombre} ${b.familia}.`; apunta(f, t); r.avisos.push(t); r.animo += 1;
    }
    // hijos
    if (v.length < Math.min(MAX_VECINOS, pob)) for (const m of v) if (m.sexo === 'f' && m.pareja && m.edad >= 18 && m.edad <= 42 && azar() < 0.18 + (felicidad > 60 ? 0.1 : 0)) {
      const pa = porId(f, m.pareja); if (!pa || !pa.vivo) continue;
      const h = nueva(f, azar() < 0.5 ? 'm' : 'f', 0, pa.familia, azar, { padres: [pa.id, m.id], realeza: m.realeza || pa.realeza });
      const t = `👶 Nace ${h.nombre} ${h.familia}, hijo de ${pa.nombre} y ${m.nombre}${h.realeza ? ' — ¡un heredero para el reino!' : ''}.`; apunta(f, t); r.avisos.push(t); r.animo += h.realeza ? 2 : 0;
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
export const bonoOficios = (f: Familias) => { let oro = 0, prod = 0; for (const p of vivos(f)) { const r = RARAS[p.oficio]; if (r && p.edad >= 16) { oro += r.oro; prod += r.prod; } } return { oro: Math.min(0.05, oro), prod: Math.min(0.05, prod) }; };
