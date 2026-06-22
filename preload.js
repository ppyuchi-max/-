const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  auth: {
    register: (username, email, password) => ipcRenderer.invoke('auth-register', { username, email, password }),
    login: (username, password) => ipcRenderer.invoke('auth-login', { username, password })
  },
  db: {
    addMaterial: (username, type, title, author, pubYear, field, tags) => 
      ipcRenderer.invoke('db-add-material', { username, type, title, author, pubYear, field, tags }),
    getMaterials: (username) => 
      ipcRenderer.invoke('db-get-materials', username),
    saveRecord: (username, materialId, readDate, summary, memorable, thoughts) => 
      ipcRenderer.invoke('db-save-record', { username, materialId, readDate, summary, memorable, thoughts }),
    getRecord: (username, materialId) => 
      ipcRenderer.invoke('db-get-record', { username, materialId })
  }
});
