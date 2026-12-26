# 업로드 키와 서명된 AAB (지웅님이 직접 하는 일 + 자동 빌드)

> v1.172.0 기준, 2026-12-26. 2026-12-27 도우미 스크립트(`tools/make-upload-key.ps1`) 추가.
> 키 파일과 비밀번호는 지웅님만 보관해요. Claude는 키를 만들거나 받거나 보지 않고, 이 저장소·문서·채팅 어디에도 적지 않아요.

## 0. 어떻게 돌아가나

| 무엇 | 누가 | 어디 |
|:-:|:-:|-|
| 업로드 키 만들기·보관 | 지웅님 | 내 PC (한 번) |
| GitHub Secrets 4개 넣기 | 지웅님 | GitHub 저장소 설정 (한 번) |
| 서명된 AAB 만들기 | 자동 | Actions 'APK 빌드'의 `store-api36` 실행 |
| AAB 올리기, Play 앱 서명 켜기 | 지웅님 | Play Console |

- 업로드 키: 내가 올린 파일이 맞다는 도장이에요. Play가 받은 뒤 Google이 보관하는 '앱 서명 키'로 다시 서명해서 사용자에게 보내요(Play 앱 서명).
- 업로드 키를 잃어버리면 Play Console에서 '업로드 키 재설정'을 요청할 수 있어요(며칠 걸려요). 앱 서명 키는 Google이 보관하니 앱이 막히지는 않아요.
- 잃어버리지 않으려면: 키 파일과 비밀번호를 **두 곳**(예: 비밀번호 관리 앱 + USB)에 보관해요. 재설정할 때는 새 키를 만들어 인증서(.pem)를 Console에 올리고, GitHub Secrets 4개도 새 값으로 바꿔야 해요.

## 1. 키 만들기 (내 PC에서 한 번)

### 쉬운 길: 도우미 스크립트 (윈도우)

저장소 폴더에서 PowerShell을 열고 한 줄만 실행해요.

```
powershell -ExecutionPolicy Bypass -File tools\make-upload-key.ps1
```

- keytool을 찾아 주고(이 PC는 `android-dev\jdk`), 키를 **내 사용자 폴더\summercatch-keys\summercatch-upload.jks**(저장소 밖, OneDrive에 올라가지 않는 곳)에 만들어요. 다른 곳에 두려면 끝에 ` -OutDir "폴더"`를 붙여요.
- 비밀번호는 keytool이 직접 물어요. 스크립트는 비밀번호를 받지도 저장하지도 않아요.
- 같은 이름의 키가 이미 있으면 덮어쓰지 않고 멈춰요. 저장소 안 폴더를 고르면 멈춰요.
- 끝에 "클립보드에 복사할까요?"에 y를 누르면 2번(글자로 바꿔 복사)까지 한 번에 돼요. 그다음은 3번이에요.
- 미리 점검만: 끝에 ` -CheckOnly`를 붙이면 키를 만들지 않고 경로만 확인해요.

### 직접 하는 길

자바(JDK 17 이상)가 있는 PC의 터미널에서, **저장소 폴더 밖**(예: 문서 폴더)에서 실행해요.

```
keytool -genkeypair -v -keystore summercatch-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

- 비밀번호를 물어봐요. 키 비밀번호도 같은 값으로 쓰면 돼요(요즘 keytool은 따로 묻지 않아요).
- 이름·조직 질문은 아무 값이나 괜찮아요(스토어에 보이지 않아요).
- 만든 `summercatch-upload.jks`와 비밀번호를 비밀번호 관리 앱과 다른 저장소 한 곳에 같이 보관해요.
- 실수로 저장소 폴더에 만들어도 `.gitignore`가 `*.jks` · `key.txt` · `*.aab`를 막아 둬서 올라가지 않아요.

## 2. 키 파일을 글자로 바꿔 복사하기

- 윈도우 PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("summercatch-upload.jks")) | Set-Clipboard`
- macOS: `base64 -i summercatch-upload.jks | tr -d '\n' | pbcopy`

클립보드에 들어가요. 파일로 남기지 않아서 지울 것도 없어요.

## 3. GitHub Secrets 4개 넣기

저장소 leejiwoong/summer-catch → Settings → Secrets and variables → Actions → New repository secret

| 이름 (글자 그대로) | 값 |
|-|-|
| `ANDROID_KEYSTORE_B64` | 2번에서 복사한 글자 (붙여 넣기) |
| `ANDROID_KEYSTORE_PASSWORD` | 1번에서 정한 비밀번호 |
| `ANDROID_KEY_ALIAS` | `upload` |
| `ANDROID_KEY_PASSWORD` | 키 비밀번호 (1번과 같은 값) |

Secrets는 넣은 뒤에는 누구도 다시 볼 수 없어요(값을 덮어쓸 수만 있어요). 빌드 기록에도 가려져요.

## 4. 서명된 AAB 받기

1. GitHub → Actions → 'APK 빌드' → Run workflow → 브랜치 `store-api36` → Run workflow. (또는 Claude에게 "스토어 빌드 다시 돌려 줘"라고 하면 돼요.)
2. 약 25분 뒤 Releases의 시험판 `v1.172.0-store-api36-build.N`에 `summer-catch-...aab`가 붙어요.
3. 그 실행의 Summary에 '서명된 AAB' 칸이 생겨요: 파일 이름, versionCode, 서명 확인, **업로드 키 인증서 SHA-256**.
4. Secrets가 틀리면(비밀번호·별칭) 빌드가 '업로드 키를 열 수 없어요'로 멈춰요. 3번을 다시 넣으면 돼요.

키가 없는 지금은 같은 자리에서 'AAB 만들기 연습'이 돌아요. 버리는 임시 키로 AAB를 만들어 서명 확인까지 해 보고 바로 지워요(올리지 않아요). AAB를 만드는 길 자체가 막히지 않았는지 매 빌드 확인하는 용도예요.

## 5. Play Console에 올리기

1. 앱 만들기 → 테스트 → 내부 테스트 → 새 버전 만들기.
2. 'Play 앱 서명' 안내가 나오면 **Google이 만든 키 사용(기본값)** 그대로 계속해요.
3. 4번에서 받은 `.aab`를 끌어다 놓아요.
4. 설정 → 앱 무결성 → 앱 서명 → '업로드 키 인증서'의 SHA-256이 4-3의 지문과 같은지 봐요.
5. 버전 이름 `1.172.0`, 출시 노트를 적고 검토·출시.

- versionCode는 Actions 실행 번호라 빌드할 때마다 저절로 커져요. Play는 이전보다 큰 번호만 받아요.
- 직접 설치한 APK(QR)와 Play에서 받은 앱은 서명이 달라요. 테스트 폰에 QR 버전이 깔려 있으면 지우고 Play에서 받아야 해요(기록은 백업 코드로 옮겨요).

## 6. 빌드가 하는 일 (참고)

- `android/app/build.gradle`: 환경 변수 `SC_KEYSTORE_FILE` · `SC_KEYSTORE_PASSWORD` · `SC_KEY_ALIAS` · `SC_KEY_PASSWORD`가 있으면 release 서명에 써요. 값은 코드에 없어요.
- `.github/workflows/build-apk.yml`(`store-api36`): Secrets를 환경 변수로만 받아 러너 임시 폴더에 키 파일을 만들고, `bundleRelease` → `jarsigner -verify` → 지문 출력 → 키 파일 삭제 순서로 해요.
- 같은 워크플로의 '권한 점검' 단계가 광고 ID·위치·연락처·마이크·카메라 권한이 섞여 들어오면 빌드를 멈춰요.