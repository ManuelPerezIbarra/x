// preload.js - Puente seguro entre el proceso principal y el renderizador
const { contextBridge, ipcRenderer } = require('electron');

// Exponer API segura para que el HTML pueda guardar/cargar datos del disco
contextBridge.exposeInMainWorld('electronAPI', {
    saveData: (data) => ipcRenderer.invoke('save-data', data),
    loadData: () => ipcRenderer.invoke('load-data')
});

console.log('✅ Preload cargado - API disponible para guardar en disco duro');
