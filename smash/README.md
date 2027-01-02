# 컴퓨터 부시기

부숴도 켜집니다. 망치, 화염방사기, 외계인, 핵폭탄으로 컴퓨터를 부수고, 커서 모드로 바꿔 그 부서진 컴퓨터를 계속 쓰는 게임.

빌드 없이 정적 파일로 돈다. `python3 -m http.server`를 켜고 `smash/`를 열면 된다.

| 추가하고 싶은 것 | 고칠 곳 |
| --- | --- |
| 무기 | `js/weapons.js`의 `WEAPONS`에 객체 하나, `js/models.js`에 모델 하나 |
| 앱 | `js/apps.js`의 `APPS`. `class="brk"`를 붙인 요소는 맞으면 떨어지고, 떨어진 뒤에도 눌린다 |
| 짜증 나는 팝업 | `js/apps.js`의 `POPS`, 앱을 부쉈을 때 오는 후폭풍은 `AFTER` |
| 컴퓨터 기종(배경, 부팅 문구) | `js/art.js`의 `PCS`와 `style.css`의 `body[data-pc=…]` |
| 스티커 | `js/gags.js`의 `STICKERS`에 한 줄, 조건이 되는 곳에서 `gags.got('id')` |
| 햄스터 대사 | `js/hamster.js`의 `L` |

부서진 상태는 `js/keep.js`가 브라우저에 저장해서, 창을 닫았다 와도 그대로 켜진다. 새 컴퓨터를 받으면 지워진다. 영수증 사진은 `js/photo.js`가 그린다.

화면 층(아래부터): 바탕화면 → `inside`(구멍 너머 3D 내부) → `back`(테이프) → 창 → 작업 표시줄 → 떨어진 부품 → 화면 조각 → `front`(금, 그을음) → `fx`(무기와 파티클).

외부 파일: three.js (MIT), Galmuri 글꼴 (OFL). 라이선스는 각 폴더에 있다. 소리는 전부 코드로 합성한다.
