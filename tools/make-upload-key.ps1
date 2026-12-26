<#
  여름방학 채집왕: 업로드 키 만들기 도우미 (지웅님이 직접 실행)

  실행:  powershell -ExecutionPolicy Bypass -File tools\make-upload-key.ps1
  점검만: powershell -ExecutionPolicy Bypass -File tools\make-upload-key.ps1 -CheckOnly

  - 비밀번호는 keytool이 직접 물어봐요. 이 스크립트는 비밀번호를 받지도, 저장하지도, 화면에 찍지도 않아요.
  - 키 파일은 저장소 밖(기본: 내 사용자 폴더\summercatch-keys, 클라우드 동기화 안 되는 곳)에 만들어요. 저장소 안이면 멈춰요.
  - 이미 같은 이름의 키가 있으면 덮어쓰지 않고 멈춰요.
  - 자세한 순서는 store/SIGNING.md.
#>
param(
  [string]$OutDir = (Join-Path $HOME 'summercatch-keys'),
  [string]$FileName = 'summercatch-upload.jks',
  [string]$Alias = 'upload',
  [switch]$CheckOnly
)
$ErrorActionPreference = 'Stop'

function Find-Keytool {
  $c = Get-Command keytool -ErrorAction SilentlyContinue
  if ($c) { return $c.Source }
  $cands = @()
  if ($env:JAVA_HOME) { $cands += (Join-Path $env:JAVA_HOME 'bin\keytool.exe') }
  $cands += (Join-Path $HOME 'android-dev\jdk\bin\keytool.exe')
  $cands += 'C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe'
  foreach ($p in $cands) { if (Test-Path $p) { return $p } }
  return $null
}

function Test-InsideGitRepo([string]$dir) {
  $d = $dir
  while ($d) {
    if (Test-Path (Join-Path $d '.git')) { return $true }
    $parent = Split-Path $d -Parent
    if (-not $parent -or $parent -eq $d) { break }
    $d = $parent
  }
  return $false
}

$keytool = Find-Keytool
if (-not $keytool) {
  Write-Host '자바(keytool)를 찾지 못했어요. JDK 17 이상을 설치한 뒤 다시 실행해 주세요.' -ForegroundColor Red
  exit 1
}
$OutDir = [IO.Path]::GetFullPath($OutDir)
$ks = Join-Path $OutDir $FileName

Write-Host ''
Write-Host '== 업로드 키 만들기 도우미 ==' -ForegroundColor Cyan
Write-Host "keytool   : $keytool"
Write-Host "만들 파일 : $ks"
Write-Host "별칭(alias): $Alias"

if (Test-InsideGitRepo $OutDir) {
  Write-Host '이 폴더는 git 저장소 안이에요. 키는 저장소 밖에 만들어야 해요. -OutDir 로 다른 폴더를 정해 주세요.' -ForegroundColor Red
  exit 1
}
if ($OutDir -match 'OneDrive|Google Drive|Dropbox|iCloud') {
  Write-Host '주의: 이 폴더는 클라우드에 자동으로 올라가는 폴더로 보여요. 회사 계정 클라우드라면 다른 폴더를 권해요. (계속 진행은 해요)' -ForegroundColor Yellow
}
if (Test-Path $ks) {
  Write-Host '같은 이름의 키 파일이 이미 있어요. 덮어쓰지 않아요. 이미 만든 키라면 그 파일을 그대로 쓰면 돼요.' -ForegroundColor Yellow
  if (-not $CheckOnly) { exit 1 }
}
if ($CheckOnly) {
  Write-Host '점검만 했어요. 키는 만들지 않았어요.' -ForegroundColor Green
  exit 0
}

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
Write-Host ''
Write-Host '이제 keytool이 비밀번호를 두 번 물어봐요. 6자 이상으로 정하고, 비밀번호 관리 앱에 바로 적어 두세요.' -ForegroundColor Yellow
Write-Host '(입력하는 글자는 화면에 보이지 않아요. 잊어버리면 되찾을 수 없어요.)'
Write-Host ''

# 이름 칸(-dname)은 스토어에 보이지 않는 값이라 미리 채워 둬요. 비밀번호 칸은 비워 둬서 keytool이 직접 물어요.
& $keytool -genkeypair -v -keystore $ks -alias $Alias -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=Summer Catch Upload, O=summer-catch, C=KR'
if ($LASTEXITCODE -ne 0 -or -not (Test-Path $ks)) {
  Write-Host '키를 만들지 못했어요. 위 메시지를 확인해 주세요.' -ForegroundColor Red
  exit 1
}

Write-Host ''
Write-Host "키 파일을 만들었어요: $ks" -ForegroundColor Green
$ans = Read-Host 'GitHub Secrets에 넣을 글자(Base64)를 지금 클립보드에 복사할까요? (y/n)'
if ($ans -match '^[yY]') {
  [Convert]::ToBase64String([IO.File]::ReadAllBytes($ks)) | Set-Clipboard
  Write-Host '클립보드에 복사했어요. 파일로는 남기지 않았어요.' -ForegroundColor Green
}

Write-Host ''
Write-Host '== 다음에 할 일 ==' -ForegroundColor Cyan
Write-Host '1. GitHub → leejiwoong/summer-catch → Settings → Secrets and variables → Actions → New repository secret'
Write-Host '   ANDROID_KEYSTORE_B64      = 방금 복사한 글자 (붙여 넣기)'
Write-Host '   ANDROID_KEYSTORE_PASSWORD = 방금 정한 비밀번호'
Write-Host "   ANDROID_KEY_ALIAS         = $Alias"
Write-Host '   ANDROID_KEY_PASSWORD      = 방금 정한 비밀번호 (같은 값)'
Write-Host '2. 키 파일과 비밀번호를 두 곳에 보관해요 (예: 비밀번호 관리 앱 + USB). 클라우드 동기화 폴더에 키만 따로 두지 않아요.'
Write-Host '3. Actions → APK 빌드 → Run workflow → 브랜치 store-api36 → 실행. 요약에 서명된 AAB 칸이 나오면 끝이에요.'
Write-Host '   (자세한 내용: store/SIGNING.md)'
