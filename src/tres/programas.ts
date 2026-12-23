// VISTA 3D: compila los programas de la tarjeta sin parar el juego. En Windows cada uno cuesta de una décima a un par de segundos: se mandan
// todos de golpe (el navegador los reparte entre hilos) y no se pregunta por ninguno hasta que dice que está, porque preguntar antes bloquea la página.
export interface Programa { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }
export async function compilar<K extends string>(gl: WebGL2RenderingContext, fuentes: Record<K, [vertices: string, puntos: string]>): Promise<Record<K, Programa>> {
  const aviso = gl.getExtension('KHR_parallel_shader_compile'), sal = {} as Record<K, Programa>, espera = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });
  const L = (Object.keys(fuentes) as K[]).map((k) => { const p = gl.createProgram()!, partes = fuentes[k].map((s, i) => { const q = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!; gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(p, q); return q; }); return { k, p, partes }; });
  for (const { p } of L) gl.linkProgram(p); gl.flush();
  for (const { k, p, partes } of L) {
    if (aviso) while (!gl.isContextLost() && !gl.getProgramParameter(p, aviso.COMPLETION_STATUS_KHR)) await espera(12); else await espera(0);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`sombreado ${k}: ` + ([...partes.map((q) => gl.getShaderInfoLog(q)), gl.getProgramInfoLog(p)].filter(Boolean).join(' ') || 'enlace'));
    const u: Programa['u'] = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i)!.name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } sal[k] = { p, u }; for (const q of partes) gl.deleteShader(q);
  }
  return sal; }
