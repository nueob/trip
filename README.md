# 포근한 여행 수첩

지도 위에 일차별 동선을 짜고, 예약과 지출까지 한곳에서 관리하는 여행 일정 플래너입니다.

- 주소: https://nueob.github.io/trip/
- 스택: Vite + React + TypeScript, Leaflet + OpenStreetMap, IndexedDB(`idb`), zustand, @dnd-kit, react-router(HashRouter)

## 개발

```bash
npm install
npm run dev        # http://localhost:5173/trip/
npm test           # Vitest (날짜·좌표·거리·가계부 연동·가져오기)
npm run build      # 타입체크 + 빌드 → dist/
npm run preview    # 빌드 결과 확인 http://localhost:4173/trip/
```

## 폴더

```
public/nol_trips.json      첫 실행 때 한 번만 가져오는 여행 10개
src/types.ts               Trip 타입 (nol_trips.json 구조 그대로)
src/data/                  저장소 인터페이스(repository.ts)와 IndexedDB 구현체, 첫 실행 가져오기
src/store/                 zustand 스토어 (여행, 화면 상태, 테마 설정)
src/lib/                   날짜·좌표·거리·가계부·위치 검색 순수 함수 (+ 테스트)
src/theme/                 계절 토큰(CSS 변수), 헤더 장식, 계절 입자 캔버스
src/components/            시트, 토스트, 위치 입력 등 공통 컴포넌트
src/features/              home / prefs / trip(map, plan, book, money, settings)
```

## 저장소 바꾸기 (Supabase, Firebase)

`src/data/repository.ts`의 `TripRepository`를 구현한 클래스를 만들고
`src/data/index.ts`의 `repo = new IndexedDbRepository()` 한 줄을 바꾸면 됩니다.

## 첫 실행 가져오기

`nol_trips.json`의 여행 중 아직 가져오지 않은 것만 넣고, 받은 id를 모두 IndexedDB `meta.importedIds`에 기록합니다.
지운 여행은 기록에 남아 있어서 다시 생기지 않습니다.

## 위치 검색

이름 검색과 '위치 없는 장소 한번에 찾기'는 [Nominatim](https://operations.osmfoundation.org/policies/nominatim/)을 씁니다.
사용 규칙에 맞춰 버튼을 눌렀을 때만, 1.1초에 한 번씩 보내고, 결과는 IndexedDB에 캐시합니다.

## GitHub Pages 배포

1. GitHub에 **공개** 레포 `nueob/trip`을 만듭니다. (무료 계정은 공개 레포에서만 Pages를 쓸 수 있어요)
2. 이 폴더를 `main` 브랜치로 푸시합니다.
   ```bash
   git remote add origin https://github.com/nueob/trip.git
   git push -u origin main
   ```
3. 레포 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 바꿉니다.
4. `main`에 푸시할 때마다 `.github/workflows/deploy.yml`이 테스트·빌드 후 `dist`를 배포합니다.
   진행 상황은 레포의 **Actions** 탭에서 볼 수 있어요.
5. 몇 분 뒤 https://nueob.github.io/trip/ 에서 열립니다.

경로는 모두 `/trip/` 기준입니다 (`vite.config.ts`의 `base: '/trip/'`, 데이터는 `/trip/nol_trips.json`).
라우팅은 HashRouter라서 주소가 `https://nueob.github.io/trip/#/trip/<id>` 형태가 되고, 어느 화면에서 새로고침해도 404가 나지 않습니다.
