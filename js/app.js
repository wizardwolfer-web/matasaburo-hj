import R from './routine.js';
import * as db from './db.js';
import * as drive from './drive.js';

/* ================= 도우미 ================= */
const LB = 2.2046226;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f1 = n => (n == null || isNaN(n)) ? '' : String(Math.round(n * 10) / 10);
const comma = n => Math.round(n).toLocaleString('ko-KR');
const p2 = n => String(n).padStart(2, '0');
const dkey = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const pdate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const WD = '일월화수목금토';
const longDate = d => `${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`;
const md = k => { const d = pdate(k); return `${d.getMonth() + 1}/${d.getDate()}`; };
const kdate = k => { const d = pdate(k); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${p2(m)}:${p2(x)}` : `${m}:${p2(x)}`; };
const dur = ms => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m}분`; };
const addDays = (k, n) => { const d = pdate(k); d.setDate(d.getDate() + n); return dkey(d); };
const daysBetween = (a, b) => Math.round((pdate(b) - pdate(a)) / 864e5);
const shortName = n => n.replace(/\s*\(.*\)\s*$/, '');
const rr = r => r[0] === r[1] ? `${r[0]}` : `${r[0]}–${r[1]}`;
const round = (v, s) => Math.round(v / s) * s;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const CHEV = '<svg class="chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 3l5 5-5 5"/></svg>';
const CK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const MORE = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
const TABS = [
  ['today', '오늘', '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>'],
  ['work', '운동', '<path d="M3 12h18M6 8.5v7M9 7v10M15 7v10M18 8.5v7"/>'],
  ['diet', '식단', '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 0-3 2.5-3 6s1 4 3 4v8"/>'],
  ['log', '기록', '<path d="M4 19h16M6 15l4-5 3.5 3L19 6"/>'],
  ['review', '리뷰', '<path d="M6 3.5h8.5L18 7v13.5H6z"/><path d="M9 11h6M9 14.5h6"/>'],
];
const MEALN = ['아침', '점심', '간식', '운동 후', '저녁'];
const LIFTS = [['bench', '벤치프레스'], ['squat', '백스쿼트'], ['dead', '데드리프트']];
const LIFT_LABEL = { bench: '벤치프레스', squat: '스쿼트', dead: '데드리프트' };

/* ================= 상태 ================= */
const FOODS0 = [
  { n: '계란 1개', k: 75, p: 6 }, { n: '바나나 1개', k: 105, p: 1 }, { n: '그릭요거트 150g', k: 140, p: 15 },
  { n: '프로틴 1스쿱', k: 120, p: 24 }, { n: '서브웨이 로티세리 치킨 15cm', k: 410, p: 31 },
  { n: '편의점 닭가슴살', k: 110, p: 23 }, { n: '훈제란 1개', k: 70, p: 6 }, { n: '단백질 음료', k: 130, p: 20 },
  { n: '군고구마 1개', k: 200, p: 3 }, { n: '밥 1공기', k: 310, p: 5 },
];
function fresh() {
  return {
    v: 1, created: dkey(),
    settings: { kcal: 2550, protein: 125, dbStep: 2.5, warmRest: 60, deloadEvery: 30, perWeek: 6, workoutTime: '18:00', weeklyTime: '10:00', vibrate: true, clientId: '' },
    goals: { weight: 65, weightBy: '2027-06-01', longWeight: 70, bench: 85, squat: 130, dead: 140 },
    lifts0: { date: dkey(), bench: 70, squat: 110, dead: 120 },
    cursor: 0, cycleDone: [], pick: null, count: 0, ex: {}, logs: [], active: null,
    meals: {}, foods: FOODS0.map(f => ({ ...f })), body: [], photos: [], kcalLog: [],
    backup: {}, deloadHint: null, forceDeload: false,
  };
}
let S = null;
const ui = { tab: 'today', stack: [], sheet: null, lg: 'w', week: 0, toast: null };
let saveT = null;
function save(now) {
  clearTimeout(saveT);
  const go = () => db.put('state', S).catch(() => toast('저장하지 못했어요'));
  if (now) return go();
  saveT = setTimeout(go, 250);
}

/* ================= 루틴 ================= */
const sesDef = id => R.sessions.find(s => s.id === id);
const allDefs = R.sessions.flatMap(s => s.exercises);
function guessType(name) {
  const d = allDefs.find(e => e.name === name);
  if (d) return { type: d.type, abs: !!d.abs, levels: d.levels || null };
  const abs = /크런치|레그레이즈|롤아웃/.test(name);
  let type = 'machine';
  if (/덤벨/.test(name)) type = 'dumbbell_each';
  else if (/스미스/.test(name)) type = 'smith';
  else if (/EZ/.test(name)) type = 'ez_bar';
  else if (/T바|레그프레스/.test(name)) type = 'plate_loaded';
  else if (/바벨|랙풀/.test(name)) type = 'barbell';
  else if (/풀업|딥스|디클라인|행잉/.test(name) && !/어시스트/.test(name)) type = 'bodyweight';
  return { type, abs, levels: null };
}
function inc(type, name) {
  if (type === 'barbell') return /스쿼트|데드/.test(name) ? 5 : 2.5;
  if (type === 'plate_loaded') return 5;
  if (type === 'dumbbell_each') return S.settings.dbStep;
  return 2.5;
}
function restFor(def, sid, type) {
  if (sid[0] === 'U') return 75;
  if (type === 'bodyweight' && !def.abs) return 120;
  if (!def.aux && def.reps[1] <= 8 && type !== 'bodyweight') return 150;
  return 90;
}
function curWeight(name, fallback) {
  const st = S.ex[name];
  if (st && st.w != null) return st.w;
  return fallback;
}
function makeItem(def, sid, deload, name) {
  const cur = name || def.name;
  const g = cur === def.name ? { type: def.type, abs: !!def.abs, levels: def.levels || null } : guessType(cur);
  const st = S.ex[cur] || {};
  const sets = deload ? Math.ceil(def.sets / 2) : def.sets;
  let w = null;
  if (g.levels) w = null;
  else if (g.type === 'bodyweight') w = st.w ?? 0;
  else w = curWeight(cur, cur === def.name ? def.start : null);
  const level = g.levels ? (st.level || def.start_level || 1) : null;
  const it = {
    name: def.name, cur, sets, r: def.reps.slice(), type: g.type, abs: g.abs, levels: g.levels, level,
    aux: !!def.aux, alts: def.alts || [], rest: restFor(def, sid, g.type),
    w, ws: Array(sets).fill(w), reps: Array(sets).fill(null), done: Array(sets).fill(false),
    warm: [], skip: false,
  };
  return it;
}
function autoWarm(it) {
  if (!(it.type === 'barbell') || it.aux || it.r[1] > 8 || !it.w || it.w < 40) return [];
  const w = it.w;
  return [[20, 10], [round(w * 0.55, 2.5), 5], [round(w * 0.75, 2.5), 3]].map(([a, b]) => [a, b, false]);
}
// 한 바퀴(8회차) 안에서 아직 안 한 회차 중 순서상 첫 번째가 다음 차례. 다른 회차를 골라도 빠진 회차는 남아 있다가 차례가 온다.
function nextSid() {
  const done = S.cycleDone || [];
  for (let k = 0; k < R.order.length; k++) {
    const id = R.order[(S.cursor + k) % R.order.length];
    if (!done.includes(id)) return id;
  }
  return R.order[S.cursor % R.order.length];
}
function nextPlan() {
  const sid = S.pick && !(S.cycleDone || []).includes(S.pick) ? S.pick : nextSid();
  const n = S.count + 1;
  const deload = S.forceDeload || n % S.settings.deloadEvery === 0;
  const ses = sesDef(sid);
  const items = ses.exercises.map(d => makeItem(d, sid, deload));
  return { sid, n, deload, items };
}
function lastOf(name, before) {
  for (let i = S.logs.length - 1; i >= 0; i--) {
    const L = S.logs[i];
    if (before && L.id === before) continue;
    const it = L.items.find(x => x.name === name && !x.skip && x.r.some(v => v != null));
    if (it) return it;
  }
  return null;
}

/* ================= 렌더 ================= */
function render(keepScroll) {
  const scr = $('scr');
  const top = scr.scrollTop;
  const v = view();
  $('nav').innerHTML = `<span class="l">${v.l || ''}</span><span class="c" ${v.clock ? 'data-clock' : ''}>${v.c || ''}</span><span class="r">${v.r || ''}</span>`;
  scr.innerHTML = v.body;
  scr.scrollTop = keepScroll ? top : 0;
  $('tabbar').innerHTML = TABS.map(([k, n, p]) => `<button type="button" data-a="tab" data-k="${k}" class="${k === ui.tab ? 'on' : ''}" aria-label="${n}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k === ui.tab ? 2 : 1.6}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>${n}</button>`).join('');
  paintRest();
  tick();
  const m = scr.querySelector('.memo input'); if (m) { m.focus(); m.setSelectionRange(m.value.length, m.value.length); }
}
const rerender = () => render(true);
function view() {
  const top = ui.stack[ui.stack.length - 1];
  if (top) return SUB[top.k](top);
  return TABV[ui.tab]();
}
function backBtn() {
  const prev = ui.stack.length > 1 ? SUBTITLE[ui.stack[ui.stack.length - 2].k] : TABS.find(t => t[0] === ui.tab)[1];
  return `<button type="button" data-a="back">${prev}</button>`;
}
const SUBTITLE = { settings: '설정', photos: '사진', foods: '음식', logd: '운동', backup: '백업' };
function push(k, o = {}) { ui.stack.push({ k, ...o }); render(); }

/* ---------- 오늘 ---------- */
function vToday() {
  const A = S.active, now = new Date();
  const P = A ? A : nextPlan();
  const ses = sesDef(P.sid);
  const every = S.settings.deloadEvery;
  let h = `<div><div class="date">${longDate(now)}</div><h1 class="large">오늘</h1></div>`;
  h += `<div class="sec"><div class="sec-h">${A ? `<h2>${esc(shortName(ses.name))}</h2>` : `<button type="button" data-a="pickSheet" style="display:flex;align-items:center;gap:6px;min-height:44px"><h2>${esc(shortName(ses.name))}</h2>${CHEV}</button>`}<span class="num">${P.deload ? '디로드' : `${(P.n - 1) % every + 1} / ${every}회차`}</span></div><div class="list num">`;
  h += P.items.map(it => `<div class="item line"><span class="grow">${esc(it.cur)}</span><span>${it.sets} × ${rr(it.r)}</span><span class="tw">${targetTxt(it)}</span></div>`).join('');
  h += `</div></div>`;
  h += `<button class="cta" type="button" data-a="${A ? 'goWork' : 'start'}" style="margin-top:-12px">${A ? '이어서 하기' : '운동 시작'}</button>`;
  h += dietMeters(dkey());
  const rows = [];
  const lw = latestBody('w');
  rows.push(`<button class="item line" type="button" data-a="bodyAdd"><span class="grow">체중</span><b>${lw ? f1(lw.w) + ' kg' : '기록'}</b>${CHEV}</button>`);
  rows.push(`<button class="item line" type="button" data-a="tab" data-k="review"><span class="grow">주간 리뷰</span><span>일요일</span>${CHEV}</button>`);
  if (photoDue()) rows.push(`<button class="item line" type="button" data-a="photos"><span class="grow">바디 사진</span><b>찍을 때</b>${CHEV}</button>`);
  const sg = kcalSuggest();
  if (sg) rows.push(`<button class="item line" type="button" data-a="tab" data-k="review"><span class="grow">칼로리 조정</span><span><span class="chg">${comma(S.settings.kcal)} → </span><b>${comma(sg.to)}</b></span>${CHEV}</button>`);
  if (S.deloadHint && !S.forceDeload && !A) rows.push(`<button class="item line" type="button" data-a="deloadAsk"><span class="grow">디로드 제안</span><b>${esc(S.deloadHint)}</b>${CHEV}</button>`);
  h += `<div class="sec"><div class="list num">${rows.join('')}</div></div>`;
  return { r: `<button type="button" data-a="settings">설정</button>`, body: h };
}
function targetTxt(it) {
  if (it.levels) return `${it.level}단계`;
  if (it.type === 'bodyweight') return it.w > 0 ? `+${f1(it.w)} kg` : '맨몸';
  if (it.w == null) return '– kg';
  const st = S.ex[it.cur];
  if (st && st.from != null && st.from !== it.w) return `<span class="chg">${f1(st.from)} → </span>${f1(it.w)} kg`;
  return `${f1(it.w)} kg`;
}

/* ---------- 운동 ---------- */
function vWork() {
  const A = S.active;
  if (A && A.phase === 'done') return vDone();
  if (A) return vRun();
  const P = nextPlan();
  let h = `<h1 class="large">운동</h1>`;
  h += `<div class="sec"><div class="sec-h"><h2>순서</h2><span class="num">${S.count}회 완료</span></div><div class="list">`;
  const nx = nextSid(), done = S.cycleDone || [];
  h += R.order.map(id => {
    const on = id === P.sid;
    const tag = on ? '<b>오늘</b>' : done.includes(id) ? '<span>완료</span>' : id === nx ? '<span>다음 차례</span>' : '';
    return `<button class="item line" type="button" data-a="pick" data-id="${id}"><span class="grow${on ? ' b' : ''}">${esc(shortName(sesDef(id).name))}</span>${tag}</button>`;
  }).join('');
  h += `</div></div>`;
  h += `<button class="cta" type="button" data-a="start" style="margin-top:-12px">${esc(shortName(sesDef(P.sid).name))} 시작</button>`;
  if (S.logs.length) {
    h += `<div class="sec"><div class="sec-h"><h2>최근</h2></div><div class="list num">`;
    h += S.logs.slice(-12).reverse().map(L => `<button class="item line" type="button" data-a="logd" data-id="${L.id}"><span class="grow">${md(L.date)} ${esc(shortName(sesDef(L.sid).name))}</span><span>${dur(L.end - L.start)}</span>${CHEV}</button>`).join('');
    h += `</div></div>`;
  }
  return { body: h };
}
function vRun() {
  const A = S.active;
  const ses = sesDef(A.sid);
  let h = `<h1 class="large">${esc(shortName(ses.name))}</h1>`;
  if (A.deload) h += `<div class="sec-f" style="margin-top:-28px">디로드, 세트 절반</div>`;
  h += A.items.map((it, i) => {
    let rows = '';
    const memo = (S.ex[it.cur] || {}).memo || '';
    if (ui.memoEdit === i) rows += `<div class="memo line"><input id="memo-in" data-i="${i}" value="${esc(memo)}" maxlength="40" aria-label="${esc(it.cur)} 메모"></div>`;
    else if (memo) rows += `<button class="memo line" type="button" data-a="memo" data-i="${i}">${esc(memo)}</button>`;
    it.warm.forEach((_, s) => rows += setRow(it, i, s, true));
    for (let s = 0; s < it.sets; s++) rows += setRow(it, i, s, false);
    return `<div class="sec${it.skip ? ' skipped' : ''}">
      <div class="sec-h"><h2>${esc(it.cur)}</h2><button class="more" type="button" data-a="exMenu" data-i="${i}" aria-label="${esc(it.cur)} 메뉴">${MORE}</button></div>
      <div class="list">${rows}</div>
      ${lbLine(it) ? `<div class="sec-f num">${lbLine(it)}</div>` : ''}
      ${foot(it) ? `<div class="sec-f num">${foot(it)}</div>` : ''}</div>`;
  }).join('');
  return { l: `<button type="button" data-a="endAsk">종료</button>`, c: mmss((Date.now() - A.start) / 1000), clock: true, r: `<button type="button" data-a="conv">lb</button>`, body: h };
}
// 오늘 무게를 헬스장 lb 원판 기준으로: 5 lb 단위로 맞추고, 원판 종목은 한쪽에 끼울 원판까지
function sidePlates(lb) {
  const used = []; let rem = lb;
  for (const p of [45, 35, 25, 10, 5, 2.5]) while (rem >= p - 0.01) { used.push(p); rem -= p; }
  return used;
}
function lbLine(it) {
  if (it.levels || it.type === 'bodyweight' || it.skip) return '';
  const k = it.done.indexOf(false);
  const kg = k >= 0 ? it.ws[k] : it.ws[it.ws.length - 1];
  if (kg == null) return '';
  const lb = Math.round(kg * LB / 5) * 5;
  if (it.type === 'dumbbell_each') return `오늘 한 손 ${lb} lb`;
  let side = null;
  if (it.type === 'barbell' && lb > 45) side = sidePlates((lb - 45) / 2);
  if ((it.type === 'smith' || it.type === 'plate_loaded') && lb > 0) side = sidePlates(lb / 2);
  return `오늘 ${lb} lb${side && side.length ? `, 한쪽 ${side.join(' + ')}` : ''}`;
}
function foot(it) {
  if (it.levels) return `${it.level}단계, ${esc(it.levels[it.level - 1] || '')}`;
  const L = lastOf(it.cur);
  if (!L) return '';
  const reps = L.r.filter(v => v != null).join(' ');
  if (it.type === 'bodyweight') return `지난번 ${L.w[0] > 0 ? '+' + f1(L.w[0]) + ' kg, ' : ''}${reps}`;
  const w = L.w.filter(v => v != null);
  return `지난번 ${f1(w[w.length - 1])} kg, ${reps}`;
}
function setRow(it, i, s, warm) {
  const on = warm ? it.warm[s][2] : it.done[s];
  const w = warm ? it.warm[s][0] : it.ws[s];
  const rp = warm ? it.warm[s][1] : it.reps[s];
  const repTxt = rp != null ? `<span class="n">${rp}</span><span class="t">회</span>` : `<span class="n t">${rr(it.r)}</span><span class="t">회</span>`;
  let wcell = '<span></span>';
  if (!it.levels) {
    if (it.type === 'bodyweight') wcell = `<button class="v" type="button" data-a="pad" data-i="${i}" data-s="${s}" data-f="w" data-w="${warm ? 1 : 0}"><span class="n">${w > 0 ? '+' + f1(w) : '맨몸'}</span>${w > 0 ? ' kg' : ''}</button>`;
    else wcell = `<button class="v" type="button" data-a="pad" data-i="${i}" data-s="${s}" data-f="w" data-w="${warm ? 1 : 0}"><span class="n">${w == null ? '–' : f1(w)}</span> kg</button>`;
  }
  return `<div class="set line${warm ? ' warm' : ''}${on ? ' done' : ''}"><span class="i">${warm ? 'W' : s + 1}</span>${wcell}
    <button class="v" type="button" data-a="pad" data-i="${i}" data-s="${s}" data-f="r" data-w="${warm ? 1 : 0}">${repTxt}</button>
    <button class="ck" type="button" data-a="check" data-i="${i}" data-s="${s}" data-w="${warm ? 1 : 0}" aria-pressed="${on}" aria-label="${warm ? '웜업' : s + 1 + '세트'} 완료"><i>${CK}</i></button></div>`;
}
function vDone() {
  const A = S.active, res = A.result;
  const ses = sesDef(A.sid);
  let h = `<div><div class="date">${esc(shortName(ses.name))}, ${A.n}회차</div><h1 class="large">운동 완료</h1></div>`;
  h += `<div class="sec"><div class="list num">
    <div class="item line"><span class="grow">운동 시간</span><b>${dur(A.end - A.start)}</b></div>
    <div class="item line"><span class="grow">세트</span><b>${res.done} / ${res.total}</b></div>
    ${res.restAvg >= 1 ? `<div class="item line"><span class="grow">휴식 평균</span><b>${mmss(res.restAvg)}</b></div>` : ''}
  </div></div>`;
  if (res.ups.length) h += `<div class="sec"><div class="sec-h"><h2>다음에 오르는 종목</h2></div><div class="list num">${res.ups.map(u => `<div class="item line"><span class="grow">${esc(u.name)}</span><span><span class="chg">${u.fromT} → </span><b>${u.toT}</b></span></div>`).join('')}</div></div>`;
  if (res.same.length) h += `<div class="sec"><div class="sec-h"><h2>그대로</h2></div><div class="list num">${res.same.map(u => `<div class="item line"><span class="grow">${esc(u.name)}</span><span>${u.txt}</span></div>`).join('')}</div></div>`;
  h += `<button class="cta" type="button" data-a="commit" style="margin-top:-12px">저장</button>`;
  return { body: h };
}

/* ---------- 식단 ---------- */
function dayMeals(k) { return S.meals[k] || MEALN.map(() => []); }
function dayTotals(k) {
  const m = S.meals[k]; if (!m) return { K: 0, P: 0, n: 0 };
  let K = 0, P = 0, n = 0;
  m.forEach(a => a.forEach(f => { K += f.k; P += f.p; n++; }));
  return { K, P, n };
}
function dietMeters(k) {
  const t = dayTotals(k), st = S.settings;
  return `<div class="sec">${ui.tab === 'today' ? '<div class="sec-h"><h2>식단</h2></div>' : ''}<div class="list num">
    <div class="meter line"><div class="row"><span>칼로리</span><span><b>${comma(t.K)}</b> / ${comma(st.kcal)} kcal</span></div><div class="prog"><i style="width:${Math.min(100, t.K / st.kcal * 100)}%"></i></div></div>
    <div class="meter line"><div class="row"><span>단백질</span><span><b>${comma(t.P)}</b> / ${st.protein} g</span></div><div class="prog"><i style="width:${Math.min(100, t.P / st.protein * 100)}%"></i></div></div>
  </div></div>`;
}
function prevMeal(k, i) {
  const keys = Object.keys(S.meals).filter(x => x < k).sort().reverse();
  for (const x of keys) { const m = S.meals[x][i]; if (m && m.length) return m; }
  return null;
}
function vDiet() {
  const k = ui.dietDay || dkey();
  const meals = dayMeals(k);
  const isToday = k === dkey();
  let h = `<div><div class="date">${longDate(pdate(k))}</div><h1 class="large">식단</h1></div>`;
  h += dietMeters(k);
  h += `<div style="display:flex;flex-direction:column;gap:28px">` + meals.map((m, i) => {
    const kc = m.reduce((a, f) => a + f.k, 0);
    const pv = !m.length && prevMeal(k, i);
    return `<div class="sec"><div class="sec-h"><h2>${MEALN[i]}</h2>${kc ? `<span class="num">${comma(kc)} kcal</span>` : ''}</div><div class="list num">
      ${m.map((f, j) => `<button class="item line" type="button" data-a="foodMenu" data-i="${i}" data-j="${j}"><span class="grow">${esc(f.n)}</span><span>${comma(f.k)}</span></button>`).join('')}
      <div class="item line"><button class="addrow" type="button" data-a="foodSheet" data-i="${i}">추가</button>${pv ? `<button class="yday" type="button" data-a="yday" data-i="${i}">어제와 같게</button>` : ''}</div></div></div>`;
  }).join('') + `</div>`;
  return {
    l: `<button type="button" data-a="dietDay" data-d="-1">이전</button>`,
    r: isToday ? '' : `<button type="button" data-a="dietDay" data-d="1">다음</button>`,
    body: h,
  };
}

/* ---------- 기록 ---------- */
function latestBody(f) {
  for (let i = S.body.length - 1; i >= 0; i--) if (S.body[i][f] != null) return S.body[i];
  return null;
}
function liftSeries() {
  const out = {};
  LIFTS.forEach(([k, name]) => {
    const pts = [];
    S.logs.forEach(L => {
      const it = L.items.find(x => x.name === name && !x.skip);
      if (!it) return;
      let best = 0;
      it.r.forEach((r, s) => { const w = it.w[s]; if (r && w) best = Math.max(best, w * (1 + Math.min(r, 12) / 30)); });
      if (best) pts.push([L.date, round(best, 0.5)]);
    });
    out[k] = pts.length ? pts : [[S.lifts0.date, S.lifts0[k]]];
  });
  return out;
}
function niceStep(span) { for (const s of [0.5, 1, 2, 5, 10, 20, 25, 50]) if (span / s <= 5) return s; return 100; }
function chart(series) {
  const all = series.flatMap(s => s.pts);
  const ks = all.map(p => p[0]).sort();
  if (ks[0] === ks[ks.length - 1]) return '';
  const k0 = ks[0], k1 = ks[ks.length - 1], span = Math.max(1, daysBetween(k0, k1));
  const vs = all.map(p => p[1]);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (hi - lo < 1) { lo -= 0.5; hi += 0.5; }
  const step = niceStep(hi - lo);
  lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  const W = 340, H = 170, l = 34, r = 12, t = 10, bm = 22, iw = W - l - r, ih = H - t - bm;
  const x = k => l + iw * daysBetween(k0, k) / span, y = v => t + ih * (1 - (v - lo) / (hi - lo));
  const ink = 'var(--ink)', sep = 'var(--sep)';
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="그래프">`;
  for (let v = lo; v <= hi + 1e-9; v += step) s += `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" style="stroke:${sep}"/><text x="${l - 6}" y="${y(v) + 4}" text-anchor="end">${f1(v)}</text>`;
  const mid = addDays(k0, Math.round(span / 2));
  [[k0, 'start'], [mid, 'middle'], [k1, 'end']].forEach(([k, a]) => s += `<text x="${x(k)}" y="${H - 4}" text-anchor="${a}">${md(k)}</text>`);
  const dash = ['', '6 4', '2 3'];
  series.forEach((ser, i) => {
    const p = ser.pts.map((q, j) => `${j ? 'L' : 'M'}${x(q[0]).toFixed(1)} ${y(q[1]).toFixed(1)}`).join(' ');
    s += `<path d="${p}" fill="none" style="stroke:${ink}" stroke-width="2" ${dash[i] ? `stroke-dasharray="${dash[i]}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
    const lp = ser.pts[ser.pts.length - 1];
    s += `<circle cx="${x(lp[0])}" cy="${y(lp[1])}" r="4" style="fill:${ink}"/>`;
  });
  return `<div class="list"><div class="chart">${s}</svg></div></div>`;
}
function goalMeter(label, cur, start, goal, unit, act) {
  const pct = cur == null ? 0 : Math.max(0, Math.min(100, (cur - start) / ((goal - start) || 1) * 100));
  return `<button class="meter line" type="button" data-a="${act}"><div class="row"><span>${label}</span><span><b>${cur == null ? '–' : f1(cur)}</b> / ${f1(goal)} ${unit}</span></div><div class="prog"><i style="width:${pct}%"></i></div></button>`;
}
function vLog() {
  const k = ui.lg;
  let h = `<h1 class="large">기록</h1>`;
  h += `<div class="seg" role="group" aria-label="기록 종류">${[['w', '체중'], ['waist', '허리'], ['lift', '3대']].map(([a, b]) => `<button type="button" data-a="lg" data-k="${a}" aria-pressed="${a === k}">${b}</button>`).join('')}</div>`;
  if (k === 'lift') {
    const L = liftSeries();
    const last = LIFTS.map(([a]) => L[a][L[a].length - 1][1]);
    h += `<div class="sec"><div class="sec-h"><div class="big">3대 합 ${f1(last.reduce((a, b) => a + b, 0))} kg</div></div>${chart(LIFTS.map(([a]) => ({ pts: L[a] })))}</div>`;
    const dash = ['', '6 4', '2 3'];
    h += `<div class="sec"><div class="list num">${LIFTS.map(([a, n], i) => `<div class="item line"><svg width="28" height="8" style="flex:none"><line x1="0" x2="28" y1="4" y2="4" stroke="currentColor" stroke-width="2" ${dash[i] ? `stroke-dasharray="${dash[i]}"` : ''}/></svg><span class="grow">${n}</span><b>${f1(last[i])} kg</b></div>`).join('')}</div></div>`;
    h += `<div class="sec"><div class="sec-h"><h2>목표</h2><span>${goalDateTxt()}</span></div><div class="list num">${LIFTS.map(([a], i) => goalMeter(LIFT_LABEL[a], last[i], L[a][0][1], S.goals[a], 'kg', 'goal-' + a)).join('')}</div></div>`;
    return { body: h };
  }
  const unit = k === 'w' ? 'kg' : 'cm';
  const pts = S.body.filter(b => b[k] != null).map(b => [b.date, b[k]]);
  const lp = pts[pts.length - 1];
  let delta = '';
  if (pts.length > 1) {
    const d = lp[1] - pts[0][1], wk = Math.max(1, Math.round(daysBetween(pts[0][0], lp[0]) / 7));
    delta = `${d >= 0 ? '+' : ''}${f1(d)} ${unit}, ${wk}주`;
  }
  h += `<div class="sec"><div class="sec-h" style="align-items:flex-end"><div class="big">${lp ? f1(lp[1]) + ' ' + unit : '–'}</div><span class="num">${delta}</span></div>${chart([{ pts: pts.slice(-60) }])}</div>`;
  h += `<div class="sec"><div class="list num">${pts.slice(-5).reverse().map(p => `<button class="item line" type="button" data-a="bodyAdd" data-d="${p[0]}"><span class="grow">${md(p[0])}</span><b>${f1(p[1])} ${unit}</b></button>`).join('')}<div class="item line"><button class="addrow" type="button" data-a="bodyAdd">기록 추가</button></div></div></div>`;
  if (k === 'w') {
    const first = S.body.find(b => b.w != null);
    const cur = lp ? lp[1] : null, st = first ? first.w : cur;
    h += `<div class="sec"><div class="sec-h"><h2>목표</h2><span>${goalDateTxt()}</span></div><div class="list num">${goalMeter('체중', cur, st ?? 60, S.goals.weight, 'kg', 'goal-weight')}${goalMeter('장기', cur, st ?? 60, S.goals.longWeight, 'kg', 'goal-longWeight')}</div></div>`;
  }
  return { body: h };
}
function goalDateTxt() { const d = pdate(S.goals.weightBy); return `${d.getFullYear()}년 ${d.getMonth() + 1}월`; }

/* ---------- 리뷰 ---------- */
function weekRange(off) {
  const d = new Date(); const dow = (d.getDay() + 6) % 7;
  const mon = addDays(dkey(d), -dow + off * 7);
  return [mon, addDays(mon, 6)];
}
function photoDue() {
  const p = S.photos[S.photos.length - 1];
  return !p || daysBetween(p.date, dkey()) >= 14;
}
function weightTrend() {
  const today = dkey(), from = addDays(today, -14);
  const pts = S.body.filter(b => b.w != null && b.date >= from);
  if (pts.length < 2 || daysBetween(pts[0].date, pts[pts.length - 1].date) < 7) return null;
  const xs = pts.map(p => daysBetween(from, p.date)), ys = pts.map(p => p.w);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let num = 0, den = 0; xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
  return den ? num / den * 14 : null;
}
function kcalSuggest() {
  const last = S.kcalLog[S.kcalLog.length - 1];
  if (last && daysBetween(last.date, dkey()) < 14) return null;
  if (daysBetween(S.created, dkey()) < 14) return null;
  const ch = weightTrend();
  if (ch == null) return null;
  let d = 0;
  if (ch < 0.1) d = 150; else if (ch < 0.23) d = 100; else if (ch > 0.6) d = -150; else if (ch > 0.47) d = -100;
  if (!d) return null;
  return { ch, to: S.settings.kcal + d };
}
function vReview() {
  const [a, b] = weekRange(ui.week);
  const inR = k => k >= a && k <= b;
  const logs = S.logs.filter(L => inR(L.date));
  const days = []; for (let k = a; k <= b; k = addDays(k, 1)) days.push(k);
  const fd = days.map(dayTotals).filter(t => t.n);
  const avg = f => fd.length ? fd.reduce((x, t) => x + t[f], 0) / fd.length : null;
  const bw = S.body.filter(x => inR(x.date) && x.w != null), bwa = S.body.filter(x => inR(x.date) && x.waist != null);
  const ad = pdate(a), bd = pdate(b);
  let h = `<div><div class="date">${ad.getMonth() + 1}월 ${ad.getDate()}일 – ${ad.getMonth() === bd.getMonth() ? '' : bd.getMonth() + 1 + '월 '}${bd.getDate()}일</div><h1 class="large">주간 리뷰</h1></div>`;
  const rows = [];
  rows.push(`<div class="item line"><span class="grow">운동</span><b>${logs.length} / ${S.settings.perWeek}회${logs.length ? ', ' + dur(logs.reduce((x, L) => x + L.end - L.start, 0)) : ''}</b></div>`);
  rows.push(`<div class="item line"><span class="grow">칼로리 평균</span><b>${avg('K') == null ? '–' : comma(avg('K')) + ' kcal'}</b></div>`);
  rows.push(`<div class="item line"><span class="grow">단백질 평균</span><b>${avg('P') == null ? '–' : comma(avg('P')) + ' g'}</b></div>`);
  rows.push(`<div class="item line"><span class="grow">체중</span>${bw.length > 1 ? `<span><span class="chg">${f1(bw[0].w)} → </span><b>${f1(bw[bw.length - 1].w)} kg</b></span>` : `<b>${bw.length ? f1(bw[0].w) + ' kg' : '–'}</b>`}</div>`);
  rows.push(`<div class="item line"><span class="grow">허리</span><b>${bwa.length ? f1(bwa[bwa.length - 1].waist) + ' cm' : '–'}</b></div>`);
  h += `<div class="sec"><div class="list num">${rows.join('')}</div></div>`;
  const ups = logs.flatMap(L => L.ups || []);
  if (ups.length) h += `<div class="sec"><div class="sec-h"><h2>이번 주에 오른 무게</h2></div><div class="list num">${ups.map(u => `<div class="item line"><span class="grow">${esc(u.name)}</span><span><span class="chg">${u.fromT} → </span><b>${u.toT}</b></span></div>`).join('')}</div></div>`;
  if (ui.week === 0) {
    const ch = weightTrend(), sg = kcalSuggest();
    if (ch != null) {
      h += `<div class="sec"><div class="sec-h"><h2>칼로리</h2></div><div class="list num">
        <div class="item line"><span class="grow">2주 체중 변화</span><b>${ch >= 0 ? '+' : ''}${f1(ch)} kg</b></div>
        ${sg ? `<div class="item line"><span class="grow">목표 칼로리</span><span><span class="chg">${comma(S.settings.kcal)} → </span><b>${comma(sg.to)} kcal</b></span></div><div class="item line"><button class="addrow" type="button" data-a="kcalApply">${comma(sg.to)} kcal로 바꾸기</button></div>` : `<div class="item line"><span class="grow">목표 칼로리</span><b>${comma(S.settings.kcal)} kcal</b></div>`}
      </div></div>`;
    }
  }
  const ph = S.photos.slice(-2);
  h += `<div class="sec"><div class="sec-h"><h2>바디 사진</h2><span class="num">2주마다</span></div><div class="photos num">`;
  const tiles = ph.map(photoTile);
  if (photoDue()) tiles.push(`<label class="photo slot"><b>${md(dkey())}</b><span class="b" style="min-height:44px;display:flex;align-items:center">사진 찍기</span><input type="file" accept="image/*" capture="environment" data-a="photoIn" hidden></label>`);
  h += tiles.slice(-2).join('') + `</div>${S.photos.length ? `<div class="list"><button class="item line" type="button" data-a="photos"><span class="grow">모든 사진</span><span class="num">${S.photos.length}</span>${CHEV}</button></div>` : ''}</div>`;
  return {
    l: `<button type="button" data-a="week" data-d="-1">이전</button>`,
    r: ui.week < 0 ? `<button type="button" data-a="week" data-d="1">다음</button>` : '',
    body: h,
  };
}

const photoTile = p => `<button type="button" class="ptile" data-a="viewPhoto" data-id="${p.id}"><span class="photo"><img data-photo="${p.id}" alt="${md(p.date)} 사진"></span><b>${md(p.date)}</b></button>`;

/* ---------- 하위 화면 ---------- */
const sw = (id, on, label) => `<label class="sw"><input type="checkbox" data-a="${id}" ${on ? 'checked' : ''} aria-label="${label}"></label>`;
function vSettings() {
  const st = S.settings, g = S.goals;
  let h = '';
  h += `<div class="sec"><div class="sec-h"><h2>목표</h2><label style="position:relative"><span>${goalDateTxt()}</span><input type="date" data-a="goalDate" value="${g.weightBy}" style="position:absolute;inset:0;opacity:0" aria-label="목표 날짜"></label></div><div class="list num">
    <button class="item line" type="button" data-a="goal-weight"><span class="grow">체중</span><b>${f1(g.weight)} kg</b>${CHEV}</button>
    <button class="item line" type="button" data-a="goal-longWeight"><span class="grow">장기 체중</span><b>${f1(g.longWeight)} kg</b>${CHEV}</button>
    ${LIFTS.map(([k]) => `<button class="item line" type="button" data-a="goal-${k}"><span class="grow">${LIFT_LABEL[k]}</span><b>${f1(g[k])} kg</b>${CHEV}</button>`).join('')}
    <button class="item line" type="button" data-a="setKcal"><span class="grow">칼로리</span><b>${comma(st.kcal)} kcal</b>${CHEV}</button>
    <button class="item line" type="button" data-a="setKcal"><span class="grow">단백질</span><b>${st.protein} g</b>${CHEV}</button>
  </div></div>`;
  h += `<div class="sec"><div class="sec-h"><h2>알림</h2></div><div class="list num">
    <button class="item line" type="button" data-a="wTime"><span class="grow">운동</span><b>${st.workoutTime}</b>${CHEV}</button>
    <a class="item line addrow" href="${calLink('workout')}" target="_blank" rel="noopener">캘린더에 운동 알림 추가</a>
    <div class="item line"><span class="grow">체중, 리뷰, 사진</span><b>일 ${st.weeklyTime}</b></div>
    <a class="item line addrow" href="${calLink('weekly')}" target="_blank" rel="noopener">캘린더에 일요일 알림 추가</a>
    <div class="item line"><span class="grow">휴식 끝 진동</span>${sw('vib', st.vibrate, '휴식 끝 진동')}</div>
  </div></div>`;
  h += `<div class="sec"><div class="sec-h"><h2>운동</h2></div><div class="list num">
    <button class="item line" type="button" data-a="perWeek"><span class="grow">주 횟수</span><b>${st.perWeek}회, ${workDays().map(c => WD[DAYCODE.indexOf(c)]).join(' ')}</b>${CHEV}</button>
    <button class="item line" type="button" data-a="deloadEvery"><span class="grow">디로드</span><b>${st.deloadEvery}회차마다</b>${CHEV}</button>
    <button class="item line" type="button" data-a="dbStep"><span class="grow">덤벨 간격</span><b>${f1(st.dbStep)} kg</b>${CHEV}</button>
    <button class="item line" type="button" data-a="warmRest"><span class="grow">웜업 휴식</span><b>${mmss(st.warmRest)}</b>${CHEV}</button>
  </div></div>`;
  h += `<div class="sec"><div class="sec-h"><h2>식단</h2></div><div class="list">
    <button class="item line" type="button" data-a="foods"><span class="grow">자주 먹는 음식</span><span class="num">${S.foods.length}</span>${CHEV}</button>
  </div></div>`;
  if (installEvt && !isStandalone()) h = `<div class="list"><button class="item line addrow" type="button" data-a="install">앱 설치</button></div>` + h;
  const bk = S.backup;
  h += `<div class="sec"><div class="sec-h"><h2>백업</h2></div><div class="list num">
    <button class="item line" type="button" data-a="driveConnect"><span class="grow">구글 드라이브</span><b>${!st.clientId ? '설정' : drive.hasToken() ? '연결됨' : '연결'}</b>${CHEV}</button>
    <div class="item line"><span class="grow">마지막 백업</span><b>${bk.last ? md(dkey(new Date(bk.last))) + ' ' + new Date(bk.last).toTimeString().slice(0, 5) : '–'}</b></div>
    <div class="item line"><button class="addrow" type="button" data-a="backupNow">지금 백업</button></div>
    <div class="item line"><button class="addrow" type="button" data-a="exportFile">파일로 내보내기</button></div>
    <div class="item line"><button class="addrow" type="button" data-a="restoreAsk">복원</button></div>
  </div></div>`;
  return { l: backBtn(), c: '설정', body: h };
}
const DAYCODE = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const WORKDAYS = { 3: ['MO', 'WE', 'FR'], 4: ['MO', 'TU', 'TH', 'FR'], 5: ['MO', 'TU', 'WE', 'TH', 'FR'], 6: ['MO', 'TU', 'WE', 'TH', 'FR', 'SA'] };
const workDays = () => WORKDAYS[S.settings.perWeek] || WORKDAYS[6];
function calLink(kind) {
  const st = S.settings;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Seoul';
  const t = (kind === 'workout' ? st.workoutTime : st.weeklyTime).replace(':', '');
  let d = new Date(); d.setDate(d.getDate() + 1);
  const want = kind === 'weekly' ? ['SU'] : workDays();
  while (!want.includes(DAYCODE[d.getDay()])) d.setDate(d.getDate() + 1);
  const day = dkey(d).replace(/-/g, '');
  const endH = p2((+t.slice(0, 2) + 1) % 24) + t.slice(2);
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: kind === 'workout' ? '운동' : '체중, 주간 리뷰, 사진',
    dates: `${day}T${t}00/${day}T${endH}00`,
    ctz: tz,
    recur: 'RRULE:FREQ=WEEKLY;BYDAY=' + (kind === 'workout' ? workDays().join(',') : 'SU'),
    details: location.origin + location.pathname,
  });
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}
function vPhotos() {
  let h = `<h1 class="large">사진</h1>`;
  h += `<div class="list"><label class="item line addrow">사진 찍기<input type="file" accept="image/*" capture="environment" data-a="photoIn"></label><label class="item line addrow">앨범에서 고르기<input type="file" accept="image/*" data-a="photoIn"></label></div>`;
  if (S.photos.length) h += `<div class="photos num">${S.photos.slice().reverse().map(photoTile).join('')}</div>`;
  return { l: backBtn(), c: '', body: h };
}
function vFoods() {
  let h = `<h1 class="large">자주 먹는 음식</h1><div class="list num">`;
  h += S.foods.map((f, i) => `<button class="item line" type="button" data-a="foodEdit" data-i="${i}"><span class="grow">${esc(f.n)}</span><span>${comma(f.k)} kcal, ${f.p} g</span></button>`).join('');
  h += `<div class="item line"><button class="addrow" type="button" data-a="foodEdit" data-i="-1">추가</button></div></div>`;
  return { l: backBtn(), body: h };
}
function vLogDetail(o) {
  const L = S.logs.find(x => x.id === o.id);
  if (!L) return { l: backBtn(), body: '' };
  let h = `<div><div class="date">${longDate(pdate(L.date))}, ${L.n}회차</div><h1 class="large">${esc(shortName(sesDef(L.sid).name))}</h1></div>`;
  h += `<div class="sec"><div class="list num"><div class="item line"><span class="grow">운동 시간</span><b>${dur(L.end - L.start)}</b></div></div></div>`;
  h += `<div class="sec"><div class="list num">${L.items.map(it => `<div class="item line"><span class="grow">${esc(it.name)}</span><span>${it.skip ? '생략' : itemTxt(it)}</span></div>`).join('')}</div></div>`;
  return { l: backBtn(), body: h };
}
function itemTxt(it) {
  const reps = it.r.filter(v => v != null).join(' ');
  if (it.level) return `${it.level}단계, ${reps}`;
  const w = it.w.filter((v, s) => v != null && it.r[s] != null);
  if (!w.length) return reps;
  const lw = w[w.length - 1];
  if (it.type === 'bodyweight') return lw > 0 ? `+${f1(lw)} kg, ${reps}` : reps;
  return `${f1(lw)} kg, ${reps}`;
}
const TABV = { today: vToday, work: vWork, diet: vDiet, log: vLog, review: vReview };
const SUB = { settings: vSettings, photos: vPhotos, foods: vFoods, logd: vLogDetail };

/* ================= 사진 표시 ================= */
const urlCache = new Map();
async function fillPhotos() {
  for (const img of document.querySelectorAll('img[data-photo]')) {
    const id = img.dataset.photo;
    if (!urlCache.has(id)) {
      const b = await db.get(id, 'photos');
      if (!b) continue;
      urlCache.set(id, URL.createObjectURL(b));
    }
    img.src = urlCache.get(id);
  }
}
new MutationObserver(() => fillPhotos()).observe(document.body, { childList: true, subtree: true });

async function addPhoto(file) {
  const blob = await shrink(file, 1440);
  const id = 'p' + uid();
  await db.put(id, blob, 'photos');
  S.photos.push({ id, date: dkey() });
  S.photos.sort((a, b) => a.date < b.date ? -1 : 1);
  save(); rerender();
}
function shrink(file, max) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(b => { URL.revokeObjectURL(img.src); res(b || file); }, 'image/jpeg', 0.85);
    };
    img.onerror = () => res(file);
    img.src = URL.createObjectURL(file);
  });
}

/* ================= 시트 ================= */
function openSheet(html, bare) {
  const s = $('sheet');
  s.className = 'sheet' + (bare ? ' bare' : '');
  s.innerHTML = html; s.hidden = false; $('dim').hidden = false;
  s.scrollTop = 0;
}
function closeSheet() { $('sheet').hidden = true; $('dim').hidden = true; $('sheet').innerHTML = ''; ui.sheet = null; pad = null; }
function menu(items, text) {
  ui.menu = items;
  openSheet(`<div class="menu">${text ? `<div class="txt">${text}</div>` : ''}${items.map((x, i) => `<button type="button" data-a="menuPick" data-i="${i}" class="${x[2] ? 'b' : ''}">${x[0]}</button>`).join('')}</div><div class="menu"><button type="button" data-a="close" class="b">${ui.menuCancel || '취소'}</button></div>`, true);
  ui.menuCancel = null;
}

/* 숫자 패드 */
let pad = null;
function openPad(o) {
  pad = { field: 0, fresh: true, unit: 'kg', ...o };
  pad.fields.forEach(f => f.v = (f.v == null || f.v === '' || isNaN(f.v)) ? '' : f1(+f.v));
  paintPad();
}
function paintPad() {
  const one = pad.fields.length === 1;
  const lbIn = pad.unit === 'lb';
  const cells = pad.fields.map((f, i) => {
    let unit = f.unit, sub = f.label || '';
    if (f.conv) { unit = lbIn ? 'lb' : 'kg'; const v = parseFloat(f.v) || 0; sub = lbIn ? `= ${f1(v / LB)} kg` : `= ${f1(v * LB)} lb`; }
    return `<button type="button" data-a="padField" data-i="${i}" aria-pressed="${i === pad.field}"><span class="n">${f.v || '0'}${unit ? ` <small>${unit}</small>` : ''}</span><span>${sub}</span></button>`;
  }).join('');
  openSheet(`<div class="grab"></div>
    <div class="sheet-top"><button type="button" data-a="close">취소</button><h3>${esc(pad.title)}</h3><button type="button" data-a="padSave" class="b">완료</button></div>
    <div class="pair" style="grid-template-columns:${one ? '1fr' : '1fr 1fr'}">${cells}</div>
    ${pad.unitToggle ? `<div class="seg" role="group" aria-label="입력 단위"><button type="button" data-a="padUnit" data-u="kg" aria-pressed="${!lbIn}">kg로 입력</button><button type="button" data-a="padUnit" data-u="lb" aria-pressed="${lbIn}">lb로 입력</button></div>` : ''}
    <div class="keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map(k => `<button type="button" data-a="key" data-k="${k}" aria-label="${k === '⌫' ? '지우기' : k}">${k}</button>`).join('')}</div>`);
}
function padKey(k) {
  const f = pad.fields[pad.field];
  let v = pad.fresh ? '' : f.v; pad.fresh = false;
  if (k === '⌫') v = v.slice(0, -1);
  else if (k === '.') { if (f.dec && !v.includes('.')) v = (v || '0') + '.'; }
  else v = (v + k).slice(0, f.max || 5);
  f.v = v; paintPad();
}
function padValues() {
  return pad.fields.map(f => {
    let v = parseFloat(f.v);
    if (isNaN(v)) return null;
    if (f.conv && pad.unit === 'lb') v = Math.round(v / LB * 10) / 10;
    return v;
  });
}

/* lb 환산 */
function convSheet() {
  const A = S.active;
  let kg = 20;
  if (A) { const it = A.items.find(x => !x.skip && x.done.some(d => !d) && x.w) || A.items.find(x => x.w); if (it && it.w) kg = it.ws[it.done.indexOf(false)] ?? it.w; }
  openSheet(`<div class="grab"></div>
    <div class="sheet-top"><span></span><h3>lb 환산</h3><button type="button" data-a="close" class="b">완료</button></div>
    <div class="conv"><label><input id="cv-kg" inputmode="decimal" value="${f1(kg)}" aria-label="킬로그램"><span>kg</span></label><span>=</span><label><input id="cv-lb" inputmode="decimal" value="${f1(kg * LB)}" aria-label="파운드"><span>lb</span></label></div>
    <div class="list num" id="cv-plates"></div>`);
  paintPlates();
}
function paintPlates() {
  const kg = parseFloat($('cv-kg').value);
  let side = '';
  if (kg > 20.4) {
    let rem = (kg * LB - 45) / 2; const used = [];
    for (const p of [45, 35, 25, 10, 5, 2.5]) while (rem >= p - 0.6) { used.push(p); rem -= p; }
    if (used.length) side = `<div class="item line"><span class="grow">바벨 한쪽</span><b>${used.join(' + ')} lb</b></div>`;
  }
  $('cv-plates').innerHTML = side + [45, 35, 25, 10, 5, 2.5].map(p => `<div class="item line"><span class="grow">원판 ${p} lb</span><b>${f1(p / LB)} kg</b></div>`).join('');
}

/* 음식 시트 */
function foodSheet(i) {
  ui.meal = i;
  openSheet(`<div class="grab"></div>
    <div class="sheet-top"><button type="button" data-a="close">취소</button><h3>${MEALN[i]}</h3><span></span></div>
    <div class="list num">${S.foods.map((f, k) => `<button class="item line" type="button" data-a="foodPick" data-k="${k}"><span class="grow">${esc(f.n)}</span><span>${comma(f.k)} kcal</span></button>`).join('')}</div>
    <div class="sec"><div class="manual"><input class="field" id="m-n" placeholder="음식" aria-label="음식 이름"><input class="field" id="m-k" inputmode="numeric" placeholder="kcal" aria-label="칼로리"><input class="field" id="m-p" inputmode="numeric" placeholder="g" aria-label="단백질"></div>
    <button class="cta" type="button" data-a="foodManual">추가</button></div>`);
}
function foodEditSheet(i) {
  const f = i >= 0 ? S.foods[i] : { n: '', k: '', p: '' };
  ui.foodEdit = i;
  openSheet(`<div class="grab"></div>
    <div class="sheet-top"><button type="button" data-a="close">취소</button><h3>${i >= 0 ? '음식' : '추가'}</h3><button type="button" data-a="foodSave" class="b">저장</button></div>
    <div class="manual"><input class="field" id="e-n" value="${esc(f.n)}" placeholder="음식" aria-label="음식 이름"><input class="field" id="e-k" inputmode="numeric" value="${f.k}" placeholder="kcal" aria-label="칼로리"><input class="field" id="e-p" inputmode="numeric" value="${f.p}" placeholder="g" aria-label="단백질"></div>
    ${i >= 0 ? `<div class="menu"><button type="button" data-a="foodDel">삭제</button></div>` : ''}`);
}

/* ================= 운동 진행 ================= */
let wakeLock = null;
async function lockScreen() {
  try { if ('wakeLock' in navigator && !wakeLock && S.active && S.active.phase === 'run') { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => wakeLock = null); } } catch (e) { /* 지원 안 함 */ }
}
function unlockScreen() { try { wakeLock && wakeLock.release(); } catch (e) { /* 무시 */ } wakeLock = null; }

function startWorkout() {
  const P = nextPlan();
  P.items.forEach((it, i) => { if (i === 0) it.warm = autoWarm(it); });
  S.active = { ...P, start: Date.now(), phase: 'run', rest: null, lastDone: null, rests: [] };
  ui.tab = 'work'; ui.stack = [];
  save(true); lockScreen(); render();
}
function startRest(sec, label) {
  S.active.rest = { end: Date.now() + sec * 1000, total: sec, label };
  paintRest();
}
function paintRest() {
  const A = S.active, r = A && A.phase === 'run' && A.rest;
  const show = !!r && ui.tab === 'work' && !ui.stack.length;
  $('rest').hidden = !show;
  if (!show) return;
  const left = Math.max(0, (r.end - Date.now()) / 1000);
  $('rest-lbl').textContent = r.label;
  $('rest-t').textContent = mmss(Math.ceil(left));
  $('rest-track').style.width = (left / r.total * 100) + '%';
}
function tick() {
  const A = S && S.active;
  if (!A || A.phase !== 'run') return;
  const c = document.querySelector('[data-clock]');
  if (c) c.textContent = mmss((Date.now() - A.start) / 1000);
  if (A.rest && Date.now() >= A.rest.end) {
    A.rest = null; save();
    if (S.settings.vibrate && navigator.vibrate) navigator.vibrate([250, 120, 250]);
  }
  paintRest();
}
setInterval(tick, 1000);

function checkSet(i, s, warm) {
  const A = S.active, it = A.items[i];
  if (warm) {
    it.warm[s][2] = !it.warm[s][2];
    if (it.warm[s][2]) startRest(S.settings.warmRest, '웜업 휴식');
  } else {
    if (!it.done[s] && it.ws[s] == null && !it.levels && it.type !== 'bodyweight') { ACT.pad({ i, s, f: 'w', w: '0' }); return; }
    it.done[s] = !it.done[s];
    if (it.done[s]) {
      if (it.reps[s] == null) it.reps[s] = it.r[1];
      markDone(it);
    }
  }
  save(); rerender();
}
function markDone(it) {
  const A = S.active, now = Date.now();
  if (A.lastDone && now - A.lastDone < 10 * 60000) A.rests.push((now - A.lastDone) / 1000);
  A.lastDone = now;
  const left = A.items.some(x => !x.skip && x.done.some(d => !d));
  if (left) startRest(it.rest, '휴식'); else A.rest = null;
}

function evaluate(A) {
  const ups = [], same = [], items = [];
  let done = 0, total = 0;
  A.items.forEach(it => {
    if (!it.skip) { total += it.sets; done += it.done.filter(Boolean).length; }
    const r = it.reps.map((v, s) => it.done[s] ? v : null);
    const w = it.ws.map((v, s) => it.done[s] ? v : null);
    items.push({ name: it.cur, orig: it.name, type: it.type, skip: it.skip, level: it.level, w, r, warm: it.warm.filter(x => x[2]).map(x => [x[0], x[1]]) });
    if (it.skip || !it.done.some(Boolean)) return;
    const ok = it.done.every(Boolean) && it.reps.every(v => v != null && v >= it.r[1]);
    const lastW = [...w].reverse().find(v => v != null);
    const st = { name: it.cur };
    if (it.levels) {
      st.level = it.level;
      if (ok && !A.deload && it.level < it.levels.length) { st.level = it.level + 1; ups.push({ name: it.cur, fromT: `${it.level}단계`, toT: `${it.level + 1}단계`, st }); return; }
      same.push({ name: it.cur, txt: `${it.level}단계, ${r.filter(v => v != null).join(' ')}`, st }); return;
    }
    st.w = lastW ?? it.w;
    if (ok && !A.deload && st.w != null) {
      const to = Math.round((st.w + (it.type === 'bodyweight' ? 2.5 : inc(it.type, it.cur))) * 100) / 100;
      const fmtW = v => it.type === 'bodyweight' ? (v > 0 ? `+${f1(v)} kg` : '맨몸') : `${f1(v)} kg`;
      ups.push({ name: it.cur, fromT: it.type === 'bodyweight' ? fmtW(st.w) : f1(st.w), toT: fmtW(to), st: { ...st, from: st.w, w: to } });
      return;
    }
    const wt = st.w == null ? '' : it.type === 'bodyweight' ? (st.w > 0 ? `+${f1(st.w)} kg, ` : '') : `${f1(st.w)} kg, `;
    same.push({ name: it.cur, txt: wt + r.filter(v => v != null).join(' '), st });
  });
  const restAvg = A.rests.length ? A.rests.reduce((a, b) => a + b, 0) / A.rests.length : 0;
  return { ups, same, items, done, total, restAvg };
}
function finishWorkout() {
  const A = S.active;
  A.end = Date.now(); A.rest = null;
  A.result = evaluate(A);
  A.phase = 'done';
  unlockScreen(); save(true); render();
}
function commitWorkout() {
  const A = S.active, res = A.result;
  const log = { id: uid(), date: dkey(new Date(A.start)), sid: A.sid, n: A.n, deload: A.deload, start: A.start, end: A.end, items: res.items, ups: res.ups.map(u => ({ name: u.name, fromT: u.fromT, toT: u.toT })), rest: Math.round(res.restAvg) };
  [...res.ups, ...res.same].forEach(u => {
    const e = S.ex[u.name] || (S.ex[u.name] = {});
    if (u.st.level != null) e.level = u.st.level;
    if (u.st.w !== undefined) e.w = u.st.w;
    if (u.st.from != null) e.from = u.st.from; else delete e.from;
  });
  S.logs.push(log);
  S.count++;
  S.cycleDone = [...(S.cycleDone || []), A.sid];
  if (R.order.every(id => S.cycleDone.includes(id))) { S.cycleDone = []; S.cursor = 0; }
  else S.cursor = R.order.indexOf(nextSid());
  S.pick = null;
  if (A.deload) { S.forceDeload = false; S.deloadHint = null; }
  checkDeloadHint(log);
  S.active = null;
  ui.tab = 'today'; ui.stack = [];
  save(true); render();
  autoBackup();
}
function checkDeloadHint(log) {
  if (log.deload) return;
  for (const it of log.items) {
    if (it.skip || it.level) continue;
    const hist = S.logs.map(L => L.items.find(x => x.name === it.name && !x.skip)).filter(Boolean).slice(-3);
    if (hist.length < 3) continue;
    const tot = hist.map(x => x.r.reduce((a, b) => a + (b || 0), 0));
    const sameW = hist.every(x => Math.max(...x.w.filter(v => v != null)) <= Math.max(...hist[0].w.filter(v => v != null)));
    if (sameW && tot[2] < tot[1] && tot[1] < tot[0]) { S.deloadHint = it.name; return; }
  }
}

/* ================= 백업 ================= */
async function snapshot() {
  const photos = [];
  for (const p of S.photos) {
    const b = await db.get(p.id, 'photos');
    if (b) photos.push({ ...p, data: await blobToData(b) });
  }
  return JSON.stringify({ app: 'matasaburo', v: 1, at: new Date().toISOString(), state: S, photos });
}
const blobToData = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
async function restoreFrom(text) {
  const j = JSON.parse(text);
  if (!j || j.app !== 'matasaburo' || !j.state) throw new Error('형식');
  await db.clear('photos');
  for (const p of j.photos || []) {
    const b = await (await fetch(p.data)).blob();
    await db.put(p.id, b, 'photos');
  }
  urlCache.clear();
  S = migrate(j.state);
  await save(true);
  ui.stack = []; ui.tab = 'today'; closeSheet(); render();
  toast('복원했어요');
}
async function backupDrive(interactive) {
  const st = S.settings;
  if (!st.clientId) return false;
  if (!drive.hasToken()) { if (!interactive) return false; await drive.connect(st.clientId); }
  const id = await drive.upload(await snapshot(), S.backup.fileId);
  S.backup.fileId = id; S.backup.last = Date.now(); save();
  return true;
}
async function autoBackup() {
  try { if (await backupDrive(false)) rerender(); } catch (e) { /* 다음에 */ }
}
async function exportFile() {
  const text = await snapshot();
  const name = `matasaburo-${dkey()}.json`;
  const file = new File([text], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: name });
      S.backup.last = Date.now(); save(); rerender(); return;
    }
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  S.backup.last = Date.now(); save(); rerender();
}

/* ================= 토스트 ================= */
function toast(t) {
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = t; el.setAttribute('role', 'status');
  $('app').appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

/* ================= 동작 ================= */
const ACT = {
  tab: d => { ui.tab = d.k; ui.stack = []; ui.memoEdit = null; if (d.k === 'diet') ui.dietDay = null; if (d.k === 'review') ui.week = 0; render(); },
  back: () => { ui.stack.pop(); render(); },
  settings: () => push('settings'),
  photos: () => push('photos'),
  foods: () => push('foods'),
  logd: d => push('logd', { id: d.id }),
  goWork: () => { ui.tab = 'work'; ui.stack = []; lockScreen(); render(); },
  start: () => { if (S.active) { ACT.goWork(); return; } startWorkout(); },
  close: () => closeSheet(),
  menuPick: d => { const f = ui.menu[+d.i][1]; closeSheet(); f(); },

  /* 운동 */
  check: d => checkSet(+d.i, +d.s, d.w === '1'),
  pad: d => {
    const A = S.active, i = +d.i, s = +d.s, warm = d.w === '1', it = A.items[i];
    const fields = [];
    const bwAdd = it.type === 'bodyweight';
    if (!it.levels) fields.push({ k: 'w', v: warm ? it.warm[s][0] : it.ws[s], unit: bwAdd ? 'kg' : null, conv: !bwAdd, dec: true, label: bwAdd ? '추가 무게' : '' });
    const rv = warm ? it.warm[s][1] : (it.reps[s] ?? it.r[1]);
    fields.push({ k: 'r', v: rv, unit: null, label: '회', max: 3 });
    openPad({
      title: `${it.cur} ${warm ? '웜업' : (s + 1) + '세트'}`, fields, unitToggle: !bwAdd && !it.levels,
      field: d.f === 'r' || it.levels ? fields.length - 1 : 0,
      onSave: vals => {
        const w = it.levels ? null : vals[0], r = vals[vals.length - 1];
        if (warm) { if (w != null) it.warm[s][0] = w; if (r != null) it.warm[s][1] = r; }
        else {
          if (w != null && !it.levels) { const old = it.ws[s]; for (let x = s; x < it.sets; x++) if (x === s || (!it.done[x] && it.ws[x] === old)) it.ws[x] = w; }
          if (r != null) it.reps[s] = r;
          if (d.f === 'r' && !it.done[s] && r != null) { it.done[s] = true; markDone(it); }
        }
        save(); rerender();
      },
    });
  },
  padField: d => { pad.field = +d.i; pad.fresh = true; paintPad(); },
  padUnit: d => {
    if (d.u === pad.unit) return;
    const f = pad.fields.find(x => x.conv);
    if (f) { const v = parseFloat(f.v) || 0; f.v = f1(d.u === 'lb' ? v * LB : v / LB); pad.field = pad.fields.indexOf(f); }
    pad.unit = d.u; pad.fresh = true; paintPad();
  },
  key: d => padKey(d.k),
  padSave: () => { const v = padValues(), fn = pad.onSave; closeSheet(); fn(v); },
  exMenu: d => {
    const A = S.active, i = +d.i, it = A.items[i];
    const memo = (S.ex[it.cur] || {}).memo;
    const items = [];
    if (!it.levels && it.type !== 'bodyweight') items.push(['웜업 추가', () => {
      const k = it.warm.length, base = it.w || it.ws[0] || 20;
      it.warm.push([round(base * [0.5, 0.7, 0.85][Math.min(k, 2)], 2.5), [10, 5, 3][Math.min(k, 2)], false]);
      save(); rerender();
    }]);
    items.push([memo ? '메모 수정' : '메모', () => { ui.memoEdit = i; rerender(); }]);
    items.push(['세트 추가', () => { it.sets++; it.ws.push(it.ws[it.ws.length - 1]); it.reps.push(null); it.done.push(false); save(); rerender(); }]);
    if (it.sets > 1 && !it.done[it.sets - 1]) items.push(['세트 빼기', () => { it.sets--; it.ws.pop(); it.reps.pop(); it.done.pop(); save(); rerender(); }]);
    if (it.cur !== it.name) items.push(['원래 종목으로', () => swapEx(i, it.name)]);
    it.alts.filter(a => a !== it.cur).forEach(a => items.push(['대체: ' + a, () => swapEx(i, a)]));
    items.push([it.skip ? '생략 취소' : '오늘 생략', () => { it.skip = !it.skip; save(); rerender(); }]);
    menu(items);
  },
  memo: d => { ui.memoEdit = +d.i; rerender(); },
  restPlus: () => { const r = S.active && S.active.rest; if (!r) return; r.end += 15000; r.total = Math.max(r.total, (r.end - Date.now()) / 1000); save(); paintRest(); },
  restSkip: () => { if (!S.active) return; S.active.rest = null; save(); paintRest(); },
  conv: () => convSheet(),
  endAsk: () => {
    const A = S.active, L = A.items.filter(x => !x.skip);
    const t = L.reduce((x, e) => x + e.sets, 0), dn = L.reduce((x, e) => x + e.done.filter(Boolean).length, 0);
    ui.menuCancel = '계속하기';
    menu([['운동 끝내기', finishWorkout, true], ['저장 안 하고 끝내기', () => {
      ui.menuCancel = '계속하기';
      menu([['기록 버리기', () => { S.active = null; unlockScreen(); save(true); ui.tab = 'today'; render(); }, true]], '이번 운동 기록이 모두 사라져요');
    }]], dn < t ? `세트 ${t}개 중 ${dn}개를 했어요` : '모든 세트를 했어요');
  },
  commit: () => commitWorkout(),
  deloadAsk: () => menu([['다음 운동을 디로드로', () => { S.forceDeload = true; save(); render(); }, true], ['제안 지우기', () => { S.deloadHint = null; save(); render(); }]], `${esc(S.deloadHint)} 횟수가 2회 연속 줄었어요`),

  /* 식단 */
  dietDay: d => { const k = ui.dietDay || dkey(); const n = addDays(k, +d.d); ui.dietDay = n >= dkey() ? null : n; render(); },
  foodSheet: d => foodSheet(+d.i),
  foodPick: d => { addFood(ui.meal, S.foods[+d.k]); closeSheet(); },
  foodManual: () => {
    const n = $('m-n').value.trim(), k = +$('m-k').value, p = +$('m-p').value || 0;
    if (!n || !k) { (!n ? $('m-n') : $('m-k')).focus(); return; }
    const f = { n, k, p };
    if (!S.foods.some(x => x.n === n)) S.foods.push(f);
    addFood(ui.meal, f); closeSheet();
  },
  foodMenu: d => {
    const k = ui.dietDay || dkey(), i = +d.i, j = +d.j;
    const f = S.meals[k][i][j];
    menu([['삭제', () => { S.meals[k][i].splice(j, 1); save(); rerender(); }, true]], `${esc(f.n)}, ${comma(f.k)} kcal, ${f.p} g`);
  },
  yday: d => { const k = ui.dietDay || dkey(), i = +d.i; const pv = prevMeal(k, i); if (!pv) return; const m = dayMeals(k); m[i] = pv.map(f => ({ ...f })); S.meals[k] = m; save(); rerender(); },
  foodEdit: d => foodEditSheet(+d.i),
  foodSave: () => {
    const n = $('e-n').value.trim(), k = +$('e-k').value, p = +$('e-p').value || 0;
    if (!n || !k) return;
    if (ui.foodEdit >= 0) S.foods[ui.foodEdit] = { n, k, p }; else S.foods.push({ n, k, p });
    save(); closeSheet(); rerender();
  },
  foodDel: () => { S.foods.splice(ui.foodEdit, 1); save(); closeSheet(); rerender(); },

  /* 기록 */
  lg: d => { ui.lg = d.k; render(); },
  bodyAdd: d => {
    const k = d.d || dkey();
    const e = S.body.find(b => b.date === k) || {};
    const lw = latestBody('w'), lwa = latestBody('waist');
    openPad({
      title: k === dkey() ? '오늘' : kdate(k),
      fields: [{ k: 'w', v: e.w ?? (lw ? lw.w : ''), unit: 'kg', label: '체중', dec: true }, { k: 'waist', v: e.waist ?? (lwa ? lwa.waist : ''), unit: 'cm', label: '허리', dec: true }],
      field: ui.tab === 'log' && ui.lg === 'waist' ? 1 : 0,
      onSave: ([w, waist]) => {
        let b = S.body.find(x => x.date === k);
        if (!b) { b = { date: k }; S.body.push(b); S.body.sort((a, c) => a.date < c.date ? -1 : 1); }
        b.w = w; b.waist = waist;
        if (w == null && waist == null) S.body = S.body.filter(x => x !== b);
        save(); rerender();
      },
    });
  },
  week: d => { ui.week = Math.min(0, ui.week + +d.d); render(); },
  kcalApply: () => { const sg = kcalSuggest(); if (!sg) return; S.kcalLog.push({ date: dkey(), from: S.settings.kcal, to: sg.to }); S.settings.kcal = sg.to; save(); rerender(); },
  photoIn: () => { },
  viewPhoto: d => {
    const p = S.photos.find(x => x.id === d.id); if (!p) return;
    openSheet(`<div class="grab"></div><div class="sheet-top"><span></span><h3>${kdate(p.date)}</h3><button type="button" data-a="close" class="b">닫기</button></div>
      <div class="viewer"><img data-photo="${p.id}" alt="${kdate(p.date)} 사진"></div>
      <div class="menu"><button type="button" data-a="delPhoto" data-id="${p.id}">삭제</button></div>`);
  },
  delPhoto: d => {
    ui.menuCancel = '취소';
    menu([['사진 삭제', async () => { await db.del(d.id, 'photos'); S.photos = S.photos.filter(x => x.id !== d.id); save(); rerender(); }, true]]);
  },

  /* 설정 */
  'goal-weight': () => goalPad('weight', '6개월 목표 체중'),
  'goal-longWeight': () => goalPad('longWeight', '장기 목표 체중'),
  'goal-bench': () => goalPad('bench', '벤치프레스 목표'),
  'goal-squat': () => goalPad('squat', '스쿼트 목표'),
  'goal-dead': () => goalPad('dead', '데드리프트 목표'),
  setKcal: () => openPad({ title: '칼로리, 단백질', fields: [{ v: S.settings.kcal, unit: 'kcal', max: 4 }, { v: S.settings.protein, unit: 'g', max: 3 }], onSave: ([k, p]) => { if (k) S.settings.kcal = k; if (p) S.settings.protein = p; save(); rerender(); } }),
  wTime: () => menu(['18:00', '20:00'].map(t => [t, () => { S.settings.workoutTime = t; save(); rerender(); }, t === S.settings.workoutTime])),
  pick: d => { if (S.active) return; S.pick = d.id === nextSid() ? null : d.id; save(); render(); },
  pickSheet: () => {
    const nx = nextSid(), done = S.cycleDone || [];
    menu(R.order.map(id => [`${esc(shortName(sesDef(id).name))}${done.includes(id) ? ', 완료' : id === nx ? ', 다음 차례' : ''}`, () => ACT.pick({ id }), id === nextPlan().sid]));
  },
  perWeek: () => menu([3, 4, 5, 6].map(n => [n + '회', () => { S.settings.perWeek = n; save(); rerender(); }, n === S.settings.perWeek])),
  deloadEvery: () => menu([20, 30, 40].map(n => [n + '회차마다', () => { S.settings.deloadEvery = n; save(); rerender(); }, n === S.settings.deloadEvery])),
  dbStep: () => menu([1, 2, 2.5].map(n => [f1(n) + ' kg', () => { S.settings.dbStep = n; save(); rerender(); }, n === S.settings.dbStep])),
  warmRest: () => menu([30, 45, 60, 90].map(n => [mmss(n), () => { S.settings.warmRest = n; save(); rerender(); }, n === S.settings.warmRest])),
  driveConnect: () => {
    const st = S.settings;
    if (!st.clientId) return clientIdSheet();
    const items = [];
    if (!drive.hasToken()) items.push(['연결', async () => { try { await drive.connect(st.clientId); toast('연결했어요'); rerender(); } catch (e) { toast('연결하지 못했어요'); } }, true]);
    items.push(['드라이브에서 복원', () => {
      ui.menuCancel = '취소';
      menu([['드라이브 백업으로 덮어쓰기', async () => {
        try { if (!drive.hasToken()) await drive.connect(st.clientId); const t = await drive.download(S.backup.fileId); if (!t) { toast('드라이브에 백업이 없어요'); return; } await restoreFrom(t); } catch (e) { toast('복원하지 못했어요'); }
      }, true]], '지금 기기에 있는 기록이 백업 내용으로 바뀌어요');
    }]);
    items.push(['클라이언트 ID 바꾸기', clientIdSheet]);
    if (drive.hasToken()) items.push(['연결 해제', () => { drive.forget(); rerender(); }]);
    menu(items);
  },
  cidSave: () => { S.settings.clientId = $('cid').value.trim(); save(); closeSheet(); rerender(); },
  backupNow: async () => {
    try {
      if (S.settings.clientId) { await backupDrive(true); toast('백업했어요'); rerender(); }
      else await exportFile();
    } catch (e) { toast('백업하지 못했어요'); }
  },
  exportFile: () => exportFile(),
  restoreAsk: () => {
    openSheet(`<div class="menu"><div class="txt">지금 기기에 있는 기록이 파일 내용으로 바뀌어요</div><label class="b">백업 파일 고르기<input type="file" accept="application/json,.json" data-a="restoreIn" hidden></label></div><div class="menu"><button type="button" data-a="close" class="b">취소</button></div>`, true);
  },
};
function goalPad(k, title) {
  openPad({ title, fields: [{ v: S.goals[k], unit: 'kg', dec: true }], onSave: ([v]) => { if (v) S.goals[k] = v; save(); rerender(); } });
}
function clientIdSheet() {
  openSheet(`<div class="grab"></div><div class="sheet-top"><button type="button" data-a="close">취소</button><h3>클라이언트 ID</h3><button type="button" data-a="cidSave" class="b">저장</button></div>
    <input class="field" id="cid" value="${esc(S.settings.clientId)}" placeholder="....apps.googleusercontent.com" aria-label="OAuth 클라이언트 ID" autocomplete="off" autocapitalize="off" spellcheck="false">`);
}
function swapEx(i, name) {
  const A = S.active, it = A.items[i];
  const def = sesDef(A.sid).exercises.find(e => e.name === it.name);
  const n = makeItem(def, A.sid, A.deload, name);
  n.sets = it.sets; n.ws = Array(it.sets).fill(n.w); n.reps = Array(it.sets).fill(null); n.done = Array(it.sets).fill(false);
  A.items[i] = n;
  save(); rerender();
}
function addFood(i, f) {
  const k = ui.dietDay || dkey();
  const m = dayMeals(k); m[i].push({ n: f.n, k: f.k, p: f.p }); S.meals[k] = m;
  save(); rerender();
}

/* ================= 이벤트 ================= */
document.addEventListener('click', ev => {
  if (ev.target.id === 'dim') { closeSheet(); return; }
  const el = ev.target.closest('[data-a]');
  if (!el || el.tagName === 'INPUT') return;
  const fn = ACT[el.dataset.a];
  if (fn) { ev.preventDefault(); fn(el.dataset, el); }
});
document.addEventListener('change', async ev => {
  const t = ev.target, a = t.dataset && t.dataset.a;
  if (a === 'photoIn' && t.files[0]) { await addPhoto(t.files[0]); t.value = ''; }
  if (a === 'restoreIn' && t.files[0]) { try { await restoreFrom(await t.files[0].text()); } catch (e) { toast('읽을 수 없는 파일이에요'); } }
  if (a === 'vib') { S.settings.vibrate = t.checked; save(); }
  if (a === 'goalDate' && t.value) { S.goals.weightBy = t.value; save(); rerender(); }
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'cv-kg') { const v = parseFloat(t.value); $('cv-lb').value = isNaN(v) ? '' : f1(v * LB); paintPlates(); }
  if (t.id === 'cv-lb') { const v = parseFloat(t.value); $('cv-kg').value = isNaN(v) ? '' : f1(v / LB); paintPlates(); }
});
document.addEventListener('focusout', ev => {
  const t = ev.target;
  if (t.id === 'memo-in') {
    const it = S.active.items[+t.dataset.i];
    const e = S.ex[it.cur] || (S.ex[it.cur] = {});
    e.memo = t.value.trim(); ui.memoEdit = null; save(); setTimeout(rerender, 0);
  }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Enter' && ev.target.id === 'memo-in') ev.target.blur();
  if (ev.key === 'Escape' && !$('sheet').hidden) closeSheet();
});
$('rest').addEventListener('click', ev => {
  const b = ev.target.closest('[data-r]'); if (!b) return;
  if (b.dataset.r === 'plus') ACT.restPlus(); else ACT.restSkip();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { lockScreen(); tick(); if (ui.tab === 'today' || ui.tab === 'diet') rerender(); }
  else save(true);
});

/* ================= 앱 설치 ================= */
let installEvt = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (S) rerender(); });
window.addEventListener('appinstalled', () => { installEvt = null; if (S) rerender(); });
ACT.install = async () => {
  if (!installEvt) return;
  const e = installEvt; installEvt = null;
  e.prompt();
  try { await e.userChoice; } catch (x) { /* 무시 */ }
  rerender();
};

/* ================= 시작 ================= */
function migrate(s) {
  const f = fresh();
  const out = { ...f, ...s };
  out.settings = { ...f.settings, ...(s.settings || {}) };
  out.goals = { ...f.goals, ...(s.goals || {}) };
  out.backup = s.backup || {};
  return out;
}
(async () => {
  try { S = await db.get('state'); } catch (e) { S = null; }
  S = S ? migrate(S) : fresh();
  if (!S.created) S.created = dkey();
  save(true);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  if (S.active && S.active.phase === 'run') { ui.tab = 'work'; lockScreen(); }
  if (S.active && S.active.phase === 'done') ui.tab = 'work';
  render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
