import { useState } from 'react';
import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { CatPic, KindPic } from '../art/pictures.jsx';
import { AddButton, MonthPicker, Nothing, Notice, Radio, lastMonthOf } from '../components/shared.jsx';

function headline(month, list) {
  if (!list.length) return `Nothing written down for ${L.monthName(month)}`;
  const spent = L.rank(list.filter(r => r.type === 'out'), r => r.category)[0];
  return spent ? `${L.CATS.out[spent.key]} took ${Math.round(spent.share * 100)}% of what you spent` : 'Money came in and none went out';
}

function SixMonths() {
  const { records, month, setMonth, cash } = useApp();
  const cols = Array.from({ length: 6 }, (_, i) => L.shiftMonth(month, i - 5)).map(k => ({ k, ...L.totals(L.inMonth(records, k)) }));
  const max = L.niceMax(Math.max(...cols.flatMap(c => [c.in, c.out])));
  return <section className="panel six"><h2>Six months</h2>
    <p className="key"><span className="in">Money in</span><span className="out">Money out</span></p>
    <div className="chart"><div className="axis" aria-hidden="true"><span>{L.short(max)}</span><span>{L.short(max / 2)}</span><span>0</span></div>
      <div className="cols">{cols.map(c => <button key={c.k} type="button" onClick={() => setMonth(c.k)} aria-current={c.k === month ? 'true' : undefined}
        aria-label={`${L.monthName(c.k)}: in ${cash(c.in)}, out ${cash(c.out)}`} data-tip={`In ${cash(c.in)}\nOut ${cash(c.out)}`}>
        <span className="pair"><i className="in" style={{ height: c.in / max * 100 + '%' }} /><i className="out" style={{ height: c.out / max * 100 + '%' }} /></span><em>{L.monthShort(c.k)}</em></button>)}</div></div></section>;
}

function Bars({ title, side, list, name, art }) {
  const { cash } = useApp();
  return <section className="panel"><h2>{title}</h2><ul className={'bars ' + side}>{list.map(e => <li key={e.key}>{art(e.key)}
    <div><p><b>{name(e.key)}</b><span>{cash(e.sum)}</span></p><div className="bar"><i style={{ width: Math.max(e.share / list[0].share * 100, 1.5) + '%' }} /></div></div>
    <small>{Math.round(e.share * 100)}%</small></li>)}</ul></section>;
}

export function Report() {
  const { records, month, setMonth, thisMonth, cash } = useApp(), [side, setSide] = useState('out');
  const list = L.inMonth(records, month), t = L.totals(list), mine = list.filter(r => r.type === side), out = side === 'out';
  const who = L.rank(mine, r => r.party).slice(0, 6);
  return <>
    <header className="top"><div className="wrap"><MonthPicker month={month} onChange={setMonth} last={lastMonthOf(records, thisMonth)} /><h1 className="finding">{headline(month, list)}</h1>
      <dl className="three"><div><dt>In</dt><dd>{cash(t.in)}</dd></div><div><dt>Out</dt><dd>{cash(t.out)}</dd></div><div><dt>Left</dt><dd>{cash(t.left)}</dd></div></dl></div></header>
    <div className="wrap report"><Notice />
      <SixMonths />
      <div className="switch" role="group" aria-label="Break down">
        <Radio name="side" value="out" now={side} onPick={setSide}>Money out</Radio><Radio name="side" value="in" now={side} onPick={setSide}>Money in</Radio></div>
      {mine.length ? <>
        <Bars side={side} title={out ? 'What it was for' : 'What it was'} list={L.rank(mine, r => r.category)} name={k => L.CATS[side][k]} art={k => <CatPic id={k} />} />
        <Bars side={side} title="Kind of money" list={L.rank(mine, r => r.kind)} name={k => L.KINDS[k]} art={k => <KindPic id={k} />} />
        {who.length > 0 && <Bars side={side} title={out ? 'Where it went' : 'Where it came from'} list={who} name={k => k} art={k => <CatPic id={mine.find(r => r.party === k).category} />} />}
      </> : <Nothing mood="sleepy" text={out ? 'No money went out.' : 'No money came in.'}><AddButton text="Add a record" /></Nothing>}
    </div></>;
}
