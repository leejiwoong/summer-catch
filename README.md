<img src="docs/icon.png" width="96" align="right" alt="">

# 여름방학 채집왕

아이와 함께 만든 1인칭 곤충·동물 채집 게임이에요. 한국 시골, 브라질 아마존, 남아공 사바나, 미국 사막, 호주 아웃백을 비행기로 오가며 89종의 생물을 잡아 도감을 채우고, 사육장에서 먹이를 주고 번식시켜요.

## 폰에 설치하기

1. 이 저장소의 **Releases**에서 가장 최근 `summer-catch-v1.0.N.apk`를 폰으로 내려받아요.
2. 파일을 열면 "출처를 알 수 없는 앱 설치"를 허용하라고 나와요. 허용하고 설치해요.
3. 새 버전이 나오면 같은 방법으로 받아서 설치하면 기존 기록(도감·사육장)을 유지한 채 업데이트돼요.

## 새 버전 만들기

`www/index.html`(게임 전체가 이 파일 하나에 들어 있어요)을 고쳐서 `main`에 올리면, GitHub Actions가 자동으로 APK를 만들어 Releases에 올려요. Actions 탭에서 **Run workflow**로 직접 돌릴 수도 있어요.

## 폴더 구성

| 경로 | 내용 |
|---|---|
| `www/` | 게임 본체. 인터넷 없이도 돌아가도록 three.js와 글꼴을 함께 넣었어요 |
| `android/` | Capacitor가 만든 안드로이드 앱 프로젝트 |
| `tools/make_icons.py` | 앱 아이콘과 시작 화면 그림을 다시 그리는 스크립트 |
| `.github/workflows/build-apk.yml` | APK 자동 빌드 |

## 직접 빌드하기 (선택)

```bash
npm install
npx cap sync android
cd android && ./gradlew assembleDebug
```

결과물은 `android/app/build/outputs/apk/debug/app-debug.apk`예요. Android Studio로 `android/` 폴더를 열어도 돼요.

## 참고

- 앱 ID: `com.smartbear.summercatch`
- APK는 저장소에 들어 있는 테스트용 서명키(`android/app/summercatch-debug.keystore`, 비밀번호 `android`)로 서명돼서 업데이트 설치가 이어져요. 플레이스토어에 올릴 때는 정식 서명키를 새로 만들어야 해요.
- 사용한 라이브러리: [three.js](https://threejs.org) (MIT), [Capacitor](https://capacitorjs.com) (MIT), 글꼴 Jua·Gowun Dodum (SIL Open Font License)
