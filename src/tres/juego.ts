// JUEGO 3D: la pantalla de juego. Une las reglas (partida), la gente y el motor, y lleva los menús, el ratón, los dedos y el teclado.
import './juego.css';
import * as A from '../audio';
import { crearIconosRecursos } from '../render/iconosRecursos';
import { hojaTribu } from '../render/iso/tribu';
import { crearMotor, type Motor, type Puesto } from './motor';
import { crearGente, nombre } from './gente';
import { LADO, W, cosasDe, nivel, ESC, altura } from './mapa';
import * as P from './partida';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T, CLAVE = 'era-de-las-guerras.3d';
const lienzo = $<HTMLCanvasElement>('c'), rec = crearIconosRecursos(), gente = crearGente();
let p: P.Partida = P.leer(localStorage.getItem(CLAVE)) ?? P.nueva(), M: Motor, vel = 1, sel = 0, selV = 0;
type Modo = { q: 'poner'; tipo: P.Tipo; r: number; i: number; j: number; mueve?: number } | { q: 'senda' | 'quitar' } | null;
let modo: Modo = null;
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch { /* sin almacenamiento */ } };
const NOM: Record<P.Rec, string> = { comida: 'Comida', madera: 'Madera', piedra: 'Piedra' };
const precio = (t: P.Tipo) => P.RECURSOS.filter((r) => P.DEF[t].coste[r]).map((r) => `<span class="${p.rec[r] < P.DEF[t].coste[r]! ? 'mal' : ''}"><img src="${rec[r]}" alt="${NOM[r]}">${P.DEF[t].coste[r]}</span>`).join('');

// ---------------- Lo que se ve ----------------
const modeloDe = (b: { id?: number; tipo: P.Tipo }) => { const k = b.id ?? 0; return b.tipo === 'choza' || b.tipo === 'tienda' ? b.tipo + (k % 3) : b.tipo === 'granja' ? 'granja' + (k % 2) : b.tipo; };
let cuando = '';
function montar(forzar = false) {
  const k = p.ed.map((b) => `${b.id},${b.i},${b.j},${b.r},${Math.floor(b.obra * 8)}`).join(';') + '|' + p.sendas.length + '|' + p.limpias.length; if (k === cuando && !forzar) return; cuando = k; const L: Puesto[] = [{ m: 'suelo', x: 0, y: 0, z: 0, r: 0 }], s = new Set(p.sendas), q = new Set(p.limpias);
  for (let i = 0; i < LADO; i++) for (let j = 0; j < LADO; j++) if (!q.has(i + ',' + j)) for (const c of cosasDe(i, j)) L.push({ m: c.m, x: c.x, y: c.y, z: nivel(i, j) * ESC, r: c.r });
  for (const t of p.sendas) { const [i, j] = t.split(',').map(Number), n = nivel(i, j), h = (a: number, b: number) => s.has(a + ',' + b) && nivel(a, b) === n, b = +h(i - 1, j) + 2 * +h(i + 1, j) + 4 * +h(i, j - 1) + 8 * +h(i, j + 1); L.push({ m: `senda${b}_${(i * 7 + j * 3) & 3}`, x: W(i) + 24, y: W(j) + 24, z: Math.max(0, n) * ESC, r: 0 }); }
  p.ed.forEach((b, n) => { const [x, y, z] = P.centro(b), m = modeloDe(b), marca = 10 + (n % 245); if (b.obra >= 1) L.push({ m, x, y, z, r: b.r, marca }); else { L.push({ m: `obra${P.DEF[b.tipo].w}${P.DEF[b.tipo].h}`.replace('obra21', 'obra22'), x, y, z, r: b.r, marca }); if (b.obra > 0.1) L.push({ m, x, y, z, r: b.r, marca, corte: Math.floor(b.obra * 8) / 8 * M.alto(m) }); } });
  M.ponMundo(L);
}
function fantasma() { if (modo?.q !== 'poner' || modo.i < 0) { M.ponExtra([]); $('poner').hidden = modo?.q !== 'poner'; if (modo?.q === 'poner') { $('poner-t').textContent = `${P.DEF[modo.tipo].nombre}: toca el suelo para elegir el sitio`; $<HTMLButtonElement>('poner-si').disabled = true; } return; }
  const b = modo, no = P.pega(p, b, b.mueve), z = Math.max(0, nivel(b.i, b.j)) * ESC, [x, y] = P.centro(b), [a, c] = P.puerta(b), L: Puesto[] = [{ m: modeloDe({ id: b.mueve ?? p.sig, tipo: b.tipo }), x, y, z: z + 1, r: b.r }]; for (const [i, j] of P.casillas(b)) L.push({ m: no ? 'no' : 'si', x: W(i) + 24, y: W(j) + 24, z: Math.max(0, nivel(i, j)) * ESC, r: 0 }); if (P.DEF[b.tipo].w > 1) L.push({ m: 'flecha', x: W(a) + 24, y: W(c) + 24, z: Math.max(0, nivel(a, c)) * ESC, r: b.r }); M.ponExtra(L);
  const pr = P.DEF[b.tipo].produce, falta = !b.mueve && !P.llega(p, b.tipo) ? 'Faltan recursos' : ''; $('poner').hidden = false; $('poner-t').textContent = no || falta || (pr && b.tipo !== 'granja' ? `${P.DEF[b.tipo].nombre}: aquí rinde al ${Math.round(P.rinde(p, b) * 100)} %` : `${P.DEF[b.tipo].nombre}: buen sitio`); $('poner-t').className = no || falta ? 'mal' : ''; $<HTMLButtonElement>('poner-si').disabled = !!(no || falta); }
function pintarFicha() {
  const f = $('ficha'), b = p.ed.find((x) => x.id === sel), g = selV ? gente.uno(selV) : undefined; f.hidden = !b && !g; M.elegir(b ? 10 + (p.ed.indexOf(b) % 245) : 0); if (g) { const v = p.vecinos.find((x) => x.id === selV), t = p.ed.find((x) => x.id === v?.trabajo); f.innerHTML = `<button class="x" data-a="cerrar" aria-label="Cerrar">x</button><h2>${nombre(g.id)}</h2><p>${t ? `Trabaja en: ${P.DEF[t.tipo].nombre.toLowerCase()}` : 'Sin trabajo fijo: ayuda en las obras'}</p><p>${g.tarea}</p>`; return; }
  if (!b) return; const d = P.DEF[b.tipo], n = P.plantilla(p, b.id), pr = d.produce, viven = [...P.casas(p).values()].filter((x) => x === b.id).length;
  f.innerHTML = `<button class="x" data-a="cerrar" aria-label="Cerrar">x</button><h2>${d.nombre}</h2><p>${d.desc}</p>` + (b.obra < 1 ? `<p>En obras: ${Math.floor(b.obra * 100)} %${P.libres(p) ? '' : ' (va despacio: no hay nadie libre)'}</p><div class="barra"><i style="width:${b.obra * 100}%"></i></div>` : '') + (d.vivienda && b.obra >= 1 ? `<p>Viven aquí ${viven} de ${d.vivienda}</p>` : '')
    + (d.puestos && b.obra >= 1 ? `<div class="fila puestos"><span>Trabajadores: ${n} de ${b.quiere}</span><span class="fila"><button data-a="menos" aria-label="Un puesto menos" ${b.quiere ? '' : 'disabled'}>-</button><button data-a="mas" aria-label="Un puesto más" ${b.quiere < d.puestos ? '' : 'disabled'}>+</button></span></div>${n < b.quiere ? '<p class="mal">Faltan vecinos: construye más chozas</p>' : ''}<p>Da ${P.produccion(p, b).toFixed(0)} de ${NOM[pr!.r].toLowerCase()} por minuto${P.rinde(p, b) < 1 ? ` (el sitio rinde al ${Math.round(P.rinde(p, b) * 100)} %)` : ''}</p>` : '')
    + `<div class="fila">${b.obra >= 1 ? '<button data-a="mover">Mover o girar</button>' : ''}${d.fijo ? '' : `<button data-a="quitar">${b.obra >= 1 ? 'Derribar' : 'Cancelar obra'}</button>`}</div>`;
}
function pintarArriba() {
  const q = P.ritmo(p), t = P.tope(p), noche = P.esNoche(p.hora); $('rango').textContent = P.rango(p); $('reloj').textContent = `Día ${p.dia}, ${Math.floor(p.hora)}:${String(Math.floor((p.hora % 1) * 6))}0`;
  $('recursos').innerHTML = P.RECURSOS.map((r) => `<div title="${NOM[r]}: caben ${t}"><img src="${rec[r]}" alt="${NOM[r]}"><b class="${p.rec[r] >= t ? 'mal' : ''}">${Math.floor(p.rec[r])}</b><small class="${q[r] < -0.05 ? 'mal' : ''}">${p.rec[r] >= t ? 'lleno' : noche ? 'de noche' : `${q[r] >= 0 ? '+' : ''}${Math.round(q[r])}/min`}</small></div>`).join('') + `<div title="Vecinos y sitio en las casas"><img src="${icGente}" alt="Vecinos"><b>${p.vecinos.length}/${P.plazas(p)}</b><small class="${p.vecinos.length >= P.plazas(p) ? 'mal' : ''}">${p.vecinos.length >= P.plazas(p) ? 'sin sitio' : `${P.libres(p)} libres`}</small></div>`;
  const m = P.METAS[p.meta]; $('meta').hidden = !m; if (m) $('meta').innerHTML = `<small>Tu tribu necesita</small>${m.texto}`; for (const b of document.querySelectorAll<HTMLButtonElement>('#obras [data-t]')) { const t = b.dataset.t as P.Tipo; b.classList.toggle('pobre', !P.llega(p, t)); const c = b.querySelector('.coste')!, h = precio(t); if (c.innerHTML !== h && c.getAttribute('data-h') !== h) { c.innerHTML = h; c.setAttribute('data-h', h); } }
  for (const b of document.querySelectorAll<HTMLButtonElement>('#tiempo [data-v]')) b.setAttribute('aria-pressed', String(+b.dataset.v! === vel));
}
let icGente = '';
function pintarObras() { for (const b of document.querySelectorAll<HTMLButtonElement>('#obras button')) b.setAttribute('aria-pressed', String(modo?.q === 'poner' ? !modo.mueve && b.dataset.t === modo.tipo : !!modo && b.dataset.s === modo.q)); lienzo.style.cursor = modo ? 'crosshair' : 'grab'; }
function aviso(t: string) { const e = document.createElement('p'); e.textContent = t; $('avisos').append(e); while ($('avisos').children.length > 3) $('avisos').firstChild!.remove(); setTimeout(() => e.remove(), 4200); }
function ponModo(m: Modo) { modo = m; if (m) { sel = selV = 0; pintarFicha(); } fantasma(); pintarObras(); }

// ---------------- Órdenes ----------------
function confirmar(seguir = false) { if (modo?.q !== 'poner' || modo.i < 0) return; const m = modo, no = m.mueve ? P.mover(p, m.mueve, m.i, m.j, m.r) : P.construir(p, m.tipo, m.i, m.j, m.r); if (typeof no === 'string' && no) { A.sonar('ui-error'); aviso(no); return; } A.sonar('construir'); montar(); guardar(); if (seguir && !m.mueve && P.llega(p, m.tipo)) fantasma(); else ponModo(null); pintarArriba(); }
function girarFantasma() { if (modo?.q !== 'poner') return; const [w, h] = P.medidas(modo.tipo, modo.r); modo.r = (modo.r + 1) & 3; const [a, b] = P.medidas(modo.tipo, modo.r); if (modo.i >= 0) { modo.i += Math.floor((w - a) / 2); modo.j += Math.floor((h - b) / 2); } A.sonar('ui-tick'); fantasma(); }
function apuntar(x: number, y: number) { if (modo?.q !== 'poner') return; const c = M.casillaEn(x, y); if (!c) return; const [w, h] = P.medidas(modo.tipo, modo.r), i = c[0] - Math.floor((w - 1) / 2), j = c[1] - Math.floor((h - 1) / 2); if (i !== modo.i || j !== modo.j) { modo.i = i; modo.j = j; fantasma(); } }
let ocup: Map<string, P.Edificio> | null = null;
function trazar(x: number, y: number) { const c = M.casillaEn(x, y); if (!c || !modo || modo.q === 'poner') return; if (P.senda(p, c[0], c[1], modo.q === 'senda', (ocup ??= P.ocupadas(p)))) { A.sonar('ui-tela', 1, 90); montar(); } }
function tocar(x: number, y: number) { // elegir un vecino o un edificio
  let cerca = 26, v = 0; for (const g of gente.visibles()) { const [a, b] = M.aPantalla(g.x, g.y, altura(g.x, g.y) + 14), d = Math.hypot(a - x, b - y); if (d < cerca) { cerca = d; v = g.id; } } const k = M.marcaEn(x, y); selV = v; sel = v ? 0 : p.ed.find((_, n) => 10 + (n % 245) === k)?.id ?? 0; if (sel || selV) A.sonar('clic'); pintarFicha(); }
$('ficha').addEventListener('click', (e) => { const a = (e.target as HTMLElement).closest('button')?.dataset.a, b = p.ed.find((x) => x.id === sel); if (!a) return; A.sonar('clic'); if (a === 'cerrar') sel = selV = 0; else if (b && a === 'menos') P.plantillaDeseada(p, b.id, b.quiere - 1); else if (b && a === 'mas') P.plantillaDeseada(p, b.id, b.quiere + 1); else if (b && a === 'mover') { ponModo({ q: 'poner', tipo: b.tipo, r: b.r, i: b.i, j: b.j, mueve: b.id }); return; } else if (b && a === 'quitar') { P.derribar(p, b.id); sel = 0; A.sonar('obra'); montar(); guardar(); } pintarFicha(); pintarArriba(); });
$('poner-si').onclick = () => confirmar(); $('poner-g').onclick = girarFantasma; $('poner-no').onclick = () => ponModo(null);
$('obras').addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest('button'); if (!b) return; A.sonar('ui-pestana'); const t = b.dataset.t as P.Tipo | undefined, s = b.dataset.s as 'senda' | 'quitar' | undefined; if (t) ponModo(modo?.q === 'poner' && modo.tipo === t && !modo.mueve ? null : { q: 'poner', tipo: t, r: 0, i: -9, j: -9 }); else if (s) { ponModo(modo?.q === s ? null : { q: s }); if (modo) aviso(s === 'senda' ? 'Arrastra por el suelo para trazar el sendero' : 'Arrastra sobre un sendero para borrarlo'); } });
$('tiempo').addEventListener('click', (e) => { const v = (e.target as HTMLElement).dataset.v; if (v) { vel = +v; A.sonar('interruptor'); pintarArriba(); } });

// ---------------- Menú ----------------
function abrirMenu(seguro = false) {
  $('fondo').hidden = false; $('menu').innerHTML = seguro ? '<h2>Empezar de cero</h2><p>Se borra esta tribu y no se puede recuperar.</p><div class="fila"><button data-m="nueva">Borrar y empezar</button><button data-m="volver">Volver</button></div>'
    : `<h2>Menú</h2><label>Música<input type="range" min="0" max="1" step="0.05" value="${A.opciones.musica}" id="o-mus"></label><label>Efectos<input type="range" min="0" max="1" step="0.05" value="${A.opciones.efectos}" id="o-efe"></label>
      <ul><li>Arrastra para moverte; con el botón derecho, giras la cámara.</li><li>Rueda: acercar y alejar. Q y E: girar.</li><li>R: girar el edificio que vas a poner. Mayúsculas y clic: poner varios.</li><li>Espacio: pausa. Escape: cancelar.</li><li>En el móvil, con dos dedos acercas y giras.</li></ul><p>La partida se guarda sola en este navegador.</p><div class="fila"><button data-m="cerrar">Seguir jugando</button><button data-m="seguro">Empezar de cero</button></div>`;
  const mus = document.getElementById('o-mus') as HTMLInputElement | null, efe = document.getElementById('o-efe') as HTMLInputElement | null; if (mus) mus.oninput = () => { A.volumenMusica(+mus.value); }; if (efe) efe.oninput = () => { A.volumenEfectos(+efe.value); };
}
$('menu-b').onclick = () => abrirMenu(); $('fondo').addEventListener('click', (e) => { const m = (e.target as HTMLElement).dataset.m; if (e.target === $('fondo') || m === 'cerrar') $('fondo').hidden = true; else if (m === 'seguro') abrirMenu(true); else if (m === 'volver') abrirMenu(); else if (m === 'nueva') { p = P.nueva(); gente.situar(p); sel = selV = 0; ponModo(null); $('fondo').hidden = true; guardar(); montar(true); pintarFicha(); pintarArriba(); } });

// ---------------- Ratón, dedos y teclado ----------------
const dedos = new Map<number, [number, number, number]>(); let movido = 0, pin = 0, ang = 0, gira = 0, rueda = 0; const teclas = new Set<string>();
lienzo.addEventListener('contextmenu', (e) => e.preventDefault());
lienzo.addEventListener('pointerdown', (e) => { A.desbloquear(); (document.activeElement as HTMLElement | null)?.blur(); lienzo.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY, e.button]); if (dedos.size === 1) { movido = 0; ocup = null; } pin = 0; if (modo && modo.q !== 'poner' && dedos.size === 1 && e.button === 0) trazar(e.clientX, e.clientY); });
lienzo.addEventListener('pointermove', (e) => { const a = dedos.get(e.pointerId); if (!a) { if (e.pointerType === 'mouse') apuntar(e.clientX, e.clientY); return; } const dx = e.clientX - a[0], dy = e.clientY - a[1]; a[0] = e.clientX; a[1] = e.clientY; movido += Math.abs(dx) + Math.abs(dy);
  if (dedos.size === 1) { if (a[2] === 2) { M.cam.giro -= dx * 0.008; M.inclinar((M.cam.alto * 180) / Math.PI + dy * 0.2); } else if (modo && modo.q !== 'poner' && a[2] === 0) trazar(e.clientX, e.clientY); else if (movido > 6) M.desplazar(dx, dy); }
  else if (dedos.size === 2) { movido = 99; const [q, r] = [...dedos.values()], l = Math.hypot(q[0] - r[0], q[1] - r[1]), g = Math.atan2(r[1] - q[1], r[0] - q[0]); if (!pin) { pin = l; ang = g; } M.cam.giro += Math.atan2(Math.sin(g - ang), Math.cos(g - ang)); ang = g; M.desplazar(dx / 2, dy / 2); if (l > pin * 1.3) { M.zoom(M.cam.esc + 1); pin = l; } else if (l < pin / 1.3) { M.zoom(M.cam.esc - 1); pin = l; } } });
const soltar = (e: PointerEvent) => { const a = dedos.get(e.pointerId); dedos.delete(e.pointerId); pin = 0; if (!a || e.type !== 'pointerup') return; if (movido <= 6) { if (a[2] === 2) { if (modo) ponModo(null); } else if (modo?.q === 'poner') { apuntar(e.clientX, e.clientY); if (e.pointerType === 'mouse') confirmar(e.shiftKey); } else if (!modo) tocar(e.clientX, e.clientY); } if (modo && modo.q !== 'poner') guardar(); };
lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
lienzo.addEventListener('wheel', (e) => { e.preventDefault(); rueda += e.deltaY; if (Math.abs(rueda) > 60) { M.zoom(M.cam.esc - Math.sign(rueda)); rueda = 0; } }, { passive: false });
for (const [b, n] of [['gi', 1], ['gd', -1]] as const) $(b).addEventListener('pointerdown', () => { gira = n; }); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { gira = 0; });
$('mas').onclick = () => M.zoom(M.cam.esc + 1); $('menos').onclick = () => M.zoom(M.cam.esc - 1);
addEventListener('keydown', (e) => { if ((e.target as HTMLElement).tagName === 'INPUT') return; const k = e.key.toLowerCase(); teclas.add(k); if (k === 'escape') { if (!$('fondo').hidden) $('fondo').hidden = true; else if (modo) ponModo(null); else { sel = selV = 0; pintarFicha(); } } else if (k === 'r') girarFantasma(); else if (k === ' ') { e.preventDefault(); vel = vel ? 0 : 1; pintarArriba(); } else if (k === '+') M.zoom(M.cam.esc + 1); else if (k === '-') M.zoom(M.cam.esc - 1); else if (k.startsWith('arrow')) e.preventDefault(); });
addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase())); addEventListener('blur', () => teclas.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden) guardar(); }); addEventListener('pagehide', guardar);

// ---------------- El bucle ----------------
let antes = 0, tHud = 0, tSol = 0, tGuarda = 0, horaSol = -1;
function cuadro(ms: number) {
  const dt = Math.min(0.1, (ms - antes) / 1000); antes = ms; const parado = !$('fondo').hidden, k = parado ? 0 : dt * vel;
  if (k) { const obras = p.ed.some((b) => b.obra < 1); for (const s of P.avanzar(p, k)) { if (s.texto) aviso(s.texto); if (s.q === 'terminado') A.sonar('terminado'); else if (s.q === 'llega') { aviso(`${nombre(s.id!)} se une a la tribu`); A.sonar('ui-confirmar'); } else if (s.q === 'meta') A.sonar('objetivo'); else if (s.q === 'hambre' || s.q === 'marcha') A.sonar('ui-error'); if (s.q !== 'hambre') guardar(); } gente.mover(p, k); if (obras) montar(); }
  const v = 620 * dt, a = (x: string, y: string) => teclas.has(x) || teclas.has(y); if (a('arrowleft', 'a')) M.desplazar(v, 0); if (a('arrowright', 'd')) M.desplazar(-v, 0); if (a('arrowup', 'w')) M.desplazar(0, v); if (a('arrowdown', 's')) M.desplazar(0, -v); if (teclas.has('q')) M.cam.giro += dt * 1.2; if (teclas.has('e')) M.cam.giro -= dt * 1.2; if (gira) M.cam.giro += gira * dt * 1.2;
  if (ms - tSol > 900 && Math.abs(p.hora - horaSol) > 0.02) { tSol = ms; horaSol = p.hora; M.ponerSol(p.hora); } if (ms - tHud > 400) { tHud = ms; pintarArriba(); if (sel || selV) pintarFicha(); if (modo?.q === 'poner' && modo.i >= 0) fantasma(); } if (ms - tGuarda > 15000) { tGuarda = ms; guardar(); }
  M.dibujar(ms, gente.visibles()); requestAnimationFrame(cuadro);
}
(async () => { try {
  const hoja = hojaTribu(); M = await crearMotor(lienzo, './mundo3d.bin', hoja); { const c = document.createElement('canvas'); c.width = c.height = 20; c.getContext('2d')!.drawImage(hoja, 6, 32, 20, 20, 0, 0, 20, 20); icGente = c.toDataURL(); }
  $('obras').innerHTML = P.CONSTRUIBLES.map((t) => `<button data-t="${t}" title="${P.DEF[t].desc}"><img class="dib" src="${M.icono(t)}" alt="">${P.DEF[t].nombre}<span class="coste"></span></button>`).join('') + `<button data-s="senda" title="Los vecinos andan más deprisa por los senderos. Gratis."><img class="dib" src="${M.icono('senda15_')}" alt="">Trazar sendero</button><button data-s="quitar"><img class="dib tenue" src="${M.icono('senda15_')}" alt="">Borrar sendero</button>`;
  M.cam.foco = [W(17), W(16), ESC + 20]; gente.situar(p); montar(true); M.ponerSol(p.hora); pintarArriba(); pintarObras(); $('carga').hidden = true; if (import.meta.env.DEV) Object.assign(window, { juego: { get p() { return p; }, M, gente, P } }); requestAnimationFrame(cuadro);
} catch (e) { console.error(e); $('carga').querySelector('span')!.textContent = /WebGL2/.test(String(e)) ? 'Este navegador no puede mostrar 3D.' : 'No se ha podido cargar. Recarga la página.'; } })();
