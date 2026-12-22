import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { useSlide } from '../motion.js';
import { CatPic, Icon } from '../art/pictures.jsx';
import { MonthPicker, Nothing, Notice, monthSwipe } from '../components/shared.jsx';
import { DueRows, PaidBar } from '../components/Dues.jsx';

export function Commitments() {
  const { commitments, records, due, setDue, cash, openCommitment, thisMonth } = useApp();
  const slide = useSlide(due), p = L.plan(commitments, records, due), any = commitments.length > 0;
  const first = commitments.reduce((m, c) => c.start < m ? c.start : m, thisMonth);
  const waiting = commitments.filter(c => !L.turn(c, due));
  return <>
    <header className="top"><div className="wrap"><div className="back"><a className="round" href="#home" aria-label="Back to Home"><Icon id="left" /></a><h1>Commitments</h1></div>
      {p.items.length ? <dl className="three"><div><dt>Total</dt><dd>{cash(p.all)}</dd></div><div><dt>Paid</dt><dd>{cash(p.done)}</dd></div><div><dt>To pay</dt><dd>{cash(p.toPay)}</dd></div></dl>
        : <p>What you must pay every month. Set it up once.</p>}</div></header>
    <div className="wrap commitments" {...(any ? monthSwipe(due, setDue) : {})}><Notice />
      {any && <MonthPicker month={due} onChange={setDue} first={first} last={L.shiftMonth(thisMonth, 24)} />}
      <div className="commitments" ref={slide}>{p.items.length ? <><PaidBar plan={p} /><DueRows items={p.items} month={due} /></>
        : <Nothing mood={any ? 'sleepy' : 'happy'} text={any ? `Nothing due in ${L.monthName(due)}.` : 'Rent, car loan, phone bill, Netflix. Tell me once and I will list them every month.'} />}</div>
      <button type="button" className="big wide" onClick={() => openCommitment()}><Icon id="plus" />Add a commitment</button>
      {waiting.length > 0 && <section className="waiting"><h2>Not running in {L.monthName(due)}</h2><ul className="rows">{waiting.map(c => <li className="due" key={c.id}>
        <button type="button" className="due-main" onClick={() => openCommitment(c)}><CatPic id={c.category} />
          <span className="row-text"><b>{c.name}</b><small>{c.start > due ? `Starts ${L.monthName(c.start)}` : `Ended ${L.dayLong(c.end)}`}</small></span></button>
        <div className="due-side"><strong>{cash(c.amount)}</strong></div></li>)}</ul></section>}
    </div></>;
}
