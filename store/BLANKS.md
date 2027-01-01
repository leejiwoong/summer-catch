# 빈칸 목록 (연락 이메일 · 운영자 이름 · 사업자 정보)

> 2027-01-01 11:20 기준(v1.178.0, `store-api36` 빌드 #461까지). 값이 확정돼서 `store/` 문서는 채웠어요. 남은 자리는 누가 채우는지로 나눴어요.
> `store/` 밖의 자리(처리방침 · 게임 화면 · 빌드)는 release session이 v1.178.0에서 바꿨어요. 다시 본 결과는 2장에 있어요.

## 0. 확정된 값 (2027-01-01)

| 값 | 내용 |
|:-:|-|
| 연락 이메일 | ljw1235@gmail.com (스토어 연락처와 처리방침 문의처, 공개돼요) |
| 운영자 이름 | smartbear (Play Console 개발자 이름과 같음) |
| 사업자 정보 (상호 · 대표자 · 사업자등록번호 · 통신판매업 신고번호 · 주소 · 전화) | 해당 없음 (개인 개발자, 첫 출시는 결제 없음). 결제 추가 업데이트 때 다시 봐요 |

## 1. 채운 곳 (`store/` 문서, 2027-01-01에 이 브랜치에서)

| 파일 | 자리 | 넣은 값 |
|-|-|-|
| `store/LISTING.md` | '연락처' | 이메일 ljw1235@gmail.com, 개발자 이름 smartbear |
| `store/LISTING.md` | '데이터 보안 양식 답'의 삭제 요청 방법 | ljw1235@gmail.com |
| `store/SUBMIT.md` | 3장 처리방침 | 운영자 smartbear, 이메일 ljw1235@gmail.com (글 반영은 2장 참고) |
| `store/SUBMIT.md` | 6-4 콘텐츠 등급 설문 이메일 | ljw1235@gmail.com |
| `store/SUBMIT.md` | 6-6 데이터 보안의 삭제 요청 | ljw1235@gmail.com |
| `store/SUBMIT.md` | 9장 A5 · B1-1 · B5 · C11 · D5 | ljw1235@gmail.com, smartbear |
| `store/SUBMIT.md` | 9장 C12, 10-1 한국 개발자 추가 정보 | 해당 없음 (개인 개발자, 첫 출시는 결제 없음) |
| `store/testers/CONSOLE-STEPS.md` | 9 · 11 · 13번 '먼저 정할 것' | ljw1235@gmail.com |
| `store/OWNER-STEPS.md` | 7번 | ljw1235@gmail.com |

테스터 모집 글(`store/testers/RECRUIT.md`)과 안내(`TESTER-GUIDE.md`)에는 이메일·사업자 자리가 없어요(의견은 메신저 답장으로 받아요).

## 2. release session이 v1.178.0에서 바꾼 곳 (2027-01-01 11:20에 다시 본 결과)

`store/` 밖이라 이 문서 작업에서는 손대지 않았어요. release session이 v1.178.0(main c079dc1, `store-api36` c775fb4)에서 바꿨고, 아래는 origin의 파일과 실제 페이지를 다시 본 결과예요.

- **확인됨**: origin의 파일이나 실제 페이지에서 직접 봤어요.
- **release session 보고**: 전해 들었고 직접 보지는 못했어요.
- 7번의 빌드 결과는 #461이 11:12에 끝나서 채웠어요. '아직'으로 남은 줄은 없어요.

| # | 자리 | 결과 | 근거 |
|:-:|-|:-:|-|
| 1 | `PRIVACY.md` 문의처 | 확인됨 | origin/main `PRIVACY.md` 8장: 운영자 smartbear, 이메일 ljw1235@gmail.com |
| 2 | `PRIVACY.md`의 결제 문구 | 확인됨 | 시행일 2027년 1월 1일(v1.178.0부터). 구매 기록 · 보호자 상점 · 결제 권한 글이 없어요. 3장에 "앱 안에서 돈을 내고 사는 것(인앱 결제)도 없어요", 6장 권한은 인터넷 · 저장소 · 진동 |
| 3 | Pages 처리방침 https://leejiwoong.github.io/summer-catch/privacy/ | 확인됨 | 10:47에 HTTP 200. '운영자: smartbear', 'ljw1235@gmail.com', '시행일: 2027년 1월 1일'이 한 번씩 있고 '구매' · '보호자 상점'은 없어요. '처리방침 웹 페이지' 실행 #2 성공 |
| 4 | `tools/privacy-html.cjs` 바닥글 | 확인됨 (그대로) | `여름방학 채집왕 (com.smartbear.summercatch)`. 운영자 이름은 바닥글에 넣지 않았어요(본문 8장에 있어요) |
| 5 | 앱 안 처리방침 문의 (앱 정보 → 개인정보 탭 8장) | 코드는 확인됨, 화면은 release session 보고 | `tools/v11784.js`와 `www/index.html`에 운영자 smartbear, ljw1235@gmail.com, 2027년 1월 1일 값이 있어요. 화면에 그렇게 나오는 것은 직접 보지 못했어요 |
| 6 | `IAP_URL1171` (보호자 상점 '문의하기' 주소) | 코드는 확인됨, 화면은 release session 보고 | 값은 그대로 `https://github.com/leejiwoong/summer-catch/issues`예요. 상점이 숨겨져 닿을 수 없다는 것은 release session 보고. 결제 추가 업데이트 때 이메일로 바꿔요 |
| 7 | `store-api36`의 결제 플러그인 · BILLING 권한 | 확인됨 | 소스(c775fb4): `package.json` · `package-lock.json` · 안드로이드 gradle 파일에 `cdv-purchase`가 없고 `AndroidManifest.xml`에 BILLING이 없어요. 빌드 #461 성공, 시험판 `v1.178.0-store-api36-build.461`. 그 APK를 내려받아 직접 봤어요: 매니페스트에 BILLING이 없고, dex 8개에 billingclient · cc/fovea가 없고, 플러그인은 app · filesystem · share예요. Summary '결제 점검'이 off / no / no / no라는 것은 release session 보고 (`SUBMIT.md` 7장) |
| 8 | 게임 화면의 상점 가는 길 (메뉴 '보호자 상점', 여행 창 단추, 설정의 '보호자 상점' · '구매 복원') | 스위치와 여행 창은 확인됨, 메뉴와 설정 화면은 release session 보고 | `IAP_ON1178=false`(`tools/v11784.js`, `www/index.html`). v1.178.0에서 다시 찍은 05번 스크린샷에 상점 단추가 없어요. 메뉴와 설정 화면은 직접 보지 못했어요 |

알아 둘 작은 것(첫 출시를 막지는 않아요): 앱 정보 '오픈소스' 탭에 결제 플러그인 이름(cordova-plugin-purchase)이 아직 적혀 있어요. `www/index.html`에는 결제 코드가 스위치 뒤에 남아 있어요(스위치가 꺼져 있으면 결제 라이브러리를 읽지 않는다는 것은 release session 보고). 결제를 다시 켜는 법은 `../docs/DESIGN.md` 37장.

게임 안에 사업자 정보를 보여 주는 화면은 지금 없고, 첫 출시에는 필요 없어요.

## 3. 지웅님이 Play Console에 직접 넣을 곳

| Console 자리 | 넣을 값 | 공개 여부 | 근거 |
|-|-|:-:|-|
| 앱 만들기의 패키지 이름 | `com.smartbear.summercatch` (최종 확인 뒤. 만들면 고정) | 공개 | `SUBMIT.md` 9장 A2 |
| 스토어 설정 → 스토어 등록정보 연락처 세부정보: 이메일(필수), 웹사이트 · 전화(선택) | ljw1235@gmail.com. 웹사이트 추천 https://leejiwoong.github.io/summer-catch/ . 전화는 비워 둬요 | 공개 | `SUBMIT.md` 9장 C11 |
| 앱 콘텐츠 → 개인정보처리방침 | https://leejiwoong.github.io/summer-catch/privacy/ | 공개 | `SUBMIT.md` 3장 |
| 콘텐츠 등급(IARC) 설문의 이메일 | ljw1235@gmail.com | 비공개 | `SUBMIT.md` 6-4 |
| 비공개 테스트 → 의견 URL 또는 이메일 | ljw1235@gmail.com | 테스터에게 보임 | `SUBMIT.md` 9장 D5 |
| 개발자 계정 → 계정 세부정보의 한국 추가 정보 | 사업자 정보는 해당 없음. 개인에게 문의 전화번호를 묻는 칸이 뜨면 그때 정해요(한국 사용자에게 공개) | 공개 | https://support.google.com/googleplay/android-developer/answer/3255733 |
| 결제 프로필 · 인앱 상품 | 첫 출시에는 넣지 않아요 | - | `SUBMIT.md` 1-1, `IAP.md` |

## 4. 도구

문서 빈칸을 채우던 `tools/fill-store-blanks.cjs`는 지웠어요. `store/` 문서는 이미 채웠고, 남은 자리(`PRIVACY.md`, 게임 코드)는 release session이 v1.178.0에서 채워서 쓸 곳이 없어요.
