const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ybWin', {
  min: function () { ipcRenderer.send('win:min'); },
  max: function () { ipcRenderer.send('win:max'); },
  close: function () { ipcRenderer.send('win:close'); },
  isMax: function () { return ipcRenderer.invoke('win:isMax'); },
  onMax: function (cb) {
    ipcRenderer.on('win:maxChanged', function (e, v) { cb(!!v); });
  }
});

contextBridge.exposeInMainWorld('ybAI', {
  get: function () { return ipcRenderer.invoke('ai:get'); },
  set: function (cfg) { return ipcRenderer.invoke('ai:set', cfg); },
  test: function (cfg) { return ipcRenderer.invoke('ai:test', cfg); },
  chat: function (messages, cfg) { return ipcRenderer.invoke('ai:chat', messages, cfg); }
});
