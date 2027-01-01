// "내 화면" 부수기. 웹에서는 화면을 한 장 찍거나 사진을 골라 배경으로 쓰고,
// 설치 버전에서는 진짜 바탕화면 위에 투명하게 덮는다(window.smashDesk, desktop/preload.cjs).
import { os, setWall } from './os.js';
const $ = s => document.querySelector(s), api = window.smashDesk;
const DL = 'https://github.com/DongBacterium/fun_game/releases/tag/smash-desktop';
let solid = true, cursor = false;
const setSolid = v => { if (v !== solid) { solid = v; api?.ignore(!v); } };
async function shoot() { try { const b = await api.capture(); if (b) { const u = URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })), old = os._shot; os._shot = u; const i = new Image(); i.onload = () => { setWall(`url("${u}")`, '100% 100%', '0 0'); if (old) setTimeout(() => URL.revokeObjectURL(old), 4000); }; i.src = u; } } catch { } }
export const desk = api || /[?&]real\b/.test(location.search) ? {
  mode(c) { cursor = c; if (c) { setSolid(false); api?.focus(false); } else { setSolid(true); api?.focus(true); if (api) shoot(); } },
  quit() { api ? api.quit() : location.reload(); }, onKey(f) { api?.onKey(f); },
} : null;
if (desk) { const q = new URLSearchParams(location.search); for (const k of 'tbr') document.documentElement.style.setProperty('--i' + k, (+q.get(k) || 0) + 'px'); os.inset = +q.get('b') || 0; setWall('linear-gradient(135deg,#31588a,#8fb7d8)', '100% 100%', '0 0'); if (api) shoot(); addEventListener('mousemove', e => { if (cursor) setSolid(!!e.target.closest?.('#rack,.win,.body-part,#modal:not([hidden])') || !!os.drag); }); }

const size = img => new Promise((ok, no) => { const c = document.createElement('canvas'), k = Math.min(1, 1920 / Math.max(img.w, img.h)); c.width = img.w * k; c.height = img.h * k; c.getContext('2d').drawImage(img.el, 0, 0, c.width, c.height); c.toBlob(b => b ? ok(URL.createObjectURL(b)) : no(), 'image/jpeg', .9); });
export function initMine({ select, pause, wall }) {
  const m = $('#modal'), close = () => { m.hidden = true; m.innerHTML = ''; };
  const use = async (el, w, h, fit) => { const u = await size({ el, w, h }); wall(`url("${u}")`, fit, '50% 50%'); close(); select(); };
  $('#bMine').onclick = () => {
    const can = !!navigator.mediaDevices?.getDisplayMedia;
    m.innerHTML = `<div class="pickbox" role="dialog" aria-label="내 화면 부수기"><h2>내 화면 부수기</h2><p>진짜 화면을 한 장 찍어서 이 컴퓨터에 띄워요. 사진은 이 브라우저 밖으로 나가지 않아요.</p>
    ${can ? '<button class="rbtn red" id="mShot">내 화면 찍어 오기</button>' : ''}<label class="rbtn" style="display:grid;place-items:center">사진 고르기<input id="mFile" type="file" accept="image/*" hidden></label><button class="rbtn soft" id="mBack">원래 배경으로</button><p id="mMsg" role="status"></p>
    <p>바탕화면 위에서 바로 부수고 싶다면 <a href="${DL}" target="_blank" rel="noopener">설치 버전 받기</a></p><button class="rbtn soft" id="mClose">닫기</button></div>`; m.hidden = false;
    $('#mClose').onclick = close; $('#mBack').onclick = () => { close(); wall(`url("data:image/svg+xml,${encodeURIComponent(os.wallSvg)}")`); };
    $('#mFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => use(i, i.naturalWidth, i.naturalHeight, 'cover'); i.onerror = () => $('#mMsg').textContent = '이 파일은 사진으로 열 수 없어요. 다른 사진을 골라 주세요.'; i.src = URL.createObjectURL(f); };
    if (can) $('#mShot').onclick = async () => { try { const s = await navigator.mediaDevices.getDisplayMedia({ video: true }), v = document.createElement('video'); v.srcObject = s; v.muted = true; await v.play(); await new Promise(r => setTimeout(r, 500)); await use(v, v.videoWidth, v.videoHeight, '100% 100%'); s.getTracks().forEach(t => t.stop()); } catch { $('#mMsg').textContent = '화면을 찍지 못했어요. 권한을 허용하거나 사진을 골라 주세요.'; } };
  };
}
