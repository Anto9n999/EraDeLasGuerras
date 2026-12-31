import { describe, expect, it } from 'vitest';
// @ts-ignore: vitest corre en Node (el proyecto no lleva los tipos)
import { readFileSync, readdirSync } from 'node:fs';
import * as PL from './pelea';

describe('v0.99.499 (H040): en plena pelea, un clic nunca abre un menú', () => {
  it('todo lo que cuelga de <body> está apuntado: o deja pasar el clic o es una ventana o un mando de pelear', () => {
    const ids = new Set<string>(), html = readFileSync('index.html', 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, ''); let hondo = 0;
    for (const m of html.slice(html.indexOf('<body')).matchAll(/<(\/?)([a-z0-9]+)((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) {
      const t = m[2].toLowerCase(); if (['img', 'input', 'br', 'hr', 'link', 'meta'].includes(t) || m[3].endsWith('/')) continue;
      if (m[1]) { hondo--; continue; } if (hondo === 1) { const id = /\bid="([^"]+)"/.exec(m[3])?.[1]; if (id) ids.add(id); } hondo++;
    }
    expect(ids.size).toBeGreaterThan(30);
    for (const f of readdirSync('src').filter((x: string) => x.endsWith('.ts') && !x.includes('.test.'))) { // lo que se crea desde el código
      const l = readFileSync('src/' + f, 'utf8').split('\n');
      l.forEach((t: string, i: number) => { if (/document\.body\.append(Child)?\(/.test(t)) for (const m of l.slice(Math.max(0, i - 6), i + 1).join('\n').matchAll(/\bid(?: = |: )'([a-z0-9-]+)'/g)) ids.add(m[1]); });
    }
    expect([...ids].filter((id) => !PL.clasificado(id))).toEqual([]);
  });
  it('el menú, los avisos, el mapa y las barras dejan pasar el clic; los botones de pelear y las ventanas, no', () => {
    const css = PL.cssPelea(); for (const id of ['ci-barra', 'ci-top', 'lado-der', 'aviso', 'hud-rpg']) expect(css).toContain(`body.en-pelea #${id} *`);
    expect(css).toContain('#hud-rpg button'); expect(css).toContain('button[data-acc-rpg="equipo"]'); expect(css).toContain('body.en-pelea #tut *'); for (const id of ['dlg-rey', 'joystick', 'juego', 'carta-esc']) expect(css).not.toContain(`#${id}`);
  });
  it('v0.99.538 (H125): andando en el móvil los avisos nunca salen abajo, y con tarjeta de consejo van debajo de ella', () => {
    const css = readFileSync('src/hud.css', 'utf8') as string, abajo = [...css.matchAll(/([^{}]*#aviso[^{}]*)\{[^{}]*bottom: calc/g)].map((m) => m[1]);
    expect(abajo.length).toBeGreaterThan(0); for (const s of abajo) expect(s).toContain('.m-aerea'); expect(css).toMatch(/m-rey:has\(#tut:not\(\[hidden\]\)\) #aviso:not\(#x\) \{ top: max\([^{}]*--tut-b/);
  });
});
