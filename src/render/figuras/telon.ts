// Para el hilo aparte: allí no hay página, así que los lienzos que piden los dibujos son de los que no se ven. Tiene que ser lo primero que se carga.
const g = globalThis as unknown as { document?: unknown };
g.document ??= { createElement: () => new OffscreenCanvas(1, 1) };
export {};
