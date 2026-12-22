// Lo único que el juego puede pedirle a la ventana: salir y pantalla completa.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('escritorio', { salir: () => ipcRenderer.send('salir'), pantalla: () => ipcRenderer.send('pantalla'), avance: (f) => ipcRenderer.on('avance', (_e, v, p) => f(v, p)) });
