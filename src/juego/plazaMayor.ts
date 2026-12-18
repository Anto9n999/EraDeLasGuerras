/** v0.99.188: la PLAZA MAYOR crece con lo que pasa en tu ciudad (mapa mental): estatuas de las victorias, puestos del
 *  mercado del día, guirnaldas en fiestas y la picota cuando la policía detiene a delincuentes. Cada pieza se ve en la
 *  plaza y da su efecto. Módulo puro (main reúne el contexto, dibuja y aplica). */
export interface CtxPlaza { hordas: number; mercado: boolean; fiesta: boolean; detenidos: number; vencidas: number }
export interface Piezas { estatuas: number; puestos: number; guirnaldas: boolean; picota: boolean }
export function piezas(c: CtxPlaza): Piezas {
  return { estatuas: Math.min(3, Math.floor(c.hordas / 10) + Math.min(1, c.vencidas)), puestos: c.mercado ? 3 : 0, guirnaldas: c.fiesta, picota: c.detenidos >= 5 };
}
/** Efectos: ánimo (estatuas y fiesta), oro (mercado del día) y crimen que baja por minuto (la picota asusta). */
export function efectos(p: Piezas): { animo: number; oro: number; crimenMin: number } {
  return { animo: 2 * p.estatuas + (p.guirnaldas ? 4 : 0), oro: p.puestos ? 0.04 : 0, crimenMin: p.picota ? 1.5 : 0 };
}
export function texto(p: Piezas): string[] {
  const r: string[] = [];
  r.push(p.estatuas ? `🗿 ${p.estatuas} estatua${p.estatuas > 1 ? 's' : ''} de tus victorias (+${2 * p.estatuas} ánimo)` : '🗿 Sin estatuas: una por cada 10 hordas rechazadas (o por vencer una banda)');
  r.push(p.puestos ? '🧺 Mercado del día: +4 % oro' : '🧺 Sin mercado del día: construye un Mercado');
  r.push(p.guirnaldas ? '🎉 Guirnaldas de fiesta: +4 ánimo' : '🎉 Sin fiesta: celebra un festival');
  r.push(p.picota ? '⛓ Picota: los delincuentes se lo piensan (−1,5 crimen/min)' : '⛓ Sin picota: aparece cuando la policía lleva 5 detenidos');
  return r;
}
