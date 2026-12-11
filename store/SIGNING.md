# 업로드 키 만들기와 GitHub Secrets 넣기 (지웅님이 직접)

키 파일과 비밀번호는 지웅님만 보관해요. Claude는 키를 만들거나 받거나 보지 않아요. 잃어버리면 Play Console에서 '업로드 키 재설정'을 요청할 수 있지만 며칠 걸려요. 비밀번호 관리 앱과 다른 저장소 한 곳에 같이 보관해 두세요.

## 1. 키 만들기 (내 PC에서 한 번)

자바(JDK 17 이상)가 있는 PC의 터미널에서:

```
keytool -genkeypair -v -keystore summercatch-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

- 비밀번호를 두 번 물어봐요. 이 비밀번호를 키 비밀번호로도 똑같이 쓰면 편해요.
- 이름·조직 질문은 아무 값이나 괜찮아요 (스토어에 보이지 않아요).

## 2. 파일을 글자로 바꾸기

- macOS·리눅스: `base64 -i summercatch-upload.jks | tr -d '\n' > key.txt`
- 윈도우 PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("summercatch-upload.jks")) | Out-File key.txt`

## 3. GitHub Secrets 4개 넣기

저장소 leejiwoong/summer-catch → Settings → Secrets and variables → Actions → New repository secret

| 이름 | 값 |
|-|-|
| `ANDROID_KEYSTORE_B64` | key.txt 내용 전체 |
| `ANDROID_KEYSTORE_PASSWORD` | 1번에서 정한 비밀번호 |
| `ANDROID_KEY_ALIAS` | `upload` |
| `ANDROID_KEY_PASSWORD` | 키 비밀번호 (1번과 같게 했으면 같은 값) |

넣은 뒤 key.txt는 지워 주세요.

## 4. 확인

Secrets를 넣은 다음 Claude가 새 버전을 올리면, Actions의 `store-api36` 빌드가 서명된 `summer-catch-*.aab`를 Releases 시험판에 붙여요. 이 AAB를 Play Console 비공개 테스트 트랙에 올리면 돼요. 처음 올릴 때 Console이 'Play 앱 서명'을 켜자고 하면 그대로 켜요(Google이 배포용 키를 보관하고, 지웅님 키는 업로드용으로만 써요).
