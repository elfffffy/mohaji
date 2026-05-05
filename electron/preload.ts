import { contextBridge, ipcRenderer } from 'electron';

// renderer에 노출되는 안전한 API. nodeIntegration: false로 둔 채 IPC만 통과시킴.
contextBridge.exposeInMainWorld('mohaji', {
  hide: () => ipcRenderer.invoke('window:hide'),
  show: () => ipcRenderer.invoke('window:show'),
  quit: () => ipcRenderer.invoke('app:quit'),
});

declare global {
  interface Window {
    mohaji: {
      hide: () => Promise<void>;
      show: () => Promise<void>;
      quit: () => Promise<void>;
    };
  }
}
