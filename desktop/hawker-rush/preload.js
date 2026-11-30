// The game asks where it's running (for its anonymous stats): a computer, in this app.
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('HR_PLATFORM', 'desktop');
