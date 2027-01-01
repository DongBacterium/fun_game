# 멈추는 법을 안 배웠다

강습 없이 최상급 코스에 온 초보가 스키장 빌런을 피해 내려가는 3D 코미디 게임. 빌드 과정 없이 `index.html`을 웹 서버로 열면 됩니다.

| 바꾸고 싶은 것 | 파일 |
|---|---|
| 대사, 판정문, 결말 글, 옷, 오늘의 스키장 | `js/data.js` |
| 빌런 행동, 등장 확률, 과실 계산 | `js/sim.js` |
| 생김새, 충돌 연출, 카메라 | `js/view.js`, `js/draw.js` |
| 지형, 하늘, 베이스 | `js/terrain.js`, `js/world.js` |
| 음악과 효과음 | `js/audio.js` |

**빌런 추가하기**: `data.js`의 `VILLAINS`에 글을, `sim.js`의 `KINDS`에 행동을, `POOL`에 등장 확률을, `view.js`의 `entity()`에 그림을 넣습니다.

**난이도 확인**: `node tools/bot.mjs`가 봇 세 명과 오늘의 스키장 전체를 돌려 사고 횟수를 보여 줍니다.

three.js(MIT)는 `vendor/`에 들어 있습니다.
