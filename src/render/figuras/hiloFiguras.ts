// FIGURAS, el hilo aparte: dibuja por adelantado todas las poses de quien está a punto de verse y las devuelve punto a punto.
import './telon';
import { figuraDe } from './catalogo';
import { fichaDe } from './adelanto';
import { sacaVecino } from '../vecinos';
self.onmessage = (ev: MessageEvent<{ k: string; ps: string[] }>) => {
  const { k, ps } = ev.data, yo = self as unknown as Worker;
  for (const p of ps) try {
    const c = k[0] === 'v' ? sacaVecino(p) : figuraDe(k, p); if (!c) continue;
    const f = fichaDe(c); yo.postMessage({ q: k + '#' + p, f }, [f.d.buffer]);
  } catch (e) { yo.postMessage({ mal: k + '#' + p + ' ' + String(e) }); }
  yo.postMessage({ fin: k });
};
