import { useEffect, useState } from 'react';
import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { Icon } from '../art/pictures.jsx';
import { Pundi } from '../art/Pundi.jsx';
import { Notice, Radio } from '../components/shared.jsx';
import { Dialog } from '../components/Sheet.jsx';

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function saveFile(filename, data, type) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data], { type })), download: filename });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
}

export function Me() {
  const { records } = useApp();
  return <>
    <header className="top me-top"><div className="wrap"><h1>Me and Pundi</h1>
      <p>{records.length ? `${count(records.length, 'record')} kept safe.` : 'No records yet.'}</p><Pundi mood="joy" /></div></header>
    <div className="wrap me"><Notice /><Limit /><Currency /><Files /><Account /><Install /></div></>;
}

function Limit() {
  const { settings, saveSettings, attempt, say } = useApp();
  const saved = settings.limit ? L.plainAmount(settings.limit) : '', [text, setText] = useState(saved);
  useEffect(() => setText(saved), [saved]);
  async function submit(e) {
    e.preventDefault();
    const limit = text.trim() ? L.parseAmount(text) : 0;
    if (limit === null) return say('Write the limit like 1500.');
    e.target.elements.limit.blur();
    if (await attempt(() => saveSettings({ ...settings, limit }))) say(limit ? 'Limit saved.' : 'No limit now.');
  }
  return <form className="panel" onSubmit={submit}><h2><label htmlFor="limit">Monthly limit</label></h2>
    <p>The most you want to spend in a month. Leave it empty for no limit.</p>
    <div className="field"><span>{settings.currency}</span><input id="limit" name="limit" inputMode="decimal" autoComplete="off" placeholder="0.00" maxLength="14" value={text} onChange={e => setText(e.target.value)} /><button className="small">Save</button></div></form>;
}

function Currency() {
  const { settings, saveSettings, attempt } = useApp();
  return <section className="panel"><h2>Currency</h2><div className="chips wrapped" role="group" aria-label="Currency">
    {Object.entries(L.CURRENCIES).map(([c, name]) => <Radio key={c} className="chip" name="currency" value={c} now={settings.currency} onPick={currency => attempt(() => saveSettings({ ...settings, currency }))}><abbr title={name}>{c}</abbr></Radio>)}</div>
    <p>This changes the sign only. Amounts are not converted.</p></section>;
}

function Files() {
  const { records, commitments, settings, addBackup, eraseAll, attempt, say } = useApp(), [asking, setAsking] = useState(false);
  const empty = !records.length && !commitments.length, today = L.dayOf(L.stamp());
  async function restore(file) {
    let data;
    try { data = JSON.parse(await file.text()); } catch { /* handled below */ }
    const list = data?.records, plans = Array.isArray(data?.commitments) ? data.commitments : [];
    if (!Array.isArray(list)) return say('That file is not a SeDuit backup.');
    const good = list.map(L.cleanRecord).filter(Boolean), goodPlans = plans.map(L.cleanCommitment).filter(Boolean);
    const bad = list.length + plans.length - good.length - goodPlans.length;
    if (!good.length && !goodPlans.length) return say('There is nothing to restore in that file.');
    // Moving in to an empty diary brings the limit and currency too. Otherwise the ones in use stay.
    const backup = { records: good, commitments: goodPlans, ...(empty && data.settings ? { settings: L.cleanSettings(data.settings) } : {}) };
    if (await attempt(() => addBackup(backup))) say(`${count(good.length, 'record')}${goodPlans.length ? ` and ${count(goodPlans.length, 'commitment')}` : ''} restored.${bad ? ` ${bad} could not be read.` : ''}`);
  }
  async function erase() { setAsking(false); if (await attempt(eraseAll)) say('Everything erased.'); }
  return <section className="panel"><h2>Your records</h2>
    <p>Saved in your SeDuit account. Sign in on another phone or computer and they are there.</p>
    <div className="actions">
      <button type="button" disabled={empty} onClick={() => saveFile(`seduit-backup-${today}.json`, JSON.stringify({ app: 'SeDuit', records, commitments, settings }, null, 1), 'application/json')}><Icon id="save" />Save a backup</button>
      <button type="button" disabled={!records.length} onClick={() => saveFile(`seduit-${today}.csv`, L.toCSV(records), 'text/csv')}><Icon id="save" />Save as spreadsheet</button>
      <label className="as-button" htmlFor="restore"><Icon id="load" />Restore a backup</label><input type="file" id="restore" accept=".json,application/json" onChange={async e => { const box = e.target; if (box.files[0]) await restore(box.files[0]); box.value = ''; }} />
      <button type="button" className="danger" disabled={empty} onClick={() => setAsking(true)}><Icon id="trash" />Erase everything</button>
    </div>
    {asking && <Dialog id="ask" aria-labelledby="ask-title" onClose={() => setAsking(false)}><Pundi mood="worried" /><h2 id="ask-title">Erase everything?</h2>
      <p>{count(records.length, 'record')} and {count(commitments.length, 'commitment')} will go. This cannot be undone. Save a backup first if you may want them later.</p>
      <div><button type="button" onClick={() => setAsking(false)}>Keep them</button><button type="button" className="danger" onClick={erase}>Erase</button></div></Dialog>}
  </section>;
}

function Account() {
  const { user, changePassword, signOut, attempt, say } = useApp(), [open, setOpen] = useState(false), [wrong, setWrong] = useState('');
  async function submit(e) {
    e.preventDefault();
    const { now, next } = Object.fromEntries(new FormData(e.target));
    try { await changePassword(now, next); setOpen(false); say('Password changed. Other devices are signed out.'); }
    catch (x) { setWrong(x.status === 0 ? 'No connection. Try again.' : x.message); }
  }
  return <section className="panel"><h2>Account</h2><p>Signed in as <b>{user}</b>.</p>
    {open && <form className="stack" onSubmit={submit} onChange={() => setWrong('')}>
      <input type="text" autoComplete="username" value={user} readOnly hidden />
      <label htmlFor="pw-now">Current password</label><input id="pw-now" name="now" type="password" className="text" autoComplete="current-password" required autoFocus />
      <label htmlFor="pw-next">New password</label><input id="pw-next" name="next" type="password" className="text" autoComplete="new-password" minLength="8" maxLength="200" required />
      <p className="help" role="alert">{wrong}</p>
      <div className="stack-end"><button type="button" className="small quiet" onClick={() => setOpen(false)}>Cancel</button><button className="small">Change password</button></div></form>}
    <div className="actions">
      {!open && <button type="button" onClick={() => { setWrong(''); setOpen(true); }}><Icon id="key" />Change password</button>}
      <button type="button" onClick={async () => { try { await signOut(); } catch { say('No connection, so you are still signed in.'); } }}><Icon id="leave" />Sign out</button>
    </div></section>;
}

let installer = null; // Chrome's own install prompt, when it offers one
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; dispatchEvent(new Event('installer')); });

function Install() {
  const [, redraw] = useState(0);
  useEffect(() => { const f = () => redraw(n => n + 1); addEventListener('installer', f); return () => removeEventListener('installer', f); }, []);
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return null;
  return <section className="panel"><h2>Put SeDuit on your phone</h2>
    {installer ? <div className="actions"><button type="button" onClick={async () => { const p = installer; installer = null; await p.prompt(); redraw(n => n + 1); }}><Icon id="phone" />Install SeDuit</button></div> : <>
      <p><b>iPhone:</b> open this page in Safari, tap Share, then Add to Home Screen.</p>
      <p><b>Android:</b> open this page in Chrome, tap the menu, then Add to Home screen.</p></>}</section>;
}
