# 에이전트 작업 안내

이 저장소에서 일하는 에이전트는 작업 전에 반드시 아래를 읽는다.

1. `docs/ROADMAP.md`: 출시까지의 단계·작업 목록·상태. 작업 하나를 골라 끝내고 상태를 갱신한다(7장 작업 루프).
2. `RELEASE_NOTES.md`: 이번 버전 내용만 둔다.
3. `store/README.md`: 스토어 준비물과 남은 일.

## 핵심 규칙

- 진행 방향(2026-12-10 사용자 확정, 2026-12-25 갱신): 수익화(P4)는 2026-12-25 사용자 지시로 착수했다(v1.171.0 인앱결제·보호자 게이트·경제 재설계, 상품 ID·가격·구성은 사용자 확정값만 쓰고 임의로 바꾸지 않는다. 결제 플러그인 capacitor-plugin-cdv-purchase 13.20.1(Play Billing 9, minSdk 23·compileSdk 35 필요)은 `store-api36` 브랜치의 package.json·android에만 들어 있다. main(Capacitor 6·minSdk 22·compileSdk 34)에 넣으면 APK 빌드가 깨지므로 넣지 않는다. 결제 JS(`www/vendor/cdv-purchase.js`, `tools/v11710.js`)는 두 브랜치 공통이고, 플러그인이 없으면 스스로 꺼진다). 게임 본체는 ROADMAP 9장 반복 사이클(실행 → 테스트 → 개선 → 수정 → 디벨롭·배포 → 보고)을 멈추지 않고 돌린다.
- 첫 출시는 결제 없이(2027-01-01 사용자 확정, 사업자등록·통신판매업 신고 전): 무료 · 광고 없음 · 결제 없음으로 먼저 낸다. 결제 스위치 `IAP_ON1178=false`(`tools/v11784.js`, docs/DESIGN.md 37장)로 보호자 상점 가는 길을 숨겼고, store-api36에서는 결제 플러그인을 빼서 BILLING 권한·Play Billing 라이브러리가 빌드에 없다(빌드의 "결제 점검" 단계가 확인). 상품 11개·상점 코드는 지우지 않았다. 사용자 요청 없이 스위치를 켜거나 결제 글·상점 가는 길을 새로 넣지 않는다. 다시 켜는 순서는 DESIGN 37장. 문의처는 운영자 smartbear · ljw1235@gmail.com(앱 안 처리방침·PRIVACY.md).
- 자동 테스트: `cd test && npm ci && node smoke.mjs` (약 4분, 시스템 크롬 사용). APK 빌드는 이 테스트가 통과해야 진행된다. 저장 버전을 올리면 `test/fixtures/`에 이전 버전 샘플을 추가한다.

- 사용자와의 소통·문서·커밋 설명은 한국어.
- 저장 데이터 100% 유지. 저장 구조 변경 = 채우기만 하는 이전 함수 + `SAVE_V14` 증가 + 예전 저장 샘플로 이전 테스트.
- 게임 코드는 `www/index.html` 한 파일. 버전 기능은 `tools/v{ver}.js`에 쓰고 `node tools/injectv.cjs <ver>`로 `/* ================= 메인 루프` 앞에 주입. 예전 inject13/14/reinject14 스크립트는 다시 돌리지 않는다.
- **릴리즈는 사용자가 요청할 때만 한다(2026-12-29 사용자 지시).** 평소 개선·수정은 `next` 브랜치(작업 폴더 `C:\Users\misop\summer-catch-next`)에만 커밋·푸시해 쌓아 둔다. `main`과 `store-api36`에는 게임 파일(`www/`·`android/`·`package.json`·`RELEASE_NOTES.md`)을 올리지 않는다(올리면 APK 빌드와 Release가 자동으로 돈다). 버전도 올리지 않는다. 쌓인 내용과 에러 체크 기록은 `next`의 `docs/PENDING.md`에 적는다. 사용자가 릴리즈를 요청하면 `next`를 `main`에 합치고 아래 순서로 한 번에 올린다(`docs/PENDING.md` 4장).
- 릴리즈(요청받았을 때): `node tools/bump.cjs x.y.z` → RELEASE_NOTES.md → 문법 검사 → 커밋·`git push origin main` → `store-api36` 브랜치에 main 병합·푸시 → Actions 성공과 APK 내용 확인 → 보고(브라우저 확인 / 폰에서만 확인 분리).
- 새 그림 규칙(v1.71, 앱 60MB 이하): 그림을 넣은 뒤 `node tools/artdedupe.cjs --apply`(다른 지역 배경 그림을 복사했거나 들판 그림(field)이 도감 그림(sp)과 똑같으면 한 장만 남기고 `<head>` ART_ALIAS 표로 연결)와 `python tools/artnew.py <그림 넣기 전 커밋> --apply`(새 그림만 v1.68 기준 압축, 이미 줄인 그림은 `tools/art-done.txt`로 건너뜀)를 돌린다. 스모크 1부 '앱 크기' 점검이 게임 파일 57.0MB 초과·배경 그림 복사본을 실패로 잡는다. `tools/art1680.py`는 다시 돌리지 않는다(두 번 압축되면 화질 저하). v1.77부터: 다른 지역 배경 그림을 복사해 다시 저장했다면 `python3 tools/artnear.py --apply` 뒤 `node tools/artdedupe.cjs --apply`(눈으로 구분 안 되는 거의 같은 그림도 한 장만), 새 땅 무늬(tex_*)는 640x640으로 만든다(`python3 tools/tex640.py --apply`는 768짜리만 줄임).
- 로컬 테스트: `node tools/serve.cjs www` → http://localhost:8765/?debug, 디버그 훅은 `window.__dbg`.
- 아이 대상 앱: 광고 SDK·AD_ID 권한·추적 금지, 결제 전 보호자 확인, 압박형 구매 유도 금지.
- 하지 않는 것: 서명 키·비밀번호 생성/수령/출력, Play Console 제출·출시, 가격·결제 설정, 저장소 공개 범위 변경, 기능 삭제, 저장 데이터를 지우는 변경. 이런 일은 준비만 하고 사용자에게 넘긴다.
