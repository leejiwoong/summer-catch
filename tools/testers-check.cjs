#!/usr/bin/env node
// 비공개 테스트 진행 관리표(CSV)를 읽어 14일 달력을 계산해요. 설치할 것 없이 node만 있으면 돼요.
// 관리표는 이메일이 들어 있으니 저장소 밖(예: 문서 폴더)에 두고, 이 도구에 경로만 알려 주세요.
//
//   node tools/testers-check.cjs "C:\내문서\testers.csv"
//       → 날짜별 참여 인원, 기준(12명) 미만인 날, 14일을 채운 사람 수, 프로덕션 신청이 가능해 보이는 첫 날
//   node tools/testers-check.cjs "C:\내문서\testers.csv" --emails "C:\내문서\console-emails.csv"
//       → Play Console에 올릴 이메일 목록 파일을 따로 만들어요(한 줄에 하나, BOM 없음)
//   node tools/testers-check.cjs --new-template
//       → store/testers/ 의 빈 양식 2개를 다시 만들어요(엑셀용 BOM 포함)
//
// 세는 규칙(Play Console 고객센터 answer/14151465, 2026-12-27 확인):
//   - 참여(옵트인)한 테스터가 12명 이상이고, 그 사람들이 지난 14일 동안 계속 참여 상태여야 신청할 수 있어요.
//   - 14일을 채우기 전에 나간 사람은 세지 않아요. 나갔다가 다시 들어오면 다시 들어온 날부터 14일이에요.
// 이 도구의 숫자는 어림이에요. 최종 기준은 Play Console 화면의 숫자예요.
'use strict';
const fs = require('fs');
const path = require('path');

const NEED = 12;
const DAYS = 14;
const BOM = Buffer.from([0xef, 0xbb, 0xbf]);

const TRACKER_HEAD = ['번호', '이름(별명)', '구글 계정 이메일', '폰 기종', '아이와 함께(예/아니요)', '연락 방법(카톡/문자/이메일)',
  '모집 글 보낸 날', '초대 링크 보낸 날', '참여한 날', '설치 확인(예/아니요)', '마지막 확인한 날', '나간 날', '의견 받음(예/아니요)', '의견 요약', '메모'];
const CAL_HEAD = ['날', '날짜', '참여 인원(Console 숫자)', '기준', '기준 미만 표시', '새로 초대한 사람 수', '나간 사람 수', '받은 의견 수', '새 버전 올림(예/아니요)', '메모'];

function csvLine(cells) {
  return cells.map((c) => (/[",\r\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(',');
}

function writeWithBom(file, lines) {
  const buf = Buffer.concat([BOM, Buffer.from(lines.join('\r\n') + '\r\n', 'utf8')]);
  fs.writeFileSync(file, buf);
  const head = fs.readFileSync(file).subarray(0, 3).toString('hex');
  if (head !== 'efbbbf') throw new Error(`BOM 확인 실패: ${file} (${head})`);
  return head;
}

function newTemplates() {
  const dir = path.resolve(__dirname, '..', 'store', 'testers');
  fs.mkdirSync(dir, { recursive: true });
  const t = [csvLine(TRACKER_HEAD)];
  t.push(csvLine([1, '(보기) 홍길동', 'example@gmail.com', '갤럭시 S23', '예', '카톡', '2027-01-04', '2027-01-11', '2027-01-11', '예', '2027-01-18', '', '예', '글자가 작아요', '이 줄은 보기예요. 지우고 쓰세요']));
  for (let i = 2; i <= 15; i++) t.push(csvLine([i, ...Array(TRACKER_HEAD.length - 1).fill('')]));
  const a = path.join(dir, 'tracker-template.csv');
  const h1 = writeWithBom(a, t);

  const c = [csvLine(CAL_HEAD)];
  for (let d = 0; d <= DAYS; d++) {
    const row = d + 2;
    const date = d === 0 ? '' : `=IF($B$2="","",TEXT($B$2+${d},"yyyy-mm-dd"))`;
    const flag = `=IF(C${row}="","",IF(C${row}<D${row},"부족","충분"))`;
    c.push(csvLine([d === 0 ? 'D' : `D+${d}`, date, '', NEED, flag, '', '', '', '', d === 0 ? '비공개 테스트를 연 날. 날짜 칸(B2)에 2027-01-11처럼 적으면 아래 날짜가 채워져요' : d === 7 ? '중간 인사 글 보내기' : d === DAYS ? '14일 채움 확인 → 프로덕션 신청' : '']));
  }
  const b = path.join(dir, 'calendar-template.csv');
  const h2 = writeWithBom(b, c);
  console.log(`만들었어요: ${a} (첫 3바이트 ${h1})`);
  console.log(`만들었어요: ${b} (첫 3바이트 ${h2})`);
}

function parseCsv(text) {
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (ch !== '\r') cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// 2027-01-11, 2027.1.11, 2027/1/11, 1/11(올해) 를 받아요
function parseDate(s) {
  const t = String(s || '').trim();
  if (!t) return null;
  let m = t.match(/^(\d{4})[-./]\s*(\d{1,2})[-./]\s*(\d{1,2})/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = t.match(/^(\d{1,2})[-./]\s*(\d{1,2})$/);
  if (m) return Date.UTC(new Date().getFullYear(), +m[1] - 1, +m[2]);
  return NaN;
}
const DAY = 86400000;
const fmt = (ms) => new Date(ms).toISOString().slice(0, 10);

function check(file, emailsOut) {
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const rows = parseCsv(text).filter((r) => r.some((c) => c.trim() !== ''));
  const head = rows.shift().map((h) => h.trim());
  const col = (name) => head.findIndex((h) => h.startsWith(name));
  const iMail = col('구글 계정 이메일') >= 0 ? col('구글 계정 이메일') : col('Gmail');
  const iJoin = col('참여한 날') >= 0 ? col('참여한 날') : col('참여(옵트인)');
  const iLeft = col('나간 날');
  const iName = col('이름');
  const iFb = col('의견 받음');
  if (iMail < 0 || iJoin < 0) throw new Error('관리표에서 "구글 계정 이메일"과 "참여한 날" 칸을 찾지 못했어요');

  const people = []; const warn = [];
  for (const r of rows) {
    const mail = (r[iMail] || '').trim();
    const name = (r[iName] || '').trim();
    if (!mail || /^example@/i.test(mail) || name.startsWith('(보기)')) continue;
    const join = parseDate(r[iJoin]); const left = iLeft >= 0 ? parseDate(r[iLeft]) : null;
    if (Number.isNaN(join) || Number.isNaN(left)) { warn.push(`날짜를 읽지 못함: ${name || mail.replace(/^(.).*(@.*)$/, '$1***$2')}`); continue; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) warn.push(`이메일 모양이 이상함: ${name || '(이름 없음)'}`);
    people.push({ mail, join, left, fb: iFb >= 0 && /^예/.test((r[iFb] || '').trim()) });
  }
  const dup = people.map((p) => p.mail.toLowerCase()).filter((m, i, a) => a.indexOf(m) !== i);
  if (dup.length) warn.push(`같은 이메일이 두 번 있어요: ${dup.length}건`);

  console.log(`명단 ${people.length}명 · 참여한 날이 적힌 사람 ${people.filter((p) => p.join).length}명 · 나간 사람 ${people.filter((p) => p.left).length}명 · 의견 받은 사람 ${people.filter((p) => p.fb).length}명`);
  const joined = people.filter((p) => p.join);
  if (joined.length) {
    const d0 = Math.min(...joined.map((p) => p.join));
    const active = (day) => joined.filter((p) => p.join <= day && (!p.left || p.left > day)).length;
    const full = (day) => joined.filter((p) => p.join + DAYS * DAY <= day && (!p.left || p.left > day)).length;
    console.log('\n날  | 날짜       | 참여 인원 | 14일 채운 사람 | 표시');
    let first = null;
    for (let d = 0; d <= DAYS + 14; d++) {
      const day = d0 + d * DAY; const a = active(day); const f = full(day);
      if (first === null && f >= NEED) first = day;
      if (d <= DAYS || f < NEED || day === first) {
        console.log(`${(d === 0 ? 'D' : `D+${d}`).padEnd(4)}| ${fmt(day)} | ${String(a).padStart(4)}명    | ${String(f).padStart(4)}명         | ${a < NEED ? '기준 미만' : ''}${day === first ? ' 신청 가능해 보임' : ''}`);
      }
      if (first !== null && d >= DAYS) break;
    }
    console.log(first === null
      ? `\n지금 명단으로는 ${NEED}명이 14일을 채우는 날이 계산되지 않아요. 참여한 사람이 ${NEED}명보다 적거나 나간 사람이 있어요.`
      : `\n${NEED}명이 14일을 채우는 첫 날(어림): ${fmt(first)}. 실제 신청 단추는 Play Console 대시보드에서 확인해요.`);
  } else {
    console.log('\n참여한 날이 아직 하나도 없어요. 초대 링크를 보낸 뒤 참여한 날을 적으면 달력이 계산돼요.');
  }
  if (warn.length) console.log(`\n확인할 것:\n- ${warn.join('\n- ')}`);

  if (emailsOut) {
    const inside = path.resolve(emailsOut).toLowerCase().startsWith(path.resolve(__dirname, '..').toLowerCase() + path.sep);
    if (inside) throw new Error('이메일 목록은 저장소 밖에 저장해 주세요(예: 문서 폴더)');
    const list = [...new Set(people.map((p) => p.mail))];
    fs.writeFileSync(emailsOut, Buffer.from(list.join('\n') + '\n', 'utf8')); // BOM 없이: Play Console은 BOM 있는 CSV를 받지 않아요
    const head3 = fs.readFileSync(emailsOut).subarray(0, 3).toString('hex');
    if (head3 === 'efbbbf') throw new Error('BOM이 들어갔어요');
    console.log(`\nConsole에 올릴 이메일 목록 ${list.length}개를 저장했어요(BOM 없음): ${emailsOut}`);
  }
}

const args = process.argv.slice(2);
try {
  if (args.includes('--new-template')) newTemplates();
  else if (!args.length || args[0].startsWith('--')) {
    console.log('쓰는 법: node tools/testers-check.cjs "관리표.csv" [--emails "이메일목록.csv"]  |  --new-template');
    process.exit(2);
  } else {
    const i = args.indexOf('--emails');
    check(args[0], i >= 0 ? args[i + 1] : null);
  }
} catch (e) {
  console.error(`오류: ${e.message}`);
  process.exit(1);
}
