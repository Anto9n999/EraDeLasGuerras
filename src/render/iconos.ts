import { palabrasClaras } from '../interfaz/palabras';
import FINOS from './iconos32.json';
import { obraSigno, SIGNOS } from './objetos/signos';
// v0.99.6 «Iconos propios». Un juego de iconos de 12×12 píxeles dibujados a mano con la paleta del juego (latón, cuero,
// madera, acero) para que la interfaz no dependa de los emojis del sistema (que cambian de un móvil a otro y no pegan
// con el pixel art). `iconizar()` cambia los emojis conocidos de un texto por su icono; un observador del DOM lo hace
// solo en todo lo que se pinta (avisos, paneles, ventanas).

const PAL: Record<string, string> = {
  k: '#2a1c14', w: '#fff3e0', y: '#e0b050', Y: '#fff0a8', o: '#8a5a20', r: '#c0302a', R: '#6a1810', g: '#5aa83a', G: '#2a6a2a',
  b: '#3a7ac0', B: '#1a3a6a', c: '#7ad0f0', s: '#a8b0b8', S: '#5a6068', n: '#8a5a30', N: '#4a2a14', p: '#e8b088', e: '#f08a2a',
  v: '#8a4ab8', l: '#d8dce0', m: '#c89a5a', d: '#3a3a3a',
  f: '#f088a0', F: '#b84a68', a: '#90f0c0', A: '#2f9a80', V: '#cfa8f4', u: '#d07a42', U: '#7e3e20', // materiales del Confín y del norte
};
// 12×12, una cadena por fila ('.' = transparente)
const ARTE: Record<string, string[]> = {
  // v0.99.448: un icono propio para cada material (`MATERIALES` de confin.ts)
  mat_eter: ['....kkkk....', '....knnk....', '.....kk.....', '....kllk....', '....klck....', '...klcvck...', '..klcVvVck..', '.klcVvvvVck.', '.kcVvwVvvck.', '.kcvvVvvvck.', '..kccvvvck..', '...kkkkkk...'],
  mat_brea: ['...kkkkkk...', '..knmmmmnk..', '.kNnnnnnnNk.', '.kSssssssSk.', '.knmnnnnNnk.', '.knmndddNnk.', '.knmddSddnk.', '.knmndddNnk.', '.kSssssssSk.', '.knmnnnnNnk.', '..kNnnnnNk..', '...kkkkkk...'],
  mat_sello: ['....kkkk....', '...kYyyok...', '...kyyook...', '....kyok....', '....kyok....', '...kYyyok...', '..krrrrrrk..', '.krfrrrrrRk.', '.krryryryRk.', '.krryyyyyRk.', '..kRrrrrRk..', '...kkkkkk...'],
  mat_coral: ['.kk....kk...', 'kffk..kffkk.', 'kfFk.kkfFkfk', '.kfkkfkfkffk', '.kffkfffffk.', '..kffffFFk..', 'k..kkffFk.kk', 'fk...kfFkkfk', 'kfkkkffFffk.', '.kffffFFkk..', '..kkkffFk...', '....kkkkk...'],
  mat_pasta: ['............', '.......kk...', '......kmnk..', '.....kmnk...', '...kkkkkkk..', '..kfwfffffk.', '.kffwfffFffk', 'kkkkkkkkkkkk', 'kmnnnnnnnnNk', '.kmnnnnnnNk.', '..kmnnnnNk..', '...kkkkkk...'],
  mat_marfil: ['.........kk.', '........kwwk', '........kwwk', '.......kwwwk', '.......kwwpk', '......kwwwpk', '.....kwwwpk.', '...kkwwwpk..', '.kkwwwwpk...', 'kmwwwppk....', 'kommpkk.....', '.kkkk.......'],
  mat_plata: ['............', '............', '....kkkkkkk.', '...kwllllsk.', '..kwllllssSk', '.kllllllsSSk', 'kkkkkkkkSSk.', 'kwllcllskSk.', 'kllcllssSk..', 'klllllssk...', 'kkkkkkkk....', '............'],
  mat_zafiro: ['............', '............', '..kkkkkkkk..', '.kwccbbbbBk.', 'kwccbccbbBBk', 'kkkkkkkkkkkk', 'kccbcccbbBBk', '.kccbccbBBk.', '..kcbccbBk..', '...kbcbBk...', '....kbBk....', '.....kk.....'],
  mat_sal: ['............', '............', '.....kk.....', '....kwwk....', '...kwwlwk...', '..kwwwwllk..', '.kwlwwwlwsk.', '.kwwwlwwlsk.', 'kkkkkkkkkkkk', '.knmmmmmmnk.', '..knnnnnnk..', '...kkkkkk...'],
  mat_lana: ['............', '...kkkkk....', '..kmpmmmkk..', '.kmpmnnmmnk.', '.kpmnmmnmmk.', 'kmmnmppmnmnk', 'kmnmpmmpmnnk', 'kmnmmnnmmnNk', '.kmnnmmnnNkk', '.knmmnnnNkmk', '..kkNNNkk.km', '....kkk...kk'],
  mat_ambar: ['............', '....kkkkk...', '..kkYYyeek..', '.kYYyeeeeek.', '.kYyeeeeeeok', 'kYyeeseeeeok', 'kyeeskseeeok', 'kyeeekeeeook', '.kyeeeeeeok.', '.kkeeeeook..', '...kkkkkk...', '............'],
  mat_cuarzo: ['.....kk.....', '....kwVk....', '....kwVk....', '.kk.kVVvk...', 'kwVkkVVvkkk.', 'kVVkkVVvkVvk', 'kVVvkVVvkVvk', 'kVVvkVVvkVvk', '.kVvkVVvkvk.', '.kkkkkkkkkk.', '.kSsSSsSSSk.', '..kkkkkkkk..'],
  mat_eterfrio: ['....kkkk....', '....knnk....', '.....kk.....', '....kllk....', '....klwk....', '...klwwck...', '..klwcwwck..', '.klwwwccwck.', '.kcwccwwcck.', '.kccwwcccck.', '..kcccccck..', '...kkkkkk...'],
  mat_opalo: ['............', '...kkkkkk...', '..kwaaAAAk..', '.kwaagaaAAk.', 'kwaaacaagAAk', 'kaagaaaaaAGk', 'kaaaaVaaaAGk', 'kAacaaagaAGk', '.kAaaaaaAGk.', '..kAAAAGGk..', '...kkkkkk...', '............'],
  mat_grasa: ['............', '..kkkkkkkk..', '..knmmmmnk..', '..kkkkkkkk..', '.kclYYYYlck.', '.kcYYYyYYck.', '.klYYYYYycs.', '.kcYyYYYYck.', '.kcYYYYyYck.', '.kcyYYYYyck.', '..kccccccsk.', '...kkkkkkk..'],
  mat_barba: ['............', 'kkkkkkkkkkkk', 'kSssssssssSk', 'kkkkkkkkkkkk', '.kmkmkmkmkmk', '.kmkmkmkmkmk', '.knkmkmkmknk', '.knknkmknknk', '..kknknknkk.', '....knknk...', '.....knk....', '......k.....'],
  mat_petroleo: ['............', '......kk....', '.....kddk...', '.....kddk...', '....kdSddk..', '...kdSdddk..', '...kSddddBk.', '..kdSdddvBk.', '..kdddddbBk.', '..kddddvbdk.', '...kdddddk..', '....kkkkk...'],
  mat_antracita: ['............', '............', '....kkkk....', '...kcbbBk...', '..kcbBBBdk..', '..kbBBBddk..', '.kkkkBddkkk.', 'kcbbkkkcbbBk', 'kbBBBkcbBBdk', 'kBBBdkbBBddk', 'kBdddkBBdddk', '.kkkkkkkkkk.'],
  mat_cobre: ['............', '............', '....kkkkkkk.', '...kpuuuuuk.', '..kpuuuuuUUk', '.kuuuuuuUUUk', 'kkkkkkkkUUk.', 'kpuucuuukUk.', 'kuucuuuUUk..', 'kuuuuuUUk...', 'kkkkkkkk....', '............'],
  mat_gas: ['......kk....', '.....kck....', '....kcck.k..', '...kcbck.kk.', '...kcbbckck.', '..kcbbwbbck.', '..kcbwwwbck.', '..kcbwwwbck.', '...kcbbbck..', '.kkkkcckkkk.', 'kSssSkkSssSk', 'kkkkkkkkkkkk'],
  // v0.99.6 (2ª tanda)
  ojo: ['............', '............', '...kkkkkk...', '.kkwwkkwwkk.', 'kwwwkbbkwwwk', 'kwwkbBBbkwwk', 'kwwkbBBbkwwk', 'kwwwkbbkwwwk', '.kkwwkkwwkk.', '...kkkkkk...', '............', '............'],
  lupa: ['...kkkk.....', '..kcwcck....', '.kcwcccck...', '.kcccccck...', '.kcccccck...', '..kcccck....', '...kkkkk....', '.......knk..', '........knk.', '.........knk', '..........k.', '............'],
  espia: ['............', '...kkkkkk...', '...kddddk...', '.kkkddddkkk.', '.kddddddddk.', '..kppppppk..', '..kpkppkpk..', '..kppppppk..', '.kdkppppkdk.', 'kdddkkkkdddk', 'kdddddyddddk', 'kkkkkkkkkkkk'],
  camello: ['............', '.kk.........', 'kmmk..kkk...', '.kmk.kmmmk..', '.kmkkmmmmmk.', '.kmmmmmmmmmk', '..kmmmmmmmmk', '...kmkkkkmk.', '...kmk..kmk.', '...kmk..kmk.', '...kNk..kNk.', '............'],
  manos: ['............', '............', 'kk........kk', 'kbk..kk..kek', 'kbkkkppkkkek', 'kbkppppppkek', 'kbkpkpkppkek', 'kbkkpppppkek', 'kk.kkkkkk.kk', '............', '............', '............'],
  bocadillo: ['............', '.kkkkkkkkkk.', 'kwwwwwwwwwwk', 'kwkkwkkkwwwk', 'kwwwwwwwwwwk', 'kwkkkwkkkwwk', 'kwwwwwwwwwwk', '.kkkwwkkkkk.', '...kwk......', '...kk.......', '............', '............'],
  ancla: ['....kkkk....', '....kssk....', '....kkkk....', '..kssssssk..', '...kkskk....', '.....ksk....', '.....ksk....', 'k....ksk...k', 'sk...ksk..ks', '.sk..ksk.ks.', '..ksssssk...', '....kkk.....'],
  arbol: ['....kkkk....', '..kkggggkk..', '.kggGgggggk.', 'kggggggGgggk', 'kgGggggggggk', 'kggggGgggGgk', '.kggggggggk.', '..kkknnkkk..', '....knnk....', '....knnk....', '...knNnnk...', '..kkkkkkkk..'],
  sol: ['.....yy.....', '.y...yy...y.', '..y.kkkk.y..', '...kYYYYk...', '..kYYYYYYk..', 'yykYYwYYYkyy', 'yykYYYYYYkyy', '..kYYYYYYk..', '...kYYYYk...', '..y.kkkk.y..', '.y...yy...y.', '.....yy.....'],
  pausa: ['............', '..kkk..kkk..', '..kwk..kwk..', '..kwk..kwk..', '..kwk..kwk..', '..kwk..kwk..', '..kwk..kwk..', '..kwk..kwk..', '..kwk..kwk..', '..kwk..kwk..', '..kkk..kkk..', '............'],
  alfiler: ['....kkkk....', '...krrrrk...', '..krwrrrrk..', '..krrrrrrk..', '..krrrrrrk..', '...krrrrk...', '....kkkk....', '.....sk.....', '.....sk.....', '.....sk.....', '......k.....', '............'],
  espadas: ['k.........k.', 'lk.......kl.', '.lk.....kl..', '..lk...kl...', '...lk.kl....', '....lkl.....', '....klk.....', '...kl.lk....', '.yko...oky..', '.oy.....yo..', 'kn.......nk.', 'k.........k.'],
  check: ['............', '..........gk', '.........ggk', '........ggk.', '.k.....ggk..', 'kgk...ggk...', '.kgk.ggk....', '..kgggk.....', '...kgk......', '....k.......', '............', '............'],
  cruz: ['............', '.kk......kk.', '.krk....krk.', '..krk..krk..', '...krkkrk...', '....krrk....', '....krrk....', '...krkkrk...', '..krk..krk..', '.krk....krk.', '.kk......kk.', '............'],
  pico: ['..kkkkkk....', '.ksssssssk..', 'kssk..kksk..', 'ksk....knk..', 'kk.....knk..', '.......knk..', '.......knk..', '.......knk..', '.......knk..', '.......knk..', '.......kNk..', '........k...'],
  escudo: ['.kkkkkkkkkk.', 'kyyyyyyyyyyk', 'kyrrrryrrryk', 'kyrrrryrrryk', 'kyrrrryrrryk', 'kyyyyyyyyyyk', 'kyrrrryrrryk', '.kyrrryrrrk.', '.kyrrryrryk.', '..kyrryryk..', '...kyyyyk...', '....kkkk....'],
  fuego: ['.....k......', '....kek.....', '....kek..k..', '...keek.kek.', '..keyek.kek.', '.keyYeekeek.', '.keYYyeeeek.', 'keyYYYyeyek.', 'keyYwYYyyek.', 'keyYwwYYyek.', '.keyYYYyek..', '..kkkkkkk...'],
  pergamino: ['..kkkkkkkk..', '.kmwwwwwwmk.', '.kkwwwwwwkk.', '..kwkkkkwk..', '..kwwwwwwk..', '..kwkkkkwk..', '..kwwwwwwk..', '..kwkkkwwk..', '..kwwwwwwk..', '.kkwwwwwwkk.', '.kmwwwwwwmk.', '..kkkkkkkk..'],
  corona: ['............', '.k...k...k..', 'kyk.kyk.kyk.', 'kyk.kyk.kyk.', 'kyyk yyk yyk'.replace(/ /g, 'k').slice(0, 12), 'kyyyyyyyyyk.', 'kyryyryyryk.', 'kyyyyyyyyyk.', 'kYYYYYYYYYk.', 'kooooooooook'.slice(0, 12), '.kkkkkkkkkk.', '............'],
  castillo: ['k.k....k.k..', 'kskk..kksk..', 'kssk..kssk..', 'kssskkssssk.', 'kssssssssk..', 'ksSsskssSsk.', 'kssssssssk..', 'kssskkssssk.', 'ksskNNkssk..', 'ksskNNkssk..', 'kSSkNNkSSk..', 'kkkkkkkkkk..'],
  cofre: ['............', '..kkkkkkkk..', '.knnnnnnnnk.', 'knyyyyyyyynk', 'knnnnnnnnnnk', 'kkkkkYYkkkkk', 'knnnnkyknnnk', 'knnnnnnnnnnk', 'kynnnnnnnnyk', 'knnnnnnnnnnk', 'kkkkkkkkkkkk', '............'],
  obrero: ['....kkkk....', '...kyyyyk...', '..kyyyyyyk..', '.kyyyyyyyyk.', '.kkkkkkkkkk.', '..kppppppk..', '..kpkppkpk..', '..kppppppk..', '...kpppPk...'.replace('P', 'p'), '..kkeeeekk..', '.keeeeeeeek.', '.kkkkkkkkkk.'],
  calavera: ['...kkkkkk...', '..kwwwwwwk..', '.kwwwwwwwwk.', '.kwwwwwwwwk.', '.kwkkwwkkwk.', '.kwkkwwkkwk.', '.kwwwkkwwwk.', '..kwwwwwwk..', '...kwkwkk...', '...kwwwwk...', '....kkkk....', '............'],
  pan: ['............', '...kkkkkk...', '..kmyyyymk..', '.kmyoyyoymk.', 'kmyyyyyyyymk', 'kmyoyyyoyymk', 'kmmyyyyyymmk', '.kmmmmmmmmk.', '..kkkkkkkk..', '............', '............', '............'],
  candado: ['...kkkkk....', '..kskkksk...', '..ksk.ksk...', '..ksk.ksk...', '.kkkkkkkkk..', '.kyyyyyyyk..', '.kyyykyyyk..', '.kyyykyyyk..', '.kyyyyyyyk..', '.koooooook..', '.kkkkkkkkk..', '............'],
  abierto: ['...kkkkk....', '..kskkksk...', '..ksk.ksk...', '......ksk...', '.kkkkkkkkk..', '.kyyyyyyyk..', '.kyyykyyyk..', '.kyyykyyyk..', '.kyyyyyyyk..', '.koooooook..', '.kkkkkkkkk..', '............'],
  bolsa: ['....kkkk....', '...kmnnmk...', '....kook....', '...knnnnk...', '..knnmmnnk..', '.knnmYYmnnk.', '.knmYkyYmnk.', '.knmYYkYmnk.', '.knnmYYmnnk.', '.knnnnnnnnk.', '..kkkkkkkk..', '............'],
  moneda: ['...kkkkkk...', '..kyyyyyyk..', '.kyYYyyyyyk.', 'kyYyokkoyyok'.slice(0, 12), 'kyYykyyyyyok', 'kyyyykkoyyok', 'kyyyyyykyyok', 'kyyykkkoyyok', '.kyyyyyyyok.', '..koooooo k.'.replace(' ', 'o'), '...kkkkkk...', '............'],
  caja: ['............', '.kkkkkkkkkk.', '.knnmnnmnnk.', '.kkkkkkkkkk.', '.knmnnnnmnk.', '.knnkkkknnk.', '.knnkyykknk.'.slice(0, 12), '.knnkkkknnk.', '.knmnnnnmnk.', '.kNNNNNNNNk.', '.kkkkkkkkkk.', '............'],
  camino: ['...kmmmmk...', '...kmmnmk...', '..kmmmmmmk..', '..kmmmmmmk..', '..kmmmmmmk..', '.kmmmmmmnmk.', '.kmnmmmmmmk.', '.kmmmmmmmmk.', 'kmmmmmmmmmmk', 'kmmmmmmmmnmk', 'kmnmmmmmmmmk', 'kkkkkkkkkkkk'],
  calzada: ['...kssssk...', '...kssSsk...', '..kssssssk..', '..kssysssk..', '..kssysssk..', '.kssssssSsk.', '.ksSssssssk.', '.ksssyssssk.', 'kssssysssssk', 'kssssssssSsk', 'ksSssssssssk', 'kkkkkkkkkkkk'],
  parada: ['..kkkkkkkk..', '..kbbbbbbk..', '..kbwwwwbk..', '..kbwbbwbk..', '..kbwwwwbk..', '..kbbbbbbk..', '..kkkkkkkk..', '....ksSk....', '....ksSk....', '....ksSk....', '....kssk....', '...kkkkkk...'],
  tren: ['............', '.kk.........', '.kk..kkkkkk.', 'kddk.krccrk.', 'kddkkkrrrrk.', 'krrrrrrrrrk.', 'krrrrrrrrrrk', 'kyyyyyyyyyyk', 'kkkkkkkkkkkk', '.kdk..kdk.k.', '.kSk..kSk...', '..k....k....'],
  daga: ['..........k.', '.........klk', '........klk.', '.......klk..', '......klk...', '.....klk....', '..k.klk.....', '..kykk......', '...kyk......', '..knkyk.....', '.knk.k......', '.kk.........'],
  casa: ['.....kk.....', '....krrk....', '...krrrrk...', '..krrrrrrk..', '.krrrrrrrrk.', 'kkkkkkkkkkkk', '.kmmmmmmmmk.', '.kmckmmNNmk.', '.kmkkmmNNmk.', '.kmmmmmNNmk.', '.kkkkkkkkkk.', '............'],
  casas: ['..kk........', '.krrk..kk...', 'krrrrkkrrk..', 'kkkkkkrrrrk.', '.kmmkkkkkkkk', '.kmcmkmmmmk.', '.kmmmkmckmk.', '.kmNmkmmmmk.', '.kmNmkmNNmk.', '.kkkkkmNNmk.', '.....kkkkkk.', '............'],
  contento: ['...kkkkkk...', '..kyyyyyyk..', '.kyyyyyyyyk.', 'kyykyyyykyyk', 'kyykyyyykyyk', 'kyyyyyyyyyyk', 'kyykyyyykyyk', 'kyyykkkkyyyk', '.kyyyyyyyyk.', '..kyyyyyyk..', '...kkkkkk...', '............'],
  neutral: ['...kkkkkk...', '..kyyyyyyk..', '.kyyyyyyyyk.', 'kyykyyyykyyk', 'kyykyyyykyyk', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kyyykkkkyyyk', '.kyyyyyyyyk.', '..kyyyyyyk..', '...kkkkkk...', '............'],
  enfadado: ['...kkkkkk...', '..keeeeeek..', '.keekeekeek.', 'keeekeekeeek', 'keekkeekkeek', 'keeeeeeeeeek', 'keeeeeeeeeek', 'keeekkkkeeek', '.keekeekeek.', '..keeeeeek..', '...kkkkkk...', '............'],
  estrella: ['.....kk.....', '.....kYk....', '....kYYk....', 'kkkkkYyykkkk', 'kYYYYYyyyyok', '.kyyyyyyyok.', '..kyyyyyok..', '..kyyyyyyk..', '.kyyyokyyyk.', '.kyok..kyok.', 'kkk.....kkk.', '............'],
  destello: ['.....k......', '.....Y......', '....kYk.....', 'k..kYwYk..k.', '.YYYwwwYYY..', 'k..kYwYk..k.', '....kYk.....', '.....Y...k..', '.....k..kYk.', '........YwY.', '........kYk.', '.........k..'],
  libro: ['............', '.kkkkk.kkkkk', 'krwwwwkwwwwk', 'krwkkwkwkkwk', 'krwwwwkwwwwk', 'krwkkwkwkkwk', 'krwwwwkwwwwk', 'krwkkwkwkkwk', 'krwwwwkwwwwk', 'krrrrrkrrrrk', '.kkkkkkkkkkk', '............'],
  trigo: ['.....k......', '....kyk.....', '...kykyk....', '....kyk.....', '...kykyk....', '....kyk.....', '...kykyk....', '....kyk.....', '.....ok.....', '.....ok.....', '.....ok.....', '.....kk.....'],
  copa: ['.kkkkkkkkkk.', 'kyyYYyyyyyyk', 'kyyYyyyyyyyk', 'kkyYyyyyyykk', 'k.kyyyyyyk.k', '..kyyyyyyk..', '...kyyyyk...', '....kyyk....', '.....kk.....', '....kyyk....', '...koooook..'.slice(0, 12), '...kkkkkk...'],
  barco: ['.....k......', '.....kk.....', '.....kwk....', '.....kwwk...', '.....kwwwk..', '.....kwwwwk.', '.....kkkkkk.', 'kkkkkkkkkkkk', 'knnnnnnnnnk.', '.knnnnnnnk..', 'bbkkkkkkkbbb', '.bbbbbbbbbb.'],
  grua: ['kkkkkkkkkkkk', 'kyyyyyyyyyyk', 'kkkkyykkkkkk', '...kyyk...k.', '...kyyk...k.', '...kyyk..kSk', '...kyyk..kSk', '...kyyk.....', '...kyyk.....', '...kyyk.....', '..kkkkkk....', '.knnnnnnk...'],
  agujero: ['............', '............', '...kkkkkk...', '.kkNNNNNNkk.', 'kNNdddddddNk'.slice(0, 12), 'kNddddddddNk', 'kNddddddddNk', '.kNNddddNNk.', '..kkkkkkkk..', '............', '............', '............'],
  arco: ['...kk.......', '..knk......k', '.knk......kl', '.kk......kl.', 'knk.....kl..', 'kw.....kl...', 'kwkkkkkyk...', 'kw.....kl...', 'knk.....kl..', '.kk......kl.', '.knk......kl', '..kkk......k'],
  engranaje: ['....kkkk....', '.kk.kyyk.kk.', '.kykkyykkyk.', '..kyyyyyyk..', 'kkyyykkyyykk', 'kyyyk..kyyyk', 'kyyyk..kyyyk', 'kkyyykkyyykk', '..kyyyyyyk..', '.kykkyykkyk.', '.kk.kyyk.kk.', '....kkkk....'],
  mapa: ['............', 'kkkkkkkkkkkk', 'kmmmkmmmmkmk', 'kmgmkmbbmkmk', 'kmggkmbmmkmk', 'kmmmkmmrmkmk', 'kmmgkmmmrkmk', 'kmmmkmgmmkmk', 'kmbbkmmmmkmk', 'kmmmkmmmmkmk', 'kkkkkkkkkkkk', '............'],
  martillo: ['.kkkkkk.....', 'ksssssskk...', 'kSssssssk...', '.kkkkknkk...', '.....knk....', '.....knk....', '.....knk....', '.....knk....', '.....knk....', '.....knk....', '.....kNk....', '......k.....'],
  explosion: ['k....k....k.', '.k..kek..k..', '..kkeYekk...', '.keeYYYeek..', 'keYYwwwYYek.', '.keYwwwYek..', 'keYYwwwYYek.', '.keeYYYeek..', '..kkeYekk...', '.k..kek..k..', 'k....k....k.', '............'],
  diana: ['...kkkkkk...', '..kwwwwwwk..', '.kwrrrrrrwk.', 'kwrrwwwwrrwk', 'kwrwwrrwwrwk', 'kwrwrkkrwrwk', 'kwrwrkkrwrwk', 'kwrwwrrwwrwk', 'kwrrwwwwrrwk', '.kwrrrrrrwk.', '..kwwwwwwk..', '...kkkkkk...'],
  hoja: ['.........kk.', '.......kkgk.', '.....kkgggk.', '....kggggk..', '...kgggGgk..', '..kgggGggk..', '..kggGgggk..', '..kgGggk....', '..kGkkk.....', '.kGk........', 'kGk.........', 'k...........'],
  brazo: ['............', '....kkk.....', '...kpppk....', '...kppppk...', '...kkpppk...', '....kpppk...', '..kkpppppk..', '.kpppppppk..', 'kppppppppk..', 'kpppppppk...', '.kkkkkkk....', '............'],
  dragon: ['.k......k...', 'kgk....kgk..', 'kggk..kggk..', '.kggkkggk...', '..kggggkk...', '.kgkggggggk.', 'kgggggggrrk.', 'kggkgggggk..', '.kk.kgggk...', '...kgGgk....', '..kgGkgk....', '..kk..kk....'],
  copo: ['.....k......', '...k.c.k....', '....kck.....', '.k..kck..k..', '..ckkckkc...', 'kcccwwwccck.', '..ckkckkc...', '.k..kck..k..', '....kck.....', '...k.c.k....', '.....k......', '............'],
  carta: ['............', 'kkkkkkkkkkkk', 'kwkwwwwwwkwk', 'kwwkwwwwkwwk', 'kwwwkwwkwwwk', 'kwwwwkkwwwwk', 'kwwwwrrwwwwk', 'kwwwwwwwwwwk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk', '............', '............'],
  paloma: ['............', '.kk.........', 'kwwk........', 'kkwwk...kk..', '..kwwk.kwwk.', '..kwwwkwwwk.', '.kwwwwwwwk..', 'kwwwwwwwk...', '.kkwwwwwk...', '...kkkkk....', '....kyk.....', '............'],
  pregunta: ['...kkkkk....', '..kyyyyyk...', '.kyykkkyyk..', '.kyk...kyk..', '.......kyk..', '......kyyk..', '.....kyyk...', '....kyyk....', '....kyk.....', '.....k......', '....kyk.....', '....kkk.....'],
  aviso: ['.....kk.....', '....kyyk....', '....kyyk....', '...kyyyyk...', '...kykkyk...', '..kyykkyyk..', '..kyykkyyk..', '.kyyykkyyyk.', '.kyyyyyyyyk.', 'kyyyykkyyyyk', 'kyyyyyyyyyyk', 'kkkkkkkkkkkk'],
  bomba: ['........kek.', '.......k.e..', '......k.....', '....kkkk....', '..kkddddkk..', '.kddwdddddk.', '.kdwddddddk.', 'kddddddddddk', 'kddddddddddk', '.kddddddddk.', '..kkddddkk..', '....kkkk....'],
  megafono: ['..........k.', '.........kyk', '........kyyk', '..kkkkkkyyyk', 'kkrrrrrryyyk', 'krrrrrrryyyk', 'kkrrrrrryyyk', '..kkkkkkyyyk', '...kk...kyyk', '...kk....kyk', '...kk.....k.', '............'],
  confeti: ['.r....b...g.', '...y......k.', '.......r....', 'k...........', '.....kk...y.', '....kyyk....', '...kyrryk...', '..kyrrrrk.b.', '.kyrrrrk....', 'kyyrrrk..g..', 'kkkkkk......', '............'],
  mochila: ['....kkkk....', '...kn..nk...', '..kkkkkkkk..', '.knnnnnnnnk.', '.knmmmmmmnk.', '.knmkyykmnk.', '.knmmmmmmnk.', '.knnnnnnnnk.', '.knmmmmmmnk.', '.knmmmmmmnk.', '.kkkkkkkkkk.', '............'],
  tronco: ['............', '............', '..kkkkkkkkk.', '.knnnnnnnkmk', 'knnnnnnnkmom', 'knnnnnnnkmmk'.slice(0, 12), 'kNNNNNNNkmok', '.kkkkkkkk.k.', '............', '............', '............', '............'],
  ladrillos: ['............', 'kkkkkkkkkkkk', 'krrrkrrrrkrk', 'kkkkkkkkkkkk', 'krkrrrrkrrrk', 'kkkkkkkkkkkk', 'krrrkrrrrkrk', 'kkkkkkkkkkkk', 'krkrrrrkrrrk', 'kkkkkkkkkkkk', '............', '............'],
  hacha: ['...kkk......', '..ksssk.....', '.ksssssk....', '.kssssnk....', '.ksssknk....', '..kkkknk....', '.....knk....', '.....knk....', '.....knk....', '.....knk....', '.....kNk....', '......k.....'],
  reloj: ['kkkkkkkkkk..', 'knnnnnnnnk..', '.kwwwwwwk...', '..kyyyyk....', '...kyyk.....', '....kk......', '...kwyk.....', '..kwwyyk....', '.kwyyyyyk...', 'knnnnnnnnk..', 'kkkkkkkkkk..', '............'],
  roca: ['............', '............', '....kkkk....', '..kkssllkk..', '.ksssslllsk.', 'kssSsssslssk', 'ksSSsssssssk', 'kSSSSsssSssk', '.kkkkkkkkkk.', '............', '............', '............'],
  balanza: ['.....kk.....', '.kkkkyykkkk.', '.ky..yy..yk.', '.ky..yy..yk.', 'kyyk.yy.kyyk', 'kyyk.yy.kyyk', 'kkkk.yy.kkkk', '.....yy.....', '.....yy.....', '...kkyykk...', '..kyyyyyyk..', '..kkkkkkkk..'],
  puno: ['............', '...kkkkkk...', '..kpkpkpkk..', '..kpkpkpkpk.', '.kkpkpkpkpk.', 'kppkkkkkkpk.', 'kppppppppk..', 'kppppppppk..', '.kppppppk...', '..kppppk....', '..kpppk.....', '..kkkkk.....'],
  hueso: ['............', '.......kk...', '......kwwkk.', '......kwwwwk', '.......kwwwk', '......kwskk.', '.....kwsk...', '.kkkkwsk....', 'kwwwwsk.....', 'kswwwk......', '.kkswk......', '...kk.......'],
  bandera: ['.k..........', '.kkkkkkkk...', '.krrrrrrrk..', '.krrrrrrrrk.', '.krrrrrrrk..', '.krrrrrrk...', '.kkkkkkk....', '.kn.........', '.kn.........', '.kn.........', '.kn.........', '.kk.........'],
  carne: ['......kkk...', '....kkrrrk..', '...krrrrrrk.', '..krrwrrrrk.', '..krrrrrrrk.', '..krrrrrrk..', '..kkrrrrk...', '.kwk.kkk....', 'kwwk........', 'kwk.........', '.k..........', '............'],
  gente: ['..kk....kk..', '.kppk..kppk.', '.kppk..kppk.', '..kk....kk..', '.kbbk..krrk.', 'kbbbbkkrrrrk', 'kbbbbkkrrrrk', 'kbbbbkkrrrrk', '.kbbk..krrk.', '.kk.k..k.kk.', '.k..k..k..k.', '............'],
  gema: ['............', '..kkkkkkkk..', '.kcwcccbcbk.', 'kcwccccbbcbk', 'kkkkkkkkkkkk', '.kcccccbbbk.', '..kcccbbbk..', '...kccbbk...', '....kcbk....', '.....kk.....', '............', '............'],
  corazon: ['............', '.kkk...kkk..', 'krrrk.krrrk.', 'krwrrkrrrrk.', 'krrrrrrrrrk.', 'krrrrrrrrrk.', '.krrrrrrrk..', '..krrrrrk...', '...krrrk....', '....krk.....', '.....k......', '............'],
  gota: ['.....k......', '.....kk.....', '....kck.....', '....kcck....', '...kccbck...', '..kccccbck..', '..kcwccbbk..', '..kcwccbbk..', '..kccccbbk..', '...kcbbbk...', '....kkkk....', '............'],
  cama: ['............', 'k...........', 'k.kkk.......', 'kkwwwk......', 'kkwwwkkkkkkk', 'kkkkkkbbbbbk', 'knnnnnbbbbbk', 'knnnnnnnnnnk', 'kkkkkkkkkkkk', 'k..........k', 'k..........k', '............'],
  jarra: ['............', '..kkkkkk....', '.kwwwwwwk...', '.kwwwwwwkk..', '.kyyyyyyk.k.', '.kyyyyyyk.k.', '.koyyyyyk.k.', '.koyyyyykk..', '.koyyyyyk...', '.kooooook...', '..kkkkkk....', '............'],
  cesta: ['....kkkk....', '...k....k...', '..k......k..', '.kkkkkkkkkk.', 'kmnmnmnmnmnk', 'knmnmnmnmnmk', 'kmnmnmnmnmnk', '.knmnmnmnmk.', '.kmnmnmnmnk.', '..kkkkkkkk..', '............', '............'],
  zzz: ['............', 'kkkkk.......', '...k........', '..k.........', '.k..kkkk....', 'kkkkk..k....', '......k.....', '.....kkkk...', '........kkk.', '.........k..', '........kkk.', '............'],
  oracion: ['.....kk.....', '....kppk....', '....kppk....', '...kpkkpk...', '...kpkkpk...', '..kppkkppk..', '..kppkkppk..', '..kppkkppk..', '.kbbbkkbbbk.', '.kbbbkkbbbk.', '.kkkkkkkkkk.', '............'],
  rayo: ['......kkkk..', '.....kyyk...', '....kyyk....', '...kyyk.....', '..kyyykkkk..', '.kyyyyyyk...', '..kkkkyk....', '....kyk.....', '...kyk......', '..kyk.......', '..kk........', '............'],
  dinero: ['............', '.kkkkkkkkkk.', 'kgggggggggk.', 'kgGkkggkkGgk', 'kggkgYYgkggk', 'kggkgYYgkggk', 'kgGkkggkkGgk', 'kgggggggggk.', '.kkkkkkkkkk.', '............', '............', '............'],
  planta: ['............', '...kk..kk...', '..kgk..kgk..', '..kggkkggk..', '...kggggk...', '....kggk....', '.....kk.....', '.....kk.....', '...kkkkkk...', '...knnnnk...', '....knnk....', '....kkkk....'],
  fiesta: ['....k.......', '...kyk......', '...kyyk.....', '..kyrryk....', '..kyyyyk....', '.kyrryyyk...', '.kyyyyyrrk..', 'kyrryyyyyk..', 'kyyyyyrrrrk.', 'kkkkkkkkkkk.', '..b..r..g...', '............'],
  // v0.99.354: exploración (eventos del mundo, pesca, llaves, compañeros)
  cometa: ['............', '.........kk.', '........kYYk', '.......kYwYk', '...s..kYYYk.', '..s..keYYk..', '.s..keyek...', 's..keyek....', '..keyek.....', '.keek.......', '.kk.........', '............'],
  creciente: ['....kkk.....', '..kkYYk.....', '.kYYYk......', '.kYYk.......', 'kYYYk.......', 'kYYYk.......', 'kYYYk.......', 'kYYYYk......', '.kYYYYk...k.', '.kkYYYYkkkk.', '...kkYYYYk..', '.....kkkk...'], // v0.99.363
  luna: ['....kkkk....', '..kkSSSSkk..', '.kSSdddddSk.', '.kSddddddSk.', 'kSddddddddSk', 'kSddddddddSk', 'kSddddddddSk', 'kSddddddddSk', '.kSddddddSk.', '.kSSddddSSk.', '..kkSSSSkk..', '....kkkk....'],
  huella: ['............', '..kk....kk..', '.kNNk..kNNk.', '.kNNk..kNNk.', '..kk....kk..', '....kkkk....', '...kNNNNk...', '..kNNNNNNk..', '..kNNNNNNk..', '...kNNNNk...', '....kkkk....', '............'],
  pez: ['............', '............', '....kkkk....', '..kkbbbbkk.k', '.kbbcbbbbbkk', 'kbwkbbbbbbbk', 'kbbbbbbbbbbk', '.kbbbBbbbbkk', '..kkbbbbkk.k', '....kkkk....', '............', '............'],
  cana: ['..........kk', '.........knk', '........knk.', '.......knk.s', '......knk..s', '.....knk...s', '....knk....s', '...knk.....s', '..kyk.....kk', '.kyk......kk', 'kNk.........', 'kk..........'],
  llave: ['..kkkk......', '.kyyyyk.....', 'kyykkyyk....', 'kyk..kyk....', 'kyykkyyk....', '.kyyyyk.....', '..kyyk......', '..kyyk......', '..kyykk.....', '..kyyyyk....', '..kyykk.....', '..kkk.......'],
  brujula: ['....kkkk....', '..kkmmmmkk..', '.kmwwwwwwmk.', '.kwwwrwwwwk.', 'kmwwwrrwwwmk', 'kmwwrkrwwwmk', 'kmwwwkbwwwmk', 'kmwwwbbwwwmk', '.kwwwbwwwwk.', '.kmwwwwwwmk.', '..kkmmmmkk..', '....kkkk....'],
  carpa: ['.....kk.....', '.....kr.....', '....krwk....', '...krrwwk...', '..krrwwrrk..', '.krrwwrrwwk.', 'krrwwrrwwrrk', 'kkkkkkkkkkkk', '.kwrk..kwrk.', '.kwrk..kwrk.', '.kwrk..kwrk.', '.kkkk..kkkk.'],
  perla: ['............', '............', '....kkkk....', '...kwwwlk...', '..kwwwwllk..', '..kwwwllsk..', '..kwllllsk..', '...klllsk...', '....kkkk....', '............', '............', '............'],
  lobo: ['............', '.k...k......', '.kk.kk......', '.ksksk......', 'kssssskk....', 'kskssssskkk.', '.kssssssssk.', '..kssssssssk', '..ksssssssk.', '..ksk..ksk..', '..ksk..ksk..', '..kk...kk...'],
};
/** Qué emoji va con qué icono. */
const DE_EMOJI: Record<string, string> = {
  '\uE120': 'mat_laton', '\uE121': 'mat_cristal', '\uE122': 'mat_ascua', '\uE123': 'mat_escarcha', '\uE124': 'mat_hueso_fosil', '\uE125': 'mat_polvo_aurora', '\uE126': 'mat_piel_lobo', '\uE127': 'mat_hierro_meteorico',
  // signos privados (no son emoticonos): los materiales no tienen un signo que sea solo suyo
  '\uE100': 'mat_eter', '\uE101': 'mat_brea', '\uE102': 'mat_sello', '\uE103': 'mat_coral', '\uE104': 'mat_pasta', '\uE105': 'mat_marfil', '\uE106': 'mat_plata', '\uE107': 'mat_zafiro', '\uE108': 'mat_sal', '\uE109': 'mat_lana', '\uE10A': 'mat_ambar', '\uE10B': 'mat_cuarzo', '\uE10C': 'mat_eterfrio', '\uE10D': 'mat_opalo', '\uE10E': 'mat_grasa', '\uE10F': 'mat_barba', '\uE110': 'mat_petroleo', '\uE111': 'mat_antracita', '\uE112': 'mat_cobre', '\uE113': 'mat_gas',
  '☄': 'cometa', '🌠': 'cometa', '🌑': 'luna', '🌙': 'creciente', '🐾': 'huella', '🐟': 'pez', '🐠': 'pez', '🎣': 'cana', '🔑': 'llave', '🗝': 'llave', '🧭': 'brujula', '🎪': 'carpa', '🦪': 'perla', '🐺': 'lobo',
  '⚔': 'espadas', '✔': 'check', '✓': 'check', '✅': 'check', '✖': 'cruz', '✘': 'cruz', '❌': 'cruz', '⛏': 'pico', '🛡': 'escudo', '🔥': 'fuego', '📜': 'pergamino', '👑': 'corona',
  '🏰': 'castillo', '🏯': 'castillo', '🎁': 'cofre', '👷': 'obrero', '☠': 'calavera', '💀': 'calavera', '🍞': 'pan', '🔒': 'candado', '🔓': 'abierto', '💰': 'bolsa', '🪙': 'moneda',
  '📦': 'caja', '🚂': 'tren', '🗡': 'daga', '🏠': 'casa', '🏡': 'casa', '🏘': 'casas', '😊': 'contento', '😀': 'contento', '😄': 'contento', '😐': 'neutral', '😠': 'enfadado', '😡': 'enfadado',
  '⭐': 'estrella', '🌟': 'estrella', '✨': 'destello', '📖': 'libro', '📚': 'libro', '🌾': 'trigo', '🏆': 'copa', '⛵': 'barco', '🚢': 'barco', '🏗': 'grua', '🕳': 'agujero', '🏹': 'arco', '⚙': 'engranaje',
  '🗺': 'mapa', '🔨': 'martillo', '🛠': 'martillo', '🔧': 'martillo', '💥': 'explosion', '🎯': 'diana', '🌿': 'hoja', '🌱': 'planta', '🪴': 'planta', '💪': 'brazo', '🐉': 'dragon', '🐲': 'dragon', '❄': 'copo', '🥶': 'copo',
  '✉': 'carta', '📨': 'carta', '🕊': 'paloma', '❓': 'pregunta', '⚠': 'aviso', '💣': 'bomba', '📣': 'megafono', '📢': 'megafono', '🎉': 'confeti', '🎊': 'confeti', '🎒': 'mochila', '🪵': 'tronco',
  '🧱': 'ladrillos', '🪓': 'hacha', '⏳': 'reloj', '⌛': 'reloj', '🪨': 'roca', '⚖': 'balanza', '✊': 'puno', '🦴': 'hueso', '🚩': 'bandera', '🍖': 'carne', '🥩': 'carne', '👥': 'gente', '💎': 'gema',
  '👁': 'ojo', '🔍': 'lupa', '🔬': 'lupa', '🕵': 'espia', '🦹': 'espia', '🐪': 'camello', '🐫': 'camello', '🤝': 'manos', '💬': 'bocadillo', '💭': 'bocadillo', '🗨': 'bocadillo', '⚓': 'ancla', '🌳': 'arbol', '🌲': 'arbol', '🌴': 'arbol',
  '☀': 'sol', '🌞': 'sol', '⏸': 'pausa', '📍': 'alfiler', '📌': 'alfiler', '♥': 'corazon', '💔': 'corazon', '🚨': 'aviso', '😱': 'aviso', '❗': 'aviso', '🚒': 'fuego', '📋': 'pergamino', '📊': 'pergamino', '🎖': 'estrella', '⚜': 'corona', '🏁': 'bandera', '⚒': 'martillo', '🔩': 'engranaje', '🛤': 'camino', '🛣': 'calzada', '🚏': 'parada', '🚉': 'tren', '👤': 'gente', '🚶': 'gente', '💡': 'destello', '🍂': 'hoja',
  '❤': 'corazon', '💚': 'corazon', '💧': 'gota', '🛏': 'cama', '🍺': 'jarra', '🧺': 'cesta', '💤': 'zzz', '🙏': 'oracion', '⚡': 'rayo', '💵': 'dinero', '🧳': 'mochila', '🍽': 'pan', '🌸': 'planta',
  // I018: ningún signo de src/juego se queda sin dibujo
  '🎭': 'mascara', '👹': 'mascara', '🤡': 'mascara', '✴': 'destello', '🔮': 'destello', '🌌': 'destello', '🪩': 'destello', '🪞': 'destello', '🦎': 'saurio', '🦖': 'saurio', '🐊': 'saurio', '🦕': 'saurio', '🐍': 'saurio', '🗿': 'roca', '🟫': 'roca', '🌫': 'nube', '🌨': 'nube', '💨': 'nube', '🌬': 'nube', '🌦': 'nube', '⛈': 'nube', '🌪': 'nube', '🌀': 'nube', '🫧': 'nube', '📐': 'pergamino', '🖼': 'pergamino', '🎨': 'pergamino', '🦀': 'huella', '🐀': 'huella', '🦣': 'huella', '🦌': 'huella', '🐄': 'huella', '🐎': 'huella', '🐗': 'huella', '🐕': 'huella', '🐻': 'huella', '🐂': 'huella', '🕷': 'huella', '🐛': 'huella', '🦇': 'huella', '🦉': 'huella', '🦋': 'huella', '🔔': 'campana', '⏰': 'campana', '🎈': 'globo', '🛩': 'globo', '🪽': 'globo', '⛲': 'gota', '🎄': 'arbol', '🕯': 'vela', '⛪': 'vela', '✝': 'vela', '🤖': 'engranaje', '🚙': 'engranaje', '🚜': 'engranaje', '🏮': 'farolillo', '🎹': 'farolillo', '🕰': 'reloj', '⏱': 'reloj', '🏙': 'casas', '🌆': 'casas', '🏛': 'casas', '🪢': 'cadena', '⛓': 'cadena', '🕸': 'cadena', '🧵': 'cadena', '🧶': 'cadena', '🎀': 'cadena', '🤺': 'espadas', '🥊': 'espadas', '🥖': 'pan', '🧊': 'copo', '🧂': 'bolsa', '⛺': 'carpa', '🏕': 'carpa', '🌕': 'luna', '🔴': 'corazon', '🔭': 'lupa', '🪣': 'caja', '🛢': 'caja', '🧰': 'caja', '⛽': 'caja', '🥾': 'bota', '👢': 'bota', '🌊': 'ola', '🏝': 'ola', '🔱': 'ola', '🪚': 'hacha', '🌹': 'planta', '🪻': 'planta', '🥀': 'planta', '🤍': 'corazon', '🜂': 'fuego', '🌋': 'fuego', '🫕': 'fuego', '🔫': 'bomba', '🛳': 'barco', '⚕': 'frasco', '⚗': 'frasco', '🧪': 'frasco', '☕': 'frasco', '🥁': 'megafono', '👂': 'megafono', '🌍': 'mapa', '🌐': 'mapa', '🌡': 'termometro', '🥵': 'termometro', '🤒': 'termometro', '🍄': 'seta', '🚋': 'tren', '🚆': 'tren', '🏭': 'martillo', '🟥': 'bandera', '🔰': 'escudo', '⛰': 'cumbre', '🚦': 'aviso', '🏜': 'sol', '🚫': 'cruz', '🍷': 'copon', '🏅': 'medalla', '🥇': 'medalla',
};
const cache = new Map<string, string>();
/** v0.99.449: iconos finos: 32×32 los materiales y 24×24 los que van dentro de frases (los hace `scripts/arte/iconos_hoja.py --juego`): colores y, por casilla, el número de color (base 32; «.» = nada).
 *  Mandan sobre los de 12×12, que quedan para los que aún no tienen el suyo. */
export const ICONOS32 = FINOS as unknown as Record<string, [string[], string]>;
function lienzoFino([col, d]: [string[], string]): HTMLCanvasElement {
  const n = Math.sqrt(d.length), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d')!;
  for (let i = 0; i < d.length; i++) if (d[i] !== '.') { g.fillStyle = '#' + col[parseInt(d[i], 32)]; g.fillRect(i % n, Math.floor(i / n), 1, 1); }
  return c;
}
/** Los signos de objetos/signos.ts (y el escudo de Armadura y guardia), a 24×24 como los demás de su hoja */
function lienzoSigno(id: string): HTMLCanvasElement {
  const n = 24, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d')!;
  obraSigno(id).fin().forEach((q, i) => { if (q) { g.fillStyle = `rgb(${q.join()})`; g.fillRect(i % n, Math.floor(i / n), 1, 1); } });
  return c;
}
/** clase de la etiqueta <img>: los finos se ven algo más grandes */
const clase = (n: string) => (SIGNOS.includes(n) ? 'px-ico px-24' : !ICONOS32[n] ? 'px-ico' : ICONOS32[n][1].length > 600 ? 'px-ico px-fino' : 'px-ico px-24');
/** Dibuja el icono (canvas) a `escala` píxeles por píxel. */
export function lienzoIcono(nombre: string, escala = 2): HTMLCanvasElement | null {
  if (nombre === 'escudo') return lienzoSigno('escudo'); // el de la hoja era un medallón que parecía una gema roja
  const fino = ICONOS32[nombre]; if (fino) return lienzoFino(fino);
  const arte = ARTE[nombre];
  if (!arte) return SIGNOS.includes(nombre) ? lienzoSigno(nombre) : null;
  const c = document.createElement('canvas'); c.width = 12 * escala; c.height = 12 * escala;
  const g = c.getContext('2d')!;
  arte.forEach((fila, y) => { for (let x = 0; x < 12; x++) { const col = PAL[fila[x]]; if (col) { g.fillStyle = col; g.fillRect(x * escala, y * escala, escala, escala); } } });
  return c;
}
export function urlIcono(nombre: string): string | null {
  let u = cache.get(nombre);
  if (u === undefined) { u = lienzoIcono(nombre, 2)?.toDataURL() ?? ''; cache.set(nombre, u); }
  return u || null;
}
const lienzos = new Map<string, HTMLCanvasElement | null>();
/** El icono de un emoji (para dibujarlo en el canvas del mapa), o null si no hay. */
export function iconoDeEmoji(e: string): HTMLCanvasElement | null {
  const n = DE_EMOJI[e.replace('️', '')];
  if (!n) return null;
  if (!lienzos.has(n)) lienzos.set(n, lienzoIcono(n, 1));
  return lienzos.get(n)!;
}
export const NOMBRES = Object.keys(ARTE);
/** Para los tests: el dibujo y la paleta. */
export const _ARTE = ARTE, _PAL = PAL, _DE_EMOJI = DE_EMOJI;
export const EMOJIS = Object.keys(DE_EMOJI);
const RE = new RegExp(`(${EMOJIS.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\uFE0F?`, 'gu');
/** v0.99.264 (regla del usuario: PROHIBIDOS los emoticonos): todo emoji que no tenga icono pixel art propio se borra. */
const PICTO = /(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*\s?/gu;
/** v0.99.351: las flechas de texto (◀ ▶ ⬅ ➡) no son emoticonos: se cambian por sus triángulos pequeños, que sí se quedan. */
const FLECHA: Record<string, string> = { '◀': '◂', '▶': '▸', '⬅': '←', '➡': '→' };
const quitable = (m: string) => m.codePointAt(0)! > 0x2100 && !(m.trim() in FLECHA);
/** Quita TODOS los emojis (para textos que se escriben en el canvas, donde no se pueden poner iconos). */
export const quitarEmojis = (t: string) => palabrasClaras(t).replace(/[\uE100-\uE1FF]\s?/g, '').replace(PICTO, (m) => (quitable(m) ? '' : (FLECHA[m.trim()] ? FLECHA[m.trim()] + (m.endsWith(' ') ? ' ' : '') : m)));
/** Quita los emojis que no tienen icono pixel art (los que sí lo tienen se cambian por su icono). */
export const quitarSueltos = (t: string) => t.replace(PICTO, (m) => (FLECHA[m.trim()] ? FLECHA[m.trim()] + (m.endsWith(' ') ? ' ' : '') : !quitable(m) || DE_EMOJI[m.replace(/\uFE0F|\s/g, '')] ? m : ''));
/** ¿Tiene algún emoji con icono? */
export const tieneEmoji = (t: string) => { RE.lastIndex = 0; return RE.test(t); };
/** Cambia en un HTML los emojis conocidos por su icono. */
export function iconizar(html: string): string {
  return html.replace(RE, (m, e: string) => { const u = urlIcono(DE_EMOJI[e]); return u ? `<img class="${clase(DE_EMOJI[e])}" src="${u}" alt="${m}">` : m; });
}
/** otro arreglo que se aplica a todo texto que se pinta, en el HTML y en los lienzos (con el dedo: sin nombres de teclas) */
let filtro: ((t: string) => string) | null = null;
export const filtrarTexto = (f: (t: string) => string) => { filtro = f; };
/** Cambia los emojis de un nodo de texto por iconos (sin tocar el resto). */
function iconizarTexto(n: Text) {
  const pa = n.parentElement;
  if (!pa || pa.closest('script,style,textarea,input,[data-sin-iconos]')) return;
  let limpio = palabrasClaras(quitarSueltos(n.data)); if (filtro && !pa.closest('.con-teclado')) limpio = filtro(limpio); if (limpio !== n.data) n.data = limpio;
  const t = n.data;
  if (!tieneEmoji(t)) return;
  if (pa.closest('option,title')) { n.data = quitarEmojis(t); return; }
  const f = document.createDocumentFragment();
  let i = 0;
  RE.lastIndex = 0;
  for (const m of t.matchAll(RE)) {
    const u = urlIcono(DE_EMOJI[m[1]]);
    if (!u) continue;
    if (m.index! > i) f.append(t.slice(i, m.index));
    const img = document.createElement('img'); img.className = clase(DE_EMOJI[m[1]]); img.src = u; img.alt = m[0];
    f.append(img);
    i = m.index! + m[0].length;
  }
  if (i === 0) return;
  if (i < t.length) f.append(t.slice(i));
  n.replaceWith(f);
}
function recorrer(r: Node) {
  if (r.nodeType === 3) { iconizarTexto(r as Text); return; }
  if (r.nodeType !== 1) return;
  const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), lista: Text[] = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) lista.push(n as Text);
  for (const n of lista) iconizarTexto(n);
}
/** Vigila el documento y cambia los emojis por iconos en todo lo que se pinta. */
export function vigilar(raiz: HTMLElement = document.body) {
  recorrer(raiz);
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'characterData') iconizarTexto(m.target as Text);
      else m.addedNodes.forEach(recorrer);
    }
  }).observe(raiz, { childList: true, subtree: true, characterData: true });
}
/** Dibuja en el canvas el icono de un emoji, centrado en (x, y) y de `tam` píxeles; si no tiene icono, escribe el emoji. */
export function pintarEmoji(ctx: CanvasRenderingContext2D, e: string, x: number, y: number, tam: number) {
  const c = iconoDeEmoji(e);
  if (!c) return; // v0.99.264: sin icono propio no se pinta nada (nada de emoticonos)
  const fino = c.width >= 24, t = fino ? Math.max(14, Math.round(tam * 1.15)) : Math.max(12, Math.round(tam / 12) * 12), suave = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = fino && t % c.width !== 0; // encogido sin suavizar se comería filas
  ctx.drawImage(c, Math.round(x - t / 2), Math.round(y - t / 2), t, t);
  ctx.imageSmoothingEnabled = suave;
}
/** Separa el emoji del principio de un texto («💰 +40» → ['💰', '+40']), si tiene icono. */
export function emojiInicial(t: string): [string, string] | null {
  RE.lastIndex = 0;
  const m = RE.exec(t);
  if (!m || m.index !== 0) return null;
  return [m[1], t.slice(m[0].length).trimStart()];
}
/** v0.99.264: todo texto escrito en un canvas pasa sin emoticonos (regla del usuario). Se llama una vez al arrancar. */
export function sinEmojisEnCanvas() {
  const P = CanvasRenderingContext2D.prototype as unknown as Record<string, (t: string, ...r: number[]) => unknown>;
  for (const k of ['fillText', 'strokeText', 'measureText']) {
    const orig = P[k];
    P[k] = function (this: CanvasRenderingContext2D, t: string, ...r: number[]) { if (filtro && typeof t === 'string') t = filtro(t); return orig.call(this, typeof t === 'string' && t.length && /[^\x00-\u2100]/.test(t) ? quitarEmojis(t) : t, ...r); };
  }
}
