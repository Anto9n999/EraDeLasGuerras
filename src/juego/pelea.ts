/** v0.99.499 (H040): UNA SOLA REGLA PARA LOS CLICS EN PLENA PELEA. Con enemigos encima (body.en-pelea), todo lo que está pintado sobre el campo deja
 *  pasar el clic al juego: un golpe nunca abre un menú (antes se arregló tres veces, sitio por sitio: H024, H028, H035). Las teclas y las ventanas ya
 *  abiertas siguen igual. Con el dedo no hace falta: se pega con los botones, y sin teclas el menú es la única forma de abrir las cosas.
 *  Todo elemento nuevo que cuelgue de <body> se apunta aquí (la prueba falla si no). Sin DOM. */
/** dejan pasar el clic enteros */
export const PASAN = ['lado-izq', 'lado-der', 'aviso', 'ci-top', 'ci-barra', 'dock', 'mini-obj', 'defensa-hud', 'carta-hito', 'racha', 'rec-det', 'fardo', 'frio-rey', 'rpg-dano', 'mc-ficha', 'maz-info', 'tip', 'cartel'];
/** dejan pasar el clic, menos en sus botones (son de pelear) */
export const PASAN_MENOS_BOTONES = ['hud-rpg', 'asedio-hud', 'ataque-fuera', /* los consejos: solo sus dos botones */ 'tut'];
/** el botón que abre una ventana entera (con ratón queda la tecla Tab) */
const EQUIPO = ['#hud-rpg button[data-acc-rpg="equipo"]'];
/** lo recogen siempre: el juego, los mandos de pelear, la barra de colocar y las ventanas */
export const RECOGEN = ['juego', 'juego3d', 'juegolejos', 'joystick', 'b-espada', 'b-hacha', 'b-grito', 'captura', 'rueda', 'cofre-abrir', 'cargando', 'inicio', 'barra-trazo', 'barra-campos', 'barra-deco3', 'b-decorar', 'colocar-ed', 'colocar-castillo', 'tira-ed', 'panel-ed', /* con su propia regla: solo capturar */ 'b-accion'];
export const esVentana = (id: string) => /^(dlg|carta)-/.test(id) && !PASAN.includes(id);
export const clasificado = (id: string) => PASAN.includes(id) || PASAN_MENOS_BOTONES.includes(id) || RECOGEN.includes(id) || esVentana(id);
export function cssPelea(): string {
  const p = 'body.en-pelea ', todo = [...PASAN, ...PASAN_MENOS_BOTONES].flatMap((id) => [`${p}#${id}`, `${p}#${id} *`]);
  return `@media not (pointer: coarse) { ${todo.join(', ')} { pointer-events: none !important; } ${PASAN_MENOS_BOTONES.map((id) => `${p}#${id} button, ${p}#${id} button *`).join(', ')} { pointer-events: auto !important; } ${EQUIPO.map((b) => `${p}${b}, ${p}${b} *`).join(', ')} { pointer-events: none !important; } ${p}#ci-barra, ${p}#lado-der { opacity: .6; } }`;
}
