import { useState } from 'react';
import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { Radio } from './shared.jsx';
import { AmountBox, CategoryChoices, KindChoices, Sheet, useMistake } from './Sheet.jsx';

const LENGTHS = [[6, '6 months'], [12, '1 year'], [24, '2 years'], [60, '5 years']];

export function CommitmentSheet({ commitment, startMonth, leaving, onSave, onDelete, onClose }) {
  const { cash, say, thisMonth } = useApp(), mistake = useMistake();
  const [form, setForm] = useState(() => commitment
    ? { ...commitment, amount: L.plainAmount(commitment.amount), ends: commitment.end ? 'yes' : 'no' }
    : { amount: '', name: '', category: '', kind: 'online', day: new Date().getDate(), start: startMonth, ends: 'no', end: '', note: '' });
  const set = patch => { setForm(f => ({ ...f, ...patch })); mistake.clear(); };
  const [months] = useState(() => [...new Set([form.start, ...Array.from({ length: 25 }, (_, i) => L.shiftMonth(thisMonth, i - 12))])].sort());

  const plan = { ...form, end: form.ends === 'yes' ? form.end : '' }, payments = L.turns(plan), amount = L.parseAmount(form.amount);

  async function submit() {
    if (!amount) return mistake.set('amount', form.amount.trim() ? 'Write the amount like 12.50.' : 'How much is it every month?');
    if (!form.name.trim()) return mistake.set('party', 'Give it a name.');
    if (form.ends === 'yes' && !form.end) return mistake.set('end', 'Choose the end date.');
    if (plan.end && !payments) return mistake.set('end', `The first payment is ${L.dayLong(L.dueDay(form, form.start))}. Choose that day or later.`);
    const c = L.cleanCommitment({ ...plan, amount, name: form.name.replace(/\s+/g, ' '), id: commitment?.id || L.newId('c'), made: commitment?.made ?? Date.now() });
    if (!c) return say('Check the details and try again.');
    await onSave(c);
  }

  return <Sheet leaving={leaving} className="plan" title={commitment ? 'Edit commitment' : 'New commitment'} saveText={commitment ? 'Save changes' : 'Add commitment'}
    onSubmit={submit} onClose={onClose} onDelete={commitment && (() => onDelete(commitment))} deleteLabel="Delete this commitment"
    top={<><p className="amount-label">Every month</p><AmountBox value={form.amount} onChange={v => set({ amount: v })} wrong={mistake.at('amount')} focus={!commitment} /></>}>
    <div className="block"><label htmlFor="party">What is it?</label>
      <input id="party" name="party" className="text" value={form.name} onChange={e => set({ name: e.target.value })} maxLength="60" autoComplete="off" enterKeyHint="done" placeholder="Rent, car loan, phone bill" aria-describedby="party-help" aria-invalid={!!mistake.at('party')} />
      <p id="party-help" className="help" role="alert">{mistake.at('party')}</p></div>
    <div className="block pair-up">
      <div><label htmlFor="day">Due on day</label><select id="day" className="text" value={form.day} onChange={e => set({ day: +e.target.value })}>{Array.from({ length: 31 }, (_, i) => <option key={i}>{i + 1}</option>)}</select></div>
      <div><label htmlFor="start">First month</label><select id="start" className="text" value={form.start} onChange={e => set({ start: e.target.value })}>{months.map(m => <option key={m} value={m}>{L.monthName(m)}</option>)}</select></div></div>
    <fieldset className="block"><legend>Does it end?</legend>
      <div className="switch"><Radio name="ends" value="no" now={form.ends} onPick={ends => set({ ends })}>No end date</Radio>
        <Radio name="ends" value="yes" now={form.ends} onPick={ends => set({ ends, end: form.end || L.endAfter(form, 12) })}>Has an end date</Radio></div>
      {form.ends === 'yes' && <div id="end-box">
        <div className="chips wrapped" role="group" aria-label="Quick lengths">{LENGTHS.map(([n, name]) => <button key={n} type="button" className="chip" onClick={() => set({ end: L.endAfter(form, n) })}><span>{name}</span></button>)}</div>
        <label htmlFor="end">End date</label><input type="date" id="end" name="end" className="text" min={L.dueDay(form, form.start)} value={form.end} onChange={e => set({ end: e.target.value })} aria-describedby="end-sum end-help" aria-invalid={!!mistake.at('end')} />
        <p id="end-sum" aria-live="polite">{payments > 0 && `${payments} payment${payments === 1 ? '' : 's'}, the last on ${L.dayLong(L.dueDay(form, L.lastMonth(plan)))}.${amount ? ` ${cash(amount * payments)} in total.` : ''}`}</p>
        <p id="end-help" className="help" role="alert">{mistake.at('end')}</p></div>}</fieldset>
    <CategoryChoices type="out" value={form.category} onPick={category => set({ category })} title="What kind of thing?" />
    <KindChoices value={form.kind} onPick={kind => set({ kind })} />
    <div className="block"><label htmlFor="note">More about it, if you like</label><input id="note" name="note" className="text" value={form.note} onChange={e => set({ note: e.target.value })} maxLength="200" autoComplete="off" enterKeyHint="done" placeholder="Account number, who to pay" /></div>
  </Sheet>;
}
