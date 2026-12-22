import * as L from '../../shared/logic.js';
import { swipe } from '../motion.js';
import { useApp } from '../app-context.js';
import { CatPic, Icon, KindPic } from '../art/pictures.jsx';
import { Fendi } from '../art/Fendi.jsx';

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
    return <section className="day" key={d.day}><h3>{L.dayName(d.day)}{d.items.length > 1 && <span>{left > 0 && '+'}{cash(left)}</span>}</h3>
      <ul className="rows">{d.items.map(r => <Row key={r.id} r={r} />)}</ul></section>;
  });
}

const monthsFrom = (first, last) => { const all = []; for (let m = last; m >= first; m = L.shiftMonth(m, -1)) all.push(m); return all; };
/** Arrows for the next month along, and the name itself opens a list to jump. stop: last is as far as it goes. */
export function MonthPicker({ month, onChange, first, last, stop }) {
  const turn = by => onChange(m => L.shiftMonth(m, by));
  return <div className="months">
    <button type="button" className="round" aria-label="Previous month" onClick={() => turn(-1)}><Icon id="left" /></button>
    <label className="month-name"><strong aria-live="polite">{L.monthName(month)}</strong><Icon id="down" />
      <select aria-label="Go to month" value={month} onChange={e => onChange(e.target.value)}>{monthsFrom(month < first ? month : first, month > last ? month : last).map(m => <option key={m} value={m}>{L.monthName(m)}</option>)}</select></label>
    <button type="button" className="round" aria-label="Next month" disabled={stop && month >= last} onClick={() => turn(1)}><Icon id="right" /></button></div>;
}
/** From the first month written down to this one, or later if something is dated later. */
export const span = (records, thisMonth) => records.reduce((s, r) => { const m = L.monthOf(r.at); return { first: m < s.first ? m : s.first, last: m > s.last ? m : s.last }; }, { first: thisMonth, last: thisMonth });
/** Touch handlers that turn the month, within the same bounds as the picker. */
export const monthSwipe = (month, onChange, last) => swipe(by => { if (by < 0 || !last || month < last) onChange(m => L.shiftMonth(m, by)); });

export const Meter = ({ share, over, label }) => <div className={over ? 'meter over' : 'meter'} role="img" aria-label={`${Math.round(share * 100)}% ${label}`}><i style={{ width: Math.min(share, 1) * 100 + '%' }} /></div>;
export const Nothing = ({ mood, text, children }) => <div className="nothing"><Fendi mood={mood} /><p>{text}</p>{children}</div>;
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

/** A button that is on or off. */
export const Toggle = ({ on, onClick, children }) => <button type="button" className="chip" aria-pressed={on} onClick={onClick}><span>{children}</span></button>;
