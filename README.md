# fun_game

서로 다른 게임을 폴더마다 하나씩 담은 저장소입니다. 게임마다 주소가 따로 있고, 따로 설치할 수 있습니다.

| 폴더 | 게임 |
| --- | --- |
| [`bungee/`](bungee/) | 찍먹 번지: 음식이 면발을 묶고 소스로 뛰어내린다 |
| [`bungee2/`](bungee2/) | 번지점프 게임 2 |
| [`ski/`](ski/) | 스키 게임 |
| [`smash/`](smash/) | 컴퓨터 부시기 게임 |
| [`cat/`](cat/) | 고양이가 했어요 게임 |

## 실행

빌드 과정이 없는 정적 사이트입니다.

```
npx http-server -c-1 .
```

`http://localhost:8080/` 은 게임 목록, `http://localhost:8080/bungee/` 는 번지점프 게임입니다.

## 새 게임 추가

1. 폴더를 만들고 `index.html` 과 `manifest.webmanifest` 를 넣습니다.
2. 루트 `index.html` 의 `GAMES` 에 폴더 이름을 한 줄 더합니다.

목록에 나오는 이름, 설명, 색, 아이콘은 각 게임의 `manifest.webmanifest` 에서 읽습니다. 게임끼리는 코드를 공유하지 않습니다.
경로는 모두 상대 경로(`./`)로 씁니다. 서비스 워커의 캐시 이름은 게임 폴더 이름으로 시작하고, 자기 캐시만 지웁니다.

## 배포

GitHub Pages: Settings → Pages → Source `Deploy from a branch` → Branch `main`, 폴더 `/ (root)`.
