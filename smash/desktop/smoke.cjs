// 자동 점검: 창이 바탕화면을 덮고, 부수고, 커서 모드에서 클릭이 통과하는 상태가 되는지 본다.  SMASH_TEST=smoke.cjs electron .
const fs = require('fs'), path = require('path'), { desktopCapturer, screen } = require('electron');
module.exports = (win, app) => {
  const out = path.join(__dirname, 'dist'), wait = ms => new Promise(r => setTimeout(r, ms)), js = c => win.webContents.executeJavaScript(c); fs.mkdirSync(out, { recursive: true }); win.setContentProtection(false);
  const fail = setTimeout(() => { console.log('SMOKE TIMEOUT'); app.exit(1); }, 90000);
  const shot = async n => { const d = screen.getPrimaryDisplay().size, s = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: d }); fs.writeFileSync(path.join(out, n), s[0].thumbnail.toPNG()); };
  const click = (x, y) => { for (const type of ['mouseMove', 'mouseDown', 'mouseUp']) win.webContents.sendInputEvent({ type, x, y, button: 'left', clickCount: 1 }); };
  win.webContents.once('did-finish-load', async () => { try {
    await wait(3000); await js(`document.querySelector('#go').click()`); await wait(1200); for (let i = 0; i < 5; i++) { click(420, 320); await wait(350); } await js(`__g.os.explode(700, 420, 110)`); await wait(2500); await shot('smoke-weapon.png');
    const st = await js(`({ real: __g.os.real, holes: __g.dmg.holes.length, bill: __g.gags.total, shot: getComputedStyle(document.querySelector('#wall')).backgroundImage.startsWith('url("blob') })`); await js(`__g.select(null)`); await wait(1200); await shot('smoke-cursor.png');
    // 진짜 마우스 클릭이 덮은 창을 통과해 Windows 시작 버튼까지 가는지
    if (process.platform === 'win32') { const d = screen.getPrimaryDisplay().bounds, sx = Math.round(d.width * .304), sy = d.height - 22; const ps = `Add-Type -Name U -Namespace W -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetCursorPos(int x,int y); [DllImport("user32.dll")] public static extern void mouse_event(uint f,uint a,uint b,uint c,int d);'; [W.U]::SetCursorPos(${sx},${sy}); Start-Sleep -Milliseconds 400; [W.U]::mouse_event(2,0,0,0,0); [W.U]::mouse_event(4,0,0,0,0)`; require('child_process').spawnSync('powershell', ['-NoProfile', '-Command', ps]); await wait(2500); await shot('smoke-click.png'); await js(`__g.select(__g.WEAPONS[0])`); await wait(1500); await shot('smoke-again.png'); }
    console.log('SMOKE', JSON.stringify(st), JSON.stringify(win.getBounds()), JSON.stringify(screen.getPrimaryDisplay().bounds), 'focusable', win.isFocusable()); clearTimeout(fail); app.exit(st.real && st.holes > 1 ? 0 : 1);
  } catch (e) { console.log('SMOKE ERR', e); app.exit(1); } });
};
