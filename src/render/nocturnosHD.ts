/** v0.99.276: los monstruos nocturnos que se habían quedado atrás (16 px con manchas semitransparentes), redibujados con el
 *  pincel de las bestias del norte: capas nítidas con contorno, luz arriba-izquierda y sombra abajo-derecha, detalles a
 *  píxel y DOS fotogramas de verdad (no el mismo dibujo subido un píxel). Miran a la derecha. */
import { lienzo, poli, elip, linea, junto } from './bestiasNorte';

/** Bruma ciega: niebla espesa con jirones que se deshacen, cuencas vacías y un resplandor frío dentro. */
function bruma(fr: number) {
  const { c, capa, R } = lienzo(28, 20), a = fr ? 1 : 0;
  capa('#7a8494', junto(elip(14, 13, 12, 5), elip(5 + a, 11, 4, 3), elip(23 - a, 12, 4, 3)), '#2a2e3a', 0.2, 0.3);
  capa('#a8b2c0', junto(elip(10, 9, 7, 5), elip(18, 9 - a, 7, 5)), '#3a4050', 0.25, 0.25);
  capa('#d4dae2', elip(14, 6 + a, 6, 4), '#4a5262', 0.3, 0.2);
  R('#1a1c24', 10, 7 + a, 3, 3); R('#1a1c24', 16, 7 + a, 3, 3); R('#9ae0ff', 11, 8 + a, 1, 1); R('#9ae0ff', 17, 8 + a, 1, 1); R('#1a1c24', 13, 11 + a, 3, 1);
  for (const [x, y] of [[2, 16 + a], [6, 18 - a], [21, 17 + a], [25, 15 - a]]) { R('#a8b2c0', x, y, 2, 1); R('#7a8494', x + 1, y + 1, 1, 1); } // jirones que caen
  R('#ffffff', 11, 4 + a, 2, 1);
  return c;
}
/** Ahogapozos: ahogado de agua con algas por pelo, cuerpo que gotea y brazos que buscan. */
function ahogapozos(fr: number) {
  const { c, capa, R } = lienzo(18, 24), a = fr ? 1 : 0;
  capa('#2a6a8a', junto(poli([[4, 10], [14, 10], [16, 22], [12, 20], [9, 23], [6, 20], [2, 22]])), '#0e2030', 0.25, 0.3);
  capa('#3a8aa8', junto(linea([[4, 12], [1, 16 - a], [1, 19 - a]], 2), linea([[14, 12], [17, 15 + a], [17, 18 + a]], 2)), '#0e2030');
  capa('#5ab0c8', elip(9, 7, 5, 5), '#0e2030', 0.35, 0.25);
  capa('#3a7a3a', junto(linea([[4, 4], [3, 10], [4, 13]], 2), linea([[7, 2], [6, 7]], 2), linea([[12, 2], [14, 7], [14, 12]], 2)), '#0e2010'); // algas
  R('#0a1a24', 6, 6, 2, 3); R('#0a1a24', 10, 6, 2, 3); R('#d8fff0', 6, 6, 1, 1); R('#d8fff0', 10, 6, 1, 1); R('#0a1a24', 7, 10, 4, 1);
  R('#8ad8e8', 5, 13, 1, 3); R('#8ad8e8', 11, 14, 1, 2);
  for (const [x, y] of [[3, 23 - a], [9, 24 - a * 2], [14, 23]]) R('#7ac8e0', x, Math.min(23, y), 1, 1); // gotas
  return c;
}
/** Carcoma: larva gorda con placas de corteza, mandíbulas y patitas. */
function carcoma(fr: number) {
  const { c, capa, R } = lienzo(20, 13), a = fr ? 1 : 0;
  capa('#2a180c', junto(...[3, 6, 9, 12].map((x) => linea([[x, 9], [x - 1 + a, 12]], 1))), '#1a0e06');
  capa('#c8a878', junto(elip(4, 8, 3, 3), elip(8, 7 - a, 3, 4), elip(12, 7, 3, 4)), '#3a2414', 0.3, 0.3);
  capa('#6a4424', junto(poli([[5, 4], [9, 3 - a], [10, 6], [6, 6]]), poli([[10, 3], [14, 3], [14, 6], [11, 6]])), '#2a180c', 0.3, 0.3); // placas de corteza
  capa('#8a6a40', elip(16, 7, 3, 3), '#2a180c', 0.3, 0.3);
  capa('#e8d8b0', junto(linea([[18, 8], [19, 10 - a]], 1), linea([[18, 6], [19, 5 + a]], 1)), '#2a180c');
  R('#c8e04a', 17, 6, 1, 1); R('#8aa83a', 7, 4 - a, 1, 1); R('#8aa83a', 12, 4, 1, 1);
  for (const x of [4, 8, 12]) R('#a88858', x, 9, 1, 1);
  return c;
}
/** Cieno de brea: charco negro que se alza, con burbujas, brillo aceitoso y ojos de ascua. */
function cienoBrea(fr: number) {
  const { c, capa, R } = lienzo(22, 16), a = fr ? 1 : 0;
  capa('#1a1a12', junto(elip(11, 12, 10, 4), elip(11, 8 - a, 6, 6 + a)), '#000000', 0.18, 0.3);
  capa('#2e2e20', elip(10, 7 - a, 3, 3), '#1a1a12', 0.25, 0.1);
  R('#6a6a4a', 7, 4 - a, 2, 1); R('#8a8a62', 8, 3 - a, 1, 1); // brillo de aceite
  R('#ff9a3c', 8, 7 - a, 2, 1); R('#ff9a3c', 13, 7 - a, 2, 1); R('#ffe08a', 8, 7 - a, 1, 1); R('#ffe08a', 13, 7 - a, 1, 1);
  for (const [x, y, s] of [[3, 12, 1], [17, 11 - a, 2], [15, 13, 1]]) { R('#3a3a2a', x, y, s + 1, s); R('#6a6a4a', x, y, 1, 1); } // burbujas
  return c;
}

/** Polilla de brasa: alas que arden con ojos falsos, cuerpo peludo y ascuas que se desprenden. */
function polillaBrasa(fr: number) {
  const { c, capa, R } = lienzo(20, 16), a = fr ? 1 : 0;
  const alaA = a ? [[10, 7], [3, 3], [1, 8], [9, 9]] : [[10, 7], [2, 1], [0, 7], [9, 9]], alaB = a ? [[10, 7], [17, 3], [19, 8], [11, 9]] : [[10, 7], [18, 1], [20, 7], [11, 9]];
  capa('#c83a10', junto(poli([[10, 9], [3, 10], [5, 14], [10, 11]] as [number, number][]), poli([[10, 9], [17, 10], [15, 14], [10, 11]] as [number, number][])), '#2a0a04');
  capa('#ff7a1a', junto(poli(alaA as [number, number][]), poli(alaB as [number, number][])), '#3a1004', 0.35, 0.3);
  R('#ffd04a', 4, 4 + a, 3, 2); R('#ffd04a', 14, 4 + a, 3, 2); R('#2a0a04', 5, 5 + a, 1, 1); R('#2a0a04', 15, 5 + a, 1, 1); // ojos falsos
  capa('#4a3020', junto(elip(10, 8, 2, 5), linea([[9, 3], [7, 0]], 1), linea([[11, 3], [13, 0]], 1)), '#1a0e06', 0.3, 0.3);
  R('#ff3a2a', 9, 4, 1, 1); R('#ff3a2a', 11, 4, 1, 1); R('#6a4a30', 10, 7, 1, 3);
  for (const [x, y] of [[2, 12 + a], [17, 13 - a], [6, 15 - a]]) R(a ? '#ffd04a' : '#ff9a2a', x, y, 1, 1); // ascuas
  return c;
}
/** Cambiapiel: figura flaca y larga que se quita la piel de colono; debajo, carne verdosa y garras. */
function cambiapiel(fr: number) {
  const { c, capa, R } = lienzo(16, 24), a = fr ? 1 : 0;
  capa('#3a2a1e', junto(linea([[6, 15], [5 - a, 23]], 2), linea([[10, 15], [11 + a, 23]], 2)), '#140c08');
  capa('#4a6a3a', junto(linea([[4, 9], [1, 14 + a], [1, 17 + a]], 2), linea([[12, 9], [15, 13 - a], [15, 16 - a]], 2)), '#14200c');
  capa('#7a6a5a', poli([[4, 8], [12, 8], [11, 16], [5, 16]]), '#1e140c', 0.3, 0.3); // ropa de colono
  capa('#5a8a4a', poli([[8, 9], [12, 8], [11, 16], [9, 16]]), '#14200c', 0.25, 0.3); // carne de debajo, donde ya se ha quitado la piel
  capa('#d8c8a8', elip(8, 4, 3.5, 4), '#2a1c14', 0.3, 0.3); // máscara de piel
  capa('#6a9a5a', poli([[9, 1], [12, 2], [12, 7], [9, 7]]), '#14200c', 0.2, 0.3); // la mitad de la cara ya sin piel
  R('#9a1a1a', 6, 4, 1, 1); R('#ff4a2a', 10, 4, 2, 1); R('#2a1c14', 6, 6, 3, 1); R('#e8e0c8', 10, 6, 1, 1);
  R('#c8b89a', 5, 10, 2, 2); R('#a89878', 6, 13, 2, 1);
  R('#e8e0c8', 0, 17 + a, 1, 1); R('#e8e0c8', 2, 17 + a, 1, 1); R('#e8e0c8', 14, 16 - a, 1, 1); R('#e8e0c8', 16 - 1, 16 - a, 1, 1); // garras
  return c;
}

// ---------------- v0.99.295: monstruos nocturnos nuevos ----------------
/** Rata de sombra: rata negra flaca, lomo erizado, ojos rojos y cola pelada. */
function rataSombra(fr: number) {
  const { c, capa, R } = lienzo(18, 11), a = fr ? 1 : 0;
  capa('#c89a9a', linea([[4, 7], [1, 6 - a], [0, 3]], 1), '#2a1418', 0.1, 0.1); // cola
  capa('#22202a', junto(elip(8, 7, 5, 3), elip(13, 6, 3, 2.5)), '#08060c', 0.25, 0.3);
  capa('#3a3446', poli([[5, 4], [7, 2], [8, 4], [10, 2], [11, 4]]), '#08060c'); // lomo erizado
  R('#22202a', 16, 6, 2, 1); R('#e8a0a0', 17, 6, 1, 1); // hocico
  R('#3a3446', 12, 3, 2, 2); R('#ff2a2a', 14, 5, 1, 1); R('#ffd0d0', 14, 5, 1, 0.5);
  for (const [x, y] of [[5 + a, 10], [8 - a, 10], [11 + a, 10], [13 - a, 9]]) R('#08060c', x, y - 1, 1, 2); // patas
  return c;
}
/** Espectro de la fragua: fantasma de brasas, hollín y una mano encendida. */
function tizon(fr: number) {
  const { c, capa, R } = lienzo(18, 24), a = fr ? 1 : 0;
  capa('#3a2a26', poli([[4, 8], [14, 8], [15, 18], [12, 22 - a], [9, 19], [6, 23 - a], [3, 18]]), '#120808', 0.2, 0.3);
  capa('#ff7a2a', junto(poli([[5, 9], [13, 9], [12, 15], [9, 13], [6, 15]]), linea([[14, 11], [17, 8 + a]], 2)), '#5a1808', 0.35, 0.2);
  capa('#4a3a34', elip(9, 6, 5, 5), '#120808', 0.3, 0.25);
  R('#ffd04a', 6, 5, 2, 2); R('#ffd04a', 10, 5, 2, 2); R('#ffffff', 6, 5, 1, 1); R('#ffffff', 10, 5, 1, 1);
  for (const [x, y] of [[8, 1 - a], [11, 0 + a], [5, 2], [16, 5 + a]]) { R('#ffb040', x, Math.max(0, y), 1, 2); R('#ff5a1a', x, Math.max(0, y) + 2, 1, 1); } // chispas
  R('#ffe08a', 16, 7 + a, 2, 2);
  return c;
}
/** Madre de la camada: araña-lagarto gorda con crías pegadas a la espalda. */
function madreCamada(fr: number) {
  const { c, capa, R } = lienzo(32, 22), a = fr ? 1 : 0;
  for (let i = 0; i < 4; i++) {
    const x = 8 + i * 5, s = (i + fr) % 2 ? 1 : -1;
    capa('#2a1e1a', junto(linea([[x, 13], [x - 4, 16], [x - 5, 21 + (s > 0 ? 0 : -1)]], 2), linea([[x + 2, 13], [x + 5, 17], [x + 6, 21 + (s > 0 ? -1 : 0)]], 2)), '#0a0606', 0.15, 0.2);
  }
  capa('#5a2a3a', elip(15, 11, 10, 6), '#160810', 0.25, 0.3);
  capa('#7a3a4a', elip(26, 11, 4, 3.5), '#160810', 0.3, 0.25);
  R('#ffe060', 27, 10, 1, 1); R('#ffe060', 29, 10, 1, 1); R('#ffe060', 28, 12, 1, 1);
  R('#e8dcc8', 29, 13, 1, 2); R('#e8dcc8', 27, 13, 1, 2); // colmillos
  for (const [x, y] of [[9, 6 - a], [13, 5], [17, 5 + a], [21, 6], [11, 8], [19, 8 - a]]) { R('#9a5a6a', x, y, 3, 2); R('#ffe060', x + 2, y, 1, 1); } // crías
  return c;
}
/** Cría de la camada: araña-lagarto pequeña y rápida. */
function criaCamada(fr: number) {
  const { c, capa, R } = lienzo(14, 10), a = fr ? 1 : 0;
  capa('#2a1e1a', junto(linea([[4, 6], [1, 9 - a]], 1), linea([[7, 6], [6, 9 + a - 1]], 1), linea([[9, 6], [12, 9 - a]], 1)), '#0a0606', 0.1, 0.1);
  capa('#9a5a6a', junto(elip(6, 5, 4, 2.5), elip(11, 5, 2, 2)), '#160810', 0.3, 0.25);
  R('#ffe060', 11, 4, 1, 1); R('#ffe060', 12, 5, 1, 1);
  return c;
}
/** Aullador del campanario: murciélago-lagarto con alas de piel y la boca abierta. */
function aullador(fr: number) {
  const { c, capa, R } = lienzo(30, 20), a = fr ? 1 : 0;
  const ala = a ? [[15, 9], [3, 2], [5, 8], [1, 11], [9, 12]] : [[15, 9], [2, 12], [6, 14], [3, 17], [11, 14]];
  capa('#4a3a5a', junto(poli(ala as [number, number][]), poli((ala as [number, number][]).map(([x, y]) => [30 - x, y]))), '#120c1a', 0.2, 0.3);
  capa('#2e2438', elip(15, 11, 4, 5), '#0a0612', 0.3, 0.25);
  capa('#3e3050', elip(15, 5, 3.5, 3), '#0a0612', 0.3, 0.2);
  R('#3e3050', 12, 1, 1, 3); R('#3e3050', 18, 1, 1, 3); // orejas
  R('#c8a8ff', 13, 4, 1, 1); R('#c8a8ff', 17, 4, 1, 1);
  R('#1a0a10', 14, 6, 3, 2); R('#ff9ab0', 15, 7, 1, 1); // boca abierta
  if (!a) for (const [x, y] of [[21, 3], [24, 2], [8, 3], [5, 2]]) R('#c8a8ff', x, y, 1, y === 3 ? 3 : 5); // ondas del aullido
  return c;
}
/** Ánima del osario: espíritu de huesos con un farol verde que cura. */
function animero(fr: number) {
  const { c, capa, R } = lienzo(18, 24), a = fr ? 1 : 0;
  capa('#5a7a6a', poli([[4, 9], [13, 9], [14, 21], [11, 19 - a], [8, 22], [5, 19 + a], [3, 21]]), '#0e1a14', 0.3, 0.3);
  capa('#e8e0c8', elip(9, 6, 4, 4.5), '#2a2418', 0.3, 0.3);
  R('#1a1410', 7, 5, 2, 2); R('#1a1410', 10, 5, 2, 2); R('#7aff9a', 7, 5, 1, 1); R('#7aff9a', 10, 5, 1, 1); R('#1a1410', 8, 9, 3, 1);
  for (let y = 11; y < 18; y += 2) R('#e8e0c8', 6, y, 6, 1); // costillas
  capa('#3a2a1a', linea([[14, 10], [16, 14 + a]], 1), '#120c08', 0.1, 0.1);
  capa('#7aff9a', elip(16, 16 + a, 1.6, 2), '#1a4a2a', 0.4, 0.2); // farol verde
  R('#d8ffe0', 16, 15 + a, 1, 1);
  return c;
}

/** Desenterrador: topo-lagarto de zarpas enormes, con tierra encima. */
function desenterrador(fr: number) {
  const { c, capa, R } = lienzo(30, 20), a = fr ? 1 : 0;
  capa('#6a5238', elip(15, 12, 11, 6), '#1c120a', 0.3, 0.3);
  capa('#7a6244', elip(23, 10, 4, 3.5), '#1c120a', 0.3, 0.2);
  R('#e8c0a0', 27, 11, 3, 2); R('#1a0a08', 25, 9, 1, 1); R('#ffd060', 25, 9, 1, 1); // hocico y ojo
  for (const x of [8, 13, 18]) capa('#4a3826', elip(x, 17 + a, 2.5, 2), '#120a06', 0.2, 0.2);
  for (const [x, y] of [[4, 9], [2, 7], [6, 7]]) R('#c8b090', x, y + a, 2, 3); // zarpas
  for (const [x, y] of [[10, 5], [14, 4], [19, 6]]) R('#8a7050', x, y, 3, 2); // tierra
  return c;
}
/** Corrupto de la sed: cieno verdoso con una gota que gotea. */
function corruptoSed(fr: number) {
  const { c, capa, R } = lienzo(20, 22), a = fr ? 1 : 0;
  capa('#5a8a3a', poli([[3, 20], [4, 9 + a], [8, 5], [13, 5], [16, 9 + a], [17, 20]]), '#102008', 0.3, 0.3);
  capa('#7ab04a', elip(10, 12, 5, 6), '#102008', 0.2, 0.2);
  R('#1a2a0a', 7, 9, 2, 3); R('#1a2a0a', 12, 9, 2, 3); R('#d8ff70', 7, 9, 1, 1); R('#d8ff70', 12, 9, 1, 1);
  R('#2a3a10', 8, 15, 5, 1);
  R('#b0e860', 15, 17 + a * 2, 2, 3); R('#b0e860', 4, 18 + (1 - a) * 2, 1, 2); // gotas
  return c;
}
/** Tejedor de pesadillas: fantasma de telaraña con ojos blancos y hilos. */
function tejedor(fr: number) {
  const { c, capa, R } = lienzo(24, 26), a = fr ? 1 : 0;
  capa('#7a7a9a', poli([[5, 8], [12, 3], [19, 8], [20, 22], [16, 20 - a], [12, 24], [8, 20 + a], [4, 22]]), '#14142a', 0.3, 0.3);
  capa('#a8a8c8', elip(12, 10, 4, 4.5), '#14142a', 0.2, 0.2);
  R('#14142a', 9, 9, 2, 3); R('#14142a', 13, 9, 2, 3); R('#ffffff', 9, 9, 1, 1); R('#ffffff', 13, 9, 1, 1);
  for (const [x, y] of [[2, 12], [1, 16], [22, 13], [23, 18]]) R('#d8d8f0', x, y + a, 1, 4); // hilos
  R('#d8d8f0', 5, 5, 3, 1); R('#d8d8f0', 16, 5, 3, 1);
  return c;
}
/** Ladrón de campanas: duende flaco con un saco y una campana. */
function ladronCampanas(fr: number) {
  const { c, capa, R } = lienzo(18, 26), a = fr ? 1 : 0;
  capa('#4a3a2a', poli([[6, 8], [12, 8], [13, 20], [10, 24], [8, 24], [5, 20]]), '#120a06', 0.3, 0.3);
  capa('#6a5a48', elip(9, 5, 3.5, 3.5), '#120a06', 0.2, 0.2);
  R('#ffe060', 7, 4, 1, 1); R('#ffe060', 10, 4, 1, 1); R('#3a2a1a', 5, 1, 2, 3); R('#3a2a1a', 12, 1, 2, 3); // orejas largas
  for (const x of [6, 10]) R('#2a1a10', x, 24, 2, 2 - a);
  capa('#8a7a5a', elip(14, 16 + a, 3, 4), '#1a120a', 0.3, 0.2); // saco
  capa('#e8b830', poli([[3, 14], [7, 14], [8, 19], [2, 19]]), '#5a3a08', 0.3, 0.2); R('#6a4a08', 4, 19, 3, 1); // campana
  return c;
}
/** Gólem de hielo: bloque de escarcha con ojos azules y carámbanos. */
function golemHielo(fr: number) {
  const { c, capa, R } = lienzo(28, 30), a = fr ? 1 : 0;
  capa('#9ac8e8', poli([[8, 10], [20, 10], [23, 26], [5, 26]]), '#1a3a5a', 0.3, 0.3);
  capa('#bfe4ff', elip(14, 6, 5, 5), '#1a3a5a', 0.3, 0.3);
  R('#0a2a4a', 11, 5, 2, 2); R('#0a2a4a', 15, 5, 2, 2); R('#6ad8ff', 11, 5, 1, 1); R('#6ad8ff', 15, 5, 1, 1);
  capa('#9ac8e8', elip(4, 15 + a, 3, 6), '#1a3a5a', 0.2, 0.2); capa('#9ac8e8', elip(24, 15 - a, 3, 6), '#1a3a5a', 0.2, 0.2);
  for (const [x, y] of [[9, 27], [13, 28], [18, 27]]) R('#e8f8ff', x, y, 1, 3); // carámbanos
  R('#e8f8ff', 11, 13, 6, 1); R('#e8f8ff', 10, 18, 8, 1);
  return c;
}
/** Hechicera de la luna roja: túnica carmesí, bastón y una luna. */
function hechiceraLuna(fr: number) {
  const { c, capa, R } = lienzo(22, 28), a = fr ? 1 : 0;
  capa('#8a1a2a', poli([[5, 9], [13, 9], [16, 25], [2, 25 - a]]), '#2a0610', 0.3, 0.3);
  capa('#d8c0b0', elip(9, 6, 3, 3.5), '#2a0610', 0.2, 0.2);
  R('#1a0a10', 8, 5, 1, 1); R('#1a0a10', 10, 5, 1, 1); R('#ff4060', 8, 5, 1, 1); R('#ff4060', 10, 5, 1, 1);
  capa('#3a1a20', poli([[4, 4], [9, 0], [14, 4], [9, 5]]), '#0a0206', 0.3, 0.2); // sombrero
  capa('#4a3020', linea([[17, 10 + a], [18, 26]], 1), '#120a06', 0.1, 0.1);
  capa('#ff3a4a', elip(17, 8 + a, 2.6, 2.6), '#5a0a14', 0.4, 0.2); R('#ffc0c8', 16, 7 + a, 1, 1); // luna roja
  return c;
}
/** Esqueleto de la luna: huesos con una chispa roja en el cráneo. */
function esqueletoLuna(fr: number) {
  const { c, capa, R } = lienzo(18, 24), a = fr ? 1 : 0;
  capa('#e8e0c8', elip(9, 5, 3.5, 4), '#2a2418', 0.3, 0.3);
  R('#1a1410', 7, 4, 2, 2); R('#1a1410', 10, 4, 2, 2); R('#ff4a4a', 7, 4, 1, 1); R('#ff4a4a', 10, 4, 1, 1); R('#1a1410', 8, 8, 3, 1);
  for (let y = 10; y < 17; y += 2) R('#e8e0c8', 6, y, 6, 1);
  R('#e8e0c8', 9, 10, 1, 8);
  R('#e8e0c8', 7, 18, 1, 5 - a); R('#e8e0c8', 11, 18, 1, 4 + a);
  capa('#a8a090', linea([[14, 9], [16, 18]], 1), '#1a1810', 0.1, 0.1);
  return c;
}
/** Coloso de la marea: gigante de algas, coral y conchas. */
function colosoMarea(fr: number) {
  const { c, capa, R } = lienzo(32, 34), a = fr ? 1 : 0;
  capa('#3a8a7a', poli([[9, 12], [23, 12], [27, 30], [5, 30]]), '#0a2a24', 0.3, 0.3);
  capa('#5ab0a0', elip(16, 8, 6, 6), '#0a2a24', 0.3, 0.3);
  R('#0a1a1a', 13, 7, 2, 2); R('#0a1a1a', 18, 7, 2, 2); R('#e8ff90', 13, 7, 1, 1); R('#e8ff90', 18, 7, 1, 1);
  capa('#3a8a7a', elip(4, 18 + a, 3, 8), '#0a2a24', 0.2, 0.2); capa('#3a8a7a', elip(28, 18 - a, 3, 8), '#0a2a24', 0.2, 0.2);
  for (const [x, y] of [[10, 3], [14, 1], [19, 2], [23, 4]]) R('#e87a8a', x, y, 2, 4); // coral en la cabeza
  for (const [x, y] of [[8, 20], [16, 24], [22, 18]]) R('#f0e8d0', x, y, 2, 2); // conchas
  for (const x of [6, 11, 17, 22]) R('#2a6a5a', x, 31, 2, 3 - a); // algas
  return c;
}
/** Rey de la noche: figura de sombra con corona de cuernos y ojos rojos. */
function reyNoche(fr: number) {
  const { c, capa, R } = lienzo(40, 44), a = fr ? 1 : 0;
  capa('#1e1432', poli([[10, 14], [30, 14], [37, 41], [3, 41 - a]]), '#05020c', 0.3, 0.3);
  capa('#2e2048', elip(20, 11, 7, 7), '#05020c', 0.3, 0.3);
  R('#ff2a4a', 16, 10, 3, 2); R('#ff2a4a', 22, 10, 3, 2); R('#ffd0d8', 16, 10, 1, 1); R('#ffd0d8', 22, 10, 1, 1);
  capa('#4a3a68', poli([[10, 8], [12, 0], [15, 6], [18, 1], [20, 5], [22, 1], [25, 6], [28, 0], [30, 8]]), '#0a0614', 0.3, 0.2); // corona de cuernos
  capa('#2e2048', elip(5, 24 + a, 4, 10), '#05020c', 0.2, 0.2); capa('#2e2048', elip(35, 24 - a, 4, 10), '#05020c', 0.2, 0.2);
  R('#ff2a4a', 19, 20, 3, 6); R('#ff2a4a', 17, 23, 7, 1); // marca roja en el pecho
  for (const [x, y] of [[2, 32], [34, 30], [8, 38], [30, 38]]) R('#7a5aa8', x, y, 2, 1);
  return c;
}
export const NOCTURNOS_HD: Record<string, (fr: number) => HTMLCanvasElement> = { coloso_marea: colosoMarea, rey_noche: reyNoche, ladron_campanas: ladronCampanas, golem_escarcha: golemHielo, hechicera_luna: hechiceraLuna, esqueleto_luna: esqueletoLuna, desenterrador, corrupto_sed: corruptoSed, tejedor, bruma, ahogapozos, carcoma, cieno_brea: cienoBrea, polilla: polillaBrasa, cambiapiel,
  rata_sombra: rataSombra, tizon, madre_camada: madreCamada, cria_camada: criaCamada, aullador, animero };
