// La misma guía en un solo archivo HTML, para mirarla fuera del juego. Solo la usa scripts/linea-tiempo.mjs (no va en el juego publicado).
import { escuchar, marco, type CtxGuia, SECCIONES } from './guiaJugador';
import css from './guia.css?raw';

export async function paginaSuelta(id: string, foto: (clave: string) => string, icono: (n: string) => string): Promise<string> {
  const c: CtxGuia = { tramo: -1, era: 1, sabe: () => false, menu: () => false, activo: () => false, icono }, s = SECCIONES.find((x) => x.id === id)!;
  const caja = document.createElement('div'); caja.innerHTML = marco(s.html(c), '').replace(/<nav[\s\S]*?<\/nav>/, '');
  const lado = 72, cv = document.createElement('canvas'); cv.width = cv.height = lado; const g = cv.getContext('2d')!;
  for (const im of caja.querySelectorAll<HTMLImageElement>('img[data-foto]')) { // encogidas: el archivo tiene que pesar poco
    const o = new Image(); o.src = foto(im.dataset.foto!); await o.decode(); const k = Math.min(lado / o.width, lado / o.height), w = o.width * k, h = o.height * k;
    g.imageSmoothingEnabled = k < 1; g.clearRect(0, 0, lado, lado); g.drawImage(o, (lado - w) / 2, lado - h, w, h); im.src = cv.toDataURL('image/webp', 0.85); delete im.dataset.foto;
  }
  return `<!doctype html>
<!-- Hecho por scripts/linea-tiempo.mjs con los datos del juego: no se edita a mano. -->
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Era de las Guerras: ${s.nombre.toLowerCase()}</title>
<style>:root{--ci-f:#f6f1e4;--ci-f2:#fffdf7;--ci-f3:#f1e9d6;--ci-b:#b8a988;--ci-l:#e2d8c2;--ci-o:#8a3a1e;--ci-t:#33281a;--ci-s:#75654c;--f-texto:'Atkinson Hyperlegible','Segoe UI',system-ui,sans-serif;--f-titulo:'Pixelify Sans','Segoe UI',system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;height:100dvh;display:flex;flex-direction:column;background:var(--ci-f);color:var(--ci-t);font-family:var(--f-texto);line-height:1.4}h1{margin:0;padding:8px 14px 4px;font:600 clamp(17px,4.6vw,24px) var(--f-titulo);color:var(--ci-o)}button{font-family:var(--f-texto);cursor:pointer}
.gj{flex:1}
${css}</style></head><body><h1>Era de las Guerras: ${s.nombre.toLowerCase()}</h1><div class="gj" id="g">${caja.innerHTML}</div><script>(${escuchar.toString()})(document.getElementById('g'))</script></body></html>
`;
}
