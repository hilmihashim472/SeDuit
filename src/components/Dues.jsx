import { useState } from 'react';
import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { CatPic, Icon } from '../art/pictures.jsx';
import { Meter } from './shared.jsx';

const dueText = i => i.paid ? `Paid ${L.dayShort(L.dayOf(i.paid.at))}` : i.days < 0 ? `Was due ${L.dayShort(i.due)}`
  : i.days === 0 ? 'Due today' : i.days === 1 ? 'Due tomorrow' : `Due ${L.dayShort(i.due)}`;

function DueRow({ item: i, month, brief }) {
  const { cash, pay, openCommitment } = useApp(), [busy, setBusy] = useState(false), { c } = i;
  return <li className={i.paid ? 'due is-paid' : 'due'}>
    <button type="button" className="due-main" onClick={() => openCommitment(c)}><CatPic id={c.category} />
      <span className="row-text"><b>{c.name}</b><small className={!i.paid && i.days < 0 ? 'late' : ''}>{dueText(i)}</small>
        {!brief && c.end && <small>Payment {i.nth} of {L.turns(c)}</small>}{!brief && c.note && <small>{c.note}</small>}</span></button>
    <div className="due-side"><strong>{cash(i.amount)}</strong>
      <button type="button" className="pay" disabled={busy} aria-pressed={!!i.paid} aria-label={`${c.name}, ${i.paid ? 'paid. Tap to undo' : 'mark as paid'}`}
        onClick={async () => { setBusy(true); await pay(c, month); setBusy(false); }}>{i.paid ? <><Icon id="check" />Paid</> : 'Mark paid'}</button></div></li>;
}
/** brief leaves out the details, for the home screen. */
export const DueRows = ({ items, month, brief }) => <ul className="rows">{items.map(i => <DueRow key={i.c.id} item={i} month={month} brief={brief} />)}</ul>;
export const PaidBar = ({ plan }) => <Meter share={plan.done / plan.all} label="paid" />;
