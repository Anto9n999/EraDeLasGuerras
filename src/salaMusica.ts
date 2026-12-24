/** Sala de música de la portada: la lista de piezas, para oírlas una a una sin entrar en la partida. */
import * as A from './audio';
import { SALA, type Pieza } from './juego/musica';
const $ = (id: string) => document.getElementById(id)!;
const TODAS: Pieza[] = SALA.flatMap((g) => g.piezas);
const reloj = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');
let actual = -1, el: HTMLAudioElement | null = null, tic = 0;
function pintar() {
  const suena = !!el && !el.paused;
  for (const b of document.querySelectorAll<HTMLButtonElement>('#sala-lista [data-pieza]')) {
    const mia = Number(b.dataset.pieza) === actual; b.textContent = mia && suena ? 'Pausa' : 'Oír'; b.closest('.sala-p')!.classList.toggle('suena', mia);
  }
  const t = el?.currentTime ?? 0, d = el?.duration ?? 0, r = $('sala-pos') as HTMLInputElement;
  if (document.activeElement !== r || suena) r.value = String(d > 0 ? Math.round((t / d) * 1000) : 0);
  $('sala-ahora').textContent = actual < 0 ? 'Elige una pieza' : `${actual + 1}. ${TODAS[actual].titulo}`;
  $('sala-tiempo').textContent = `${reloj(t)} / ${reloj(d)}`;
}
function oir(i: number) {
  if (i === actual && el && !el.paused) { el.pause(); pintar(); return; }
  actual = i; $('sala-error').hidden = true;
  el = A.tocarPieza(TODAS[i].n, () => oir((i + 1) % TODAS.length), () => { $('sala-error').hidden = false; pintar(); });
  pintar();
}
function cerrar() { clearInterval(tic); $('dlg-musica').hidden = true; A.abrirSala(false); el = null; actual = -1; }
export function prepararSala() {
  $('b-musica-inicio').onclick = () => {
    let n = 0;
    $('sala-lista').innerHTML = SALA.map((g) => `<h3>${g.grupo}</h3>${g.piezas.map((p) => { const i = n++; return `<div class="sala-p"><span class="sala-n">${i + 1}</span><div><b>${p.titulo}</b><small>${p.cuando}</small></div><button data-pieza="${i}" aria-label="Oír ${p.titulo}">Oír</button></div>`; }).join('')}`).join('');
    ($('sala-vol') as HTMLInputElement).value = String(Math.round(A.opciones.musica * 100)); $('sala-error').hidden = true;
    $('dlg-musica').hidden = false; A.abrirSala(true); pintar(); clearInterval(tic); tic = window.setInterval(pintar, 400);
  };
  $('sala-lista').onclick = (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-pieza]'); if (b) oir(Number(b.dataset.pieza)); };
  ($('sala-pos') as HTMLInputElement).oninput = (e) => { if (el && el.duration > 0) { el.currentTime = (Number((e.target as HTMLInputElement).value) / 1000) * el.duration; pintar(); } };
  ($('sala-vol') as HTMLInputElement).oninput = (e) => { A.volumenMusica(Number((e.target as HTMLInputElement).value) / 100); A.guardarOpciones(); A.volumenPieza(); };
  $('b-sala-cerrar').onclick = cerrar;
}
