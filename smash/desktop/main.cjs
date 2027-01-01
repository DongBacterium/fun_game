// 투명한 전체 화면 창을 바탕화면 위에 덮는다. 파일이나 다른 프로그램에는 손대지 않는다.
const { app, BrowserWindow, screen, desktopCapturer, ipcMain, globalShortcut, protocol, net, systemPreferences } = require('electron');
const path = require('path'), { pathToFileURL } = require('url'); const WEB = path.join(__dirname, 'web'); let win, disp;
if (!app.requestSingleInstanceLock()) app.quit();
protocol.registerSchemesAsPrivileged([{ scheme: 'smash', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
async function capture() {
  if (process.platform === 'darwin' && systemPreferences.getMediaAccessStatus('screen') === 'denied') return null;
  const k = disp.scaleFactor, s = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: Math.round(disp.size.width * k), height: Math.round(disp.size.height * k) } });
  const src = s.find(q => q.display_id === String(disp.id)) || s[0]; return src && !src.thumbnail.isEmpty() ? src.thumbnail.toJPEG(88) : null;
}
app.whenReady().then(async () => {
  protocol.handle('smash', r => { const f = path.normalize(path.join(WEB, decodeURIComponent(new URL(r.url).pathname))); return f.startsWith(WEB + path.sep) ? net.fetch(pathToFileURL(f).toString()) : new Response('', { status: 403 }); });
  disp = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()); const b = disp.bounds;
  win = new BrowserWindow({ ...b, transparent: true, frame: false, hasShadow: false, resizable: false, movable: false, minimizable: false, maximizable: false, fullscreenable: false, enableLargerThanScreen: true, alwaysOnTop: true, show: false, backgroundColor: '#00000000', title: '컴퓨터 부시기', icon: path.join(WEB, 'icons/icon-512.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' } });
  win.setAlwaysOnTop(true, 'screen-saver'); win.setVisibleOnAllWorkspaces?.(true, { visibleOnFullScreen: true }); win.setContentProtection(true); // 화면을 다시 찍을 때 우리 창은 빠진다
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) require('electron').shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', e => e.preventDefault()); win.webContents.on('render-process-gone', () => app.quit());
  ipcMain.handle('capture', capture); ipcMain.on('ignore', (_, v) => win.setIgnoreMouseEvents(v, { forward: true })); ipcMain.on('quit', () => app.quit());
  ipcMain.on('focus', (_, v) => { if (v) { win.setFocusable(true); win.setAlwaysOnTop(true, 'screen-saver'); win.focus(); } else { win.blur(); if (process.platform === 'win32') win.setFocusable(false); win.setAlwaysOnTop(true, 'screen-saver'); } });
  globalShortcut.register('CommandOrControl+Shift+X', () => app.quit()); globalShortcut.register('CommandOrControl+Shift+Z', () => win.webContents.send('key', 'toggle'));
  win.once('ready-to-show', () => { win.setBounds(b); win.show(); win.focus(); }); const w = disp.workArea; win.loadURL(`smash://app/index.html?t=${w.y - b.y}&b=${b.y + b.height - w.y - w.height}&r=${b.x + b.width - w.x - w.width}`);
  if (process.env.SMASH_TEST) require(process.env.SMASH_TEST)(win, app);
});
app.on('window-all-closed', () => app.quit());
