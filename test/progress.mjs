// 진행 곡선 점검(v1.30, ROADMAP C1): 게임을 헤드리스로 켜서 실제 데이터(장비·강화·탈것·미션·업적·친구 수)를 읽고,
// '보통 아이' 놀이 모델로 처음 1시간·1주·1달 동안 무엇을 얻는지 흉내 내(몬테카를로) docs/PROGRESSION.md를 다시 써요.
// 사용: cd test && node progress.mjs [--runs=300]  (약 1분)
// 모델 숫자(분당 포획 수·하루 놀이 시간)는 폰 놀이 통계(설정 → 📈)를 받으면 바꿔요.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, newPage, bootWith } from './lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : null; };
const RUNS = +(arg('runs') || 300);
const OUT = arg('out') || path.join(ROOT, 'docs', 'PROGRESSION.md');

const { srv, url } = await serve(path.join(ROOT, 'www'));
const br = await launch();
const { page } = await newPage(br, url);
await bootWith(page, url, {});
const D = await page.evaluate(() => window.__dbg.prog1300());
// v1.34 쌍안경: __dbg.prog1300은 v1.30 때 함수를 그대로 들고 있어서 쌍안경 값은 따로 읽어요
if (!D.bino) D.bino = await page.evaluate(() => window.__dbg.BINO134 ? window.__dbg.BINO134.slice(1).map(b => ({ n: b.n, c: b.c, s: b.s || 0 })) : []);
const G = await page.evaluate(() => window.__dbg.goal1300 ? window.__dbg.goal1300.defs() : null);
// v1.171 경제 재설계: 지역 잠금 값·먹이 비용·사육장 넓히기·보상 숫자는 게임에서 그대로 읽어요
const E = await page.evaluate(() => window.__dbg.eco1171 ? window.__dbg.eco1171() : null);
if (!E) throw new Error('eco1171 없음 (v1.171 블록이 없어요)');
await br.close(); srv.close();
const VER = 'v' + JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

/* ---------- 놀이 모델 ---------- */
const M = {
  cpm: 1.5,          // 놀이 중 분당 포획(걷기·창 보기 포함 평균). 폰 통계로 바꿀 값
  combo: 1.08,       // 콤보 평균 배수(v1.171: 한 번에 +0.1 · 최대 1.5. 예전 +0.25 · 최대 2.5일 때는 1.2)
  saveAt: 0.8,       // 열린 지역 도감을 이만큼 채우면 다음 지역을 열려고 코인을 모아요(v1.171)
  saveMax: 300,      // 모으는 동안에도 이 값 이하의 싼 것은 사요
  feeds: 2,          // 하루 먹이 주기 횟수(사육장에 친구가 있을 때, 1회 값은 게임에서 읽어요)
  day1: 60,          // 첫날 놀이(분)
  daily: 30,         // 둘째 날부터 하루 놀이(분)
  days: 60,          // 흉내 낼 날 수
  night: 0.4,        // 밤에 노는 비율
  missDone: 0.8,     // 일일 미션 3개 중 끝내는 비율
  pets: 0.25,        // 잡은 친구 중 사육장에 넣는 비율(최대 칸까지)
  newP: 0.15,        // 늘 보이는 못 만난 친구를 1분 안에 잡을 확률(노려서)
  newCap: 1,         // 1분에 새 친구 최대
  rareCatch: 0.5,    // 가끔 나타나는 친구가 나타났을 때 잡을 확률
  boost: 1.94,       // v1.29 오래 못 만난 친구 보정(★4~5, 평균 기다림 25→12.9분)
};
const REGS = E.regs.filter(r => D.sp.some(s => s.reg === r.id)).map(r => r.id);
const RN = {}; for (const r of E.regs) RN[r.id] = r.n;
const RC = {}; for (const r of E.regs) RC[r.id] = r.c;
const FREE = REGS.filter(r => !RC[r]);
/* 경제 숫자 묶음: NEW = 지금 게임(v1.171), OLD = 재설계 전(v1.170) 값. OLD는 '하루 코인이 얼마나 줄었나' 비교에만 써요 */
const NEW = { nm: 'v1.171', coinT: D.coinT, combo: M.combo, dex5: E.dex5, dust: t => t * E.firstDust.k + (t >= 5 ? E.firstDust.leg : 0), bonus: E.bonus, petRate: E.petRate1, farmCapH: D.farmCapH, feed: E.feed, lock: true };
const OLD = { nm: 'v1.170', coinT: [0, 5, 10, 22, 45, 120], combo: 1.2, dex5: { c: 50, s: 5 }, dust: t => t * 2 + (t >= 5 ? 5 : 0), bonus: { c: 100, s: 5 }, petRate: 3, farmCapH: 8, feed: 0, lock: false,
  qdC: 59, qdS: 0.5, weekC: 1400, weekS: 55, att: [{ c: 50 }, {}, { c: 100 }, { s: 5 }, {}, { c: 200 }, { c: 300, s: 15 }], ach: E.achOld };
const W = t => (D.tiers[t] && D.tiers[t].w) || 1;
const pop = s => { const n = s.n > 0 ? s.n : 1; /* 돌 밑 친구(마릿수 없음)는 돌 들추기로 1마리 몫 */ return s.keepN ? n : n * Math.min(1, W(s.tier)); };
const SPR = {}; for (const r of REGS) SPR[r] = D.sp.filter(s => s.reg === r);
const avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const mean = (a, f) => avg(a.map(f));

/* 일일 미션 평균 보상 */
const qdC = mean(D.qd, q => q.rw.c || 0), qdS = mean(D.qd, q => q.rw.s || 0);
const weekC = D.qw.reduce((a, q) => a + (q.rw.c || 0), 0), weekS = D.qw.reduce((a, q) => a + (q.rw.s || 0), 0);
const attC = D.att.reduce((a, r) => a + (r.c || 0), 0), attS = D.att.reduce((a, r) => a + (r.s || 0), 0);

/* 살 수 있는 것(영구) */
const BUY = [];
for (const t of Object.keys(D.gear)) for (const g of D.gear[t]) if (g.c) BUY.push({ k: 'gear', n: g.n, c: g.c, s: g.s || 0 });
for (const u of D.ups) u.cost.forEach((c, l) => BUY.push({ k: 'up', n: `${u.n} Lv.${l + 1}`, c: c.c, s: c.s || 0 }));
D.det19.forEach((d, i) => { if (i && d.c) BUY.push({ k: 'det', n: `감지 지도 Lv.${i}`, c: d.c, s: d.s || 0 }); });
for (const v of D.veh) { BUY.push({ k: 'veh', n: v.n, c: v.c, s: v.s }); v.up.forEach((c, l) => { BUY.push({ k: 'vup', n: `${v.n} 속도 Lv.${l + 1}`, c, s: 0 }); BUY.push({ k: 'vup', n: `${v.n} 조용히 Lv.${l + 1}`, c, s: 0 }); }); }
D.shovel.forEach((s, i) => { if (i) BUY.push({ k: 'dig', n: s.n, c: s.c || 0, s: s.s || 0 }); });
for (const r of REGS) if (RC[r]) BUY.push({ k: 'reg', n: '지역 열기: ' + RN[r], c: RC[r], s: 0, reg: r }); // v1.171 지역 잠금
for (let i = 0; i < E.petMax; i++) BUY.push({ k: 'pet', n: `사육장 넓히기 ${i + 1}`, c: E.petStepC * (i + 1), s: 0 }); // v1.171 사육장 넓히기
for (const f of D.furn) BUY.push({ k: 'furn', n: f.n, c: f.cost, s: 0 });
(D.bino || []).forEach(b => BUY.push({ k: 'gear', n: b.n, c: b.c, s: b.s || 0 })); // v1.34 쌍안경
BUY.sort((a, b) => a.c - b.c);
const BUY_C = BUY.reduce((a, b) => a + b.c, 0), BUY_S = BUY.reduce((a, b) => a + b.s, 0);
const KN = { gear: '장비', up: '강화', det: '감지 지도', veh: '탈것', vup: '탈것 강화', dig: '삽', furn: '가구', reg: '지역 열기', pet: '사육장 넓히기' };

/* 업적: 무엇으로 세는지 */
const achKind = a => /^dex\d|^dexall/.test(a.id) ? 'dex' : /^r[ha]_/.test(a.id) ? 'reg:' + a.id.slice(3) : /^catch\d/.test(a.id) ? 'catch' : /^coin\d/.test(a.id) ? 'coin' : /^daily\d/.test(a.id) ? 'daily' : /^att7/.test(a.id) ? 'att' : /^leg1/.test(a.id) ? 'leg' : /^tier3\d/.test(a.id) ? 'tier3' : /^night\d/.test(a.id) ? 'night' : /^trav/.test(a.id) ? 'trav' : /^gear\d/.test(a.id) ? 'gearN' : /^up\d/.test(a.id) ? 'upN' : /^furn\d/.test(a.id) ? 'furnN' : 'other';

/* ---------- 몬테카를로 ---------- */
/* 1분 동안 잡는 친구: 못 만난 친구는 '나타나면 노려서 잡기', 나머지 포획은 보이는 마릿수 비율로 */
const tOk = (s, night) => !s.time || s.time === 'any' || (night ? s.time === 'night' : s.time !== 'night');
function minute(r, list, dex) {
  const got = [];
  for (const s of list) {
    if (dex[s.id] || got.length >= M.newCap) continue;
    const t = pop(s);
    const p = t >= 1 ? M.newP : (1 - Math.pow(1 - Math.min(0.6, t * (s.tier >= 4 ? M.boost : 1)), 2)) * M.rareCatch;
    if (r() < p) got.push(s);
  }
  const k = Math.max(0, poisson(r, M.cpm) - got.length), known = list.filter(x => dex[x.id] && !got.includes(x)), tot = known.reduce((a, x) => a + pop(x), 0);
  for (let i = 0; i < k && tot > 0; i++) { let u = r() * tot, s = known[known.length - 1]; for (const x of known) { if ((u -= pop(x)) <= 0) { s = x; break; } } got.push(s); }
  return got;
}

function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function poisson(r, lam) { let L = Math.exp(-lam), k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
function simulate(seed, EC = NEW) {
  const r = rnd(seed), dex = {}, shiny = {}, st = { catch: 0, coin: 0, coinAll: 0, dust: 0, daily: 0, tier3: 0, night: 0, att: 0, leg: 0 }, bought = new Set(), achGot = new Set();
  const open = new Set(EC.lock ? FREE : REGS), src = { catch: 0, dex5: 0, miss: 0, att: 0, week: 0, farm: 0, ach: 0, feed: 0 }, regDays = [];
  const _qdC = EC.qdC ?? qdC, _qdS = EC.qdS ?? qdS, _weekC = EC.weekC ?? weekC, _weekS = EC.weekS ?? weekS, _att = EC.att || D.att, achRw = a => EC.ach ? (EC.ach[a.id] || a.rw) : a.rw;
  const days = [];
  let pets = 0, gearN = 0, upN = 0, furnN = 0;
  const regCount = rg => SPR[rg].filter(s => dex[s.id]).length;
  for (let d = 1; d <= M.days; d++) {
    const mins = d === 1 ? M.day1 : M.daily, ev = { d, newSp: 0, ach: 0, buy: 0, coinStart: st.coin, items: [], all0: st.coinAll };
    /* 어디서 놀까: 첫날은 한국, 그 뒤엔 아직 못 만난 친구가 가장 많은 지역(같으면 한국 먼저) */
    let rg = 'korea';
    if (d > 1) { let best = -1; for (const g of REGS) { if (!open.has(g)) continue; const left = SPR[g].filter(s => !dex[s.id]).reduce((a, s) => a + 1, 0); if (left > best) { best = left; rg = g; } } }
    for (let m = 0; m < mins; m++) {
      const night = r() < M.night;
      const list = SPR[rg].filter(s => tOk(s, night));
      for (const s of minute(r, list, dex)) {
        if (s.rareP && !shiny[s.id] && r() < s.rareP) shiny[s.id] = d;
        st.catch++; if (night) st.night++; if (s.tier >= 3) st.tier3++;
        let c = EC.coinT[s.tier] * EC.combo, ds = 0; src.catch += c;
        if (!dex[s.id]) { dex[s.id] = d; ev.newSp++; ds += EC.dust(s.tier); if (s.tier >= 5) st.leg++; const n = Object.keys(dex).length; if (n % 5 === 0) { c += EC.dex5.c; ds += EC.dex5.s; src.dex5 += EC.dex5.c; } if (pets < 80 && r() < 0.6) pets++; }
        else if (pets < 80 && r() < M.pets * 0.2) pets++;
        st.coin += c; st.coinAll += c; st.dust += ds;
      }
    }
    /* 미션·출석·주간·수확 */
    const md = Math.round(3 * M.missDone), mc = md * _qdC + (md === 3 ? EC.bonus.c : 0); st.coin += mc; st.coinAll += mc; src.miss += mc; st.dust += md * _qdS + (md === 3 ? EC.bonus.s : 0); st.daily += md;
    const ar = _att[(d - 1) % 7]; st.coin += ar.c || 0; st.coinAll += ar.c || 0; src.att += ar.c || 0; st.dust += ar.s || 0; st.att = Math.max(st.att, Math.min(7, d));
    if (d % 7 === 0) { st.coin += _weekC; st.coinAll += _weekC; src.week += _weekC; st.dust += _weekS; }
    const farm = Math.min(pets, 30) * EC.petRate * 1.4 * 0.6 * Math.min(EC.farmCapH, 22); st.coin += farm; st.coinAll += farm; src.farm += farm;
    /* 먹이 주기(v1.171): 코인이 모자라면 무료 기본 먹이 */
    if (pets > 0 && EC.feed) { const f = Math.min(st.coin, M.feeds * EC.feed); st.coin -= f; src.feed += f; }
    /* 업적 */
    for (const a of D.ach) {
      if (achGot.has(a.id)) continue; const kd = achKind(a); let v = null;
      if (kd === 'dex') v = Object.keys(dex).length; else if (kd.startsWith('reg:')) v = regCount(kd.slice(4)); else if (kd === 'catch') v = st.catch; else if (kd === 'coin') v = st.coinAll;
      else if (kd === 'daily') v = st.daily; else if (kd === 'att') v = st.att; else if (kd === 'leg') v = st.leg; else if (kd === 'tier3') v = st.tier3; else if (kd === 'night') v = st.night;
      else if (kd === 'trav') v = [...open].filter(g => regCount(g) > 0).length; else if (kd === 'gearN') v = gearN; else if (kd === 'upN') v = upN; else if (kd === 'furnN') v = furnN;
      if (v !== null && v >= a.g) { const rw = achRw(a); achGot.add(a.id); ev.ach++; st.coin += rw.c || 0; st.coinAll += rw.c || 0; src.ach += rw.c || 0; st.dust += rw.s || 0; ev.items.push('업적 ' + a.n); }
    }
    /* 사기: 싼 것부터, 코인·별가루가 되면 */
    let oTot = 0, oGot = 0; for (const g of open) { oTot += SPR[g].length; oGot += regCount(g); }
    const saving = EC.lock && REGS.some(g => !open.has(g)) && oGot >= oTot * M.saveAt;
    for (const b of BUY) { if (bought.has(b)) continue; if (!EC.lock && (b.k === 'reg' || b.k === 'pet')) { bought.add(b); continue; } if (saving && b.k !== 'reg' && b.c > M.saveMax) continue; if (st.coin >= b.c && st.dust >= b.s) { st.coin -= b.c; st.dust -= b.s; bought.add(b); ev.buy++; if (b.k === 'gear') gearN++; if (b.k === 'up') upN++; if (b.k === 'furn') furnN++; if (b.k === 'reg') { open.add(b.reg); regDays.push(d); } } }
    ev.earn = st.coinAll - ev.all0; ev.open = open.size;
    ev.dex = Object.keys(dex).length; ev.shiny = Object.keys(shiny).length; ev.coin = Math.round(st.coin); ev.dust = st.dust; ev.bought = bought.size; ev.ach = ev.ach; ev.achN = achGot.size; ev.catch = st.catch;
    ev.buyLeft = BUY.length - bought.size; ev.minNext = (() => { const nx = BUY.find(b => !bought.has(b)); return nx ? nx : null; })();
    days.push(ev);
  }
  /* 첫 1시간: 분 단위 */
  return { days, dex, shiny, src, regDays };
}
const sims = []; for (let i = 0; i < RUNS; i++) sims.push(simulate(1000 + i * 7919));
const med = a => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
/* ---------- v1.171 경제: 하루 코인 · 지역 열기 ---------- */
const simsOld = []; for (let i = 0; i < Math.min(RUNS, 150); i++) simsOld.push(simulate(1000 + i * 7919, OLD));
const dayEarn = (S, a, b) => med(S.map(x => avg(x.days.slice(a - 1, b).map(e => e.earn))));
const ECO = { new30: dayEarn(sims, 2, 30), old30: dayEarn(simsOld, 2, 30), new60: dayEarn(sims, 31, M.days), old60: dayEarn(simsOld, 31, M.days), newAll: dayEarn(sims, 1, M.days), oldAll: dayEarn(simsOld, 1, M.days) };
const srcDay = (S, k) => avg(S.map(x => x.src[k])) / M.days;
const SRC = [['catch', '잡기(콤보 포함)'], ['dex5', '도감 5종마다'], ['miss', '일일 미션 + 모두 완료'], ['att', '출석'], ['week', '주간 미션'], ['farm', '사육장 수확'], ['ach', '업적(셀 수 있는 것)']];
const regDay = i => med(sims.map(x => x.regDays[i] || 999));
const regGap = med(sims.map(x => { const g = []; for (let i = 1; i < x.regDays.length; i++) g.push(x.regDays[i] - x.regDays[i - 1]); return g.length ? avg(g) : 999; }));
const regN = d => med(sims.map(x => x.regDays.filter(v => v <= d).length));
const T1 = Math.min(...E.regs.filter(r => r.c).map(r => r.c)), T2 = Math.max(...E.regs.map(r => r.c));
const at = (d, f) => med(sims.map(s => f(s.days[d - 1])));

/* 첫 1시간(분 단위) — 따로 */
function firstHour(seed) {
  const r = rnd(seed), dex = {}; let coin = 0, catchN = 0; const marks = {};
  const list = SPR.korea.filter(s => tOk(s, false));
  const cheap = BUY[0];
  for (let m = 1; m <= 60; m++) {
    for (const s of minute(r, list, dex)) { catchN++; coin += NEW.coinT[s.tier] * NEW.combo; if (!dex[s.id]) { dex[s.id] = m; const n = Object.keys(dex).length; if (n % 5 === 0) coin += NEW.dex5.c; } }
    if (m === 10 || m === 30 || m === 60) marks[m] = { dex: Object.keys(dex).length, catchN, coin: Math.round(coin) };
    if (!marks.firstBuy && coin >= cheap.c) marks.firstBuy = m;
    if (!marks.ach10 && Object.keys(dex).length >= 10) marks.ach10 = m;
  }
  return marks;
}
const FH = []; for (let i = 0; i < RUNS; i++) FH.push(firstHour(77 + i * 131));
const fh = (m, k) => med(FH.map(x => x[m][k]));

/* 끊김: 3일 연속 새 친구 0·업적 0·새로 산 것 0 */
const quiet = sims.map(s => { const q = []; s.days.forEach((e, i) => { if (!e.newSp && !e.ach && !e.buy) q.push(i + 1); }); return q; });
const quietDay = d => sims.filter((s, i) => quiet[i].includes(d)).length / sims.length;
const dexAll = D.sp.length;
const dexDone = med(sims.map(s => { const e = s.days.find(e => e.dex >= dexAll); return e ? e.d : 999; }));
const buyDone = med(sims.map(s => { const e = s.days.find(e => e.buyLeft === 0); return e ? e.d : 999; }));
const firstQuiet = med(sims.map((s, i) => { const q = quiet[i]; for (const d of q) if (q.includes(d + 1) && q.includes(d + 2)) return d; return 999; }));
const dex90 = med(sims.map(s => { const e = s.days.find(e => e.dex >= Math.ceil(dexAll * 0.9)); return e ? e.d : 999; }));

/* 놀이 모델 바꿔 보기: 결론이 모델 숫자에 얼마나 기대는지 */
const SCN = [['느긋한 아이', { daily: 20, cpm: 1.0, newP: 0.1 }], ['보통 아이', {}], ['열심인 아이', { daily: 60, cpm: 2.0, newP: 0.2 }]];
const scnRows = SCN.map(([nm, o]) => {
  const keep = { ...M }; Object.assign(M, o);
  const S = []; for (let i = 0; i < Math.min(RUNS, 120); i++) S.push(simulate(5000 + i * 104729));
  const q = S.map(s => { const z = []; s.days.forEach((e, i) => { if (!e.newSp && !e.ach && !e.buy) z.push(i + 1); }); return z; });
  const f = fn => med(S.map(fn));
  const row = { nm, daily: M.daily, cpm: M.cpm,
    d7: f(s => s.days[6].dex), dex90: f(s => { const e = s.days.find(e => e.dex >= Math.ceil(dexAll * 0.9)); return e ? e.d : 999; }),
    dexDone: f(s => { const e = s.days.find(e => e.dex >= dexAll); return e ? e.d : 999; }),
    buyDone: f(s => { const e = s.days.find(e => e.buyLeft === 0); return e ? e.d : 999; }),
    quiet: f((s, i) => 0) };
  row.quiet = med(q.map(z => { for (const d of z) if (z.includes(d + 1) && z.includes(d + 2)) return d; return 999; }));
  Object.assign(M, keep); return row; });
/* 남은 친구(가장 늦게 모이는 10종) */
const lastSp = {}; for (const s of sims) for (const sp of D.sp) { const v = s.dex[sp.id] || 999; (lastSp[sp.id] = lastSp[sp.id] || []).push(v); }
const slow = D.sp.map(sp => ({ sp, d: med(lastSp[sp.id]) })).sort((a, b) => b.d - a.d).slice(0, 10);

/* ---------- 문서 ---------- */
const TN = ['', '흔함', '보통', '희귀', '아주 희귀', '전설'];
const n0 = x => Math.round(x).toLocaleString('ko-KR');
const dayStr = d => d >= 999 ? `${M.days}일 안에 못 함` : `${d}일째`;
const ach = D.ach, achC = ach.reduce((a, x) => a + (x.rw.c || 0), 0), achS = ach.reduce((a, x) => a + (x.rw.s || 0), 0);
const sp = D.special;
let md = `# 진행 곡선 점검 (C1)\n\n> \`test/progress.mjs\`가 게임 데이터로 자동으로 만든 표예요. 마지막 생성: ${VER} · 흉내 ${RUNS}번의 가운데 값\n>\n`;
md += `> 놀이 모델(보통 아이): 첫날 ${M.day1}분, 둘째 날부터 하루 ${M.daily}분, 놀이 중 분당 ${M.cpm}마리 잡기, 밤 ${Math.round(M.night * 100)}%, 일일 미션 3개 중 ${Math.round(3 * M.missDone)}개, 출석 매일. 첫날은 한국 시골, 그 뒤엔 아직 못 만난 친구가 가장 많은 지역에서 놀아요. 살 수 있는 건 싼 것부터 바로 사요. 이 숫자는 폰 놀이 통계(설정 → 📈)를 받으면 맞춰요.\n\n`;

md += `## 1. 한눈에 보기\n\n| 구간 | 무엇을 얻나 | 끊기나 |\n|:-:|-|:-:|\n`;
md += `| 처음 10분 | 친구 ${fh(10, 'dex')}종·${fh(10, 'catchN')}마리, 코인 ${n0(fh(10, 'coin'))} | 아니요 (튜토리얼·첫 친구 도우미) |\n`;
md += `| 처음 1시간 | 친구 ${fh(60, 'dex')}종, 코인 ${n0(fh(60, 'coin'))}, 첫 장비(${BUY[0].n} 🪙${BUY[0].c})는 약 ${med(FH.map(x => x.firstBuy || 99))}분 | 아니요 |\n`;
md += `| 1주 (7일째) | 도감 ${at(7, e => e.dex)}/${dexAll}종, 업적(셀 수 있는 것) ${at(7, e => e.achN)}개, 산 것 ${at(7, e => e.bought)}/${BUY.length}개 | 아니요 |\n`;
md += `| 2주 (14일째) | 도감 ${at(14, e => e.dex)}종, 업적 ${at(14, e => e.achN)}개, 산 것 ${at(14, e => e.bought)}개 | ${quietDay(14) > 0.5 ? '조용해짐' : '아니요'} |\n`;
md += `| 1달 (30일째) | 도감 ${at(30, e => e.dex)}종, 업적 ${at(30, e => e.achN)}개, 산 것 ${at(30, e => e.bought)}개, 남은 코인 ${n0(at(30, e => e.coin))} | ${quietDay(30) > 0.5 ? '**끊김**' : '아니요'} |\n`;
md += `| 2달 (${M.days}일째) | 도감 ${at(M.days, e => e.dex)}종, 산 것 ${at(M.days, e => e.bought)}개, 남은 코인 ${n0(at(M.days, e => e.coin))} | ${quietDay(M.days) > 0.5 ? '**끊김**' : '아니요'} |\n\n`;
md += `- 도감 90%(${Math.ceil(dexAll * 0.9)}종): ${dayStr(dex90)}, 도감 다 모으기(${dexAll}종): ${dayStr(dexDone)}\n`;
md += `- 살 수 있는 것 ${BUY.length}개(🪙${n0(BUY_C)} · ✨${BUY_S}) 다 사기: ${dayStr(buyDone)}\n`;
md += `- 처음으로 3일 넘게 '새 친구 0 · 새 업적 0 · 새로 산 것 0'인 날: ${dayStr(firstQuiet)}\n\n`;

md += `### 놀이 모델을 바꾸면\n\n| 아이 | 하루 | 분당 포획 | 7일째 도감 | 도감 90% | 도감 다 | 살 것 다 | 처음 조용한 3일 |\n|:-:|-:|-:|-:|-:|-:|-:|-:|\n`;
for (const x of scnRows) md += `| ${x.nm} | ${x.daily}분 | ${x.cpm} | ${x.d7} | ${dayStr(x.dex90)} | ${dayStr(x.dexDone)} | ${dayStr(x.buyDone)} | ${dayStr(x.quiet)} |\n`;
md += `\n어느 아이든 **살 것이 먼저 바닥나고(코인이 쌓이기 시작) 그 뒤로 조용한 날이 이어져요.** 차이는 그 날짜가 언제 오느냐예요.\n\n`;
md += `## 2. 날짜별 (가운데 값)\n\n| 날 | 누적 놀이 | 도감 | 새 친구 | 반짝이 | 업적 | 산 것 | 남은 코인 | 조용한 날 비율 |\n|:-:|-:|-:|-:|-:|-:|-:|-:|-:|\n`;
for (const d of [1, 2, 3, 5, 7, 10, 14, 21, 28, 35, 42, 49, 56, 60].filter(d => d <= M.days)) {
  const play = M.day1 + (d - 1) * M.daily;
  md += `| ${d}일 | ${Math.floor(play / 60)}시간 ${play % 60}분 | ${at(d, e => e.dex)} | ${at(d, e => e.newSp)} | ${at(d, e => e.shiny)} | ${at(d, e => e.achN)} | ${at(d, e => e.bought)} | ${n0(at(d, e => e.coin))} | ${Math.round(quietDay(d) * 100)}% |\n`;
}
md += `\n(조용한 날 = 그날 새 친구·새 업적·새로 산 것이 하나도 없는 날. 미션·출석·축제 보상은 매일 있어서 세지 않았어요)\n\n`;

md += `## 3. 목표 종류별 크기\n\n| 목표 | 개수 | 보상·가격 | 언제 끝나나(모델) |\n|:-:|-:|-:|:-:|\n`;
md += `| 현실 도감 | ${dexAll}종 | 처음 잡을 때 ✨, 5종마다 🪙${E.dex5.c}·✨${E.dex5.s} | ${dayStr(dexDone)} |\n`;
const spTxt = Object.entries(sp).map(([k, v]) => `${({ home: '집 안', under: '땅속', deep: '물속', rift: '이상' })[k] || k} ${v}`).join(' · ');
const shN = D.sp.filter(x => x.rareP > 0).length, shP = avg(D.sp.filter(x => x.rareP > 0).map(x => x.rareP));
md += `| 반짝이 색 친구 | ${shN}종 (잡을 때 평균 ${(shP * 100).toFixed(1)}%) | 업적 2개(1·10종) | 1달 ${at(30, e => e.shiny)}종 · 2달 ${at(M.days, e => e.shiny)}종 |\n`;
md += `| 특별 도감 | ${Object.values(sp).reduce((a, b) => a + b, 0)}종 (${spTxt}) | 따로 | 모델 밖 (집·땅 파기·잠수·균열) |\n`;
md += `| 업적 | ${ach.length}개 | 🪙${n0(achC)} · ✨${achS} | 1달 ${at(30, e => e.achN)}개 |\n`;
for (const k of Object.keys(KN)) { const L = BUY.filter(b => b.k === k); if (!L.length) continue; md += `| ${KN[k]} | ${L.length} | 🪙${n0(L.reduce((a, b) => a + b.c, 0))}${L.some(b => b.s) ? ' · ✨' + L.reduce((a, b) => a + b.s, 0) : ''} | |\n`; }
md += `| 숨은 구역·비밀 장소 | ${D.zones}곳 · ${D.secrets}곳 | 탐험 | 모델 밖 |\n`;
md += `| 일일 미션 | 매일 3개 | 평균 🪙${n0(qdC)} + 모두 끝내면 🪙${E.bonus.c} | 계속 |\n`;
md += `| 주간 미션 | 매주 ${D.qw.length}개 | 🪙${n0(weekC)} · ✨${weekS} | 계속 |\n`;
md += `| 출석 7일 | 7일 반복 | 🪙${n0(attC)} · ✨${attS} + 아이템 | 계속 |\n`;
md += `| 이번 주 축제 | 매주 2단계 | ${D.fest ? D.fest.map(f => `${f.g}마리 🪙${f.c}`).join(' · ') : '-'} | 계속 (주제 4개 순환) |\n`;
md += `| 계절 친구 | 계절마다 ${D.ssn ? D.ssn.list : '?'}종 | 도장 ${D.ssn ? D.ssn.goals.join('·') : '?'}종 | 3달마다 바뀜 |\n\n`;

md += `## 4. 가장 늦게 모이는 친구 10종\n\n| 친구 | 지역 | 등급 | 시간 | 모이는 날(가운데) |\n|:-:|:-:|:-:|:-:|-:|\n`;
for (const x of slow) md += `| ${x.sp.name} | ${RN[x.sp.reg]} | ${'★'.repeat(x.sp.tier)} | ${({ day: '낮', night: '밤', any: '낮·밤' })[x.sp.time] || (x.sp.mode === 'stone' ? '돌 밑' : '낮·밤')} | ${x.d >= 999 ? '60일 넘음' : x.d + '일'} |\n`;

const lateCoin = Math.round((at(M.days, e => e.coin) - at(35, e => e.coin)) / (M.days - 35));
md += `\n## 5. 끊기는 구간과 채울 작업\n\n`;
md += `| 구간 | 무엇이 끊기나 | 근거 | 채울 작업 | 담당 |\n|:-:|-|-|-|:-:|\n`;
md += `| 처음 1시간~1주 | 목표 수는 넉넉해요(첫날 새 친구 ${at(1, e => e.newSp)}종·업적 ${at(1, e => e.achN)}개·산 것 ${at(1, e => e.bought)}개). 다만 다음 목표가 미션·업적·상점·탈것·가방·꾸미기 창에 흩어져 있어 '다음에 뭘 하지?'가 한눈에 안 보여요 | 업적 ${ach.length}개·살 것 ${BUY.length}개 | **다음 목표 길잡이** (v1.30에서 함): 미션 창 위에 가장 가까운 업적·모으는 중인 물건·새 친구 힌트를 진행 막대로, '가기' 버튼으로 그 창을 바로 열어요 | A |\n`;
md += `| 도감을 다 모은 뒤 (보통 ${dayStr(dexDone)}) | 새 친구가 0이 되고 업적도 드물어져요 | 2장 '새 친구' 칸 | 남는 큰 목표인 반짝이 색 친구 ${shN}종(2달에 ${at(M.days, e => e.shiny)}종쯤)을 길잡이에 진행으로 보여 줘요(v1.30에서 함). 다음 후보: 반짝이 도감 탭·5종마다 보상 | A |\n`;
md += `| 살 것을 다 산 뒤 (보통 ${dayStr(buyDone)}) | 코인이 하루 약 🪙${n0(lateCoin)}씩 쌓이기만 해요(2달째 🪙${n0(at(M.days, e => e.coin))}) | 2장 '남은 코인'·'조용한 날' | v1.171에서 지역 열기(🪙3,000~5,000 × 22곳)·사육장 넓히기·먹이 값을 넣어 코인 쓸 곳을 늘렸어요. 다음 후보: 채집통·집 꾸미기 세트, 지역 기념품·사진첩 | A+U |\n`;
md += `| 1달 넘어서 | 매일 남는 건 미션·출석·이번 주 축제·계절 친구뿐이에요 | 2장 '조용한 날' 100% | C4 새 콘텐츠(새 지역·밤 탐험·곤충 키우기) | A+U |\n\n`;
md += `업적은 모델이 셀 수 있는 것(도감·포획·코인·미션·출석·밤·희귀·장비·강화·가구)만 세요. 사육·친구 방·걷기 업적은 빠져 있어 실제로는 더 많이 받아요. 특별 도감(집 안·땅속·물속·이상)과 숨은 구역도 모델 밖이라, 실제 조용한 날은 이 표보다 조금 늦게 와요.\n\n`;
md += `이 표는 인앱결제 없이 무료로 노는 기준이에요(v1.171부터 보호자 상점에서 지역 패스·코인을 살 수 있지만 모델에는 넣지 않았어요).\n`;

md += `\n## 6. 코인 경제 (v1.171 재설계)\n\n`;
md += `같은 놀이 모델로 재설계 전(v1.170 숫자)과 지금 숫자를 나란히 돌린 결과예요. 하루 코인 = 그날 번 코인(쓴 것은 빼지 않음).\n\n`;
md += `| 구간 | 재설계 전 하루 코인 | 지금 하루 코인 | 줄어든 비율 |\n|:-:|-:|-:|-:|\n`;
for (const [nm, a, b] of [['2~30일째', ECO.old30, ECO.new30], [`31~${M.days}일째`, ECO.old60, ECO.new60], [`전체 ${M.days}일`, ECO.oldAll, ECO.newAll]]) md += `| ${nm} | 🪙${n0(a)} | 🪙${n0(b)} | ${a ? Math.round((1 - b / a) * 100) : 0}% |\n`;
md += `\n| 어디서 버나 (${M.days}일 평균, 하루) | 재설계 전 | 지금 |\n|:-:|-:|-:|\n`;
for (const [k, nm] of SRC) md += `| ${nm} | 🪙${n0(srcDay(simsOld, k))} | 🪙${n0(srcDay(sims, k))} |\n`;
md += `| 먹이 주기로 쓰는 코인 (하루 ${M.feeds}번 · 1회 🪙${E.feed}) | - | 🪙${n0(srcDay(sims, 'feed'))} |\n`;
md += `\n### 지역 열기\n\n`;
md += `- 처음부터 열린 지역: ${FREE.map(r => RN[r]).join(' · ')} (${FREE.length}곳). 잠긴 지역 ${REGS.length - FREE.length}곳: 🪙${n0(T1)} ${E.regs.filter(r => r.c === T1).length}곳, 🪙${n0(T2)} ${E.regs.filter(r => r.c === T2).length}곳\n`;
md += `- 코인을 모으기만 하면: 🪙${n0(T1)} 지역 1곳에 약 ${Math.round(T1 / ECO.new30)}일, 🪙${n0(T2)} 지역 1곳에 약 ${Math.round(T2 / ECO.new30)}일 (2~30일째 하루 🪙${n0(ECO.new30)} 기준)\n`;
md += `- 모델(열린 지역 도감을 ${Math.round(M.saveAt * 100)}% 채우면 다음 지역을 열려고 모으고, 그 전에는 싼 장비·강화부터 삼): 첫 지역 ${dayStr(regDay(0))}, 둘째 ${dayStr(regDay(1))}, 셋째 ${dayStr(regDay(2))} · 그 뒤 지역 사이 평균 ${regGap >= 999 ? '-' : Math.round(regGap) + '일'} · 30일째 연 지역 ${regN(30)}곳, ${M.days}일째 ${regN(M.days)}곳\n`;
md += `- 사육장 넓히기: 10칸마다 🪙${n0(E.petStepC)}부터 한 단계에 🪙${n0(E.petStepC)}씩 올라요(최대 ${E.petMax}단계, 모두 🪙${n0(E.petStepC * E.petMax * (E.petMax + 1) / 2)})\n`;
md += `\n모델 밖 코인(친구 부탁·관찰·미니 놀이·수집 보상 등 v1.31 뒤에 생긴 작은 보상)은 이 표에 없어요. docs/ECONOMY.md의 '모델 밖 보상' 표를 같이 봐요.\n`;
fs.writeFileSync(OUT, md);
console.log(JSON.stringify(scnRows));console.log(JSON.stringify({ ECO, reg: [regDay(0), regDay(1), regDay(2)], regGap, reg30: regN(30), reg60: regN(M.days), src: Object.fromEntries(SRC.map(([k]) => [k, [Math.round(srcDay(simsOld, k)), Math.round(srcDay(sims, k))]])) }));console.log(JSON.stringify({ ver: VER, buy: BUY.length, buyC: BUY_C, buyS: BUY_S, dexAll, dex90, dexDone, buyDone, firstQuiet, fh10: fh(10, 'dex'), fh60: fh(60, 'dex'), d7: at(7, e => e.dex), d14: at(14, e => e.dex), d30: at(30, e => e.dex), coin30: at(30, e => e.coin), special: sp, ach: ach.length, achC, G: !!G }, null, 0));
