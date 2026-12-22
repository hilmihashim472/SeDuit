import { useEffect, useState } from 'react';
import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { ease } from '../motion.js';
import { CatPic, Icon } from '../art/pictures.jsx';
import { BigCoin, GhostCoin, Lapis, Pundi } from '../art/Pundi.jsx';
import { Logo } from '../art/Logo.jsx';
import { AddButton, Days, Meter, Notice } from '../components/shared.jsx';
import { DueRows, PaidBar } from '../components/Dues.jsx';

export function Home() {
  const { records, commitments, settings, thisMonth, cash, move, play, see } = useApp();
  const month = L.inMonth(records, thisMonth), t = L.totals(month), left = L.moneyLeft(records, settings);
  const [mood, says] = L.pundiSays(records, settings, new Date(), commitments);
  const again = L.regulars(records);
  const top = L.rank(month.filter(r => r.type === 'out'), r => r.category).slice(0, 4);
  return <>
    <header className="hero">
      <GhostCoin className="b1" /><GhostCoin className="b2" />
      <div className="wrap">
        <h1 className="brand"><Logo /></h1>
        <div className="left-now"><p>Money left</p><p className="sum" style={{ '--n': Math.max(cash(left).length, 9) }}><Count value={left} /></p></div>
        <p className="bubble">{says}</p>
        <div className="stage"><button type="button" id="pundi" aria-label="Pundi the coin purse" onClick={() => play('poke')}><Pundi key={move.n} mood={mood} move={move.name} /></button><Lapis /><BigCoin className="c1" /><BigCoin className="c2" /></div>
      </div></header>
    <div className="wrap home">
      <Notice />
      <section className="flow" aria-label={L.monthName(thisMonth)}>
        <button type="button" className="in" onClick={() => see({ type: 'in' })}><span><Icon id="in" />In, {L.monthName(thisMonth)}</span><b>{cash(t.in)}</b></button>
        <button type="button" className="out" onClick={() => see({ type: 'out' })}><span><Icon id="out" />Out, {L.monthName(thisMonth)}</span><b>{cash(t.out)}</b></button>
      </section>
      {records.length ? <>
        {again.length > 0 && <Again list={again} />}
        <aside>
          {settings.limit > 0 && <Limit out={t.out} limit={settings.limit} />}
          <HomeCommitments />
          {!settings.limit && commitments.length > 0 && <a className="nudge" href="#me"><BigCoin /><span><b>Set a monthly limit</b>Pundi tells you when you get close.</span><Icon id="right" /></a>}
          {top.length > 0 && <section className="most"><h2>Most spent on</h2><div>{top.map(e => <span key={e.key}><CatPic id={e.key} /><b>{L.CATS.out[e.key]}</b><small>{cash(e.sum)}</small></span>)}</div></section>}
        </aside>
        <section className="latest"><header className="head"><h2>Latest</h2><a className="link" href="#records">See all</a></header><Days list={L.newestFirst(records).slice(0, 8)} /></section>
      </> : <>
        <Begin />
        <div className="solo"><HomeCommitments /></div>
      </>}
    </div></>;
}

/** The figure counts up or down to its new value, starting from the one last seen. */
function Count({ value }) {
  const { cash, lastLeft } = useApp(), [now, setNow] = useState(lastLeft.current ?? value);
  useEffect(() => {
    const from = lastLeft.current ?? value;
    lastLeft.current = value;
    if (from === value) return setNow(value);
    return ease(700, p => setNow(Math.round(from + (value - from) * p)));
  }, [value]);
  return cash(now);
}

function Again({ list }) {
  const { cash, openAgain } = useApp();
  return <section className="again"><h2>Add again</h2><div className="strip">{list.map(r => <button key={r.id} type="button" onClick={() => openAgain(r)} aria-label={`Add ${r.party} again, ${cash(r.amount)} ${r.type}`}>
    <CatPic id={r.category} /><b>{r.party}</b><small className={r.type}>{r.type === 'in' && '+'}{cash(r.amount)}</small></button>)}</div></section>;
}

/** The very first visit: what is there already, then the first record. */
function Begin() {
  const { settings, saveSettings, attempt } = useApp(), [skip, setSkip] = useState(false), [text, setText] = useState(''), [wrong, setWrong] = useState('');
  if (settings.start || skip) return <div className="first"><p>Write down what comes in and what goes out. Pundi adds it up.</p><AddButton text="Add my first record" /></div>;
  function submit(e) {
    e.preventDefault();
    const start = L.parseAmount(text);
    if (!start) return setWrong('Write the amount like 500 or 1,250.50.');
    attempt(() => saveSettings({ ...settings, start }));
  }
  return <form className="panel begin" noValidate onSubmit={submit}><h2><label htmlFor="start-now">How much money do you have now?</label></h2>
    <p>Add up your cash, bank and e-wallet, so "Money left" is right from day one.</p>
    <div className="field"><span>{settings.currency}</span><input id="start-now" inputMode="decimal" autoComplete="off" placeholder="0.00" maxLength="14" value={text} onChange={e => { setText(e.target.value); setWrong(''); }} aria-describedby="start-help" /><button className="small">Save</button></div>
    <p id="start-help" className="help" role="alert">{wrong}</p>
    <button type="button" className="link" onClick={() => setSkip(true)}>Skip this</button></form>;
}

function Limit({ out, limit }) {
  const { records, commitments, cash } = useApp(), over = out > limit, a = L.allowance(records, commitments, limit);
  return <section className="panel limit">
    {over ? <h2>Over your limit</h2> : a.perDay ? <h2>You can spend</h2> : <h2>Monthly limit</h2>}
    {over ? <p className="figure">{cash(out - limit)}</p> : a.perDay > 0 && <p className="figure">{cash(a.perDay)} <small>a day until {L.dayShort(a.until)}</small></p>}
    <Meter share={out / limit} over={over} label="of the limit used" />
    <p>{over ? <>You set {cash(limit)} for this month.</> : <><b>{cash(limit - out)}</b> left of {cash(limit)}{a.toPay > 0 && (a.free > 0 ? <>, with {cash(a.toPay)} kept for commitments</> : <>, but {cash(a.toPay)} in commitments is still to pay</>)}.</>}</p></section>;
}

function HomeCommitments() {
  const { records, commitments, settings, thisMonth, cash } = useApp();
  if (!commitments.length) return <a className="nudge" href="#commitments"><span className="nudge-ico"><Icon id="calendar" /></span><span><b>Add monthly commitments</b>Rent, loans, phone bill: set once, due every month.</span><Icon id="right" /></a>;
  const p = L.plan(commitments, records, thisMonth), open = p.items.filter(i => !i.paid);
  return <section className="commit"><header className="head"><h2>Commitments</h2><a className="link" href="#commitments">See all</a></header>
    {!p.items.length ? <p>Nothing due in {L.monthName(thisMonth)}.</p> : <><PaidBar plan={p} />
      <p>{p.toPay ? <><b>{cash(p.toPay)}</b> still to pay. After that you have <b>{cash(L.moneyLeft(records, settings) - p.toPay)}</b>.</> : `All paid for ${L.monthName(thisMonth)}.`}</p>
      {open.length > 0 && <DueRows items={open.slice(0, 3)} month={thisMonth} brief />}</>}</section>;
}
