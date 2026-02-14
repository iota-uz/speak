const { contextBridge, ipcRenderer } = require("electron");

// Forward renderer console to main process
const origLog = console.log;
const origError = console.error;
console.log = (...args) => { origLog(...args); ipcRenderer.send("renderer:log", args.join(" ")); };
console.error = (...args) => { origError(...args); ipcRenderer.send("renderer:log", "ERROR: " + args.join(" ")); };

contextBridge.exposeInMainWorld("speak", {
  // Audio capture
  sendAudio: (buffer) => ipcRenderer.send("dg:audio", buffer),
  onDictationStart: (cb) => ipcRenderer.on("dictation:start", (e, micId) => cb(micId)),
  onDictationStop: (cb) => ipcRenderer.on("dictation:stop", () => cb()),
  micReady: () => ipcRenderer.send("mic:ready"),
  log: (...args) => ipcRenderer.send("renderer:log", args.join(" ")),

  // Mode switch (pill vs settings)
  onModeChange: (cb) => ipcRenderer.on("mode:dictating", (e, active) => cb(active)),

  // Hotkey capture
  suspendHotkey: () => ipcRenderer.send("hotkey:suspend"),
  resumeHotkey: () => ipcRenderer.send("hotkey:resume"),

  // Settings
  getSettings: () => ipcRenderer.invoke("settings:get"),
  saveSettings: (s) => ipcRenderer.invoke("settings:save", s),
  checkAccessibility: () => ipcRenderer.invoke("accessibility:check"),
  requestAccessibility: () => ipcRenderer.invoke("accessibility:request"),
  restart: () => ipcRenderer.send("app:restart"),
});
