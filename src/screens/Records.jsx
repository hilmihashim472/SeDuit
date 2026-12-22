import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { useSlide } from '../motion.js';
import { Icon, KindPic } from '../art/pictures.jsx';
import { AddButton, Days, MonthPicker, Nothing, Notice, Toggle, monthSwipe, span } from '../components/shared.jsx';

export function Records() {
  const { records, settings, month, setMonth, thisMonth, find, setFind, cash } = useApp();
  const slide = useSlide(month), searching = !!find.q.trim(), { first, last } = span(records, thisMonth);
  const list = L.search(searching ? records : L.inMonth(records, month), { ...find, cur: settings.currency }), t = L.totals(list);
  const set = patch => setFind({ ...find, ...patch });
  const only = (key, value) => ({ on: find[key] === value, onClick: () => set({ [key]: find[key] === value ? 'all' : value }) }); // tap again to turn off
  const narrowed = find.type !== 'all' || find.kind !== 'all' || find.cat || find.party;
  const catName = L.CATS.out[find.cat] && find.type !== 'in' ? L.CATS.out[find.cat] : L.CATS.in[find.cat];
  return <>
    <header className="top"><div className="wrap"><h1>Records</h1>
      <label className="find"><Icon id="search" /><input type="search" value={find.q} onChange={e => set({ q: e.target.value })} placeholder="Name, note or amount" aria-label="Search all records" autoComplete="off" /></label></div></header>
    <div className="wrap" {...(searching ? {} : monthSwipe(month, setMonth, last))}><Notice />
      <div className="chips" role="group" aria-label="Show only">
        {find.cat && <Toggle on onClick={() => set({ cat: '' })}>{catName}<Icon id="close" /></Toggle>}
        {find.party && <Toggle on onClick={() => set({ party: '' })}>{find.party}<Icon id="close" /></Toggle>}
        <Toggle {...only('type', 'in')}>Money in</Toggle><Toggle {...only('type', 'out')}>Money out</Toggle>
        <i className="chip-gap" />
        {Object.entries(L.KINDS).map(([k, name]) => <Toggle key={k} {...only('kind', k)}><KindPic id={k} />{name}</Toggle>)}</div>
      <div id="list">
        {searching ? <p className="hits">{list.length} {list.length === 1 ? 'record' : 'records'} from all months</p>
          : <MonthPicker month={month} onChange={setMonth} first={first} last={last} stop />}
        <div ref={slide}>{list.length ? <><p className="tally"><span>In <b>{cash(t.in)}</b></span><span>Out <b>{cash(t.out)}</b></span></p><Days list={list} /></>
          : <Nothing mood="sleepy" text={searching ? 'No record matches that.' : `Nothing ${narrowed ? 'like that' : 'here'} for ${L.monthName(month)}.`}>
            {narrowed ? <button type="button" className="big" onClick={() => set({ type: 'all', kind: 'all', cat: '', party: '' })}>Show everything</button> : !searching && <AddButton text="Add a record" />}</Nothing>}</div>
      </div></div></>;
}
