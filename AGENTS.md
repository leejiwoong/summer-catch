# 에이전트 작업 안내

이 저장소에서 일하는 에이전트는 작업 전에 반드시 아래를 읽는다.

1. `docs/ROADMAP.md`: 출시까지의 단계·작업 목록·상태. 작업 하나를 골라 끝내고 상태를 갱신한다(7장 작업 루프).
2. `RELEASE_NOTES.md`: 이번 버전 내용만 둔다.
3. `store/README.md`: 스토어 준비물과 남은 일.

## 핵심 규칙

- 사용자와의 소통·문서·커밋 설명은 한국어.
- 저장 데이터 100% 유지. 저장 구조 변경 = 채우기만 하는 이전 함수 + `SAVE_V14` 증가 + 예전 저장 샘플로 이전 테스트.
- 게임 코드는 `www/index.html` 한 파일. 버전 기능은 `tools/v{ver}.js`에 쓰고 `node tools/injectv.cjs <ver>`로 `/* ================= 메인 루프` 앞에 주입. 예전 inject13/14/reinject14 스크립트는 다시 돌리지 않는다.
- 릴리즈: `node tools/bump.cjs x.y.z` → RELEASE_NOTES.md → 문법 검사 → 커밋·`git push origin main` → `store-api36` 브랜치에 main 병합·푸시 → Actions 성공과 APK 내용 확인 → 보고(브라우저 확인 / 폰에서만 확인 분리).
- 로컬 테스트: `node tools/serve.cjs www` → http://localhost:8765/?debug, 디버그 훅은 `window.__dbg`.
- 아이 대상 앱: 광고 SDK·AD_ID 권한·추적 금지, 결제 전 보호자 확인, 압박형 구매 유도 금지.
- 하지 않는 것: 서명 키·비밀번호 생성/수령/출력, Play Console 제출·출시, 가격·결제 설정, 저장소 공개 범위 변경, 기능 삭제, 저장 데이터를 지우는 변경. 이런 일은 준비만 하고 사용자에게 넘긴다.
