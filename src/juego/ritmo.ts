// Simulación de la primera hora de un jugador "razonable" (sin DOM) para revisar el ritmo:
// cuándo llega cada edificio, cuánta gente hay, cuántos soldados cuando llega cada horda.
import * as E from './economia';
import * as C from './combate';
import * as G from './guia';
import type { TipoEd } from './economia';

export interface Informe {
  hitos: { t: number; texto: string }[];
  muestras: { min: number; pob: number; viv: number; soldados: number; rec: Record<E.Recurso, number> }[];
  hordas: { min: number; saurios: number; soldados: number; torres: number; saqueo: number }[];
}

/** Plan del bot: lo que haría alguien que sigue la guía y después va mejorando. */
const PLAN: (TipoEd | 'soldado' | 'castillo' | `mejorar:${TipoEd}`)[] = [
  'casa', 'granja', 'aserradero', 'casa', 'cuartel', 'soldado', 'soldado', 'soldado', 'cantera', 'granja', 'casa',
  'aserradero', 'torre', 'almacen', 'soldado', 'soldado', 'mina', 'casa', 'mercado', 'mejorar:granja', 'soldado', 'soldado',
  'castillo', 'casa', 'mejorar:aserradero', 'mejorar:cantera', 'soldado', 'soldado', 'torre', 'mejorar:casa', 'casa', 'granja',
  'soldado', 'soldado', 'mejorar:granja', 'mejorar:mina', 'soldado', 'soldado', 'mejorar:almacen', 'mejorar:torre',
];
const FACTOR: Partial<Record<TipoEd, number>> = { granja: 1, aserradero: 0.9, cantera: 0.7, mina: 0.6 };
/** Defensa aproximada: cada soldado frena a un saurio, una torre a 2,5 y el Rey a 2. */
const defensa = (soldados: number, torres: number) => soldados + torres * 2.5 + 2;

export function simularPrimeraHora(conGuia = true, minutos = 60): Informe {
  const eco = E.nuevaEconomia();
  const ciudad: E.Ciudad = { nombre: 'Bot', x: 0, y: 0, radio: E.CASTILLO[0].radio, nivel: 1 };
  const inf: Informe = { hitos: [], muestras: [], hordas: [] };
  const guia = G.nuevaGuia();
  let paso = 0, esperando = 0, soldados = 0, proximaHorda = C.PRIMERA_HORDA, oleada = 0;
  for (let t = 0; t < minutos * 60; t++) {
    const p = PLAN[paso];
    if (p) {
      let hecho = false;
      if (p === 'soldado') {
        const cu = eco.edificios.find((b) => b.tipo === 'cuartel' && E.activo(b));
        if (cu && eco.poblacion > 2 && E.pagar(eco, C.DEFU.lancero.coste!)) { eco.poblacion--; soldados++; hecho = true; }
      } else if (p === 'castillo') {
        const sig = E.CASTILLO[ciudad.nivel];
        if (sig && !E.motivoNoCastillo(eco, ciudad) && E.pagar(eco, sig.coste)) { ciudad.nivel++; ciudad.radio = sig.radio; hecho = true; }
      } else if (p.startsWith('mejorar:')) {
        const tipo = p.slice(8) as TipoEd;
        const b = eco.edificios.filter((x) => x.tipo === tipo && E.activo(x) && x.nivel < E.NIVEL_MAX).sort((a, b) => a.nivel - b.nivel)[0];
        if (!b) hecho = true;
        else if (E.pagar(eco, E.costeMejora(tipo, b.nivel))) { b.nivel++; b.obraTotal = b.obra = E.obraMejora(tipo, b.nivel); hecho = true; }
      } else if (E.pagar(eco, E.DEF[p as TipoEd].coste)) {
        const tipo = p as TipoEd, d = E.DEF[tipo];
        eco.edificios.push({ id: eco.sigId++, tipo, x: 0, y: 0, nivel: 1, obra: d.obra, obraTotal: d.obra, factor: FACTOR[tipo] ?? 1 });
        hecho = true;
      }
      if (hecho) { inf.hitos.push({ t, texto: p }); paso++; esperando = 0; }
      else if (++esperando > 360) { inf.hitos.push({ t, texto: `ATASCADO en ${p}` }); paso++; esperando = 0; }
    }
    eco.soldados = soldados;
    E.simular(eco, ciudad, 1);
    proximaHorda--;
    if (proximaHorda <= 0) {
      oleada++;
      proximaHorda = C.ENTRE_HORDAS;
      const saurios = C.tamHorda(oleada, E.tierCastillo(ciudad.nivel)), torres = eco.edificios.filter((b) => b.tipo === 'torre' && E.activo(b)).length;
      const pasan = Math.max(0, Math.ceil(saurios - defensa(soldados, torres)));
      const saqueo = 1 - Math.pow(0.94, pasan);
      for (const r of E.RECURSOS) eco.rec[r] = Math.floor(eco.rec[r] * (1 - saqueo));
      soldados = Math.max(0, soldados - Math.floor(saurios / 3)); // bajas
      inf.hordas.push({ min: +(t / 60).toFixed(1), saurios, soldados, torres, saqueo: Math.round(saqueo * 100) });
    }
    if (conGuia)
      for (const s of G.comprobar(guia, { ciudad, eco, soldados, hordasSuperadas: oleada, campamentos: 0 })) {
        G.cobrar(eco, s.recompensa);
        inf.hitos.push({ t, texto: `  ✔ guía: ${s.titulo}` });
      }
    if (t % 300 === 299) inf.muestras.push({ min: Math.round((t + 1) / 60), pob: eco.poblacion, viv: E.vivienda(eco, ciudad), soldados, rec: Object.fromEntries(E.RECURSOS.map((r) => [r, Math.floor(eco.rec[r])])) as Record<E.Recurso, number> });
  }
  return inf;
}
