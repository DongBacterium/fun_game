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
    console.log('SMOKE', JSON.stringify(st), JSON.stringify(win.getBounds()), JSON.stringify(screen.getPrimaryDisplay().bounds), 'focusable', win.isFocusable()); clearTimeout(fail); app.exit(st.real && st.holes > 1 ? 0 : 1);
  } catch (e) { console.log('SMOKE ERR', e); app.exit(1); } });
};
