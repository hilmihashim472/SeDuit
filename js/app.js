import * as L from './logic.js';
import * as store from './store.js';
import { pundi, lapis, bigCoin, ghostCoin, catPic, kindPic, icon } from './art.js';
import { logo } from './logo.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const view = $('#view'), sheet = $('#sheet'), ask = $('#ask'), toast = $('#toast');
const { state } = store;
const thisMonth = () => L.monthOf(L.stamp());

const ui = {
  tab: 'home',
  month: thisMonth(),
  side: 'out',                                  // report: which direction is broken down
  find: { q: '', type: 'all', kind: 'all' },
  draft: null                                   // an unsaved new record survives closing the sheet
};
const cash = sen => esc(L.money(sen, state.settings.currency));

/* ---------- Shared pieces ---------- */

const row = r => `<li><button type="button" class="row" data-act="edit" data-id="${esc(r.id)}">
  ${catPic(r.category)}
  <span class="row-text"><b>${esc(L.title(r))}</b>
    <small>${kindPic(r.kind)}${esc(L.KINDS[r.kind])}, ${L.clock(r.at)}</small></span>
  <span class="amt ${r.type}">${r.type === 'in' ? '+' : '-'}${cash(r.amount)}</span></button></li>`;

const dayBlocks = list => L.byDay(list).map(d => {
  const t = L.totals(d.items);
  return `<section class="day"><h3>${esc(L.dayName(d.day))}<span>${t.left > 0 ? '+' : ''}${cash(t.left)}</span></h3>
    <ul class="rows">${d.items.map(row).join('')}</ul></section>`;
}).join('');

const monthPicker = () => `<div class="months">
  <button type="button" class="round" id="m-prev" data-act="month" data-by="-1" aria-label="Previous month">${icon('left')}</button>
  <strong aria-live="polite">${esc(L.monthName(ui.month))}</strong>
  <button type="button" class="round" id="m-next" data-act="month" data-by="1" aria-label="Next month" ${ui.month >= thisMonth() && !state.records.some(r => L.monthOf(r.at) > ui.month) ? 'disabled' : ''}>${icon('right')}</button></div>`;

const nothing = (mood, text, button = '') => `<div class="nothing">${pundi(mood)}<p>${esc(text)}</p>${button}</div>`;
const addButton = text => `<button type="button" class="big" data-act="add">${icon('plus')}${text}</button>`;

const trouble = () => ({
  slow: 'Still trying to reach your saved records.',
  lost: 'The connection to your saved records was lost. Close SeDuit and open it again.',
  blocked: 'This browser is not letting SeDuit save. Turn off private browsing, then open it again.'
})[state.status];
const notice = () => trouble() ? `<p class="notice" role="alert">${trouble()}</p>` : '';

/* ---------- Home ---------- */

function home() {
  const { records, settings } = state, loading = state.status === 'loading';
  const now = thisMonth(), month = L.inMonth(records, now), t = L.totals(month), all = L.totals(records);
  const [mood, says] = loading ? ['sleepy', 'Opening the purse.'] : L.pundiSays(records, settings);
  const big = L.money(all.left, settings.currency);
  const latest = L.newestFirst(records).slice(0, 8), top = L.rank(month.filter(r => r.type === 'out'), r => r.category).slice(0, 4);
  const used = settings.limit ? t.out / settings.limit : 0;
  return `<header class="hero">
    ${ghostCoin('b1')}${ghostCoin('b2')}
    <div class="wrap">
      <h1 class="brand">${logo()}</h1>
      <div class="left-now"><p>Money left</p><p class="sum" style="--n:${Math.max(big.length, 9)}">${loading ? '&nbsp;' : esc(big)}</p></div>
      <p class="bubble">${esc(says)}</p>
      <div class="stage"><button type="button" id="pundi" data-act="poke" aria-label="Pundi the coin purse">${pundi(mood)}</button>${lapis()}${bigCoin('c1')}${bigCoin('c2')}</div>
    </div></header>
  <div class="wrap home">
    ${notice()}
    <section class="flow" aria-label="${esc(L.monthName(now))}">
      <button type="button" class="in" data-act="see" data-type="in">${icon('in')}<span>In, ${esc(L.monthName(now))}</span><b>${cash(t.in)}</b></button>
      <button type="button" class="out" data-act="see" data-type="out">${icon('out')}<span>Out, ${esc(L.monthName(now))}</span><b>${cash(t.out)}</b></button>
    </section>
    ${records.length ? `
    <aside>
      ${settings.limit ? `<section class="limit"><h2>Monthly limit</h2>
        <div class="meter ${used > 1 ? 'over' : ''}" role="img" aria-label="${Math.round(used * 100)}% of the limit used"><i style="width:${Math.min(used, 1) * 100}%"></i></div>
        <p>${used > 1 ? `<b>${cash(t.out - settings.limit)}</b> over ${cash(settings.limit)}` : `<b>${cash(settings.limit - t.out)}</b> left of ${cash(settings.limit)}`}</p></section>`
      : `<a class="nudge" href="#me">${bigCoin()}<span><b>Set a monthly limit</b>Pundi tells you when you get close.</span>${icon('right')}</a>`}
      ${top.length ? `<section class="most"><h2>Most spent on</h2><div>${top.map(e => `<span>${catPic(e.key)}<b>${esc(L.CATS.out[e.key])}</b><small>${cash(e.sum)}</small></span>`).join('')}</div></section>` : ''}
    </aside>
    <section class="latest"><header><h2>Latest</h2><a href="#records">See all</a></header>${dayBlocks(latest)}</section>`
    : loading || trouble() ? '' : `<div class="first"><p>Write down what comes in and what goes out. Pundi adds it up.</p>${addButton('Add my first record')}</div>`}
  </div>`;
}

/* ---------- Records ---------- */

const chip = (group, value, label, on, art = '') =>
  `<label class="chip"><input type="radio" id="${group}-${value}" name="${group}" value="${value}" ${on ? 'checked' : ''}><span>${art}${label}</span></label>`;

function records() {
  const f = ui.find;
  return `<header class="top"><div class="wrap"><h1>Records</h1>
    <label class="find">${icon('search')}<input type="search" id="q" value="${esc(f.q)}" placeholder="Name, note or amount" aria-label="Search all records" autocomplete="off"></label></div></header>
  <div class="wrap">${notice()}
    <div class="chips" role="group" aria-label="In or out">
      ${chip('f-type', 'all', 'All', f.type === 'all')}${chip('f-type', 'in', 'Money in', f.type === 'in')}${chip('f-type', 'out', 'Money out', f.type === 'out')}</div>
    <div class="chips" role="group" aria-label="Kind of money">
      ${chip('f-kind', 'all', 'Any kind', f.kind === 'all')}${Object.entries(L.KINDS).map(([k, v]) => chip('f-kind', k, v, f.kind === k, kindPic(k))).join('')}</div>
    <div id="list">${recordList()}</div></div>`;
}
function foundRecords() {
  const base = ui.find.q.trim() ? state.records : L.inMonth(state.records, ui.month);
  return L.search(base, { ...ui.find, cur: state.settings.currency });
}
function recordList() {
  const searching = ui.find.q.trim(), list = foundRecords(), t = L.totals(list);
  return `${searching ? `<p class="hits">${list.length} ${list.length === 1 ? 'record' : 'records'} from all months</p>` : monthPicker()}
    ${list.length ? `<p class="tally"><span>In <b>${cash(t.in)}</b></span><span>Out <b>${cash(t.out)}</b></span></p><div class="days">${dayBlocks(list)}</div>`
    : state.status === 'loading' ? nothing('sleepy', 'Opening the purse.')
    : nothing('sleepy', searching ? 'No record matches that.' : `Nothing here for ${L.monthName(ui.month)}.`, searching ? '' : addButton('Add a record'))}`;
}

/* ---------- Report ---------- */

function report() {
  const month = L.inMonth(state.records, ui.month), t = L.totals(month);
  const side = month.filter(r => r.type === ui.side), sum = t[ui.side];
  const cats = L.rank(side, r => r.category), kinds = L.rank(side, r => r.kind), who = L.rank(side, r => r.party).slice(0, 6);
  const spent = L.rank(month.filter(r => r.type === 'out'), r => r.category)[0];
  const head = !month.length ? `Nothing written down for ${L.monthName(ui.month)}`
    : spent ? `${L.CATS.out[spent.key]} took ${Math.round(spent.share * 100)}% of what you spent` : 'Money came in and none went out';

  const keys = Array.from({ length: 6 }, (_, i) => L.shiftMonth(ui.month, i - 5));
  const cols = keys.map(k => ({ k, ...L.totals(L.inMonth(state.records, k)) }));
  const max = L.niceMax(Math.max(...cols.flatMap(c => [c.in, c.out])));
  const bars = (list, name, art) => `<ul class="bars ${ui.side}">${list.map(e => `<li>${art(e.key)}<div><p><b>${esc(name(e.key))}</b><span>${cash(e.sum)}</span></p>
    <div class="bar"><i style="width:${Math.max(e.share / list[0].share * 100, 1.5)}%"></i></div></div><small>${Math.round(e.share * 100)}%</small></li>`).join('')}</ul>`;

  return `<header class="top"><div class="wrap">${monthPicker()}<h1 class="finding">${esc(head)}</h1>
      <dl class="three"><div><dt>In</dt><dd>${cash(t.in)}</dd></div><div><dt>Out</dt><dd>${cash(t.out)}</dd></div><div><dt>Left</dt><dd>${cash(t.left)}</dd></div></dl></div></header>
  <div class="wrap report">${notice()}
    <section class="panel six"><h2>Six months</h2>
      <p class="key"><span class="in">Money in</span><span class="out">Money out</span></p>
      <div class="chart"><div class="axis" aria-hidden="true"><span>${esc(L.short(max))}</span><span>${esc(L.short(max / 2))}</span><span>0</span></div>
        <div class="cols">${cols.map(c => {
          const name = `${L.monthName(c.k)}: in ${L.money(c.in, state.settings.currency)}, out ${L.money(c.out, state.settings.currency)}`;
          return `<button type="button" id="col-${c.k}" data-act="pick" data-month="${c.k}" aria-label="${esc(name)}" data-tip="In ${cash(c.in)}&#10;Out ${cash(c.out)}" ${c.k === ui.month ? 'aria-current="true"' : ''}>
            <span class="pair"><i class="in" style="height:${c.in / max * 100}%"></i><i class="out" style="height:${c.out / max * 100}%"></i></span><em>${L.monthShort(c.k)}</em></button>`;
        }).join('')}</div></div></section>
    <div class="switch" role="group" aria-label="Break down">
      <label><input type="radio" id="side-out" name="side" value="out" ${ui.side === 'out' ? 'checked' : ''}><span>Money out</span></label>
      <label><input type="radio" id="side-in" name="side" value="in" ${ui.side === 'in' ? 'checked' : ''}><span>Money in</span></label></div>
    ${sum ? `
    <section class="panel"><h2>${ui.side === 'out' ? 'What it was for' : 'What it was'}</h2>${bars(cats, k => L.CATS[ui.side][k], catPic)}</section>
    <section class="panel"><h2>Kind of money</h2>${bars(kinds, k => L.KINDS[k], kindPic)}</section>
    ${who.length ? `<section class="panel"><h2>${ui.side === 'out' ? 'Where it went' : 'Where it came from'}</h2>${bars(who, k => k, k => catPic(side.find(r => r.party === k).category))}</section>` : ''}`
    : nothing('sleepy', ui.side === 'out' ? 'No money went out.' : 'No money came in.', addButton('Add a record'))}
  </div>`;
}

/* ---------- Me ---------- */

let installer = null; // Chrome's own install prompt, when it offers one
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; if (ui.tab === 'me') draw(); });
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;

function me() {
  const s = state.settings, n = state.records.length;
  return `<header class="top me-top"><div class="wrap"><h1>Me and Pundi</h1>
      <p>${n ? `${n} ${n === 1 ? 'record' : 'records'} kept safe.` : 'No records yet.'}</p>${pundi('joy')}</div></header>
  <div class="wrap me">${notice()}
    <form class="panel" id="limit-form"><h2><label for="limit">Monthly limit</label></h2>
      <p>The most you want to spend in a month. Leave it empty for no limit.</p>
      <div class="field"><span>${esc(s.currency)}</span><input id="limit" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${s.limit ? L.plainAmount(s.limit) : ''}"><button class="small">Save</button></div></form>
    <section class="panel"><h2>Currency</h2><div class="chips wrapped" role="group" aria-label="Currency">
      ${Object.entries(L.CURRENCIES).map(([c, name], i) => `<label class="chip"><input type="radio" id="cur-${i}" name="currency" value="${c}" ${s.currency === c ? 'checked' : ''}><span title="${name}">${c}</span></label>`).join('')}</div>
      <p>This changes the sign only. Amounts are not converted.</p></section>
    <section class="panel"><h2>Your records</h2>
      <p>${state.where === 'cloud' ? 'Saved privately to your Claude account. Open SeDuit on another device and they are there.' : 'Saved in this browser, on this device only. Save a backup now and then, in case you change phones.'}</p>
      <div class="actions">
        <button type="button" data-act="backup" ${n ? '' : 'disabled'}>${icon('save')}Save a backup</button>
        <button type="button" data-act="csv" ${n ? '' : 'disabled'}>${icon('save')}Save as spreadsheet</button>
        <label class="as-button" for="restore">${icon('load')}Restore a backup</label><input type="file" id="restore" accept=".json,application/json">
        <button type="button" class="danger" data-act="erase" ${n ? '' : 'disabled'}>${icon('trash')}Erase all records</button>
      </div></section>
    ${store.hosted || installed() ? '' : `<section class="panel"><h2>Put SeDuit on your phone</h2>
      ${installer ? `<div class="actions"><button type="button" data-act="install">${icon('phone')}Install SeDuit</button></div>` : `
      <p><b>iPhone:</b> open this page in Safari, tap Share, then Add to Home Screen.</p>
      <p><b>Android:</b> open this page in Chrome, tap the menu, then Add to Home screen.</p>`}</section>`}
  </div>`;
}

/* ---------- Drawing ---------- */

const VIEWS = { home, records, report, me };
function draw() {
  const focus = document.activeElement?.id;
  view.className = 'v-' + ui.tab;
  view.innerHTML = VIEWS[ui.tab]();
  document.querySelectorAll('#nav a').forEach(a => a.dataset.tab === ui.tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (focus && view.querySelector('#' + CSS.escape(focus))) $('#' + CSS.escape(focus)).focus({ preventScroll: true });
}
/** Saved data changed. Never wipe a box someone is typing in. */
function refresh() {
  const at = document.activeElement;
  if (at?.id === 'q') return void ($('#list').innerHTML = recordList());
  if (at?.id === 'limit') return;
  draw();
}
function go() {
  const tab = location.hash.slice(1);
  ui.tab = Object.hasOwn(VIEWS, tab) ? tab : 'home';
  draw();
  scrollTo(0, 0);
}

let toastTimer;
function say(text, undo) {
  toast.innerHTML = `<span>${esc(text)}</span>${undo ? '<button type="button">Undo</button>' : ''}`;
  if (undo) toast.querySelector('button').onclick = () => { toast.classList.remove('on'); attempt(undo); };
  toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('on'), undo ? 6000 : 3500);
}
async function attempt(work) {
  try { await work(); return true; }
  catch (e) { console.error(e); say(e?.code === 'quota_exceeded' || e?.name === 'QuotaExceededError' ? 'Storage is full, so that was not saved.' : 'That could not be saved. Please try again.'); return false; }
}

let actTimer;
function act(name) {
  const p = $('#pundi .pundi');
  if (!p) return;
  p.classList.remove('eat', 'give', 'poke'); p.getBoundingClientRect(); p.classList.add(name);
  clearTimeout(actTimer);
  actTimer = setTimeout(() => p.classList.remove(name), 1500);
}

/* ---------- The add and edit sheet ---------- */

let form = null; // { id?, type, amount, category, kind, party, note, at, timed }
const blank = () => ({ type: 'out', amount: '', category: '', kind: L.newestFirst(state.records)[0]?.kind || 'cash', party: '', note: '', at: L.stamp(), timed: false });
const typed = f => f && (f.amount || f.party || f.note || f.category);

function openSheet(rec) {
  form = rec ? { ...rec, amount: L.plainAmount(rec.amount), timed: true } : typed(ui.draft) ? ui.draft : blank();
  if (!form.timed) form.at = L.stamp();
  const edit = !!rec;
  sheet.innerHTML = `<form method="dialog" novalidate>
    <div class="sheet-top"><header><button type="button" class="round" data-act="close" aria-label="Close">${icon('close')}</button>
      <h2 id="sheet-title">${edit ? 'Edit record' : 'New record'}</h2>
      ${edit ? `<button type="button" class="round" data-act="delete" aria-label="Delete this record">${icon('trash')}</button>` : '<span class="round-gap"></span>'}</header>
      <div class="switch" role="group" aria-label="In or out">
        <label><input type="radio" id="t-out" name="type" value="out"><span>${icon('out')}Money out</span></label>
        <label><input type="radio" id="t-in" name="type" value="in"><span>${icon('in')}Money in</span></label></div>
      <label class="amount"><span>${esc(state.settings.currency)}</span><input id="amount" name="amount" inputmode="decimal" enterkeyhint="next" autocomplete="off" placeholder="0.00" aria-label="Amount" aria-describedby="amount-help" maxlength="14"></label>
      <p id="amount-help" role="alert"></p></div>
    <div class="sheet-body">
      <div class="block"><label for="party" id="party-label"></label>
        <input id="party" name="party" class="text" maxlength="60" autocomplete="off" enterkeyhint="done"><div class="chips" id="recents"></div></div>
      <fieldset class="block"><legend>Kind of money</legend><div class="kinds">
        ${Object.entries(L.KINDS).map(([k, v]) => `<label><input type="radio" id="k-${k}" name="kind" value="${k}"><span>${kindPic(k)}${v}</span></label>`).join('')}</div></fieldset>
      <fieldset class="block"><legend id="cat-label"></legend><div class="cats" id="cats"></div></fieldset>
      <div class="block two"><div><label for="at">When</label><input type="datetime-local" id="at" name="at" class="text"></div>
        <div><label for="note">Note, if you like</label><input id="note" name="note" class="text" maxlength="200" autocomplete="off" enterkeyhint="done"></div></div>
    </div>
    <footer><button type="submit" class="big">${icon('check')}<span id="save-label"></span></button></footer></form>`;
  for (const n of ['amount', 'party', 'note', 'at']) sheet.querySelector('#' + n).value = form[n];
  sheet.querySelector('#t-' + form.type).checked = true;
  sheet.querySelector('#k-' + form.kind).checked = true;
  sideOfSheet();
  sheet.showModal();
  sheet.querySelector('.sheet-body').scrollTop = 0;
  sheet.querySelector(edit ? '[data-act=close]' : '#amount').focus();
}
/** The parts of the sheet that depend on money in or money out. */
function sideOfSheet() {
  const out = form.type === 'out', put = (s, t) => { sheet.querySelector(s).textContent = t; };
  sheet.className = form.type;
  put('#party-label', out ? 'Where did it go?' : 'Where is it from?');
  sheet.querySelector('#party').placeholder = out ? 'Shop, person or bill' : 'Boss, customer or person';
  put('#cat-label', out ? 'What was it for?' : 'What was it?');
  put('#save-label', form.id ? 'Save changes' : out ? 'Save money out' : 'Save money in');
  if (!Object.hasOwn(L.CATS[form.type], form.category)) form.category = '';
  sheet.querySelector('#cats').innerHTML = Object.entries(L.CATS[form.type]).map(([k, v]) =>
    `<label><input type="radio" id="c-${k}" name="category" value="${k}" ${form.category === k ? 'checked' : ''}><span>${catPic(k)}${v}</span></label>`).join('');
  sheet.querySelector('#recents').innerHTML = L.recentParties(state.records, form.type).map(r =>
    `<button type="button" class="chip" data-act="recent" data-id="${esc(r.id)}"><span>${esc(r.party)}</span></button>`).join('');
}
function closeSheet() { ui.draft = form && !form.id && typed(form) ? form : null; form = null; sheet.close(); }

async function saveSheet() {
  const amount = L.parseAmount(form.amount), help = sheet.querySelector('#amount-help');
  if (!amount) {
    help.textContent = String(form.amount).trim() ? 'Write the amount like 12.50.' : 'How much was it?';
    sheet.querySelector('#amount').setAttribute('aria-invalid', 'true');
    return sheet.querySelector('#amount').focus();
  }
  const old = form.id && state.records.find(r => r.id === form.id);
  const rec = L.cleanRecord({
    ...form, amount, id: form.id || L.newId(), category: form.category || 'other', party: form.party.replace(/\s+/g, ' '),
    at: form.timed && form.at ? form.at : L.stamp(), made: old?.made ?? Date.now()
  });
  if (!rec) return say('Check the date and try again.');
  const mine = form, button = sheet.querySelector('[type=submit]');
  button.disabled = true;
  const ok = await attempt(() => store.save(rec));
  button.disabled = false;
  if (!ok || form !== mine) return;
  form = ui.draft = null;
  sheet.close();
  if (old) return say('Changes saved.', () => store.save(old));
  if (ui.tab !== 'home') { ui.tab = 'home'; history.replaceState(null, '', '#home'); }
  draw(); scrollTo(0, 0);
  act(rec.type === 'in' ? 'eat' : 'give');
  say(`${L.money(rec.amount, state.settings.currency)} ${rec.type === 'in' ? 'in' : 'out'}, saved.`, () => store.remove(rec.id));
}

sheet.addEventListener('input', e => {
  const { name, value } = e.target;
  if (!form || !name) return;
  form[name] = value;
  if (name === 'at') form.timed = true;
  if (name === 'type') sideOfSheet();
  if (name === 'amount') { sheet.querySelector('#amount-help').textContent = ''; e.target.removeAttribute('aria-invalid'); }
});
sheet.addEventListener('submit', e => { e.preventDefault(); if (form) saveSheet(); });
sheet.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT' || /radio/.test(e.target.type)) return;
  e.preventDefault(); // Enter on a phone keypad moves on. It never saves by accident.
  if (e.target.id === 'amount') sheet.querySelector('#party').focus(); else e.target.blur();
});
sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
sheet.addEventListener('close', () => { if (form) closeSheet(); });
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });

/* ---------- Files ---------- */

async function saveFile(filename, data, type) {
  if (store.hosted) {
    const d = await window.claude.use('downloads');
    if (!d) return say('Saving files is not available here.');
    try { await d.save({ filename, data: new Blob([data], { type }) }); } catch { say('The file was not saved.'); }
    return;
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data], { type })), download: filename });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
}
async function restore(file) {
  let list;
  try { list = JSON.parse(await file.text()).records; } catch { /* handled below */ }
  if (!Array.isArray(list)) return say('That file is not a SeDuit backup.');
  const good = list.map(L.cleanRecord).filter(Boolean), bad = list.length - good.length;
  if (!good.length) return say('There are no records in that file.');
  if (await attempt(() => store.addMany(good))) say(`${good.length} records restored.${bad ? ` ${bad} could not be read.` : ''}`);
}
function confirmErase() {
  const n = state.records.length;
  ask.innerHTML = `<form method="dialog">${pundi('worried')}<h2 id="ask-title">Erase ${n === 1 ? 'your record' : `all ${n} records`}?</h2>
    <p>This cannot be undone. Save a backup first if you may want them later.</p>
    <div><button value="no" autofocus>Keep them</button><button value="yes" class="danger">Erase</button></div></form>`;
  ask.returnValue = 'no';
  ask.showModal();
}
ask.addEventListener('close', async () => { if (ask.returnValue === 'yes' && await attempt(store.eraseAll)) say('All records erased.'); });

/* ---------- Events ---------- */

const ACTS = {
  add: () => openSheet(),
  edit: el => { const r = state.records.find(x => x.id === el.dataset.id); if (r) openSheet(r); },
  close: closeSheet,
  async delete() {
    const old = state.records.find(r => r.id === form.id);
    form = null; sheet.close();
    if (old && await attempt(() => store.remove(old.id))) say('Record deleted.', () => store.save(old));
  },
  recent(el) {
    const r = state.records.find(x => x.id === el.dataset.id);
    if (!r) return;
    form.party = sheet.querySelector('#party').value = r.party;
    form.category = r.category; form.kind = r.kind;
    sheet.querySelector('#c-' + r.category).checked = sheet.querySelector('#k-' + r.kind).checked = true;
  },
  poke: () => act('poke'),
  month: el => { ui.month = L.shiftMonth(ui.month, +el.dataset.by); draw(); },
  pick: el => { ui.month = el.dataset.month; draw(); },
  see: el => { ui.find = { q: '', type: el.dataset.type, kind: 'all' }; ui.month = thisMonth(); location.hash = 'records'; },
  backup: () => saveFile(`seduit-backup-${L.dayOf(L.stamp())}.json`, JSON.stringify({ app: 'SeDuit', records: state.records, settings: state.settings }, null, 1), 'application/json'),
  csv: () => saveFile(`seduit-${L.dayOf(L.stamp())}.csv`, L.toCSV(state.records), 'text/csv'),
  erase: confirmErase,
  async install() { const p = installer; installer = null; await p?.prompt(); draw(); }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el && !el.disabled) ACTS[el.dataset.act](el); });

view.addEventListener('input', e => { if (e.target.id === 'q') { ui.find.q = e.target.value; $('#list').innerHTML = recordList(); } });
view.addEventListener('change', async e => {
  const { name, value, id, files } = e.target;
  if (name === 'f-type' || name === 'f-kind') { ui.find[name.slice(2)] = value; $('#list').innerHTML = recordList(); }
  if (name === 'side') { ui.side = value; draw(); }
  if (name === 'currency') attempt(() => store.saveSettings({ currency: value }));
  if (id === 'restore' && files[0]) { await restore(files[0]); e.target.value = ''; }
});
view.addEventListener('submit', async e => {
  e.preventDefault();
  const box = $('#limit'), text = box.value.trim(), limit = text ? L.parseAmount(text) : 0;
  if (limit === null) { say('Write the limit like 1500.'); return box.focus(); }
  box.blur();
  if (await attempt(() => store.saveSettings({ limit }))) say(limit ? 'Limit saved.' : 'No limit now.');
});

/* ---------- Start ---------- */

document.querySelectorAll('#nav a').forEach(a => a.insertAdjacentHTML('afterbegin', icon(a.dataset.tab)));
$('#add').innerHTML = icon('plus');
addEventListener('hashchange', go);
// The month and "Today" move on while the app sits open in the background.
let lastDay = L.dayOf(L.stamp());
document.addEventListener('visibilitychange', () => {
  const d = L.dayOf(L.stamp());
  if (document.hidden || d === lastDay) return;
  if (ui.month === L.monthOf(lastDay)) ui.month = L.monthOf(d);
  lastDay = d; refresh();
});
go();
store.start(refresh);

if (store.hosted) {
  addEventListener('claude:export', e => { if (ui.tab === 'records') e.detail.setRows('#list', foundRecords().map(r => ({ When: r.at.replace('T', ' '), 'In or out': r.type, Amount: L.money(r.amount, state.settings.currency), 'From or to': L.title(r), Category: L.catName(r), Kind: L.KINDS[r.kind], Note: r.note }))); });
  const hot = window.claude.hot;
  hot?.snapshot?.(() => ({ draft: form && !form.id ? form : ui.draft, open: !!form && !form.id }));
  hot?.ready?.(d => { if (d?.draft) { ui.draft = d.draft; if (d.open) openSheet(); } });
} else if ('serviceWorker' in navigator && isSecureContext) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
