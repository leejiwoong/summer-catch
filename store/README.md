# 스토어 등록 준비물 (Google Play)

> 제출 직전에는 `SUBMIT.md` 한 장만 보면 돼요(순서·가족 정책·그림 규격·상품 11개·설문 답 초안).
> 그 밖: 등록 문구 `LISTING.md`, 인앱 상품 등록표 `IAP.md`, 서명 키와 AAB `SIGNING.md`(도우미 `../tools/make-upload-key.ps1`), 테스터 준비물 `TESTERS.md`와 `testers/` 폴더(모집 글 3종 · 테스터 안내 한 장 · 관리표와 14일 달력 양식 · 의견 질문지 · 프로덕션 신청 메모 양식 · Console 순서표), 처리방침 웹 주소 https://leejiwoong.github.io/summer-catch/privacy/ , 일정·체크리스트 `../docs/RELEASE_CHECKLIST.md`, 가격 점검 `../docs/ECONOMY.md` 7장.

## 그림 (v1.172.0에 다시 맞췄어요)

| 파일 | 규격 | 메모 |
|-|-|-|
| `icon-512.png` | 512×512, 32비트 PNG | 스토어 아이콘 |
| `feature-1024x500.jpg` | 1024×500, JPEG(투명 없음) | 그래픽 이미지. 글자: 25개 지역 · 426종 |
| `screenshots/01~08-*.jpg` | 1920×1080, JPEG | v1.172.0 실제 화면 8장(한국 개울 · 잡았다 카드 · 도감 · 사육장 · 여행 창 · 사바나 · 아마존 · 밤 채집) |

- Play는 스크린샷을 2~8장 받아요. 게임은 가로 16:9 스크린샷이 3장 이상이면 추천 노출 대상이 돼요.
- 실제 폰 화면으로 바꾸고 싶으면 같은 이름으로 덮어쓰면 돼요.

## 남은 일

모두 지웅님만 할 수 있는 일이에요. 순서는 `SUBMIT.md` 1장.

1. 업로드 키 만들기 → GitHub Secrets 4개 (`SIGNING.md`)
2. 사업자 정보(사업자등록번호·통신판매업 신고번호) 넣기
3. Play Console: 앱 만들기 → 내부 테스트에 AAB 올리기 → 상품 11개 등록 → 실제 결제 점검 (`IAP.md`)
4. 등록 문구 승인(`LISTING.md`) → 설문·데이터 보안 양식 (`SUBMIT.md` 6장)
5. 비공개 테스트: 테스터 12명 이상, 14일 연속 → 프로덕션 신청 (준비물은 `TESTERS.md`와 `testers/`, Console에서 할 일 순서는 `testers/CONSOLE-STEPS.md`)

## 점검 도구 (2026-12-27)

| 도구 | 하는 일 |
|-|-|
| `node tools/check-store-assets.cjs` | 아이콘·그래픽 이미지·스크린샷 규격과 등록 문구 글자 수를 자동으로 점검해요. 결과는 `SUBMIT.md` 4-1 |
| `node tools/testers-check.cjs "관리표.csv"` | 테스터 관리표로 14일 달력을 계산해요. `--emails`를 붙이면 Console에 올릴 이메일 목록(BOM 없음)을 만들어요 |

Play Console이 요구하는 항목 전체 점검표는 `SUBMIT.md` 9장에 있어요.
