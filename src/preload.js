const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hm', {
  loadData: () => ipcRenderer.invoke('data:load'),
  saveData: (data) => ipcRenderer.invoke('data:save', data),
  // Et annet vindu har lagret sidelista.
  onDataEndret: (cb) => ipcRenderer.on('data:endret', (_e, data) => cb(data)),
  nyttVindu: (sideId) => ipcRenderer.invoke('vindu:nytt', sideId || null),
  exportData: () => ipcRenderer.invoke('data:export'),
  importData: () => ipcRenderer.invoke('data:import'),
  pickImage: () => ipcRenderer.invoke('image:pick'),
  syncShared: () => ipcRenderer.invoke('shared:sync'),
  listAttachments: () => ipcRenderer.invoke('attach:list'),
  dragAttachment: (filePath) => ipcRenderer.send('attach:drag', filePath),
  deleteAttachment: (filePath) => ipcRenderer.invoke('attach:delete', filePath),
  openAttachment: (filePath) => ipcRenderer.invoke('attach:open', filePath),
  revealAttachment: (filePath) => ipcRenderer.invoke('attach:reveal', filePath),
  onAttachments: (cb) => ipcRenderer.on('attach:changed', (_e, liste) => cb(liste)),

  listLogins: () => ipcRenderer.invoke('login:list'),
  setLogin: (payload) => ipcRenderer.invoke('login:set', payload),
  setSharedLogin: (payload) => ipcRenderer.invoke('login:setShared', payload),
  clearLogin: (id) => ipcRenderer.invoke('login:clear', id),
  fillLogin: (payload) => ipcRenderer.invoke('login:fill', payload),

  adminStatus: () => ipcRenderer.invoke('admin:status'),
  setAdminToken: (token) => ipcRenderer.invoke('admin:setToken', token),
  publishShared: (payload) => ipcRenderer.invoke('shared:publish', payload),
  openExternal: (url) => ipcRenderer.invoke('shell:open', url),
  startFjernhjelp: () => ipcRenderer.invoke('fjernhjelp:start'),
  minimize: () => ipcRenderer.invoke('window:minimize'),
  toggleMaximize: () => ipcRenderer.invoke('window:maximize'),
  close: () => ipcRenderer.invoke('window:close'),
  onWindowState: (cb) => ipcRenderer.on('window:state', (_e, s) => cb(s)),

  appVersion: () => ipcRenderer.invoke('app:version'),
  nyttStatus: () => ipcRenderer.invoke('nytt:status'),
  nyttSett: () => ipcRenderer.invoke('nytt:sett'),
  checkUpdate: () => ipcRenderer.invoke('update:check'),
  installUpdate: () => ipcRenderer.invoke('update:install'),

  innboksTilstand: () => ipcRenderer.invoke('innboks:hent-tilstand'),
  onInnboksTilstand: (cb) => ipcRenderer.on('innboks:tilstand', (_e, t) => cb(t)),
  onInnboksAapne: (cb) => ipcRenderer.on('innboks:aapne', (_e, maal) => cb(maal)),
  innboksMerke: (dataUrl) => ipcRenderer.invoke('innboks:merke', dataUrl),
  onUpdate: (cb) => {
    ipcRenderer.on('update:available', (_e, d) => cb('available', d));
    ipcRenderer.on('update:progress', (_e, d) => cb('progress', d));
    ipcRenderer.on('update:ready', (_e, d) => cb('ready', d));
    ipcRenderer.on('update:error', (_e, d) => cb('error', d));
  }
});
