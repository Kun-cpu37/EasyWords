const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const { registerAI } = require('./ai');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'ui');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml'
};

let server = null;
let PORT = 47110;
let win = null;

function serveFile(req, res) {
  let pn = '/';
  try { pn = decodeURIComponent((req.url || '/').split('?')[0]); } catch (e) { pn = '/'; }
  if (pn === '/' || pn === '') pn = '/index.html';
  const fp = path.join(ROOT, pn);
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404');
    return;
  }
  const stat = fs.statSync(fp);
  const type = MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream';
  const range = req.headers.range;
  if (range) {
    const m = /bytes=(\d+)-(\d*)/.exec(range);
    if (m) {
      const start = parseInt(m[1], 10);
      const end = m[2] ? parseInt(m[2], 10) : stat.size - 1;
      res.writeHead(206, {
        'Content-Type': type,
        'Content-Range': 'bytes ' + start + '-' + end + '/' + stat.size,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Cache-Control': 'no-cache'
      });
      fs.createReadStream(fp, { start, end }).pipe(res);
      return;
    }
  }
  res.writeHead(200, {
    'Content-Type': type,
    'Content-Length': stat.size,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-cache'
  });
  fs.createReadStream(fp).pipe(res);
}

function startServer(port) {
  return new Promise((resolve, reject) => {
    const s = http.createServer(serveFile);
    s.once('error', (e) => {
      if (e.code === 'EADDRINUSE' && port < 47119) {
        startServer(port + 1).then(resolve, reject);
      } else {
        reject(e);
      }
    });
    s.listen(port, '127.0.0.1', () => {
      server = s;
      PORT = port;
      resolve(port);
    });
  });
}

function createWindow() {  win = new BrowserWindow({
    width: 1200,
    height: 840,
    minWidth: 900,
    minHeight: 620,
    frame: false,
    transparent: true,
    roundedCorners: true,
    hasShadow: true,
    backgroundColor: '#00000000',
    title: '易背单词',
    icon: path.join(__dirname, '..', 'ui', 'icon.ico'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
      backgroundThrottling: false
    }
  });
  Menu.setApplicationMenu(null);
  ipcMain.removeAllListeners('win:min');
  ipcMain.removeAllListeners('win:max');
  ipcMain.removeAllListeners('win:close');
  ipcMain.removeHandler('win:isMax');
  ipcMain.on('win:min', () => { if (win) win.minimize(); });
  ipcMain.on('win:max', () => {
    if (!win) return;
    if (win.isMaximized()) win.unmaximize(); else win.maximize();
  });
  ipcMain.on('win:close', () => { if (win) win.close(); });
  ipcMain.handle('win:isMax', () => !!(win && win.isMaximized()));
  win.on('maximize', () => { if (win) win.webContents.send('win:maxChanged', true); });
  win.on('unmaximize', () => { if (win) win.webContents.send('win:maxChanged', false); });
  win.loadURL('http://127.0.0.1:' + PORT + '/index.html');
  win.webContents.once('did-finish-load', () => {
    const flag = path.join(app.getPath('userData'), '.seeded');
    const seedPath = path.join(__dirname, '..', 'ui', 'seed.json');
    if (fs.existsSync(flag) || !fs.existsSync(seedPath)) return;
    try {
      const raw = fs.readFileSync(seedPath, 'utf8');
      const lit = JSON.stringify(raw);
      win.webContents.executeJavaScript(
        "(function(){try{localStorage.setItem('yibei_desktop_v1'," + lit + ");return 1;}catch(e){return 0;}})()",
        true
      ).then(() => {
        try { fs.writeFileSync(flag, '1'); } catch (e) {}
        win.webContents.reload();
      }).catch(() => {});
    } catch (e) {}
  });
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('http://127.0.0.1:' + PORT)) {
      e.preventDefault();
      if (/^https?:/i.test(url)) shell.openExternal(url);
    }
  });
  win.on('closed', () => { win = null; });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(async () => {
    registerAI();
    await startServer(PORT);
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
  app.on('window-all-closed', () => {
    if (server) { try { server.close(); } catch (e) {} }
    app.quit();
  });
}
