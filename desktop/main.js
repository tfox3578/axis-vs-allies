// Axis vs Allies as a Windows program. It shows the same files as the website, from the game folder next to the program, and never goes online by itself.
const { app, BrowserWindow, protocol, shell, ipcMain } = require("electron");
const path = require("path"), fs = require("fs"), { Readable } = require("stream");
const ROOT = app.isPackaged ? path.join(process.resourcesPath, "game") : path.join(__dirname, "..");
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".m4a": "audio/mp4", ".woff2": "font/woff2" };
protocol.registerSchemesAsPrivileged([{ scheme: "game", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
app.commandLine.appendSwitch("force_high_performance_gpu");
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");

// one file from the game folder; films and sound may ask for a part of a file
async function serve(req) {
  let f; try { f = path.normalize(path.join(ROOT, decodeURIComponent(new URL(req.url).pathname))); } catch (e) { return new Response("", { status: 400 }); }
  if (f !== ROOT && !f.startsWith(ROOT + path.sep)) return new Response("", { status: 403 });
  let st; try { st = await fs.promises.stat(f); if (st.isDirectory()) { f = path.join(f, "index.html"); st = await fs.promises.stat(f); } } catch (e) { return new Response("", { status: 404 }); }
  const h = { "Content-Type": TYPE[path.extname(f).toLowerCase()] || "application/octet-stream", "Accept-Ranges": "bytes" }, m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (m && (m[1] || m[2])) {
    let a = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
    if (a > b) return new Response("", { status: 416, headers: { "Content-Range": "bytes */" + st.size } });
    return new Response(Readable.toWeb(fs.createReadStream(f, { start: a, end: b })), { status: 206, headers: { ...h, "Content-Length": String(b - a + 1), "Content-Range": `bytes ${a}-${b}/${st.size}` } });
  }
  return new Response(await fs.promises.readFile(f), { headers: { ...h, "Content-Length": String(st.size) } });
}

let win;
function open() {
  win = new BrowserWindow({ width: 1600, height: 900, minWidth: 1000, minHeight: 600, fullscreen: !process.env.AVA_WINDOW, backgroundColor: "#0d0f0b", show: false, title: "Axis vs Allies", icon: path.join(ROOT, "icon-512.png"), autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false } });
  win.setMenu(null); win.once("ready-to-show", () => win.show());
  // links open in the normal browser, the game window itself never leaves the game
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith("game://app/")) e.preventDefault(); });
  win.webContents.on("before-input-event", (e, i) => { if (i.type === "keyDown" && i.key === "F11") { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.loadURL("game://app/index.html");
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => { protocol.handle("game", serve); open(); });
  ipcMain.on("quit", () => app.quit()); ipcMain.on("full", () => win && win.setFullScreen(!win.isFullScreen()));
  app.on("window-all-closed", () => app.quit());
}
