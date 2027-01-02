// 수리비, 스티커(발견 요소), 알림. 새 스티커는 STICKERS에 한 줄 추가하면 된다.
import { audio, sfx } from './audio.js';
const $ = s => document.querySelector(s);
export const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
// id: [짧은 글자, 이름, 힌트, 색]
export const STICKERS = {
  first: ['첫방', '첫 타격', '일단 한 대', '#c93a25'],
  hole: ['구멍', '안이 보인다', '같은 곳을 계속 때린다', '#2d6fb5'],
  ham: ['들켰다', '컴퓨터의 비밀', '화면 안쪽에 누가 산다', '#e08a1e'],
  usebroken: ['멀쩡', '부숴도 켜집니다', '떨어진 아이콘이나 버튼을 눌러 쓴다', '#1d8a5b'],
  cutout: ['도려냄', '액정 도려내기', '전기톱이나 레이저로 동그라미를 끝까지 그린다', '#6a55d8'],
  boss: ['퇴사각', '부장님 반격', '깨톡에서 부장님 창을 부순 다음 답장한다', '#24507f'],
  mine: ['지뢰', '진짜 지뢰였다', '지뢰찾기에서 지뢰를 밟는다', '#3a3440'],
  ball: ['탈옥', '공이 도망갔다', '벽돌깨기 창을 때린 다음 게임을 한다', '#b3123f'],
  calc: ['문과', '고장 난 계산', '부서진 계산기로 계산한다', '#0c6b6b'],
  glyph: ['ㅅㅏ직', '글자가 쏟아짐', '메모장을 때린다', '#8a4f25'],
  music: ['음이탈', '늘어진 행진곡', '음악을 틀고 플레이어를 때린다', '#a13fa8'],
  coffee: ['원샷', '컴퓨터도 카페인', '커피를 쏟는다', '#5a3218'],
  ant: ['냠냠', '흰개미 회식', '흰개미를 오래 놔둔다', '#b98a3a'],
  squash: ['퍽', '해충 방제', '흰개미를 망치로 잡는다', '#4a7a2e'],
  ufo: ['납치', '아이콘 실종 사건', 'UFO를 누르고 있어 아이콘을 빨아들인다', '#3aa84a'],
  cat: ['냥', '고양이가 했어요', '고양이로 아이콘을 떨어뜨린다', '#f2a649'],
  magnet: ['철컥', '다 붙었다', '자석으로 다섯 개를 한꺼번에 붙인다', '#d9281c'],
  nuke: ['핵', '놀랍게도 켜진다', '핵폭탄을 떨어뜨리고 살아남은 컴퓨터를 쓴다', '#d6a400'],
  popup: ['광고끝', '팝업 학살자', '팝업 열 개를 부순다', '#ff5a36'],
  tape: ['땜질', '청테이프 만능설', '테이프로 세 군데를 붙인다', '#3d7a5c'],
  seed: ['터보', '해바라기씨 부스터', '햄스터에게 해바라기씨를 준다', '#2b2622'],
  cash: ['파산', '수리비 1억', '수리비 1억 원을 넘긴다', '#b5202d'],
  newpc: ['새거', '택배 왔습니다', '새 컴퓨터를 받는다', '#2f7de0'],
  burn: ['증거', '증거 인멸', '사직서를 불태운다', '#a8481c'],
  rush: ['60초', '퇴근 직전의 분노', '1분 도전을 끝까지 한다', '#e0452b'],
  blackhole: ['끝', '사건의 지평선', '블랙홀을 얻어서 쓴다', '#17100c'],
};
const KEY = 'smash.v1'; let save = {}; try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { }
save.got ||= {}; save.best ||= 0; save.pc ||= 0;
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
let shown = 0, lines = {}, total = 0; export const weaponUse = {};
export const gags = {
  save, store, get total() { return total; }, get lines() { return lines; }, onSticker: [],
  hint() { const k = Object.keys(STICKERS).filter(k => !save.got[k] && k !== 'blackhole'); return k.length ? STICKERS[k[Math.random() * k.length | 0]][2] : null; },
  count() { return Object.keys(save.got).filter(k => STICKERS[k]).length; },
  bill(label, cost, n = 1) { const l = lines[label] ||= { n: 0, sum: 0 }; l.n += n; l.sum += cost * n; total += cost * n; if (total >= 1e8) gags.got('cash'); if (total > save.best) save.best = total; },
  dump: () => ({ lines, total }), load(d) { lines = d.lines; total = d.total; },
  reset() { lines = {}; total = 0; shown = 0; store(); },
  got(id) {
    if (save.got[id]) return; save.got[id] = 1; store(); const [t, name, , c] = STICKERS[id]; sfx.sticker();
    gags.toast(`<span class="st" style="background:${c}">${t}</span><span><b>${name}</b><small>스티커 ${gags.count()}/${Object.keys(STICKERS).length}</small></span>`); $('#stickN').textContent = gags.count(); gags.onSticker.forEach(f => f(id));
  },
  toast(html, ms = 2600) { const e = document.createElement('div'); e.className = 'toast'; e.innerHTML = html; $('#toasts').append(e); while ($('#toasts').childElementCount > 2) $('#toasts').firstChild.remove(); setTimeout(() => e.remove(), ms); },
  tick() { if (Math.abs(shown - total) < 1) { if (shown !== total) { shown = total; $('#won').textContent = won(shown); } return; } shown += (total - shown) * .16; if (Math.abs(total - shown) < 50) shown = total; const e = $('#won'); e.textContent = won(shown); e.classList.toggle('long', shown >= 1e8); },
};
const RANK = [[0, '그냥 구경한 사람'], [2e5, '소심한 꿀밤형'], [2e6, '월요일 오전 9시형'], [1e7, '프린터랑 싸워 본 사람'], [4e7, '렉 걸린 한타의 피해자'], [1e8, '사내 IT팀의 원수'], [3e8, '걸어 다니는 자연재해'], [1e9, '보험사가 피하는 사람']];
export const rank = n => RANK.filter(r => n >= r[0]).pop()[1];
const HAM = ['“제 월세보다 비싸네요.”', '“이 정도면 그냥 새로 사세요. 저 이사 가게.”', '“청테이프 값은 안 받을게요. 정들었으니까.”', '“할부로 하시겠어요? 쳇바퀴 440년 무이자요.”'];
function close() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
export function openReceipt({ onNew, pcName, nextName, rush, again }) {
  const m = $('#modal'), L = Object.entries(lines).sort((a, b) => b[1].sum - a[1].sum), top = L.slice(0, 6), rest = L.slice(6), vat = total; store(); sfx.cash();
  m.innerHTML = `<div class="receipt" role="dialog" aria-label="수리비 영수증"><h2>수리비 영수증</h2><p class="c">${pcName}${rush ? ' · 1분 도전' : ''}</p><p class="c">${new Date().toLocaleString('ko-KR')}</p>
  <ul>${top.map(([k, v]) => `<li><span>${k} ×${v.n}</span><span>${won(v.sum)}</span></li>`).join('') || '<li><span>아직 멀쩡함</span><span>0원</span></li>'}${rest.length ? `<li><span>그 밖의 ${rest.length}건</span><span>${won(rest.reduce((a, r) => a + r[1].sum, 0))}</span></li>` : ''}<li><span>햄스터 위로금</span><span>해바라기씨 ${Math.max(1, Math.round(total / 3e6))}알</span></li></ul>
  <p class="sum"><span>합계</span><b>${won(vat)}</b></p><p class="c" style="margin-top:12px">당신은 <b>${rank(total)}</b></p><p class="c">${rush ? `1분 최고 기록 ${won(save.rush)}${rush === 'new' ? ' (신기록!)' : ''}` : `최고 기록 ${won(save.best)}`}</p><blockquote>${HAM[Math.random() * HAM.length | 0]}<br>햄스터 (거주자)</blockquote>
  <div class="btns"><button class="rbtn wide red" id="rNew">${rush ? '한 번 더' : nextName === '화면 고치기' ? nextName : '새 컴퓨터 받기: ' + nextName}</button><button class="rbtn" id="rGo">부서진 채로 계속</button>${gags.photo ? '<button class="rbtn" id="rPic">사진 저장</button>' : ''}<button class="rbtn soft" id="rCopy">자랑 복사</button><button class="rbtn soft${gags.photo ? '' : ' wide'}" id="rCat">고양이가 했다고 하기</button></div></div>`; m.hidden = false;
  $('#rGo').onclick = close; $('#rNew').onclick = () => { close(); onNew(); };
  $('#rCat').onclick = e => { cat = true; sfx.meow(); const s = m.querySelector('.sum b'); s.textContent = '고양이 앞으로 청구'; s.style.cssText = 'font-size:21px;transform:rotate(-4deg)'; m.querySelector('blockquote').innerHTML = '“야옹.” (번역: 나 아님)<br>고양이 (용의자)'; e.target.disabled = true; e.target.textContent = '접수했습니다. 발자국 대조 중'; };
  let cat = false; if (gags.photo) $('#rPic').onclick = async e => { const b = e.target; b.disabled = true; b.textContent = '찰칵'; sfx.click(); const ok = await gags.photo({ pcName: pcName + (rush ? ' · 1분 도전' : ''), total, rank: rank(total), rows: top.slice(0, 4).map(([k, v]) => [`${k} ×${v.n}`, won(v.sum)]), rest: L.length - Math.min(4, top.length), cat }).catch(() => false); b.disabled = false; b.textContent = ok ? '저장했어요' : '저장이 막혔어요'; };
  $('#rCopy').onclick = async e => { const t = `[컴퓨터 부시기${rush ? ' 1분 도전' : ''}] 수리비 ${won(total)} 나왔다.\n내 등급: ${rank(total)}\n${top.slice(0, 3).map(([k, v]) => `${k} ×${v.n}`).join(', ')}\n부숴도 켜집니다. https://dongbacterium.github.io/fun_game/smash/`; try { await navigator.clipboard.writeText(t); e.target.textContent = '복사했어요'; } catch { e.target.textContent = '복사가 막혔어요'; } };
  $('#rGo').focus({ preventScroll: true });
}
export function openBook() {
  const m = $('#modal'); m.innerHTML = `<div class="book" role="dialog" aria-label="스티커북"><h2>스티커북 ${gags.count()}/${Object.keys(STICKERS).length}</h2><p>모르는 칸에는 힌트가 있어요. 열 개를 모으면 무기가 하나 더 와요.</p><ul>${Object.entries(STICKERS).map(([k, [t, n, h, c]]) => save.got[k] ? `<li><span class="st" style="background:${c}">${t}</span><span><b>${n}</b><small>${h}</small></span></li>` : `<li class="no"><span class="st">?</span><small>${h}</small></li>`).join('')}</ul><button class="rbtn" id="bClose" style="width:100%">닫기</button></div>`; m.hidden = false; $('#bClose').onclick = close; $('#bClose').focus({ preventScroll: true });
}
$('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) { close(); e.stopPropagation(); } }, true);
