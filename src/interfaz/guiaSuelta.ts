// La misma guía en un solo archivo HTML, para mirarla fuera del juego. Solo la usa scripts/guia-jugador.mjs (no va en el juego publicado).
import { escuchar, marco, type CtxGuia, SECCIONES } from './guiaJugador';
import css from './guia.css?raw';

/** Todas las secciones, cada una en su hueco; las pestañas solo enseñan una. */
function pestanas(raiz: HTMLElement) {
  raiz.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-gsec]'); if (!b) return;
    raiz.querySelectorAll<HTMLElement>('[data-gsec]').forEach((x) => x.classList.toggle('on', x === b)); raiz.querySelectorAll<HTMLElement>('.gj-cuerpo').forEach((x) => { x.hidden = x.dataset.sec !== b.dataset.gsec; }); raiz.querySelector<HTMLElement>('.gj-det')!.hidden = true;
  });
}
export async function paginaSuelta(foto: (clave: string) => string, icono: (n: string) => string): Promise<string> {
  const c: CtxGuia = { tramo: -1, era: 1, sabe: () => false, menu: () => false, activo: () => false, icono };
  const caja = document.createElement('div'); caja.innerHTML = marco('@@', SECCIONES[0].id);
  caja.querySelector('.gj-cuerpo')!.outerHTML = SECCIONES.map((s, i) => `<div class="gj-cuerpo" data-sec="${s.id}"${i ? ' hidden' : ''}>${s.html(c)}</div>`).join('');
  const lado = 72, cv = document.createElement('canvas'); cv.width = cv.height = lado; const g = cv.getContext('2d')!, F: Record<string, string> = {};
  for (const im of caja.querySelectorAll<HTMLImageElement>('img[data-foto]')) { // encogidas y cada una una sola vez: el archivo tiene que pesar poco
    const k0 = im.dataset.foto!; if (F[k0]) continue;
    const o = new Image(); o.src = foto(k0); await o.decode(); const k = Math.min(lado / o.width, lado / o.height), w = o.width * k, h = o.height * k;
    g.imageSmoothingEnabled = k < 1; g.clearRect(0, 0, lado, lado); g.drawImage(o, (lado - w) / 2, lado - h, w, h); F[k0] = cv.toDataURL('image/webp', 0.85);
  }
  return `<!doctype html>
<!-- Hecho por scripts/guia-jugador.mjs con los datos del juego: no se edita a mano. -->
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Era de las Guerras: guía del jugador</title>
<style>@font-face { font-family: 'Cifras claras'; src: local('Segoe UI Semibold'), local('SegoeUI-SemiBold'), local('Roboto Medium'), local('Roboto'), local('Helvetica Neue'), local('Arial'); unicode-range: U+30-39; }:root{--ci-f:#f6f1e4;--ci-f2:#fffdf7;--ci-f3:#f1e9d6;--ci-b:#b8a988;--ci-l:#e2d8c2;--ci-o:#8a3a1e;--ci-t:#33281a;--ci-s:#75654c;--f-texto:'Atkinson Hyperlegible','Segoe UI',system-ui,sans-serif;--f-titulo:'Cifras claras','Pixelify Sans','Segoe UI',system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;height:100dvh;display:flex;flex-direction:column;background:var(--ci-f);color:var(--ci-t);font-family:var(--f-texto);line-height:1.4}h1{margin:0;padding:8px 14px 4px;font:600 clamp(17px,4.6vw,24px) var(--f-titulo);color:var(--ci-o)}button{font-family:var(--f-texto);cursor:pointer}[hidden]{display:none!important}
.gj{flex:1}.gj-secs{padding:0 14px 8px}
${css}</style></head><body><h1>Era de las Guerras: guía del jugador</h1><div class="gj" id="g">${caja.innerHTML}</div><script>const F=${JSON.stringify(F)};document.querySelectorAll('img[data-foto]').forEach(i=>{i.src=F[i.dataset.foto]});(${escuchar.toString()})(document.getElementById('g'));(${pestanas.toString()})(document.getElementById('g'))</script></body></html>
`;
}
