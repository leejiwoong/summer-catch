// 밸런스 점검(v1.29, ROADMAP C3): 게임을 헤드리스로 켜서 실제 친구 데이터(등급·마릿수·시간대)를 읽고,
// 새 플레이어(행운 1배·맑은 낮) 기준으로 '처음 만나기까지 기다림'을 지역·등급별로 계산해 docs/BALANCE.md를 다시 써요.
// 사용: cd test && node balance.mjs  (약 1분)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, newPage, bootWith } from './lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const { srv, url } = await serve(path.join(ROOT, 'www'));
const br = await launch();
const { page } = await newPage(br, url);
await bootWith(page, url, {});
const data = await page.evaluate(() => {
  const d = window.__dbg, regs = ['korea', 'jungle', 'desert', 'savanna', 'outback', 'rockies', 'arctic', 'galapagos', 'madagascar', 'borneo', 'mudflat', 'mongolia', 'jeju', 'glades', 'sichuan', 'alps', 'india', 'costarica', 'congo', 'hawaii', 'patagonia', 'newzealand', 'komodo', 'hokkaido'];
  const ex = (p, a) => d.bal1290Expect(p, a);
  const out = { a: d.BAL1290.a, cap: d.BAL1290.cap, minTier: d.BAL1290.minTier, regs: [] };
  for (const r of regs) {
    const list = d.SPECIES.filter(s => s.reg === r && s.mode !== 'stone');
    const sp = list.map(s => {
      const w = d.TIERS[s.tier || 1].w, tgt = s.keepN ? s.n : s.n * Math.min(1, w), fr = tgt - Math.floor(tgt);
      const on = !s.keepN && (s.tier || 1) >= d.BAL1290.minTier && fr > 0;
      const before = fr > 0 && tgt < 1 ? ex(fr, 0) : null, after = before ? (on ? ex(fr) : before) : null;
      return { id: s.id, name: s.name, tier: s.tier || 1, time: s.time, n: s.n, p: +fr.toFixed(3), before, after };
    });
    out.regs.push({ id: r, sp });
  }
  out.pick = d.pickReport1350 ? d.pickReport1350({ runs: 2000 }) : null;
  out.pk = d.PICK1350 ? { a: d.PICK1350.a, capM: d.PICK1350.capM, minTier: d.PICK1350.minTier } : null;
  return out;
});
await br.close(); srv.close();
data.ver = 'v' + JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

const RN = { korea: '한국 시골', jungle: '아마존', desert: '사막', savanna: '사바나', outback: '아웃백', rockies: '로키 산맥', arctic: '북극 툰드라', galapagos: '갈라파고스', madagascar: '마다가스카르', borneo: '보르네오', mudflat: '서해 갯벌', mongolia: '몽골 초원', jeju: '제주도', glades: '에버글레이즈 습지', sichuan: '쓰촨 대나무 숲', alps: '스위스 알프스', india: '인도 정글', costarica: '코스타리카 구름숲', congo: '콩고 열대우림', hawaii: '하와이 화산섬', patagonia: '파타고니아', newzealand: '뉴질랜드', komodo: '코모도 섬', hokkaido: '홋카이도' };
const TN = ['', '흔함', '보통', '희귀', '아주 희귀', '전설'];
const TM = { day: '낮', night: '밤', any: '낮·밤' };
const f = e => e ? `${e.mean} / ${e.p90}` : '바로';
let md = `# 밸런스 점검 (출현)\n\n> \`test/balance.mjs\`가 게임 데이터에서 자동으로 만든 표예요. 마지막 생성: ${data.ver}\n>\n`;
md += `> 기준: 새 플레이어(행운 1배, 장비·버프 없음, 맑은 낮 기준 날씨 배수 1). 친구마다 30초에 한 번 '나올지' 판을 돌려요. 기다림은 **그 친구가 나오는 시간대에 그 지역에서 놀 때**의 분이에요. "평균 / 운 나쁜 10%"로 적어요.\n\n`;
md += `## 1. 바꾼 것 (v1.29.0)\n\n- 오래 못 만난 친구 보정: ★${data.minTier} 이상 친구가 판에서 못 나오면 다음 판 확률이 처음 확률의 ${Math.round(data.a * 100)}%씩 올라가요(최대 ${Math.round(data.cap * 100)}%). 나타나면 처음으로 돌아가요. 기다린 판 수는 기기에만 둬요.\n- ★1~3은 그대로예요.\n\n`;
md += `## 2. 등급별 처음 만나기까지 (분, 평균 / 운 나쁜 10%)\n\n| 지역 | 등급 | 친구 수 | 바꾸기 전 | 바꾼 뒤 |\n|:-:|:-:|-:|-:|-:|\n`;
for (const r of data.regs) for (let t = 1; t <= 5; t++) {
  const s = r.sp.filter(x => x.tier === t); if (!s.length) continue;
  const worst = k => s.reduce((m, x) => (x[k] && (!m || x[k].mean > m.mean)) ? x[k] : m, null);
  md += `| ${RN[r.id]} | ${'★'.repeat(t)} ${TN[t]} | ${s.length} | ${f(worst('before'))} | ${f(worst('after'))} |\n`;
}
md += `\n(등급 안에서 가장 오래 걸리는 친구 기준. '바로' = 처음 켜자마자 나와 있음)\n\n## 3. 아주 희귀·전설 친구\n\n| 지역 | 친구 | 등급 | 시간 | 30초 판 확률 | 바꾸기 전 | 바꾼 뒤 |\n|:-:|:-:|:-:|:-:|-:|-:|-:|\n`;
for (const r of data.regs) for (const x of r.sp.filter(x => x.tier >= 4).sort((a, b) => b.tier - a.tier)) md += `| ${RN[r.id]} | ${x.name} | ${'★'.repeat(x.tier)} | ${TM[x.time] || x.time} | ${Math.round(x.p * 1000) / 10}% | ${f(x.before)} | ${f(x.after)} |\n`;
if (data.pick && data.pick.length) {
  const KN = { stone: '🪨 돌 들추기', dig: '⛏️ 땅 파기', deep: '🤿 잠수' };
  const KU = { stone: '번 들추기', dig: '번 파기', deep: '마리 나타남' };
  const FL = f => [f.includes('n') ? '밤에 더' : '', f.includes('r') ? '비 오면 더' : ''].filter(Boolean).join('·');
  const g = e => e ? `${e.mean} / ${e.p90}` : '-';
  const pk = data.pk;
  md += `\n## 4. 돌 들추기·땅 파기·잠수 (뽑기 표, v1.35.0)\n\n`;
  md += `돌을 들추거나 흙 둔덕을 파거나 깊은 물에 친구가 나타날 때마다 지역 표에서 하나를 뽑아요(표에는 '꽝'·보물도 있어요). `;
  md += `아래는 **처음 만나기까지 몇 번** 들추고·파고·물속 친구가 나타나야 하는지예요(2,000번 흉내, "평균 / 운 나쁜 10%"). `;
  md += `기준: 행운 1배, 맑은 낮, 모종삽(깊이 사는 땅속 친구는 맨손으로는 못 만나요). 숨은 구역 반짝이는 둔덕의 황금두더지·이상 공간 수정두더지와 비밀 웅덩이는 따로 정해져 있어서 빼요.\n\n`;
  if (pk) md += `바꾼 것(v1.35.0): 뽑기 표의 ★${pk.minTier} 이상 친구가 안 나오면 다음 뽑기에서 그 친구 몫이 ${Math.round(pk.a * 100)}%씩 커져요(최대 ${pk.capM}배). 나오면 처음으로 돌아가요. ★1~2와 꽝·보물 몫은 그대로예요.\n\n`;
  md += `| 장소 | 지역 | 친구 | 등급 | 한 번에 | 조건 | 바꾸기 전 | 바꾼 뒤 |\n|:-:|:-:|:-:|:-:|-:|:-:|-:|-:|\n`;
  for (const k of ['stone', 'dig', 'deep']) for (const r of Object.keys(RN)) for (const x of data.pick.filter(x => x.kind === k && x.reg === r).sort((a, b) => b.tier - a.tier || a.p - b.p))
    md += `| ${KN[k]} | ${RN[r]} | ${x.name}${x.deep ? ' (깊이)' : ''} | ${'★'.repeat(x.tier)} | ${x.p}% | ${FL(x.flag) || '-'} | ${g(x.before)} ${KU[k]} | ${g(x.after)} |\n`;
  const worst = data.pick.filter(x => x.tier >= 3).sort((a, b) => b.before.mean - a.before.mean).slice(0, 3);
  md += `\n가장 오래 걸리던 친구: ${worst.map(x => `${RN[x.reg]} ${x.name}(${KN[x.kind].slice(3)}) ${x.before.mean} → ${x.after.mean}번, 운 나쁜 10% ${x.before.p90} → ${x.after.p90}번`).join(' / ')}\n`;
}
md += `\n## 5. 다음 단계\n\n- 설정 → 📈 놀이 통계(기기 안 통계: 나타난·잡은 친구, 노린 횟수 → 잡음, 코인 들어옴/씀)를 폰에서 받아 포획률·코인 흐름을 조정해요(C3 2단계).\n- 행운(자연 점수·황금 장비·버프)이 오르면 기다림은 더 짧아져요. 이 표는 가장 느린 경우(새 플레이어)예요.\n- 집 안 친구는 집에 들어갈 때마다 한 번 정해져요(불나방 50~60%·농발거미 30~55%).\n`;
fs.writeFileSync(path.join(ROOT, 'docs', 'BALANCE.md'), md);
console.log(md);
