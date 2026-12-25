// VISTA 3D: al hornear, quita de un modelo las caras que no se ven desde ningún lado (tapas metidas en un muro, la cara de atrás de lo que va
// pegado a la pared, los bajos de los aleros…). Se mira desde 16 sitios y solo se quita lo que queda tapado del todo en los 16.
import type { Escena } from '../render/iso/modelo';

const MIRADAS = Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8, h = i % 2 ? 0.95 : 0.56; return { a, h }; }), HOLGURA = 1.5;
export function podar(e: Escena): void {
  const caras = e.caras, n = caras.length, seVe = new Uint8Array(n), muestras: Float32Array[] = [];
  let R = 0;
  // puntos pintados de cada cara, a un punto y pico de distancia (con los bordes)
  for (const c of caras) { const a = Math.max(1, Math.ceil(c.lu / 1.1)), b = Math.max(1, Math.ceil(c.lv / 1.1)), l: number[] = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const u = Math.min(c.lu - 0.01, Math.max(0.01, (i / a) * c.lu)), v = Math.min(c.lv - 0.01, Math.max(0.01, (j / b) * c.lv)); if (!c.s(u, v)) continue; const x = c.o[0] + c.u[0] * u + c.v[0] * v, y = c.o[1] + c.u[1] * u + c.v[1] * v, z = c.o[2] + c.u[2] * u + c.v[2] * v; l.push(x, y, z); R = Math.max(R, Math.hypot(x, y, z)); } muestras.push(Float32Array.from(l)); }
  const K = 1.6, W = Math.ceil((R * 2) / K) + 4, prof = new Float32Array(W * W), M = W / 2; // casillas de 1,6: ninguna cara queda con agujeros
  caras.forEach((c, k) => { if (c.q) seVe[k] = 1; }); // agua y cosas marcadas, siempre
  for (const { a, h } of MIRADAS) {
    const ca = Math.cos(a), sa = Math.sin(a), ch = Math.cos(h), sh = Math.sin(h); prof.fill(-1e9);
    for (let paso = 0; paso < 2; paso++) for (let k = 0; k < n; k++) {
      const c = caras[k], frente = (c.n[0] * ca + c.n[1] * sa) * ch + c.n[2] * sh > 0.01; if (!frente || (paso && seVe[k])) continue; const m = muestras[k];
      for (let i = 0; i < m.length; i += 3) { const x = m[i], y = m[i + 1], z = m[i + 2], d = (x * ca + y * sa) * ch + z * sh, q = ((M + (z * ch - (x * ca + y * sa) * sh) / K) | 0) * W + ((M + (y * ca - x * sa) / K) | 0); if (!paso) { if (d > prof[q]) prof[q] = d; } else if (d > prof[q] - HOLGURA) { seVe[k] = 1; break; } }
    }
  }
  e.caras = caras.filter((_, k) => seVe[k]);
}
