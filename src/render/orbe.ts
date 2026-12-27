// v0.99.518: LA ESFERA DEL AVANCE: un globo de cristal con aro de latón que se va llenando de líquido (un color por era) según lo que falta para
// la siguiente meta (avanceReino.ts). Pixel art de 20×20 que se enseña al doble. El nivel sube poco a poco y, llena, brilla.
const LIQ: [string, string, string][] = [['#3f8f3a', '#6cc04f', '#c4ee8c'], ['#a8562a', '#d9843c', '#ffd08a'], ['#1f7f96', '#38b6c4', '#b4f4ee'], ['#8e3a5c', '#cc5f82', '#ffc2cf'], ['#5a48b4', '#8c78ea', '#dccfff']];
const N = 20, M = 9.5;
let visto = -1;
/** Pinta la esfera; `parte` 0 a 1. Se llama unas cuantas veces por segundo. */
export function pintarOrbe(cv: HTMLCanvasElement, parte: number, era: number, t: number, quieto = false) {
  if (visto < 0 || quieto) visto = parte; else visto += (parte - visto) * 0.12;
  const x = cv.getContext('2d')!, [osc, med, cla] = LIQ[Math.max(0, Math.min(4, era - 1))], lleno = parte >= 1, sup = 17.5 - visto * 15.5;
  x.clearRect(0, 0, N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const d = Math.hypot(i - M, j - M); if (d > 9.9) continue;
    let c: string;
    if (d > 8.8) c = '#2a1a10'; else if (d > 7.4) c = i + j < 15 ? '#ffe39a' : i + j < 23 ? '#d9a441' : '#8a5a22'; // aro de latón con la luz de arriba a la izquierda
    else {
      const ola = quieto ? 0 : Math.round(Math.sin(i * 0.8 + t / 420) * 0.8), y = j - Math.round(sup) - (visto > 0.97 ? 0 : ola);
      c = y < 0 ? (d > 6.4 ? '#3a3040' : '#544a5c') : y === 0 && visto < 0.97 ? cla : d > 6.2 || j > 14 ? osc : med;
      if (y > 1 && !quieto && (i * 7 + ((j + Math.floor(t / 260)) % N) * 13) % 47 === 0) c = cla; // burbujas que suben
      if ((i === 6 && j > 4 && j < 8) || (i === 7 && j === 4)) c = '#ffffff'; // brillo del cristal
    }
    x.fillStyle = c; x.fillRect(i, j, 1, 1);
  }
  cv.classList.toggle('lleno', lleno);
}
