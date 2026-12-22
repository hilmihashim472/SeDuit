import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { CatPic, Icon } from '../art/pictures.jsx';
import { BigCoin, GhostCoin, Lapis, Pundi } from '../art/Pundi.jsx';
import { Logo } from '../art/Logo.jsx';
import { AddButton, Days, Meter, Notice } from '../components/shared.jsx';
import { DueRows, PaidBar } from '../components/Dues.jsx';

export function Home() {
  const { records, commitments, settings, thisMonth, cash, move, play, see } = useApp();
  const month = L.inMonth(records, thisMonth), t = L.totals(month), left = cash(L.totals(records).left);
  const [mood, says] = L.pundiSays(records, settings, new Date(), commitments);
  const top = L.rank(month.filter(r => r.type === 'out'), r => r.category).slice(0, 4);
  return <>
    <header className="hero">
      <GhostCoin className="b1" /><GhostCoin className="b2" />
      <div className="wrap">
        <h1 className="brand"><Logo /></h1>
        <div className="left-now"><p>Money left</p><p className="sum" style={{ '--n': Math.max(left.length, 9) }}>{left}</p></div>
        <p className="bubble">{says}</p>
        <div className="stage"><button type="button" id="pundi" aria-label="Pundi the coin purse" onClick={() => play('poke')}><Pundi key={move.n} mood={mood} move={move.name} /></button><Lapis /><BigCoin className="c1" /><BigCoin className="c2" /></div>
      </div></header>
    <div className="wrap home">
      <Notice />
      <section className="flow" aria-label={L.monthName(thisMonth)}>
        <button type="button" className="in" onClick={() => see('in')}><span><Icon id="in" />In, {L.monthName(thisMonth)}</span><b>{cash(t.in)}</b></button>
        <button type="button" className="out" onClick={() => see('out')}><span><Icon id="out" />Out, {L.monthName(thisMonth)}</span><b>{cash(t.out)}</b></button>
      </section>
      {records.length ? <>
        <aside>
          <HomeCommitments />
          {settings.limit ? <Limit out={t.out} limit={settings.limit} />
            : <a className="nudge" href="#me"><BigCoin /><span><b>Set a monthly limit</b>Pundi tells you when you get close.</span><Icon id="right" /></a>}
          {top.length > 0 && <section className="most"><h2>Most spent on</h2><div>{top.map(e => <span key={e.key}><CatPic id={e.key} /><b>{L.CATS.out[e.key]}</b><small>{cash(e.sum)}</small></span>)}</div></section>}
        </aside>
        <section className="latest"><header className="head"><h2>Latest</h2><a className="link" href="#records">See all</a></header><Days list={L.newestFirst(records).slice(0, 8)} /></section>
      </> : <>
        <div className="first"><p>Write down what comes in and what goes out. Pundi adds it up.</p><AddButton text="Add my first record" /></div>
        <div className="solo"><HomeCommitments /></div>
      </>}
    </div></>;
}

function Limit({ out, limit }) {
  const { cash } = useApp(), over = out > limit;
  return <section className="limit"><h2>Monthly limit</h2><Meter share={out / limit} over={over} label="of the limit used" />
    <p><b>{cash(Math.abs(limit - out))}</b> {over ? 'over' : 'left of'} {cash(limit)}</p></section>;
}

function HomeCommitments() {
  const { records, commitments, thisMonth, cash } = useApp();
  if (!commitments.length) return <a className="nudge" href="#commitments"><span className="nudge-ico"><Icon id="calendar" /></span><span><b>Add monthly commitments</b>Rent, loans, phone bill: set once, due every month.</span><Icon id="right" /></a>;
  const p = L.plan(commitments, records, thisMonth), open = p.items.filter(i => !i.paid);
  return <section className="commit"><header className="head"><h2>Commitments</h2><a className="link" href="#commitments">See all</a></header>
    {!p.items.length ? <p>Nothing due in {L.monthName(thisMonth)}.</p> : <><PaidBar plan={p} />
      <p>{p.toPay ? <><b>{cash(p.toPay)}</b> still to pay. After that you have <b>{cash(L.totals(records).left - p.toPay)}</b>.</> : `All paid for ${L.monthName(thisMonth)}.`}</p>
      {open.length > 0 && <DueRows items={open.slice(0, 3)} month={thisMonth} />}</>}</section>;
}
