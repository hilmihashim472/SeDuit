import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { CatPic, Icon, KindPic } from '../art/pictures.jsx';
import { Pundi } from '../art/Pundi.jsx';

function Row({ r }) {
  const { cash, openRecord } = useApp();
  return <li><button type="button" className="row" onClick={() => openRecord(r)}>
    <CatPic id={r.category} />
    <span className="row-text"><b>{L.title(r)}</b><small><KindPic id={r.kind} />{L.KINDS[r.kind]}, {L.clock(r.at)}</small></span>
    <span className={'amt ' + r.type}>{r.type === 'in' ? '+' : '-'}{cash(r.amount)}</span></button></li>;
}
export function Days({ list }) {
  const { cash } = useApp();
  return L.byDay(list).map(d => {
    const { left } = L.totals(d.items);
    return <section className="day" key={d.day}><h3>{L.dayName(d.day)}<span>{left > 0 && '+'}{cash(left)}</span></h3>
      <ul className="rows">{d.items.map(r => <Row key={r.id} r={r} />)}</ul></section>;
  });
}

export const MonthPicker = ({ month, onChange, last }) => <div className="months">
  <button type="button" className="round" aria-label="Previous month" onClick={() => onChange(L.shiftMonth(month, -1))}><Icon id="left" /></button>
  <strong aria-live="polite">{L.monthName(month)}</strong>
  <button type="button" className="round" aria-label="Next month" disabled={last && month >= last} onClick={() => onChange(L.shiftMonth(month, 1))}><Icon id="right" /></button></div>;
/** The last month worth paging to: this one, unless something is written down for later. */
export const lastMonthOf = (records, thisMonth) => records.reduce((m, r) => L.monthOf(r.at) > m ? L.monthOf(r.at) : m, thisMonth);

export const Meter = ({ share, over, label }) => <div className={over ? 'meter over' : 'meter'} role="img" aria-label={`${Math.round(share * 100)}% ${label}`}><i style={{ width: Math.min(share, 1) * 100 + '%' }} /></div>;
export const Nothing = ({ mood, text, children }) => <div className="nothing"><Pundi mood={mood} /><p>{text}</p>{children}</div>;
export function AddButton({ text }) {
  const { openRecord } = useApp();
  return <button type="button" className="big" onClick={() => openRecord()}><Icon id="plus" />{text}</button>;
}
export function Notice() {
  return useApp().status === 'offline' && <p className="notice" role="alert">No connection. This is what SeDuit last saw, and changes cannot be saved until you are back online.</p>;
}

/** Radio buttons that look like something else. */
export const Radio = ({ name, value, now, onPick, className, children }) => <label className={className}>
  <input type="radio" name={name} value={value} checked={now === value} onChange={() => onPick(value)} /><span>{children}</span></label>;
