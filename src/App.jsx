import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as L from '../shared/logic.js';
import { AppContext } from './app-context.js';
import { useAccount } from './useAccount.js';
import { Icon } from './art/pictures.jsx';
import { Pundi } from './art/Pundi.jsx';
import { RecordSheet, isTyped } from './components/RecordSheet.jsx';
import { CommitmentSheet } from './components/CommitmentSheet.jsx';
import { SignIn } from './screens/SignIn.jsx';
import { Home } from './screens/Home.jsx';
import { Records } from './screens/Records.jsx';
import { Report } from './screens/Report.jsx';
import { Me } from './screens/Me.jsx';
import { Commitments } from './screens/Commitments.jsx';

const SCREENS = { home: Home, records: Records, report: Report, me: Me, commitments: Commitments };
const TABS = [['home', 'Home'], ['records', 'Records'], ['report', 'Report'], ['me', 'Me']];
const tabInAddress = () => { const t = location.hash.slice(1); return Object.hasOwn(SCREENS, t) ? t : 'home'; };
const ALL = { q: '', type: 'all', kind: 'all' };

export function App() {
  const account = useAccount();
  if (account.status === 'starting') return <main className="splash"><Pundi mood="sleepy" /></main>;
  if (account.user) return <Diary key={account.user} account={account} />;
  if (account.status === 'lost') return <main className="splash"><Pundi mood="worried" /><p>SeDuit cannot be reached. Check your connection.</p>
    <button type="button" className="big" onClick={account.load}>Try again</button></main>;
  return <SignIn account={account} />;
}

function Diary({ account }) {
  const { records, commitments, settings } = account;
  const today = useToday(), thisMonth = L.monthOf(today);
  const [tab, setTab] = useState(tabInAddress);
  const [month, setMonth] = useState(thisMonth);   // shown on Records and Report
  const [due, setDue] = useState(thisMonth);       // shown on Commitments
  const [find, setFind] = useState(ALL);
  const [sheet, setSheet] = useState(null);        // { what: 'record' or 'commitment', item }
  const [draft, setDraft] = useState(null);        // an unsaved new record survives closing the sheet
  const [move, setMove] = useState({ name: '', n: 0 }); // what Pundi is doing
  const [toast, setToast] = useState({ text: '' });

  useEffect(() => {
    const go = () => setTab(tabInAddress());
    addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);
  useLayoutEffect(() => { scrollTo(0, 0); }, [tab]); // braces matter: scrollTo can return a promise, and React would call it

  // The month moves on while the app sits open in the background.
  const [seen, setSeen] = useState(thisMonth);
  if (seen !== thisMonth) {
    setSeen(thisMonth);
    if (month === seen) setMonth(thisMonth);
    if (due === seen) setDue(thisMonth);
  }

  const { say, attempt, play } = useMemo(() => {
    const say = (text, undo) => setToast(t => ({ text, undo, n: (t.n || 0) + 1 }));
    return {
      say,
      play: name => setMove(m => ({ name, n: m.n + 1 })),
      /** Do some saving. False, with a message, when it failed. */
      async attempt(work) {
        try { await work(); return true; }
        catch (e) { say(e.status === 0 ? 'No connection, so that was not saved.' : e.status === 401 ? 'Please sign in again.' : 'That could not be saved. Please try again.'); return false; }
      }
    };
  }, []);
  useTimer(move.name, move.n, 1500, () => setMove(m => ({ ...m, name: '' })));

  const app = {
    ...account, today, thisMonth, say, attempt, play, move,
    month, setMonth, due, setDue, find, setFind,
    cash: sen => L.money(sen, settings.currency),
    openRecord: item => setSheet({ what: 'record', item }),
    openCommitment: item => setSheet({ what: 'commitment', item }),
    see(type) { setFind({ ...ALL, type }); setMonth(thisMonth); location.hash = 'records'; },
    /** Mark a commitment paid for a month, or undo it. */
    async pay(c, forMonth) {
      const paid = records.find(r => r.id === L.payId(c, forMonth));
      if (paid) { if (await attempt(() => account.removeRecord(paid.id))) say(`${c.name} is back to unpaid.`, () => account.saveRecord(paid)); return; }
      const rec = L.payment(c, forMonth);
      if (await attempt(() => account.saveRecord(rec))) { play('give'); say(`${c.name} paid and added to Records.`, () => account.removeRecord(rec.id)); }
    }
  };

  async function saveRecord(rec) {
    const old = records.find(r => r.id === rec.id);
    if (!await attempt(() => account.saveRecord(rec))) return;
    setSheet(null); setDraft(null);
    if (old) return say('Changes saved.', () => account.saveRecord(old));
    history.replaceState(null, '', '#home'); setTab('home'); scrollTo(0, 0);
    play(rec.type === 'in' ? 'eat' : 'give');
    say(`${app.cash(rec.amount)} ${rec.type}, saved.`, () => account.removeRecord(rec.id));
  }
  async function deleteRecord(old) {
    if (!await attempt(() => account.removeRecord(old.id))) return;
    setSheet(null);
    say('Record deleted.', () => account.saveRecord(old));
  }
  async function saveCommitment(c) {
    const old = commitments.find(x => x.id === c.id);
    if (!await attempt(() => account.saveCommitment(c))) return;
    setSheet(null);
    say(old ? 'Changes saved.' : `${c.name} added. It comes back every month.`, () => old ? account.saveCommitment(old) : account.removeCommitment(c.id));
  }
  async function deleteCommitment(old) {
    if (!await attempt(() => account.removeCommitment(old.id))) return;
    setSheet(null);
    say(`${old.name} deleted. Past payments stay in Records.`, () => account.saveCommitment(old));
  }

  const Screen = SCREENS[tab], lit = tab === 'commitments' ? 'home' : tab;
  const link = ([id, name]) => <a key={id} href={'#' + id} aria-current={id === lit ? 'page' : undefined}><Icon id={id} />{name}</a>;
  return <AppContext value={app}>
    <main><Screen /></main>
    <nav id="nav" aria-label="Main">
      {TABS.slice(0, 2).map(link)}
      <button type="button" id="add" aria-label="Add a record" onClick={() => app.openRecord()}><Icon id="plus" /></button>
      {TABS.slice(2).map(link)}
    </nav>
    {sheet?.what === 'record' && <RecordSheet record={sheet.item} draft={draft} onSave={saveRecord} onDelete={deleteRecord}
      onClose={form => { if (!sheet.item) setDraft(isTyped(form) ? form : null); setSheet(null); }} />}
    {sheet?.what === 'commitment' && <CommitmentSheet commitment={sheet.item} startMonth={tab === 'commitments' && due > thisMonth ? due : thisMonth}
      onSave={saveCommitment} onDelete={deleteCommitment} onClose={() => setSheet(null)} />}
    <Toast {...toast} onUndo={() => { setToast({ text: '' }); attempt(toast.undo); }} onDone={() => setToast(t => ({ ...t, over: true }))} />
  </AppContext>;
}

function Toast({ text, undo, n, over, onUndo, onDone }) {
  const on = !!text && !over;
  useTimer(on, n, undo ? 6000 : 3500, onDone);
  return <div id="toast" className={on ? 'on' : ''} role="status" aria-live="polite">{text && <><span>{text}</span>{undo && <button type="button" onClick={onUndo}>Undo</button>}</>}</div>;
}

/** Call done after a while. Starts again whenever n changes. */
function useTimer(on, n, ms, done) {
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(done, ms);
    return () => clearTimeout(t);
  }, [on, n]);
}

/** Today as YYYY-MM-DD, kept right when the app is opened again on a later day. */
function useToday() {
  const now = () => L.dayOf(L.stamp());
  const [today, setToday] = useState(now);
  useEffect(() => {
    const check = () => setToday(now());
    document.addEventListener('visibilitychange', check);
    const t = setInterval(check, 60_000);
    return () => { document.removeEventListener('visibilitychange', check); clearInterval(t); };
  }, []);
  return today;
}
