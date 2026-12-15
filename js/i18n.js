// 15言語。文章は js/lang/<言語>.js にあり、ここはその切り替えと組み立てだけ
import ja from './lang/ja.js';
import en from './lang/en.js';
import es from './lang/es.js';
import pt from './lang/pt.js';
import de from './lang/de.js';
import fr from './lang/fr.js';
import it from './lang/it.js';
import ko from './lang/ko.js';
import zhTW from './lang/zh-TW.js';
import id from './lang/id.js';
import ru from './lang/ru.js';
import vi from './lang/vi.js';
import tr from './lang/tr.js';
import th from './lang/th.js';
import ar from './lang/ar.js';

// 言語の一覧（選ぶ画面に出す名前は、その言語自身での名前）
export const LANGS = [
  ['ja', '日本語'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'], ['fr', 'Français'],
  ['it', 'Italiano'], ['ko', '한국어'], ['zh-TW', '繁體中文'], ['id', 'Bahasa Indonesia'], ['ru', 'Русский'],
  ['vi', 'Tiếng Việt'], ['tr', 'Türkçe'], ['th', 'ไทย'], ['ar', 'العربية'],
];
const DICT = { ja, en, es, pt, de, fr, it, ko, 'zh-TW': zhTW, id, ru, vi, tr, th, ar };

// 端末の言語（ja-JP、pt-BR、zh-Hant-TW など）を、この15言語のどれかに合わせる
function pick(tag) {
  if (!tag) return null;
  const t = String(tag).toLowerCase();
  if (t.startsWith('zh')) return 'zh-TW';
  if (t.startsWith('in')) return 'id';   // 古い Android はインドネシア語を in と言う
  const base = t.split(/[-_]/)[0];
  return DICT[base] ? base : null;
}
const KEY = 'suiden365.lang';
let saved = null;
try { saved = localStorage.getItem(KEY); } catch (e) { /* 保存できない環境 */ }
let fromUrl = null;
try { fromUrl = new URLSearchParams(location.search).get('lang'); } catch (e) { /* noop */ }
function detect() {
  for (const l of (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language])) { const p = pick(l); if (p) return p; }
  return 'en';
}
export let LANG = pick(fromUrl) || (DICT[saved] ? saved : null) || detect();
if (fromUrl && pick(fromUrl)) { try { localStorage.setItem(KEY, LANG); } catch (e) { /* noop */ } }
export const RTL = LANG === 'ar';
export function setLang(l) {
  try { localStorage.setItem(KEY, l); } catch (e) { /* noop */ }
  // ?lang= で開いたときは、それを外して読み直す（選んだ言語が優先されるように）
  try { const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); } catch (e) { location.reload(); }
}

const D = DICT[LANG];
// 文字を取り出して {名前} を差し込む（その言語にない文字は英語、それもなければキー）
export function t(key, vars) {
  let v = D[key] ?? en[key] ?? key;
  if (vars && typeof v === 'string') v = v.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
  return v;
}
const num = (n, digits) => (digits == null ? Math.round(n).toLocaleString() : Number(n).toFixed(digits));

export function fmtDate(month, day, weekday) {
  return t('date', { m: month, mon: t('months')[month - 1], d: day, wd: t('weekdays')[weekday] });
}
export function fmtMonthDay(month, day) { return t('monthDay', { m: month, mon: t('months')[month - 1], d: day }); }
export const stageText = (st) => (D['stage.' + st.name] ? { ...st, name: D['stage.' + st.name], note: D['note.' + st.name] ?? st.note } : LANG === 'ja' ? st : { ...st, name: en['stage.' + st.name] ?? st.name, note: en['note.' + st.name] ?? st.note });
export const sekkiText = (s) => t('sekki.' + s);
export const gradeText = (g) => t('grade.' + g);

// 文章のテンプレート
export const msg = {
  yearDay: (y, d) => t('yearDay', { y, d }),
  kg: (kg) => t('kg', { kg: num(kg), bales: num(kg / 60, 1) }),
  gradeNow: (g) => t('gradeNow', { g: gradeText(g) }),
  view: (label) => t('view', { v: label }),
  quality: (name) => t('quality', { q: name }),
  // リワード広告の案内（種類ごと）
  reward: (kind, v) => ({ tag: t(`rw.${kind}.tag`), title: t(`rw.${kind}.title`), text: t(`rw.${kind}.text`, { v }), yes: t(`rw.${kind}.yes`) }),
  helped: (n) => t('helped', { n }),
  rewardDone: (kind) => t('rwDone.' + kind),
  shareText: (rec) => t('share.text', { y: rec.year, kg: num(rec.kg), bales: num(rec.kg / 60, 1), g: gradeText(rec.grade), ext: rec.ext ? t('share.ext', { n: rec.ext }) : '' }),
  best: (r) => t('best', { kg: num(r.kg), y: r.year, g: gradeText(r.grade) }),
  confirmNewGame: () => t('confirmNewGame'),
  confirmReset: () => t('confirmReset'),
  noRecords: () => t('noRecords'),
  recordRow: (r) => `<tr><td>${t('rec.year', { y: r.year })}</td><td>${t('rec.kg', { kg: num(r.kg) })}</td><td>${t('rec.bales', { b: num(r.kg / 60, 1) })}</td><td>${gradeText(r.grade)}</td></tr>`,
  harvestStart: () => t('harvestStart'),
  newYear: (y, last) => t('newYear', { y, line: last ? t('newYear.last', { kg: num(last.kg), g: gradeText(last.grade) }) : t('newYear.first') }),
  result: (rec, bowls, lostPct) => `
    <div class="big">${num(rec.kg)}<small> kg</small></div>
    <div class="row"><span>${t('res.bales')}</span><b>${t('res.balesVal', { b: num(rec.kg / 60, 1) })}</b></div>
    <div class="row"><span>${t('res.grade')}</span><b>${gradeText(rec.grade)}</b></div>
    <div class="row"><span>${t('res.rate')}</span><b>${rec.rate}%</b></div>
    <div class="row"><span>${t('res.bowls')}</span><b>${t('res.bowlsVal', { n: num(bowls) })}</b></div>
    ${lostPct ? `<p class="warn">${t('res.lost', { p: lostPct })}</p>` : ''}
    <p class="note">${t('res.note')}</p>`,
};

// ---- 農作業イベント ----
const W = (id) => [t('work.' + id), t('todo.' + id), t('sub.' + id)];
const md = (doy) => { const M = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; let m = 0; while (doy >= M[m]) { doy -= M[m]; m++; } return [m + 1, doy + 1]; };
const daysLeft = (ev, tt) => Math.max(0, Math.ceil(ev.end - tt));
Object.assign(msg, {
  // 作業イベントの開始カード
  workCard: (id, ev) => {
    const sep = ['ja', 'zh-TW', 'ko'].includes(LANG) ? ' 〜 ' : ' – ';
    const when = ev ? `${fmtMonthDay(...md(ev.start))}${sep}${fmtMonthDay(...md(ev.end - 1))}` : '';
    return { name: t('work.' + id), todo: t('todo.' + id), eff: t('eff.' + id), when };
  },
  workEvent: (e, r) => {
    if (e === 'collapse') return t('ev.collapse');
    if (e === 'houseWarn') return t('ev.houseWarn');
    if (e === 'leveeDone') return t('ev.leveeDone', { p: Math.round((1 - r.levee.leak) * 100) });
    return '';
  },
  workStart: (id) => { const [name, todo, sub] = W(id); return t('workStart', { name, todo, sub }); },
  birdLine: (p) => t('birdLine', { n: p.live, kg: p.lost.toFixed(1) }),
  work: (id, p, tt, ev) => {
    const [label, hint, sub] = W(id);
    const left = t('daysLeft', { n: daysLeft(ev, tt) });
    if (id === 'house') {
      return { label, value: p.collapsed ? t('house.collapsed') : t('house.load', { p: Math.round(p.load * 100) }), ratio: p.collapsed ? 1 : p.load, right: left, sub: p.collapsed ? t('house.bought') : sub, hint };
    }
    if (id === 'levee') return { label, value: t('levee.value', { n: p.fixed }), ratio: p.shown ? p.fixed / p.shown : 0, right: left, sub: t('levee.left', { n: p.shown - p.fixed }) + '　' + sub, hint };
    if (id === 'till' || id === 'level' || id === 'plant' || id === 'melt') {
      return { label, value: Math.floor(p * 100) + '%', ratio: p, right: left, sub, hint };
    }
    if (id === 'weed') return { label, value: t('weed.value', { n: p.pulled }), ratio: p.shown ? p.pulled / p.shown : 0, right: left, sub: t('weed.left', { n: p.shown - p.pulled }) + '　' + sub, hint };
    if (id === 'bug') return { label, value: t('bug.value', { n: p.caught }), ratio: Math.min(1, p.caught / Math.max(1, p.caught + p.live)), right: left, sub: t('bug.now', { n: p.live }) + '　' + sub, hint };
    return { label, value: t('bird.value', { n: p.live }), ratio: 0, right: t('bird.lost', { kg: p.lost.toFixed(1) }), sub, hint };
  },
  workSummary: (r, F, birdLoss, Wn) => {
    const pc = (x) => x == null ? '—' : Math.round(x * 100) + '%';
    const mul = (f) => f === 1 ? '' : ` <small>(${t('sum.yield', { f: f.toFixed(2) })})</small>`;
    const rows = [
      [t('work.till'), pc(r.till) + (r.till == null ? '' : mul(F.tillF))],
      [t('work.level'), pc(r.level) + (r.level == null ? '' : mul(F.levelF))],
      [t('work.plant'), r.plant ? t('sum.byYou', { p: pc(r.plant.self / r.plant.total) }) + mul(F.plantF) : '—'],
      [t('work.weed'), !r.skipped?.weed && (r.weed.done || r.weed.pulled) ? t('sum.weed', { a: r.weed.pulled, b: Wn }) + mul(F.weedF) : '—'],
      [t('work.bug'), r.bug.spawned ? t('sum.bug', { a: r.bug.caught, b: r.bug.spawned }) + (F.bugQ < 1 ? ` <small>(${t('sum.quality', { f: F.bugQ.toFixed(2) })})</small>` : '') : '—'],
      [t('work.house'), r.house && (r.house.done || r.house.collapsed) ? (r.house.collapsed ? t('sum.collapsed') + ` <small>(${t('sum.yield', { f: '0.90' })})</small>` : t('sum.safe')) : '—'],
      [t('work.melt'), pc(r.melt) + (r.melt == null ? '' : mul(F.meltF))],
      [t('sum.lastLevee'), r.carryLeak ? t('sum.leftOpen', { p: Math.round(r.carryLeak * 100) }) + mul(F.leakF) : '—'],
      [t('work.bird'), r.bird.shooed || birdLoss ? t('sum.lost', { kg: birdLoss.toFixed(1) }) : '—'],
    ];
    return `<h3 class="workTitle">${t('sum.title')}</h3>` + rows.map(([a, b]) => `<div class="row"><span>${a}</span><b>${b}</b></div>`).join('');
  },
});

// HTML の data-i18n を差し替え
export function applyStatic(beforeChange) {
  const html = document.documentElement;
  html.lang = LANG;
  html.dir = RTL ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  if (LANG !== 'ja') {
    document.title = t('doc.title');
    const pl = document.getElementById('privacyLink'); if (pl) pl.href = 'https://techgym.jp/privacy-policy-en/';
    const h1 = document.querySelector('h1');
    if (h1 && !document.getElementById('enSub')) h1.insertAdjacentHTML('afterend', `<p class="pre" id="enSub"></p>`);
    const s = document.getElementById('enSub'); if (s) s.textContent = t('title.sub');
  }
  // 言語を選ぶ欄（タイトル画面と一時停止メニュー）
  document.querySelectorAll('select.langSelect').forEach(sel => {
    if (!sel.options.length) for (const [code, name] of LANGS) sel.add(new Option(name, code));
    sel.value = LANG;
    sel.setAttribute('aria-label', t('menu.lang'));
    sel.onchange = () => { if (sel.value !== LANG) { try { beforeChange && beforeChange(); } catch (e) { /* noop */ } setLang(sel.value); } };
  });
}
