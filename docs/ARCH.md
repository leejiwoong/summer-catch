# 여름방학 채집왕 구조 문서 (ARCH)

> 다음 작업을 시작하는 사람·에이전트가 "어디를 고쳐야 하는지"를 5분 안에 찾도록 만든 지도예요.
> 기준: v1.16.0 (2026-12-10). 줄 번호는 이 버전 `www/index.html` 기준이라 조금씩 밀릴 수 있어요. 블록 제목(`/* ===== ... */`)으로 찾으세요.

## 1. 한눈에 보기

| 항목 | 내용 |
|-|-|
| 게임 코드 | `www/index.html` 한 파일 (HTML + CSS + `<script type="module">` 하나, 약 7,200줄) |
| 3D 엔진 | Three.js (`www/vendor/three/`, importmap으로 `three` 연결, WebGL2) |
| 그림 | `www/art/<지역>/...` webp (지역 = korea·jungle·desert·savanna·outback, 그 밖에 home·under·deep·rift) |
| 앱 포장 | Capacitor (`android/`), main 푸시마다 GitHub Actions가 APK를 만들어 Release에 올림 |
| 버전 기능 | `tools/v{ver}.js`에 쓰고 `node tools/injectv.cjs <ver> [검사용.mjs]`로 `/* ================= 메인 루프` 바로 앞에 끼워 넣음. 같은 버전을 다시 넣으면 `/* END v{ver} */` 표식까지 제자리 교체 |
| 버전 올리기 | `node tools/bump.cjs x.y.z` (APP_VER·package.json 등) |
| 릴리즈 한 명령 | `node tools/release.cjs x.y.z --block=<블록> [--add=새파일] [--msg=설명] [--dry] [--wait]` (주입→bump→노트 확인→문법→스모크→커밋·푸시→store-api36 병합) |
| 자동 테스트 | `test/smoke.mjs` (playwright-core + 시스템 크롬). `test/fixtures/save-v3~v10.json`으로 저장 이전 검사 |
| 로컬 실행 | `node tools/serve.cjs www` → http://localhost:8765/?debug (`window.__dbg` 디버그 훅) |

## 2. 파일 안 블록 순서

앞쪽(1~3,500줄)은 v1.0 본체, 그 뒤는 버전별 블록이 쌓인 구조예요. 뒤 블록은 앞 함수를 **감싸서(wrapper)** 기능을 더해요(3장).

| 줄(대략) | 블록 | 하는 일 |
|-|-|-|
| 9 | `<head>` 오류 기록 (v1.15) | `window.__errs`에 시작부터 오류 모음 |
| 679 | 저장 | `PROF`(프로필 여러 개), `save` 기본값, `persist()` |
| 699 | 렌더러 | renderer·scene·camera·빛 |
| 844 | 지역 | `REGIONS`, `heightAt()`·`isWater()` 땅 높이 |
| 924 | AI 그림 환경 | `artTex()`·`artSprite()`·`artSprites`(나무·풀·꽃 그림), 지역별 배치 |
| 998 | 하늘 | `skyU`·`sky` 셰이더(하늘 그림 `sky_day/night`) |
| 1027 | 땅·물 재질 | `waterU`·`waterMat` |
| 1085 | 월드 만들기 | 지형·연못·강·길 |
| 1383~1975 | 생물 모델·데이터 | `SPECIES`(현실 도감 126종), 희귀도·출현 확률, 필드 동물 셰이더 |
| 1915~2558 | 플레이어·채·그물·HUD·입력·행동 | 이동, 잡기, 그물 발사 |
| 2558~3009 | 포획 연출·잡았다 화면·도감 | 3D 연출, 디오라마 |
| 3009~3430 | 사육장·채집통 꾸미기·여행 | |
| 3430~3505 | 낮·밤, 화질, 지역 만들기 | `applyTime()`, `buildRegion()` |
| 3505 | v1.1 | 설정·소리·진동·화질 프리셋·튜토리얼 |
| 3730 | v1.2 | 소품(`PROPA` 매 프레임 갱신 목록, `pmat()` 공용 재질 `PM`), 날씨 `WX`, 재화·미션·출석·장비·미니게임 |
| 4266 | v1.3 | 사육장 육성·연구소·가구·업적·카드·친구 사육장·랭킹 |
| 4680 | v1.4 | 백업·불러오기(`SAVE_V14`), 뒤로 버튼, 개인정보 안내 |
| 4922 | v1.5 | 하늘을 나는 친구들, 그물 조준 |
| 5239 | v1.6 | 그래픽(톤매핑·그림자·안개·물 반사) — 하늘·물 셰이더를 다시 씀 |
| 5353 | v1.7 | 탈것 6종 (`RIDE`·`VEH`) |
| 5543 | v1.8 | 동물 움직임(무리·도망) |
| 5606 | v1.9 | 숨은 구역 10곳(`ZONES19`), 거점 이동, 감지 지도 |
| 5835 | v1.10 | 이상 공간·이상 생물(`ANOM`·`RIFT`, SPECIES에 넣지 않음) |
| 5981 | v1.11 | 집·텐트 실내(`HOME`·`HOMES`·`HM` 재질), NPC 13명(`NPC`·`npcFrame`) |
| 6559 | v1.12 | 돌 들추기·땅 파기(`UND`·`SHOVEL`) |
| 6770 | v1.13 | 깊은 물·잠수(`DP`·`SW`) |
| 6980 | v1.14 | 성능 측정(`PERF`·`perfRun`), 떠난 지역 텍스처 해제(`texTrim`) |
| 7062 | v1.15 | 문제 알리기(`BUG115`·`bugOpen`) |
| 7132 | v1.16 | 화면 버그 정리(하늘 이음새·겹친 풀·창문 불빛·이름표) |
| 7187 | v1.16.0 (`tools/v1160.js`) | 첫 실행 경험: 잡았다 카드 버튼 고정(`.cR`·`.cInfo`), 첫 친구 전 맑은 날(`wxPick`), 튜토리얼 중 토스트 모으기(`TQ1160`), 첫 친구 도우미(`FH`) |
| 7310 | v1.18.0 (`tools/v1180.js`) | 아동 사용성: 창 안 버튼 누르는 영역 48dp(CSS), 글자 크기(스타일 규칙 font-size 배수, HUD 제외), 쉬는 시간 알림(`#restO`), 창이 열리면 안내 상자 숨김(`body.ovOn118`) |
| 7570 | v1.22.0 (`tools/v1220.js`) | HUD 정리: 알림(토스트) 빈자리 찾기(`place1220`), 세로 화면 숨 막대·땅속 보기 자리, HUD 감사(`hudAudit1220`, 스모크 4부) |
| 7672 | v1.23.0 (`tools/v1230.js`) | 연출 일관성: 잡았다 카드 장소별 디오라마(`place1230`·`dioTheme1230`, openDio·closeDio·updDio 감쌈), 장소 표시 `#cPlace`·`#ddPlace`, 도감 특수 탭 사는 곳 오류 수정, toolOf 장소(reg) 우선, 🏆 토스트 `.cele`, 점검 `d6Audit1230`(스모크 4부) |
| 7839 | v1.24.0 (`tools/v1240.js`) | 물가 시야·빌린 모델(#5): artUpdate 감싸 카메라 바로 앞 서 있는 그림 숨김(`near1240`, buildRegion 때 되돌림), showPreview·openDio·closeDio 감싸 잡았다 카드 절차 모델 대신 자리 표시(`.pvw.wait`), thumb 감싸 도감 대체 그림을 필드 그림으로, 점검 `nearAudit1240`·`pvState1240`(스모크 4부) |
| 8022 | v1.26.0 (`tools/v1260.js`) | 진짜 계절 친구(C2): `SSN_DEF`(계절별 제철 친구·이야기), `save.ssn` 이전(v12), renderQuest·updQDot·ecoMul·openCatch·renderDex·artUpdate·uxSetUI 감쌈, 계절 날씨 `SFX126`(Points, 한국 시골만), 설정 `#tSsn`·`UXS.ssnFx` |
| 8385 | v1.27.0 (`tools/v1270.js`) | 탐험 업데이트: `HIDE127`(숨는 동물·숨은 곳·발자국·단서), 숨기·흔적(`hide127`, `trail127`, `den127`, InstancedMesh), `reveal127`(조용히·뛰쳐나옴·그물), `save.trk` 이전(v13), updCreature·removeCreature·netHitTest·det19Want·drawMini 감쌈, 일일 미션 `track`. 새 채집채 `makeNet127`(장비별 `NET127_SKIN`·`SCOOP127_SKIN`), netPose 감싸 그물 흔들림 |
| 8386 | v1.28.0 (`tools/v1280.js`) | 물속 화면(D3): `UW1280`(세상에 고정된 3D 빛기둥 9개·물속 알갱이 Points 240개), swFrame 감싸 `uw1280(dt)`, buildRegion 때 끔, `body.uw1280`이면 예전 CSS 줄무늬(#uwO::after) 숨김, 점검 `__dbg.uwAudit1280()` |
| 8466 | v1.29.0 (`tools/v1290.js`) | 밸런스 1단계(C3): 오래 못 만난 친구 보정 `BAL1290`(★4~5, 30초 판에서 못 나오면 처음 확률의 5%씩 올림·최대 50%, 기기 키 `summer-catch-bal`), 기기 안 놀이 통계 `STAT1290`(기기 키 `summer-catch-stats`, 1초 `stat1290Tick`), manage·makeCreature·startCine·swingHit·scoop·bugText 감쌈, 설정 `#bStat1290` → `#statO`. 출현 표는 `test/balance.mjs` → `docs/BALANCE.md` |
| 8596 | v1.30.0 (`tools/v1300.js`) | 진행 곡선(C1): 진행 데이터 내보내기 `__dbg.prog1300()`(장비·강화·탐지·탈것·삽·가구·연구·미션·출석·업적·도감, `test/progress.mjs` → `docs/PROGRESSION.md`), 다음 목표 길잡이 `goals1300`(renderQuest 감싸 `#qBody` 맨 위 `#g1300`: 업적 `ach1300`·모으는 물건 `buy1300`·새 친구/반짝이 `dex1300`, 버튼 `goGo1300`), 저장 안 함 |
| 8685 | v1.31.0 (`tools/v1310.js`) | 신비한 세계: 균열 너머 판타지 지도 `FAIRY`·`FAIRY_DEF`(REG.id는 집 지역 그대로, 지형·색·하늘·배치만 덮어씀; setRegion·baseH·groundColor·buildTrees·buildStructures·buildArt·buildZone19·buildRegion·buildRocks·buildPlants·updChips 감쌈), 하늘 풍경 `fairyDeco`(두 달·무지개 다리·떠 있는 섬·먼 성), 신비한 친구 `MYTH` 7종(K.unicorn·pegasus·griffin·haetae·moonrabbit·babydragon·phoenix), anomEnter 새로 씀(4분, 광장 도착), 도감 균열 탭·업적 myth1·myth4·mythall, `__dbg.mythSpawn` |
| 8941 | v1.32.0 (`tools/v1320.js`) | 반짝이 도감: `SH1320`(SPECIES 중 rare 있는 15종)·`shinyDex1320`, renderDex 감싸 도감 탭 `data-r="shiny"`(`renderShinyDex1320`: 진행 막대·1/5/10/15종 보상 칸 `SHM1320`, 카드 `.dc[data-sh]`), 자세히 보기 `shinyDetail1320`(#dGrid capture 리스너, 원래 색 비교 `#ddCmp1320`), 업적 `rare5`·`rareall`, goals1300·goGo1300 감싸 반짝이 길잡이 → `dex:shiny`. 낮은 화면(높이 440 이하) 미니게임 #mg 압축(원래 CSS가 body 안 style이라 `body #mg` 선택자로 우선순위 올림). 저장 안 함 |
| 9006 | v1.33.0 (`tools/v1330.js`) | 가방 창 자리 `bagPlace1330`(#tr·#tl·#bRide/#bBag·#shoot/#act·#joy를 재서 top/right/width/maxHeight, 가로·세로 따로, class `p1330` z-index 6; renderBag·#bBag 클릭·resize, 열려 있는 동안 0.4초마다). 한글 줄 바꿈 `word-break:keep-all`, 출석 보상 `.nw1330` 덩어리, 업적·상점 `glue1330`(` ·`/` ×` 앞 nbsp). 사람 새 모습 `personMesh1330`(얼굴·머리·모자·소품, `NPC1330` 직업별 설정) → `personMesh` 바꾸고 `npcRebuild1330`, npcFrame 감싸 깜빡임·숨·끄덕임·직업 동작, 인사 `npcHi1330`(`NPCX1330`, 계절·밤·날씨·도감 수·만난 횟수, 여름 말은 여름에만), npcView 감싸 인사 바꾸고 #npcF 옷 색. 저장 안 함 |
| 9216 | v1.34.0 (`tools/v1340.js`) | 쌍안경: `BINO134`(Lv1 3배·Lv2 3/6배), `save.gear.own.bino/bino2`·`save.trk.bino`(찾은 횟수), renderShop·renderBag 감싸 아이템 탭 줄·가방 '보기', `binoOn134`/`binoOff134`(body.bino134, `#binoO` 렌즈·`#binoX` 내리기·`#binoZ` 배율, netRoot·gun 숨김), renderer.render 감싸 `binoTick134`(FOV·`binoPick134` 가운데 친구(mesh 월드 위치)/숨은 곳·땅 가림 `sees134`·0.7초 살펴보면 `binoSpot134` → H.picked), doAction·startAim 감싸 내리기, V 키, 터치 시점 회전량 ×FOV/72, buy1300·prog1300 감쌈(__dbg.prog1300은 v1.30 함수 그대로라 test/progress.mjs가 __dbg.BINO134를 따로 읽음), 업적 bino1·bino10, `body.digOn #mythT` 숨김(땅속 보기 겹침) |
| 9338 | v1.35.0 (`tools/v1350.js`) | 뽑기 표 보정: `PICK1350`(a 0.1·최대 4배·★3 이상, 기기 키 `summer-catch-bal2`), rollT·deepRoll 감싸 `pickBoost1350`(못 만난 횟수만큼 몫 키운 새 표)·`pickAfter1350`(뽑은 뒤 기다림 갱신, 모종삽 없이 깊이 사는 친구는 유지), 점검 `pickSim1350`·`pickReport1350`(test/balance.mjs 4장), goals1300 감싸 `hidGoal1350`(들판 도감 다 모은 지역의 땅속·물속 친구 줄), goGo1300 감싸 `dex:under`/`dex:deep`·`tabShow1350`(고른 도감 탭 보이게). 저장 안 함 |
| 9418 | v1.36.0 (`tools/v1360.js`) | 잘 보이는 친구: findTarget 감싸 화면 안(`onScr135`)·땅 가림 없음(`los135`) 친구만(아니면 mesh를 잠깐 숨기고 최대 6번 다시 찾음), makeCreature 감싸 작은 친구 들판 크기 `vk135`(c.vk, 도감 크기 그대로), `#tg135` 동그라미(가까우면 hot)·`TW135` 반짝이 6개(4~18m 친구·숨은 굴), hid127Tick 감싸 덤불 흔들릴 때 눈 빛, 그물 발사기 새 모델 `gun135Build`(save.gear.gun 색, 옛 자식 숨김·netPose 감싸 평소엔 내려 둠 V135.gr), 신비한 친구 7종 FIELD_ART·FA_SIDE(art/rift/field), 사육장 `pets135Fit`(updTank 감싸 카드 남는 높이로 #tv 너비 계산·#pList 최소 높이·카드 스크롤, 폴드·태블릿 놓아주기), fireSling·pebbleHit·b15Stun 감싸 새총으로 새 맞히면 stunC(6~10.5초)·천천히 내려앉음(c.sl135), 새총 손 모델 `sl135Frame`, __dbg.audit135 |
| 9600 | v1.37.0 (`tools/v1370.js`) | 손에 닿는 세상: 풀 셰이더에 플레이어 위치(`U136.pl`)로 풀 눕힘, 덤불 잎 바스락·나무 흔들림(`U136.tr`)과 잎 떨어짐, collide 감싸 들출 돌·사막 돌기둥 밀어내기(중심에서도 yaw 반대로), homeEnter/homeLeave 감싸 바깥 나무 문·안쪽 미닫이문 열고 닫기(실제 시간 애니메이션, 지난 콜백은 HOME 상태 확인 후만), 신비한 세계 버섯 새 모델. `__dbg.S136`·`paused`·`collide` |
| 9720 | v1.38.0 (`tools/v1380.js`) | 두근두근 보물 파기: `TR137` 보물 34개(일반 22·지역 8·신비 4), `trRoll` 등급 확률 `TRW137`(특별 흙더미·삽 3단계·신비한 세계 보정, 14번 연속 낮은 등급이면 희귀 이상), digDone 감싸 빈 결과 75%·전리품 50%를 보물로, 흙덩이 두근두근 캔버스 연출(등급 색 한 칸씩·펑), 3등급 이상 빛기둥, `#tr137` 카드(NEW·중복 동전·세트 상), 도감 땅속 보물 상자, 업적 tr1·tr10·trlg·trall. 저장 `save.dig.tr/pity/trs` |
| 9875 | v1.39.0 (`tools/v1390.js`) | 하늘 마을 가는 길: `SKY` 상태·`SKYV` 구름 섬(신비한 숲 위 y30), 떠 있는 버섯 갓 8개 통통 계단(나선, 첫 갓 landPt19), groundY 감싸 날기·섬 위 높이, collide 감싸 섬 위에선 섬 장애물만, 구름 집·무지개 분수·등불·요정 날개 나무·무지개 문 → CatmullRom 미끄럼틀(4.6초), `#fly139` 날기/내리기 버튼(F 키, 시선 높이로 오르내림), drawMini 감싸 섬·첫 갓 표시, 업적 sky1·wing1. 저장 `save.sky139` |
| 10024 | v1.40.0 (`tools/v1400.js`) | 하늘 드래곤: MYTH에 `skydragon` 더함(들판·도감 그림 `art/rift/*/skydragon.webp`), newFly/startleFly 감싸 하늘 마을 둘레(`SKD` 중심, 반지름 20±4, 높이 SKYV.y−6~+10) 비행, 9m 안에서만 달아나고 세 번째에 숨 고르기(`sk140.tired`), manage 감싸 72m 안이면 2마리, 하늘 마을에 서 있으면 신비한 세계 시계 절반 속도, drawMini 감싸 하늘색 점, mythall 목표 8종, 업적 skyd1 |
| 10074 | v1.41.0 (`tools/v1410.js`) | 무지개 호수 물속 친구: MYTH에 물속 5종(`prismdiscus`·`pearlclam`·`starsnail`·`moonarapaima`·`waterdragon`, 그림 `art/rift/*/`) 더함(reg rift, deep, zones deep), deepRoll 감싸 FAIRY.on이면 `FDEEP141` 표, deepSpawn 감싸 빛 스프라이트(`fw141Glow`), `fw141Frame` 빛 방울(최대 40)·호숫가 알림 `fw141`, mythall 목표 13종, 업적 fwater |
| 10127 | v1.42.0 (`tools/v1420.js`) | 깊은 바다 세계: `SEA` 상태, buildRegion 감싸 `SEA.go`일 때만 바다(다른 이동은 모두 풀림), setRegion 감싸 `SEA_DEF`(terrain sea, 강 없음, 산호섬 `SEA_IS`), baseH→`seaH`, groundColor→`seaColor`, buildTrees/Structures/Art/Zone19→산호·다시마·바위·가라앉은 배·돌아가는 고리, 바다 친구 8종 `SEA_SP`(reg sea, 그림 `art/sea/*/`), manage 감싸 바다에서는 땅 친구 없음, deepSpawn→`seaSpawn`(`SEA_T`, 최대 10), 현실 연못 바닥 소용돌이 `seaPortalBuild`·`seaFrame`(0.7초 머물면 seaEnter), 거품 마법(숨 고정)·물속 안개 28m, 돌아가기 고리·`#seaBack`, riftOpen 막음, 도감 물속 탭에 `.seaHead` 칸, 업적 sea1·seaall |
| 10393 | v1.43.0 (`tools/v1430.js`) | 캐나다 로키 산맥: `RK143` 상태, 핵심에 REGIONS.rockies·baseH(북·서 산)·groundColor(바위·눈)·AW.rockies·풀·꽃·캠프·TENT_NM·지도 이름·날씨·땅 파기/돌 표·성능 측정 목록, SPECIES 13종(reg rockies, 그림 `art/rockies/*/`), `rkTrees143`(가문비 원뿔 4층 InstancedMesh + 눈 모자, W.trees kind spruce), `rkCabin143`(통나무 오두막), `rkPeaks143`(먼 봉우리), ZONES19.rockies(옥빛 빙하 호수·고산 초원), NPCS 2명(rkranger·rkfisher) |
| 10500 | v1.44.0 (`tools/v1440.js`) | 로키 다듬기: 핵심 DEEP_SP에 laketrout·burbot·signalcray(r rockies, 그림 `art/deep/*/`), DEEP_ASP·DEEP_T.rockies·UWCLR.rockies, v1.38 표 TR137에 antler·goldnug(reg rockies), `vehOf`가 `VEH[id].regs`도 보고 canoe.regs=['rockies'], 장비점 탈것 목록에 rockies, `tools/v1440.js`는 점검용 노출만 |
| 10509 | v1.45.0 (`tools/v1450.js`) | 지역 자연 소리: `S145` 소리 18가지(`v145` 미끄러지는 음·떨림·필터·좌우, `w145` 걸러 낸 바람), `T145` 지역·낮밤 목록(korea·jungle·desert·savanna·outback·rockies·fairy·sky·sea), `amb145Where`(SEA→sea, ANOM+SKYV 근처→sky, ANOM→fairy, 아니면 REG.id), uxFrame 감싸서 `amb145Frame`이 시간 되면 하나 울림(ambG로 나가서 자연 소리 설정을 따름, HOME·물속·폭풍·멈춤 때 쉼) |
| 10576 | v1.46.0 (`tools/v14600.js`) | 소리 균형: `aud146Ins`가 ambG 뒤에 저역 필터+음량, 숲 소리(streamG·cicG·nightG) 뒤에 음량 fg를 끼움. `aud146Mode`(HOME→in, SEA→sea, ANOM→fairy, 아니면 out)와 `M146` 값으로 updAudio 감싸서 매 프레임 맞춤 |
| 10640 | v1.47.0 (`tools/v14700.js`) | 북극 툰드라: `AR147` 상태, 핵심에 REGIONS.arctic·baseH·groundColor(툰드라·눈)·AW.arctic·풀·꽃·캠프·TENT_NM·지도 이름·날씨·땅 파기/돌 표·성능 측정 목록·물속 표(DEEP_T.arctic)·카누, SPECIES 13종(reg arctic, 그림 `art/arctic/*/`), `arTrees147`(덤불 InstancedMesh kind shrub, 눈 더미, 웅덩이 얼음 조각 PROPA), `arStation147`(연구소), `arInuk147`(이누크슈크), `arPeaks147`(먼 빙하), ZONES19.arctic(빙산 해안·사향소 언덕), NPCS 2명(arscience·arguide) |
| 10788 | v1.48.0 (`tools/v14800.js`) | 갈라파고스 제도: `GP148` 상태, 핵심에 REGIONS.galapagos·baseH(완만한 섬 + 큰 화산)·groundColor(용암 모자이크·석호 흰 모래)·AW.galapagos·풀·꽃·캠프·TENT_NM·지도 이름·날씨·땅 파기/돌 표·성능 측정 목록·물속 표(DEEP_T.galapagos)·카누, SPECIES 13종(reg galapagos, 그림 `art/galapagos/*/`), DEEP_SP 2종(seaturtle·surgeon, 그림 `art/deep/`), `gpTrees148`(부채선인장·팔로산토·맹그로브 MB, W.trees kind cactus/palo/mangrove), `gpStation148`(섬 연구소), `gpPen148`(땅거북 울타리, W.solids), `gpIslands148`(먼 화산섬), ZONES19.galapagos(용암 해안·거북 고지대), NPCS 2명(gpscience·gpranger), S145 surf·sealion·booby, T145.galapagos |
| 10931 | v1.49.0 (`tools/v14900.js`) | 마다가스카르: `MG149` 상태, 핵심에 REGIONS.madagascar·baseH(완만한 언덕 + 북쪽 높은 숲)·groundColor(빨간 흙)·AW.madagascar·풀·꽃·캠프·TENT_NM·지도 이름·날씨·땅 파기/돌 표·성능 측정 목록·물속 표(DEEP_T.madagascar)·카누·ZS.forest(나무 근처 풀밭), SPECIES 13종(reg madagascar, 그림 `art/madagascar/*/`), DEEP_SP 2종(mgcichlid·mgeel), `mgTrees149`(길 옆 바오바브 줄 + 북쪽 숲 jt/n + 연못가 palm은 기존 나무 그리기, 남쪽 가시나무 숲 MB + W.solids), `mgStation149`(기둥 위 연구 오두막), `mgTsingy149`(먼 칭기 봉우리), ZONES19.madagascar(바오바브 길·비 오는 숲), NPCS 2명(mgscience·mgguide), S145 lemur·rainfrog, T145.madagascar |
| 11052 | v1.50.0 (`tools/v1500.js`) | 새 지역 보르네오 정글: 친구 13종·잠수 2종, 수액 나무·니파야자(bnTrees150), 롱하우스(bnHouse150), 키나발루산(bnKinabalu150), 작은 구역 2곳, 캠프 사람 2명 (지형 규칙은 jungle 재사용) |
| 11127 | v1.51.0 (`tools/v15100.js`) | (그림만 바뀜) 땅 무늬 768·대표 그림 1280·하늘 1536으로 줄이고 안 쓰는 글꼴 통째 파일(korean-400) 2개를 빼서 약 6.7MB 가볍게. tools/v1510.js는 LIGHT151 기준값만 둠 |
| 11175 | v1.52.0 (`tools/v15200.js`) | 새 지역 서해 갯벌: 친구 13종·잠수 2종, 곰솔 숲·칠면초·나무 데크 길(mfTrees152), 갯벌 생태 체험관(mfHouse152), 염전(mfSalt152), 먼 섬·등대(mfIslands152), 작은 구역 2곳, 캠프 사람 2명 (바닷가 규칙은 galapagos 재사용, 높이·땅 색은 REG.id로 따로) |
| 11281 | v1.53.0 (`tools/v15300.js`) | (그림만 바뀜) 그림 856장을 같은 픽셀 크기로 WebP 품질 80에 다시 저장해 약 11MB 가볍게. tools/v1530.js는 LIGHT153 기록값만 둠 |
| 11333 | v1.54.0 (`tools/v15400.js`) | 새 지역 몽골 초원: 친구 14종·잠수 2종, 낙엽송 숲·강가 자작나무(mgTrees154), 게르 2채(mgGer154), 어워(mgOvoo154), 말 기둥(mgPost154), 먼 알타이산·초원 언덕(mgPeaks154), 작은 구역 2곳, 캠프 사람 2명 (초원 규칙은 savanna 재사용, 높이·땅 색·나무는 REG.id로 따로) |
| 11484 | v1.55.0 (`tools/v15500.js`) | 새 지역 제주도: 친구 13종·잠수 2종, 한라산 숲·수액 참나무·바닷가 곰솔·귤밭·현무암 돌담·유채꽃(jjTrees155), 해녀의 집(jjHouse155), 돌하르방 한 쌍(jjHarubang155), 성산일출봉·우도(jjIslands155), 작은 구역 2곳, 캠프 사람 2명 (바닷가 규칙은 galapagos 재사용, 높이·땅 색·나무는 REG.id로 따로, 숲 나무는 보통 나무 그리기를 함께 써요) |
| 11650 | v1.56.0 (`tools/v15600.js`) | 새 지역 에버글레이즈 습지: 친구 14종·잠수 2종, 사이프러스 숲 섬·호숫가 맹그로브·사발야자·나무 데크 길(glTrees156, 숲 섬 자리는 GL_DOMES), 레인저 사무소(glStation156), 에어보트(glAirboat156), 먼 숲 섬(glHorizon156), 작은 구역 2곳, 캠프 사람 2명 (물가 규칙은 galapagos 재사용, 높이·땅 색·나무는 REG.id로 따로, 나무는 전부 직접 그려요) |
| 11775 | v1.57.0 (`tools/v15700.js`) | 나비 한살이 관찰 상자(LC157): 사육장 위 버튼 → #lcO 창. save.lc {sp,st,t,fed,leafT,log}·save.lcDone, 기기 시계로 단계 진행(lcAdvance), 2초마다 살펴 알림·빨간 점, 그림 art/lc 8장, 업적 lc1·lc3 |
| 11934 | v1.58.0 (`tools/v15800.js`) | 장수풍뎅이·잠자리 한살이(LC158): 관찰 상자를 '곤충 한살이 관찰 상자'로 넓혀요. LC_KIND(bf·beetle·fly)로 단계 이름·시간·문구·그리기(lcDrawBeetle 흙 단면, lcDrawFly 물속과 풀줄기)를 나눠요. LC_SP에 rhino·redfly, save.lcKinds, 업적 lc_kinds, 그림 art/lc 8장 더 |
| 12024 | v1.59.0 (`tools/v15900.js`) | 밤 불빛 채집(LAMP159): 장비점 아이템 '불빛 채집 세트'(gear.own.lamp). 밤·야외에서 가방 펴기 → 눈앞 3.2m에 천·등불 그룹, 6.5~11초마다 그 지역 밤 곤충(perch·fly, 반딧불이 빼고)을 천 위 자리에 makeCreature(c.lamp159), 나방은 newFly 감싸기로 등불 둘레. 5마리까지. 아침·지역 바뀜·60m에서 접기. 새 종 actias(zones 'lamp', 자리 없음). 업적 lamp1·actias1, trk.lamp |
| 12165 | v1.60.0 (`tools/v16000.js`) | 새 지역 쓰촨 대나무 숲: 친구 15종·잠수 2종, 북쪽 안개 산(높이는 REG.id, SC_HILLS 언덕), 산비탈 넓은잎나무 숲·수액 참나무·들판 대나무 숲(scTrees160, 대나무 덤불마다 W.solids), 판다 연구소(scStation160), 대나무 먹이 단(scPlatform160), 먼 산(scHorizon160), 작은 구역 2곳, 캠프 사람 2명 (물가 규칙은 galapagos 재사용, 넓은잎나무는 기본 나무 그리기로) |
| 12316 | v1.61.0 (`tools/v16100.js`) | 새 지역 스위스 알프스: 친구 15종·잠수 2종, 북쪽·서쪽 높은 산(높이는 REG.id, AL_HILLS 언덕, 높은 곳은 바위색·눈색, 눈 위엔 풀·꽃 안 심음), 산비탈 가문비나무 숲·수액 참나무(alTrees161), 나무 산장(alChalet161), 우유통·알프호른 단(alMilk161), 먼 눈 봉우리(alHorizon161), 작은 구역 2곳, 캠프 사람 2명 (물가 규칙은 galapagos 재사용) |
| 12458 | v1.62.0 (`tools/v16200.js`) | 새 지역 인도 정글: 친구 15종·잠수 2종, 낮은 언덕(IN_HILLS), 넓은잎나무 숲·수액 참나무(inTrees162), 나무 관찰 망루(inMachan162), 나무 수레(inCart162), 먼 초록 언덕(inHorizon162), 작은 구역 2곳, 캠프 사람 2명 (물가 규칙은 galapagos 재사용) |
| 12590 | v1.63.0 (`tools/v16300.js`) | 새 지역 코스타리카 구름숲: 친구 15종·잠수 2종, 높은 언덕(CR_HILLS), 이끼 숲·수액 참나무(crTrees163), 비 쉼터(crShelter163), 벌새 꿀물 기둥(crFeeder163), 먼 산과 구름띠(crHorizon163), 작은 구역 2곳, 캠프 사람 2명 (물가 규칙은 galapagos 재사용) |
| 12721 | v1.64.0 (`tools/v16400.js`) | 새 지역 콩고 열대우림: 친구 15종·잠수 2종, 숲 언덕(CG_HILLS), 빽빽한 숲·수액 참나무(cgTrees164), 풀 지붕 오두막(cgHut164), 통나무 카누(cgCanoe164), 먼 숲 언덕과 물안개(cgHorizon164), 작은 구역 2곳, 캠프 사람 2명 (물가 규칙은 galapagos 재사용) |
| 12847 | v1.65.0 (`tools/v16500.js`) | 새 지역 하와이 화산섬: 친구 15종·잠수 2종, 화산 언덕(HW_HILLS), 숲·수액 참나무(hwTrees165), 풀 지붕 하레 오두막(hwHale165), 서핑보드 거치대(hwRack165), 연기 나는 큰 화산과 초록 언덕(hwHorizon165), 작은 구역 2곳, 캠프 사람 2명 (물가 규칙은 galapagos 재사용) |
| 12974 | v1.66.0 (`tools/v1660.js`) | 새 지역 파타고니아: 친구 15종·잠수 2종, 초원 언덕(PT_HILLS), 숲·수액 참나무(ptTrees166), 양털 창고(ptShed166), 말 매는 난간(ptRail166), 눈 덮인 화강암 봉우리와 초원 언덕(ptHorizon166), 작은 구역 2곳, 캠프 사람 2명 (물가 규칙은 galapagos 재사용) |
| 13059 | v1.67.0 (`tools/v1670.js`) | 새 지역 북적이게: ecoMul 감쌈(CR167·crowdMul167). 지역 기대 출현 수 eReg167(n × 희귀도 몫, 지금 시간대)가 해외 처음 네 지역 평균의 80%보다 적은 새 지역은 ★1~★3만 배수(최대 3배). ANOM·FAIRY·SEA·HOME 중엔 안 곱함. 확인 __dbg.crowd167() |
| 13086 | v1.68.0 (`tools/v1680.js`) | (그림만 바뀜) 그림 1,390장을 같은 픽셀 크기로 다시 저장(투명 그림 품질 72·투명 가장자리 70, 반투명 면이 넓은 275장은 투명도 손실 없이, 불투명 그림 68; 5% 넘게 줄고 PSNR 34/33dB 이상일 때만, tools/art1680.py). 그림 60.8MB → 48.8MB. tools/v1680.js는 LIGHT168 기록값만 둠 |
| 13141 | v1.69.0 (`tools/v1690.js`) | 새 지역 뉴질랜드: 친구 15종·잠수 2종, 초록 언덕(NZ_HILLS), 나무고사리 숲·수액 참나무(nzTrees167), 빨간 지붕 산장(nzHut167), 카약 걸이(nzKayak167), 눈 덮인 남알프스와 초록 언덕(nzHorizon167), 작은 구역 2곳, 캠프 사람 2명 (물가 규칙은 galapagos 재사용) |
| 13229 | v1.70.0 (`tools/v1700.js`) | HUD 버튼 모양 하나로: head에 style#hud1700(--hud-* 토큰, `body #id`·!important로 원래 body 안 CSS를 덮음). 버튼마다 --hb 바탕·--hl 아랫단·--hi 글씨·--hlip 두께·--hdrop 그림자만 정하고 한 규칙으로 그림. 누름 = :active·.pr170(window 캡처 pointerdown, pointerup/cancel/blur에 뗌)에서 translate 두께-2px. 목록 HB1700.ids. 점검 __dbg.hudBtnAudit1700() |
| 13345 | v1.72.0 (`tools/v1720.js`) | 창 안내 상자·목록 줄 하나로: head에 style#ib1720(--ib-*·--row-* 토큰, `body .cls`·!important). IB1720.box(안내 상자 클래스→그라데이션 색), rows(.qi·.pr·.gi·.mc), heads. 높이 500px 이하: 설명 한 줄 접기(body.ibo-<cls> 토글, document click), whole1720()로 도감·업적·만난 사람 창 전체 스크롤(#dGrid·#achBody flex:none), 사육장은 모든 화면(#pList), .dh sticky. #dd는 MutationObserver로 scrollTop만큼 top/bottom 옮기고 .card.dd1720 스크롤 잠금. 점검 __dbg.dsAudit1720() |
| 13491 | v1.73.0 (`tools/v1730.js`) | 새 지역 코모도 섬: 친구 12종·잠수 2종, 금빛 언덕(KM_HILLS), 나무·물가 야자·수액 참나무(kmTrees173), 기둥 위 레인저 초소(kmStation173), 나무 고깃배(kmBoat173), 바다 건너 섬들(kmHorizon173), 작은 구역 2곳, 캠프 사람 2명 (물가 규칙은 galapagos 재사용, 배경 그림은 ART_ALIAS로 다른 지역 그림 공유) |
| 13618 | v1.74.0 (`tools/v1740.js`) | 새 지역 홋카이도: 친구 12종·잠수 2종, 라벤더 언덕(HK_HILLS, HK_LAV 보랏빛 줄 땅색), 자작나무·가문비 숲·호숫가 나무·수액 참나무(hkTrees174), 빨간 지붕 농장 창고(hkBarn174), 라벤더 꽃수레(hkCart174), 눈 덮인 화산(hkHorizon174), 작은 구역 2곳, 캠프 사람 2명. 새총 맞은 새가 땅보다 낮으면 땅 위로(b15Stun 감싸기) (물가 규칙은 galapagos 재사용, 배경 그림은 ART_ALIAS로 공유) |
| 13713 | v1.75.0 (`tools/v1750.js`) | 폰 가로 도감 위쪽: head에 style#dh1750(높이 500px 이하만, `html body #dex ...`·!important). 제목 줄 위 여백 4·진행 막대 6px·#dStat/.fl120/.sl126 한 줄(누르면 body.dso1750로 펼침), #dTabs sticky(top var(--dh1750), ResizeObserver로 제목 줄 높이), 내린 채 탭을 바꾸면(capture click → setTimeout) 고르기 줄이 탭 아래 오게 scrollTop. __dbg.DH1750·dexHead1750 |
| 13775 | v1.76.0 (`tools/v1760.js`) | 들판 그림 별칭: tools/artdedupe.cjs가 sp와 같은 field 그림을 지우고 <head> ART_ALIAS에 '<지역>/field/<id>' → '<지역>/sp/<id>'. 3D 들판 텍스처(texL.load → img.src)·new Image()는 v1.71 src 가로채기로 표를 거침. thumb 감싸 window.artAlias 적용(__th도 다시), document capture 'error'에서 IMG 옛 주소를 남은 주소로 한 번 다시 열기(ART1760.fixed). __dbg.art1760()(fieldAlias·thumbN·thumbBad·loadBad·tex) |
| 13809 | v1.77.0 (`tools/v1770.js`) | 앱 가볍게 6단계(Q4): 눈으로 구분 안 되는 거의 같은 배경 그림 16장을 ART_ALIAS로 연결(`tools/artnear.py`), 땅 무늬 tex_* 59장 768→640(`tools/tex640.py`). 코드 동작은 그대로, `__dbg.LIGHT177` |
| 13818 | v1.78.0 (`tools/v1780.js`) | 쌍안경 밤 관찰: renderer.render 감싸 B134.on && isNight일 때만 그리는 순간 toneMappingExposure ×1.7(Lv2 ×2.1)로 바꾸고 바로 되돌림(B178.lastK), body.bn178(렌즈 초록빛)·#binoT 🌙. 그린 뒤 B134.lk·lt로 1.2초 맞춘 친구를 `obsRec178` → `save.trk.obs`={id:1}(채우기만, v13 그대로, 첫 기록 🪙20). binoLabel134·binoZ134·renderBag 감싸 이름표 '📒 관찰 중…/기록함'·가방 줄 '관찰 기록 n종 · 🌙 n종'·📒 목록(.obs178l). 업적 obs10·obsN5. __dbg.B178·obsRec178·obsN178·obsNightN178·toggleNight·night178 |
| 13892 | v1.79.0 (`tools/v1790.js`) | 관찰 기록 도감 탭: renderDex 감싸 dexReg==='obs'면 `renderObsDex179`(지역 도감을 한 번 그린 뒤 #dGrid를 관찰 카드로 교체, .dc.ob179[data-s] → 원래 자세히 보기 처리기 그대로), 탭 `obTab179`. 안내 상자 .obIntro는 IB1720.box에 넣어 dsAudit1720이 검사(작은 화면 접기는 자체 클릭 처리기·body.ibo-obIntro). #dGrid 클릭 뒤 #dd .obF179 줄·관찰만 한 친구 그림 보이기. renderBag 감싸 .obs178l에 [data-obs179] → `openObsDex179`. goals1300/goGo1300 감싸 'dex:obs'. 업적 obs30. 저장 읽기만(v13). __dbg.OB179·obsAudit179·openObsDex179 |
| 13982 | v1.80.0 (`tools/v1800.js`) | 쌍안경 밤 눈빛: renderer.render 감싸 그리기 전 `eyeTick180`(B134.on && isNight일 때만). 후보는 eyeKind180(낮 친구·fly·swim·tut 제외, 밤 친구 2·낮밤 1), 4~80m, 렌즈 타원 안(투영 좌표), sees134 가림, 가까운 순 최대 12개 → 풀 eyePool180(Group+Sprite 2, AdditiveBlending·sizeAttenuation false·fog false, 화면 px 고정 크기·눈 사이 간격도 화면 고정, 친구 그림에 안 가리게 카메라 쪽으로 당김), c.e180 깜빡임. 숨은 동물은 0.7초마다 22% 확률로 H.eyeT=0.9(v1.27 눈 표현 재사용). #binoO .hole 안 #eyeT180(렌즈 아래 배율 글 위 bottom 46px — v1.80.1, 위쪽은 알림에 가려짐. body.bino134.bn178.ey180일 때만). 팁 eye180. 디버그 `__dbg.eye180()`·eyeScr180()(화면 좌표)·B180. 저장 변경 없음 |
| 14186 | v1.81.0 (`tools/v1810.js`) | 눈빛 따라가기: renderer.render 감싸 eyeTick181(eyeTick180보다 먼저). 표시: B134.on && isNight에서 B134.lk(덤불 아님) 친구를 E181.hold 1.0초 겨누고 eyeKind180>0·B180.list에 있으면 eyeMark181(E181.c, 90초). 쌍안경을 내리면 E181.g(eyeMk180 재사용, depthTest false·가려지면 opacity 절반)로 그 친구 눈만 반짝 + #eyeF181(위쪽 top 98px, .ar 화살표 rotate = 카메라 앞 방향과 친구 방향의 각도, '따라가기 n m', body.ef181, 쌍안경·창 열림이면 숨김). 끝: 수평 5m(beast 7m) 안 또는 gotIt 감싸 잡음 → eyeWin181(save.trk.eyeF++ · 🪙15), 사라짐 lost·90초 time·낮 day·setRegion. binoLabel134 감싸 '👀 따라갈 눈빛'. goals1300 밤+쌍안경이면 'eyeF'(go 'bino181' → binoOn134). 업적 eyeF1·eyeF10. 디버그 __dbg.eyeF181()·E181·eyeMark181·goals1300. 저장 v13 그대로(trk.eyeF 없으면 0) |
| 14124 | v1.82.0 (`tools/v1820.js`) | 탐험 미션: QD에 QX182 3종(bino·nbino·eyeF) push(qdef용), 고르기는 QB182(예전 11종) 그대로 — qEnsure를 다시 써서 쌍안경(binoLv134>0)이 있으면 예전 방식으로 2개 + QX182 1개(같은 seeded rnd 이어서), 없으면 예전과 같은 3개(_qEnsure0182와 비교 가능). 진행: renderer.render 감싸 B134.lk(덤불 아님)·B134.lt>1.2인 친구, binoSpot134 감싸 숨은 동물 찾기 → look182ev(WeakSet 한 마리 한 번, qev('bino') + 밤이면 qev('nbino')), eyeWin181 감싸 eyeN181 늘면 qev('eyeF'). renderQuest 감싸 끝나지 않은 탐험 미션 버튼을 data-q182 바로가기(.go182 info 토큰, 낮+밤 미션 '🌙 밤 되기' → toggleNight + binoOn134, 그 밖 '🔭 쌍안경'), #qBody capture 리스너. toggleNight 감싸 밤이 되면 남은 nbino/eyeF를 '🧭 오늘의 탐험 미션' 알림(1.4초 뒤). qEnsure 바깥 감싸 qdef 없는 미션은 목록에서 뺌(안전망). 저장 새 칸 없음(v13). 디버그 X182·QX182·qPick182(own,orig)·look182ev·qGo182·qNightLeft182·eyeWin181·binoSpot134·qEnsure·renderQuest. 스모크 3부 '탐험 미션 (v1.82)'·4부 밤 관찰 점검 안 미션 진행. |
| 14190 | v1.83.0 (`tools/v1830.js`) | 쌍안경 알아보기(쌍안경 없는 아이): renderQuest 감싸 binoLv134()==0이면 보너스 줄 앞에 .qi.qb183(코인 n/600 막대, button[data-b183] → binoShop183: #quest 닫고 shopTab='item'·openShop → binoFocus183가 #sBody .bino134 scrollIntoView+.pulse183 2.9초), binoRow134 감싸 쌍안경 없을 때 설명에 밤 렌즈·탐험 미션 덧붙임, toggleNight 감싸 처음 밤 tip('bino183n') 4.2초 뒤, hid127Tick 감싸 H.near가 처음 켜질 때 tip('bino183d')(bino134buy 안내를 이미 봤으면 생략). 저장 칸 없음(save.tips만). __dbg.B183·binoShop183·binoFocus183·binoCard183. 스모크 3부 '쌍안경 알아보기'(800×360·1280×720) |
| 14242 | v1.84.0 (`tools/v1840.js`) | 쌍안경 사진첩: #binoP(📷 사진, .hud 72px, body.bino134에서만, HB1700.ids·round에 추가해 모양 점검, pointer-events:auto 필수 — 아니면 #touch가 받음) pointerdown → phShoot184(binoPick134로 가운데 친구 기억, #phF184 번쩍) → renderer.render 감싸 다음 scene 그리기 바로 뒤 phGrab184(#binoO .hole 영역을 360px 렌즈 모양 JPEG q0.72로, 가운데 밝기 표준편차 1.5 미만이면 빈 사진으로 버림). 기기 키 `summer-catch-photo184:<PROF.cur>`(20장, 넘으면 오래된 것부터), storeFree117 감싸 사진을 먼저 절반으로. renderDex 감싸 dexReg==='ph184'면 renderPh184(지역 도감 한 번 그린 뒤 #dGrid 교체, .phIntro는 IB1720.box, body.ph184on이 .dfl 숨김), #phV184 크게 보기(두 번 눌러 지우기), 이름 phName184(save.dex 또는 탐험가 쌍안경이면 이름). renderBag 감싸 .obs178l에 [data-ph184]. __dbg.PH184·phShoot184·phList184·phPut184·openPh184·storeFree117·renderDex |
| 14387 | v1.85.0 (`tools/v1850.js`) | 사진 미션·관찰 일기: QX182에 QX185 {k:'photo', g 1~2, 🪙60 ✨2} push + QX182K·QD에도(기존 고르기 qEnsure가 QX182 길이로 뽑아 쌍안경 있는 날 탐험 미션 후보 4종). phGrab184 감싸 shots가 늘고 PH184.last.sp(친구 사진)면 ph185seen(WeakSet, 같은 친구 한 번)에 없을 때만 qev('photo') — 풍경·숨은 곳·같은 친구는 X185.dup. qGoLbl182 감싸 photo는 '📷 사진 찍기'(누르면 기존 qGo182 → binoOn134). phShoot184 감싸 __dbg.X185.force(점검용)가 있으면 PH184.pick을 그 친구로. renderPh184 감싸 phDiary185: .phG184 카드를 날짜(dayKey185)별로 묶어 앞에 .phDay185(grid-column 1/-1, 📔 오늘/어제/M월 D일 (요일) n장 + diary185 한 줄: 지역·친구 이름(phName184, 3개까지)·밤 사진 수), 카드 .pm은 '지역 · HH:MM', #dStat에 '일기 n일'. 저장 새 칸 없음(v13, q.list에 'photo'만). __dbg.X185·phDiary185·diary185·dayLbl185·qGoLbl182·hid127Tick(스모크 4부 뛰쳐나오기 판정을 같은 evaluate에서) |
| 14440 | v1.86.0 (`tools/v1860.js`) | 내 사진이 도감 친구 카드에: phBy186(사진첩을 친구 id별로, 최근 순). renderDex 감싸 phBadges186 — dexReg가 ph184가 아니면 #dGrid .dc[data-s]의 .ph 안에 .ph186 '📷n'(관찰 탭 카드에도). #dGrid 버블 click(원래 자세히 보기 처리기 뒤) → phStrip186: #ddFact 뒤 #ddPh186(사진 없으면 display none, 최근 4장 button[data-ph186] → phView184, 5장+면 '사진첩에서 모두 보기' → dexReg ph184·renderDex, 못 잡은 친구는 .ph186h 안내·찍은 곳), 반짝이 카드(.dc[data-sh])는 숨김. phView184 감싸 친구 사진이면 .pb 맨 앞 button[data-pv186] '📖 도감'(.pb.n3, 넓은 화면 한 줄 480px·세로 폰은 2+1) → #phV184 캡처 click → phDex186(id): 같은 친구 자세히 보기가 열려 있으면 닫기만, 아니면 dexReg=sp.reg(탭 있을 때)·dexF all·dexQ '' → 도감이 열려 있으면 renderDex(openDex는 paused()면 안 열림) → 카드 .click(). 저장 그대로(사진 읽기만). __dbg.X186·phBy186·phBadges186·phStrip186·phDex186·phView186(감싼 phView184; __dbg.phView184는 v1.84 원래 함수) |
| 14507 | v1.87.0 (`tools/v1870.js`) | 도감 퀴즈: QZ187(max 5·need 4·rw 10·bonus 🪙30 ✨1), save.trk.qz {day,n,c,bonus,ok,all}(qzSave187은 답할 때만 만듦, 화면은 qzPeek187로 읽기만). qzPool187(잡은 친구 중 이름이 다른 것, 3종 미만이면 잠김), qzNew187(pic·fact·where, 최근 12종 반복 피함, 보기는 잡은 친구/REGIONS 이름만), qzMask187(이야기 속 이름·희귀 이름 ○○). renderDex 감싸 dexReg 'qz187'이면 renderQz187(지역 도감 한 번 그린 뒤 #dGrid 교체, body.qz187on이 거르기 줄 숨김), 탭 .qzT. #dGrid click(data-qz187 답·data-qz187n 다음·data-qz187p 연습), qzScroll187. openDex 감싸 새날이면 연습 끄기. 업적 quiz10·quiz50(A13 cat 0). goals1300 'quiz' → goGo1300 'dex:qz187' → openQz187. 안내 상자 .qzIntro는 IB1720.box(dsAudit1720). __dbg: QZ187, qzSave187, qzPool187, qzNew187, qzAnswer187, openQz187, qzMask187. 스모크 3부 '도감 퀴즈'(800×360·390×844). |
| 14648 | v1.88.0 (`tools/v1880.js`) | 퀴즈 복습: QZ188(max 8·p 0.4·revOnly·fact·force), save.trk.qz.miss(틀린 종 id, 최근 8)·rv(기억해 낸 수)는 qzAnswer187 감싸 답할 때만 씀(qzMissW188), 화면은 qzMiss188로 읽기만(잡은 친구 pool에 있는 것만). qzNew187 감싸 다시 도전 고르기(revOnly면 늘, 아니면 40%·바로 앞 문제와 다른 친구만): QZ187.recent를 그 친구만 빼고 채워 원래 함수가 그 친구를 고르게 한 뒤 되돌림, c.rev=1. qzCard187 감싸 .qzRev188 배지·결과 .qzRv188 한 줄(c.rem·c.keep). renderQz187 감싸 .qzDr188(점 줄)·다 푼 화면 .qzRb188(qzRevBox188: data-qz188f 그림 줄 → .qzRf188 이야기, data-qz188r 틀린 친구만 다시 풀기 = prac+revOnly). data-qz187p(연습 문제 풀기)는 캡처 단계에서 revOnly 끔, openDex 감싸 연습이 아니면 revOnly·fact 끔. 주의: __dbg.qzNew187·qzAnswer187은 v1.87 원래 함수(감싸기 전 복사) → 감싼 것은 __dbg.qzNew188, 점검용 __dbg.qzRev188()(다음 문제를 다시 도전으로). 스모크 6부 '퀴즈 복습'(800×360). |
| 14721 | v1.89.0 (`tools/v1890.js`) | 지역 퀴즈 도장: QZ189(n 3·rw 20·rwS 1·reg·k·c·recent·last), qzRegPool189(rid)=그 지역에서 잡은 이름 다른 친구, qzRegs189()=3종+ 지역, qzNew189는 pic·fact만(보기도 같은 지역, 다시 볼 친구면 40% 먼저·c.rev), c.reg189·prac true(오늘의 퀴즈 보상·횟수 안 건드림). qzNew187 감싸 지역 모드면 qzNew189(3문제 끝나면 null), qzAnswer187 감싸 k·c 세고 3/3이면 처음 한 번 save.trk.qz.st[rid]=1·🪙20 ✨1. qzCard187 감싸 라벨 '· 🗺️ 지역 n/3'(· 연습 뺌)·마지막 '🏅 결과 보기'. renderQz187 감싸 지역 모드면 #dGrid 전체를 .qzRi189 머리·.qzRdots189(◀ 그만하기 data-qz189b)·카드 또는 결과 .qzRd189(data-qz189a 다시 풀기)로 바꿈, 아니면 맨 아래 .qzRg189 도장 줄(data-qz189 지역 버튼). #dGrid 캡처 click(지역 시작·그만하기·마지막 결과 보기는 v1.87 다음 문제 처리보다 먼저). openDex·다른 탭 renderDex면 지역 모드 끔. 업적 qzst5, goals1300 'qzreg'(오늘의 퀴즈를 다 푼 뒤). __dbg.QZ189·qzRegs189·qzStart189·qzStop189·qzNew189. |
| 14823 | v1.90.0 (`tools/v1900.js`) | 사육장 친구 이름 짓기: NM190, renderPets 감싸 nmRows190(목록 .pr 줄에 button[data-nm190] ✏️, 이름 있으면 .nmN190 이름 + .nmS190 '종 n호', NM190.edit면 줄 뒤 .nmEd190: 추천 6개 data-nmpick190·🎲 data-nmre190·#nmI190 + data-nmok190(Enter)·data-nmx190·data-nmdel190), nmSet190(nmClean190 = 특수문자 빼고 safeText1250, 걸리면 거부, 6글자, 처음이면 p.nmd=1·save.trk.nm++), #pList 캡처 click(이름 있는 친구 놓아주기는 5초 안 두 번째 누름에 통과), popHeart 감싸 #nmTag190 💚 이름표, 업적 nm1·nm10, goals1300 'nm190'(go 'pets:nm'). __dbg.nmTap190·openPets. |
| 14945 | v1.91.0 (`tools/v1910.js`) | 새 친구 이름 바로 짓기: NB191(vis 7초·max 60초·cur{uid,kind c/b,shown}·skipC), #nb191 쪽지(✏️ 이름 지어 주기 / ✕, 아기는 .baby), setInterval 250 nbTick191(paused·cine·perfOn이면 숨고 시간 안 셈, 이름이 생기거나 그 친구 이름 칸이 열리면 끝), nbGo191(openPets → 그 종 탭 → nmOpen190), closeCatch 감싸(사육장에 넣었을 때 'c'), checkEggs 감싸(태어나면 'b', 여러 마리면 '외 n마리'), TUT.on이면 안 띄움, nmSug190 감싸 아기는 '꼬마…' 추천. __dbg.checkEggs191·closeCatch191·vvSp191. |
| 15027 | v1.92.0 (`tools/v1920.js`) | 이름 지은 친구 카드: PC192{uid,mode card/alb,n,err,last}, pcList192(이름 지은 친구, petLv·호감도 순), pcFrame192(Lv1~2 잎·3~4 은·5 금 테두리), pcNext192(다음 레벨까지 호감도), #pc192(#pets 안 fixed, 카드 .pcC192 / 모음 .pcA192 .pcM192[data-pcu192]), 버튼 data-pc192 prev·next·nm·tank·alb·x, Esc 닫기, 목록 .nmN190 누르면 카드, #pcAlb192 '🃏 친구 카드 n장'(#pList 앞), renderPets·renderPetsListOnly·closePets 감쌈, 업적 pc3·pc5, goals1300 'pc192'(go 'pets:card'). __dbg.PC192·pcOpen192·pcAlbum192·pcList192·pcClose192. |
| 15176 | v1.93.0 (`tools/v1930.js`) | 지역 도장 바로 가기: renderQz187 감싸(지역 퀴즈 중 아니고 도장 줄 .qzRg189에 버튼이 있을 때) 진행 점 줄 .qzDots 끝에 button.qzRj193[data-qz193] '🗺️ 도장 n/m ▾'(없으면 #dGrid 맨 앞 .qzRjw193 줄), #dGrid 캡처 click → qzJump193(qzScroll187('.qzRg189','start') + .pl193 반짝 1.8초, QJ193.n). 도장 줄에서 REG.id 버튼을 맨 앞으로 옮기고 .here193 '📍 지금 여기'. .qzDots flex-wrap, .qzRg189 scroll-margin-top(낮은 화면 var(--qzTop187)). 저장 읽기만. __dbg.QJ193·qzJump193. (v1.90~v1.92 블록은 ROADMAP 8장 참고) |
| 15220 | v1.94.0 (`tools/v1940.js`) | 오늘의 친구 부탁: fwToday194(저장된 오늘 부탁 save.trk.fw 또는 날짜 해시로 이름 지은 친구·종류 pat/feed/catch, 읽기만), fwProg194(행동 때만 fwWrite194·persist, 다 하면 알림·#bPet 점), fwGet194(affAdd 8·addCur 40,1·save.trk.fwN++). renderPets·renderPetsListOnly 감싸 .pstat 다음 #fw194 줄, #pets 캡처 pointerdown(FW194.tapT) + popHeart 감싸 탭만 셈, #bFeed click, qev 감싸 'catch', tvDrawActor 감싸 💭/🎁(FW194.cache 0.5초), goals1300·goGo1300 'pets:fw', 업적 fw10. __dbg.FW194·fwToday194·fwProg194·fwGet194·qev194·fwTapAt194. |
| 15344 | v1.95.0 (`tools/v1950.js`) | 사육장 한눈에: 시작 때 #tv·#pInfo·#pEgg·.pact를 #pm195(수조 | #pm195R)로 감쌈(id·처리기 그대로). pets135Fit 교체: pmWide195(창 안쪽 560px+·innerWidth≥innerHeight×0.75)면 #pets.pw195(CSS order로 수조를 탭 바로 아래로, #farm .fmb 가로), 수조 높이 = 남는 높이(125px+) 또는 170px, 폭 ≤ 감싼 폭-312. 좁으면 v1.35와 같은 계산. __dbg.pm195(). |
| 15404 | v1.96.0 (`tools/v1960.js`) | 친구 부탁 늘리기: FWK194에 photo(g1)·quiz(g2) 추가, fwKinds196(쓰다듬기·먹이·들판 + 쌍안경이면 photo + qzOpen187ok면 quiz), fwToday194 감싸 저장 안 된·force 아닌 오늘 부탁만 목록에서 다시 고름, qev('photo')·qzAnswer187 감싸 fwProg194, fwRow194 감싸 버튼 data-fw196 → fwGo196(closePets 후 binoOn134 / openQz187 다시 시도), goGo1300·goals1300 감쌈, fwGet194 감싸 save.trk.fwK, 업적 fwk5. __dbg.fwToday196·fwKinds196·goGo196(__dbg.fwToday194는 v1.94 원래 함수). |
| 15453 | v1.97.0 (`tools/v1970.js`) | 세로 폰 사육장: pets135Fit(v1.95)를 다시 감싸 pnOn197(창 안쪽 폭 < 560·innerHeight ≥ innerWidth×1.2)이면 #pets.pn197(pw195 끔, PM195.wide=false) + 수조 폭 min(폭, (창 높이 − 제목·진행·💭·탭 − #pm195R − 여백)×1.6), 최소 200·8px 흔들림 무시. 아니면 v1.95 함수 그대로. CSS order는 pw195와 같음. __dbg.pn197()(pm195 + pn·avail·lc·list). |
| 15506 | v1.98.0 (`tools/v1980.js`) | 함께 탐험: CMP198, cmpPet198(save.trk.cmp198.u → 이름 있는 친구), cmpSet198(누를 때만 저장), #cmp198(#tl 안 button.chip, #cWx 옆 위치 계산), cmpSay198/cmpLater198(paused면 미뤘다가), setInterval 500 cmpTick198(인사·지역·밤낮·cmpNear198: creatures 중 tier1290≥3·rare, camera project로 방향), startCine 감싸 마지막 잡은 이름, qev 'catch' 감싸 cmpCatch198(affAdd 1, 하루 10), pcCard192 감싸 .pcGo198 줄, document 캡처 click [data-cmp198], 업적 cmp30, goals1300/goGo1300 'pets:cmp'. __dbg.CMP198·cmpNear198·goGo198·goals198. |
| 15636 | v1.99.0 (`tools/v1990.js`) | 단짝과 함께 더: CMP199, cmpWish199(오늘 부탁이 같이 다니는 친구 것), cmpSay198 감싸 CMP199.note(부탁 n/g) 붙이기, fwProg194 감싸 note(사육장 닫혀 있을 때만), qev 'photo' 감싸 cmpPhoto199(PH184.pick·last, save.trk.cmp198.P, cmpAff199 하루 10 공유), cmpTap198 감싸 쓰다듬기 부탁, setInterval 500 cmpTick199(부탁 알려 주기 하루 한 번·B134.on&&isNight&&B180.n → cmpEye199 40초), cmpRow198 감싸 사진 수, 업적 cmpph10, body.bino134 #tl z-index 4. __dbg.CMP199·cmpWish199·cmpEye199·cmpP199. |
| 15696 | v1.100.0 (`tools/v11000.js`) | 세로 폰 수확 칸: FM1100{pn,open,n,tog,err}, updFarm 감싸 세로 폰(#pets.pn197)이고 친구가 있으면 #farm.fc1100(숫자 줄의 ' 모였어요' 빼기, em '가득 찼어요!' 다음 줄, 설명 small 숨김) · FM1100.open이면 .fo1100(펼침), pets135Fit 감싸 pn197이 바뀌면 updFarm 다시, document 캡처 click '#farm .fmt' → 펼침/접힘, closePets 감싸 접기. CSS는 pn197 안에서만(#farm 여백·.fmb 가로·버튼 48px, #pm195 아래 여백 4px). __dbg.fm1100(). |
| 15757 | v1.101.0 (`tools/v11010.js`) | 별똥별 소원: MET1101{on,t,dur,a0,e0,da,de,next,wishOk,wishUntil,factUntil,max 10,auto(!navigator.webdriver),n,vis,err}, metSky1101(isNight·nf≥0.7·!paused·inHome/digOn/uwOn/seaOn/bino134 아님), metScr1101(하늘 방향 → 카메라 투영 px, 뒤면 null), metSpawn1101(보이는 자리 14번 찾기, 없으면 3초 뒤), renderer.render 감싸 metDraw1101(#met1101 줄: 꼬리→머리 길이·각도, 페이드), setInterval 500 metTick1101(밤 시작 10~16초·그다음 45~80초, 버튼 6.5초·이야기 5.2초), #wish1101 버튼(body, z 6, pointer-events auto) → metWish1101(save.trk.wish1101 {d,n,N}, 하루 10번 addCur(30,1), MET_FACT1101 이야기, cmpLater198), 업적 wish10, goals1300 'wish1101'(go 'night1101' → toggleNight·player.pitch≥0.3·next≤6). __dbg.MET1101·metSpawn1101·metWish1101·metSky1101·goGo1101·goals1101. |
| 15878 | v1.102.0 (`tools/v11020.js`) | 별자리 모으기·유성우 밤: CON1102(5개 {id,nm,pts 90×52 좌표,ln 이을 선,f 이야기}), conNow1102(읽기만 {i,c,s,N,done}), conAdd1102(save.trk.con1102 {i,s,N}, 다 켜면 i+1·addCur(100,3)), conSvg1102/conBox1102(#wish1101 안 .con1102: SVG+라벨, .fact일 때만 보임), metWish1101 감싸 r.gave면 conAdd1102·r.con·r.fin(완성이면 .f에 별자리 이야기·factUntil 8초), SH1102{force,shownD,iv[12,20],n}, shToday1102(metN1101≥3·shHash1102(dstr())%3===0), setInterval 500 shTick1102(하늘 보이는 밤 첫 알림·next 4~7, next>20.5면 12~20), 업적 con5, goals1300 'con1102'(go 'night1101'). __dbg.CON1102·SH1102·conNow1102·conAdd1102·metWish1102(감싼 것; __dbg.metWish1101은 원래)·shToday1102·shTick1102·goals1102. |
| 16243 | v1.104.0 (`tools/v11040.js`) | 별자리 수첩: CN1104{opened,big,force,err}, cnState1104(읽기만: 별자리마다 st done/now/lock·lit, done·lit/total 27·wish·sh·all), cnShow1104(metN1101>0 또는 별 하나라도), cnTab1104(#dTabs [data-r=con1104]), renderDex 감싸 dexReg==='con1104'면 renderCon1104(지역 도감 한 번 그린 뒤 #dGrid를 .cnIntro+.cnG1104 카드 5장+.cnBig1104로, body.con1104on이 .dfl 숨김), #dGrid click(data-cn1104go → closeDex+goGo1300('night1101'), data-cn1104 카드 → CN1104.big 토글, data-cnx1104 닫기), openCon1104, conBox1102 감싸 완성이면 [data-cnopen1104] 버튼(document 캡처 click), goGo1300 'dex:con1104', goals1300 'cnbook1104'. __dbg.CN1104·cnState1104·openCon1104·goals1104·goGo1104·closeDex1104. |
| 16353 | v1.105.0 (`tools/v11050.js`) | 세로 폰 사육장 위쪽 얇게: PT1105{n,tq,th,err}, style#pt1105s(모두 `#pets.pn197` 아래만), fwRow194 감싸 ptWrapQ1105(small 안 첫 "…" 말을 span.fwQ1105로, 있으면 #fw194.q1105 제목 ▾), document 캡처 click(.fwT194 → #pets.fq1105, #pInfo .pmh → #pets.ph1105, 버튼은 무시) 뒤 pets135Fit, #pets class MutationObserver로 닫히면 fq/ph 제거. 저장 변경 없음. 디버그(window.__dbg 있을 때만): PT1105·ptWrapQ1105·pt1105() |
| 16414 | v1.105.1 (`tools/v11051.js`) | 사육장 닫기 정리: PX1051{n,clean,last,err}, petsClean1051(NM190 edit·draft·conf 비우기, #pList .nmEd190 제거, #nmTag190.on 끄기, #pc192.on이면 pcClose192, FM1100.open=false·#farm.fo1100 제거; 한 일 목록 반환), #pets class MutationObserver(on→off 순간만). ✕ #bPetX는 맨 처음 closePets에 바로 묶여 있어 closePets 감싸기(v1.90·v1.92·v1.100)가 안 돌던 것을 메움. 저장 안 건드림. __dbg.PX1051·petsClean1051 |
| 16438 | v1.106.0 (`tools/v11060.js`) | 달 모양 관찰: MN1106{k,wasN,nightId,rec,hold,force,noRec,err}, MOON1106(8칸 e·n·s), MOON_KEYS1106 [1,2,4,6,7]. moonPatch1106: sky.material 조각 셰이더의 달 한 줄(정규식 `float m=max(dot(d,moonDir),0.0);c+=…;`)을 모양 있는 원판(moonPh·moonOn·moonR 0.055, 달 기준 오른쪽·위 축, L=(sin a,0,-cos a), 그림 하늘 위에서도 그대로)으로 교체. moonReal1106(삭 2000-01-06 18:14 UTC 기준 8칸), moonBase1106(저장 k+1 또는 실제 달), moonShowK1106(WX 'moon'이면 4). setInterval 200 moonTick1106: isNight 시작마다 k+1·못 본 모양이면 3.2초 뒤 토스트, uniform 갱신, moonSkyOk1106(nf≥0.7·흐림 0.45 이하·집/땅/물속/바다 아님·새달 아님), #mn1106 이름표(달 아래), 가운데 0.075rad(쌍안경 fov×0.12) 안 1.2초(0.6초) → moonRecord1106(save.trk.moon1106 {k,s,N,d}, 처음 모양 addCur 20). A13 moon5. renderCon1104 감싸 .mnBox1106, cnShow1104 감싸 관찰 있으면 탭, #dGrid 캡처 click [data-mn1106go], goGo1300 'moon1106'(밤으로·moonAimAt1106), goals1300 'moon1106'(dexCount≥10). __dbg.isNight1106·moonPix1106(그린 순간 달 가운데 밝기·좌우). 스모크 11부. |
| 16580 | v1.107.0 (`tools/v11070.js`) | 단짝과 달 구경: CM1107{night,nightAt,said,rec,force,last,n}. setInterval 500 cmTick1107(cmpPet198·CMP198.shown·hi, isNight, MN1106.nightId마다 한 번, 밤 시작 4.5초 뒤·말풍선 없을 때, cmSkyOk1107; 이미 관찰한 밤이면 말 안 함) → cmMoonLine1107(MFACT1107 모양 설명, moonDir1107 = 카메라 수평 방향 vs MOON_DIR, 화면 안이면 '저기', 새달·흐림 0.45). moonRecord1106 감싸기: 원래 함수 전에 fwToday194를 봐 둔 w0.k==='moon'일 때만 fwProg194('moon')(첫 관찰로 생긴 부탁은 안 셈), 친구 있으면 한 밤 한 번 save.trk.cmp198.M++·cmpAff199·말풍선. FWK194.moon·FW194.n.moon·FWG196.moon·CWT199.moon, fwKinds196 감싸 moonN1106()>0이면 'moon', fwGo196 감싸 'moon' → moonGo1107(최대 3번 밤낮 바꾸기 500ms 간격: 밤·안 본 밤·새달 아님 될 때까지, moonAimAt1106), goals1300 감싸 btn '달 보기'. moonBox1106 감싸 첫 small에 .mnF1107(보름달까지 n밤·달 구경 n번), cmpRow198 감싸 '달 구경 n번', A13 cmpmoon3. __dbg.CM1107·cmMoonLine1107·fwKinds1107·fwGo1107·goals1107·cmpRow1107. 스모크 11부. |
| 16649 | v1.108.0 (`tools/v11080.js`) | 새달 밤 별똥별·달 관찰 탐험 미션: DM1108{iv[20,35],shownN,nightN,nightAt,fast,show,force,go,qev}. dmDark1108(isNight·moonShowK1106()===0·skyU.overc≤0.45), setInterval 500 dmTick1108(MET1101.next>35.5면 R(20,35), 밤마다 한 번 알림), cmMoonLine1107·moonBox1106(.mnD1108) 감싸기. QX1108{k:'moon',g:[1],rw 50/1,night} → QX182·QX182K·QD, moonRecord1106 감싸 recN 늘면 qev('moon'), qGoLbl182 '🌙 달 보기', qGo182 감싸 moon이면 #quest 닫고 moonGo1107. __dbg.DM1108·dmDark1108·dmTick1108·MET1108·cmMoonLine1108·moonBox1108·moonNextK1108·QX1108 |
| 16695 | v1.109.0 (`tools/v11090.js`) | 비 갠 뒤 무지개: RB1109{on,t0,dur,dbl,id,rec,hold,amp,noRec,n}. rbPatch1109(sky 조각 셰이더 gl_FragColor 앞 무지개 띠, uniform rbOn·rbR·rbW·rbR2·rbDb·rbC), setWx 감싸 비 → 맑음·구름(낮·quiet 아님)이면 rbStart1109, buildRegion 감싸 rbEnd1109, updWxChip 감싸 🌈. setInterval 200 rbTick1109(밝기 rbAmp1109 = game now 기준, 이름표·가장자리 안내, 바라보면 rbRecord1109), #cWx 캡처 click → rbAim1109, setInterval 500 rbFriendTick1109·rbRecord1109 감싸 친구(cmp198.RB·cmpAff199), A13 rbw3, goals1300 unshift 'rbw1109' → goGo1300 rbAim1109. __dbg.RB1109·rbStart1109·rbEnd1109·rbAim1109·rbScr1109·rbPix1109·rbTick1109·setWx1109·goals1109·goGo1109 |
| 16827 | v1.110.0 (`tools/v11100.js`) | 비 온 뒤 물웅덩이 첨벙: PD1110{list,wet,max 8,nextT,rainId,said,fsaid,noAuto,n}. updFx 감싸 pdFrame1110(웅덩이 크기 s = min(g, 마름 정도), 들어감 판정 p.in·p.cd, 첨벙 pdSplash1110 → save.trk.pdl1110 {d,n,N,b}), pdTry1110/pdSpotOk1110/pdMake1110(땅 따라 굽힌 판 + pdMat1110 onBeforeCompile, customProgramCacheKey 'pd1110'), buildRegion 감싸 pdClear1110. setInterval 700 pdFriendTick1110, 첫 첨벙 친구 pdFriendSplash1110(cmp198.PD·cmpAff199), A13 pdl30, goals1300 'pdl1110'(무지개 다음) → goGo1300 pdAim1110. __dbg.PD1110·pdTry1110·pdClear1110·pdFrame1110·pdN1110·pdToday1110·pdNear1110·pdAim1110·goals1110·goGo1110·pdFriend1110·camY1110 |
| 16947 | v1.111.0 (`tools/v11110.js`) | 비 오는 날 물웅덩이 개구리 손님: PF1111{list,next,rainId,toastRain,sayRain,pend,force,n}. setInterval 500 pfTick1111(손님 만들기·첨벙·돌아가기), pfCands1111/pfPickPuddle1111/pfSpawn1111(c.pd1111), startCine 감싸 pfCatch1111 → save.trk.pdf1111 {d,n,N,b} 🪙20 ✨1, goals1300 pf1111 → pfAim1111, 업적 pdf5. __dbg.PF1111·pfSpawn1111·pfAlive1111·pfCands1111·goals1111·goGo1111 |
| 17027 | v1.112.0 (`tools/v11120.js`) | 비 갠 뒤 숲속 버섯 관찰: MS1112{list,pend,wave,rainDur,fast,noAuto,n}, MSK1112 6종, updFx 감싸 msFrame1112(비 그침 감지·자라기·시듦·관찰·포자), msSpawn1112(나무 밑/풀밭)·msMake1112, msObserve1112 → save.trk.msh1112 {k,N,d,n,b}, setInterval 200 msLabel1112(#ms1112), 900 msFriendTick1112, goals1300 msh1112 → msAim1112, 업적 msh6, buildRegion 감싸 msClear1112 |
| 17189 | v1.113.0 (`tools/v11130.js`) | 버섯 노트: MN1113{opened,big,force,err,n}, msObserve1112 감싸 save.trk.msh1112.f(처음 본 날), mnState1113(읽기만), mnTab1113(#dTabs data-r=msh1113), mnSvg1113(종류별 SVG·못 본 버섯 그림자), renderDex 감싸 renderMn1113(.mnIntro·.mnG1113 카드·.mnBig1113 크게 보기), #dGrid click data-mn1113/mnx1113/mn1113go, goGo1300 'dex:msh1113' → openMn1113, goals1300 msbook1113 |
| 17314 | 메인 루프 | `loop()`: 입력 → 생물 → `applyTime()` → 렌더 |

## 3. 감싼 함수(wrapper) 체인

`const _xx=fn; fn=function(){ _xx(); ... }` 형태로 뒤 버전이 앞 함수를 감싸요. **새 기능은 가장 바깥에 한 겹 더 감싸는 게 기본**이고, 안쪽 함수를 직접 고치면 뒤 버전들이 기대하는 순서가 깨질 수 있어요. 자주 쓰는 체인(안쪽 → 바깥쪽):

| 함수 | 체인 | 언제 불리나 |
|-|-|-|
| `buildRegion(id, arrive)` | `_buildRegion0 > _br1 > _br16 > _br17 > _br19 > _br110 > _br111 > _br112 > _br113 > _br114 > _br116` | 지역·숨은 구역 들어갈 때 (구역 이동도 이것) |
| `applyTime()` | `_applyTime0 > _at16 > _at111 > _at116` | 매 프레임 (낮·밤 빛, 집 안 빛) |
| `uxFrame` | `_uxFrame0 > _ux16 > _ux19 > _ux110 > _ux111 > _ux112 > _ux113 > _uxFrame1160` | 매 프레임 UI |
| `updCreature` | `_upd15 > _uc17 > _uc18 > _uc110c > _uc111` | 생물마다 매 프레임 |
| `updContext` | `_uc15 > _ux111c > _uc112 > _uc113` | 상황 버튼(잠수·땅 파기 등) |
| `ecoMul` | `_eco15 > _eco19 > _eco110 > _eco111` | 출현 배수 |
| `heightAt(x,z)` | `_ha111 > _h113` | 땅 높이 (집 안이면 바닥 높이, 깊은 웅덩이는 파임) |
| `doAction` | `_da111 > _da112 > _da113` | 잡기 버튼 |
| `renderDex` | `_rd110 > _rd111 > _rd112 > _rd113` | 도감 탭(이상·집 안·땅속·물속) |
| `drawMini` | `_dm19 > _dm110 > _dm112 > _dm113` | 미니맵 |
| `openCatch`/`closeCatch` | `_openCatch0 > _openCatch1 > _openCatch13 > … > _oc1230` / `_closeCatch0 > _closeCatch1 > _cc110` | 잡았다 화면 |
| `npcFrame(dt)` | `_nf116` | NPC 매 프레임 |

전체 목록은 아래 명령으로 다시 뽑을 수 있어요.

```
node -e "const s=require('fs').readFileSync('www/index.html','utf8');const W={};const re=/const (_\w+)=(\w+);\s*\2=function/g;let m;while((m=re.exec(s)))(W[m[2]]=W[m[2]]||[]).push(m[1]);for(const k in W)console.log(k+': '+W[k].join(' > '))"
```

## 4. 저장

| 항목 | 내용 |
|-|-|
| 저장 키 | `SAVE_KEY = saveKeyOf(PROF.cur)` (프로필마다 따로). 프로필 목록 `PROF_KEY`, 설정 `UXS_KEY`, 친구 방 `ROOM_KEY`, 보호자 확인·온라인 기능 `GUARD_KEY`=`summer-catch-guard`(기기 전체, v1.25: `{on,gf,t}`, 꺼지면 `FeedStore.online`·`lbSync`·`giftCheck`가 서버로 안 보냄), 되돌리기 `UNDO_KEY`(7일), 기기 id `DEV_KEY`, 기기 안 자동 백업 `summer-catch-bak:<SAVE_KEY>`(최근 3개+최고 기록 1개, v1.17), 놀이 통계 `summer-catch-stats`·보정 판 수 `summer-catch-bal`(v1.29, 기기 전체·게임 기록 아님), 망가진 기록 보관 `<SAVE_KEY>:broken:<시각>`(최근 2개). 저장 불러오기는 `loadSaveSafe()`(저장 부분 코어에 있음: 예전 이전 코드가 덮어쓰기 전에 돌아야 함) |
| 저장 함수 | `persist()` = `localStorage.setItem(SAVE_KEY, JSON.stringify(save))` |
| 버전 | `const SAVE_V14 = 13` (v1.4에서 만든 이름이라 '14'가 붙어 있어요) |
| 이전 규칙 | 버전 블록마다 `if((save.v||0) < N){ 빠진 칸만 채우기; save.v=N; }`. 기존 값은 절대 지우거나 덮지 않아요 |
| 테스트 | `test/fixtures/save-v<N>.json` → 스모크가 최신으로 이전한 뒤 코인·도감·사육장 수가 같은지 확인 |

| 저장 버전 | 들어온 버전 | 더한 것 |
|-|-|-|
| v3 | v1.2.0 | 코어 루프(재화·장비 등) |
| v4 | v1.3.0 | 사육장 육성 등 |
| v5 | v1.4.0 | 백업·불러오기 무렵 (칸은 해당 블록의 이전 코드 참고) |
| v6 | v1.7.0 | 탈것 |
| v7 | v1.9.0 | 숨은 구역·감지 지도 |
| v8 | v1.10.0 | 이상 도감·이상 생물 사육 |
| v9 | v1.11.0 | 집 (`save.home`) |
| v10 | v1.12.0 | 땅 파기 (`save.dig`) |
| v11 | v1.13.0 | 잠수 |
| v12 | v1.26.0 | 진짜 계절 친구 (`save.ssn` = {k, got, c, st, seen}) |
| v13 | v1.27.0 | 탐험 기록 (`save.trk` = {n, sp}) |

저장 구조를 바꿀 때: 채우기만 하는 이전 코드 + `SAVE_V14` 1 올리기 + `node test/make-fixtures.mjs <이전 커밋> <입력> test/fixtures/save-v<이전>.json`.

## 5. 디버그 훅 (`?debug` 일 때 `window.__dbg`)

| 묶음 | 이름 |
|-|-|
| 기본 | `player`(x·z·yaw·pitch), `camera`, `scene`, `world`, `renderer`, `save`, `persist`, `reg()`, `SPI`(종 정보), `heightAt`, `isWater`, `WATER_Y` |
| 시간·날씨 | `nf`(밤 정도), `setNight(0/1)`, `WX`(rk 비·fk 안개·ck 구름), `setWx(id, quiet)` |
| 이동 | `travel`, `zoneGo`, `zoneLoad(reg, key)`, `ZONES19`, `rideToggle` |
| 이상 공간 | `ANOM`, `RIFT`, `riftOpen`, `anomEnter`, `anomExit` |
| 집·NPC | `HOME`, `HOMES`, `homeEnter`, `homeLeave`, `NPC`, `NPCS`, `npcRefresh`, `npcTalk` |
| 땅·물 | `UND`, `digStart`, `digNear`, `stones`, `stoneResult`, `DP`, `SW`, `boatDive`, `swUnder` |
| 측정·문제 | `PERF`, `perfRun`, `perfStats`, `texTrim`, `BUG115`, `bugOpen`, `bugText` |
| v1.16 | `V116`(하늘 패치 여부·옮긴 그림 수), `sprDedupe116`, `win116`, `artSprites` |
| v1.16.0 | `V1160`(토스트 모음·도우미 횟수), `FH`(첫 친구 도우미, `FH.delay` 초), `TQ1160`, `fhPick`, `wxPick` |
| v1.18.0 | `UX118`(글자 크기 `fs` 0~2·쉬는 시간 `rest`분·오늘 논 시간, localStorage `sc_ux118`), `V118`(이어서 논 초 `sess`·알림 횟수), `fsApply118(true)`, `restShow118()` |

헤드리스 테스트 팁: 출석 보상 창(`#att`)이 열려 있으면 게임이 멈춰요(`#bAtt` 클릭). 백그라운드 탭·swiftshader는 프레임이 느려 게임 시간도 느리게 가요.

## 6. 자주 하는 작업 위치

| 하고 싶은 일 | 볼 곳 |
|-|-|
| 새 지역 소품·풀 배치 | 924 AI 그림 환경(`artSprite`) + 3751 맵 소품 |
| 날씨에 반응하는 빛 | `applyTime` 체인 바깥에 한 겹 (v1.16 `win116` 참고) |
| 새 생물 종 | 1724 생물 데이터(`SPECIES`) + `www/art/<지역>/` 그림. id가 기존과 겹치지 않게 |
| 새 도감 탭 | `renderDex` 체인 바깥에 한 겹 |
| 버튼·HUD | `uxFrame`·`updContext` 체인, CSS는 파일 앞쪽 `<style>` |
| 셰이더 수정 | v1.6이 하늘·물 셰이더를 다시 쓰므로 런타임에 `material.fragmentShader` 문자열을 바꾸고 `needsUpdate=true` (v1.16 `pan116Patch` 참고) |
