import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { Icon, KindPic } from '../art/pictures.jsx';
import { AddButton, Days, MonthPicker, Nothing, Notice, Radio, lastMonthOf } from '../components/shared.jsx';

export function Records() {
  const { records, settings, month, setMonth, thisMonth, find, setFind, cash } = useApp();
  const searching = !!find.q.trim();
  const list = L.search(searching ? records : L.inMonth(records, month), { ...find, cur: settings.currency }), t = L.totals(list);
  const chips = (key, choices) => choices.map(([v, name, art]) => <Radio key={v} className="chip" name={'f-' + key} value={v} now={find[key]} onPick={x => setFind({ ...find, [key]: x })}>{art}{name}</Radio>);
  return <>
    <header className="top"><div className="wrap"><h1>Records</h1>
      <label className="find"><Icon id="search" /><input type="search" value={find.q} onChange={e => setFind({ ...find, q: e.target.value })} placeholder="Name, note or amount" aria-label="Search all records" autoComplete="off" /></label></div></header>
    <div className="wrap"><Notice />
      <div className="chips" role="group" aria-label="In or out">{chips('type', [['all', 'All'], ['in', 'Money in'], ['out', 'Money out']])}</div>
      <div className="chips" role="group" aria-label="Kind of money">{chips('kind', [['all', 'Any kind'], ...Object.entries(L.KINDS).map(([k, name]) => [k, name, <KindPic id={k} />])])}</div>
      <div id="list">
        {searching ? <p className="hits">{list.length} {list.length === 1 ? 'record' : 'records'} from all months</p>
          : <MonthPicker month={month} onChange={setMonth} last={lastMonthOf(records, thisMonth)} />}
        {list.length ? <><p className="tally"><span>In <b>{cash(t.in)}</b></span><span>Out <b>{cash(t.out)}</b></span></p><Days list={list} /></>
          : searching ? <Nothing mood="sleepy" text="No record matches that." /> : <Nothing mood="sleepy" text={`Nothing here for ${L.monthName(month)}.`}><AddButton text="Add a record" /></Nothing>}
      </div></div></>;
}
