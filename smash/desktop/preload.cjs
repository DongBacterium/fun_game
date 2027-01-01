const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('smashDesk', {
  capture: () => ipcRenderer.invoke('capture'), ignore: v => ipcRenderer.send('ignore', !!v), focus: v => ipcRenderer.send('focus', !!v), quit: () => ipcRenderer.send('quit'), onKey: f => ipcRenderer.on('key', (_, k) => f(k)),
});
