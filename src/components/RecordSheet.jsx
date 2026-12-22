import { useState } from 'react';
import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { Icon } from '../art/pictures.jsx';
import { Radio } from './shared.jsx';
import { AmountBox, CategoryChoices, KindChoices, Sheet, useMistake } from './Sheet.jsx';

export const isTyped = f => !!(f.amount || f.party || f.note || f.category);

/** Today and Yesterday are one tap. Anything else opens the full picker. */
function When({ form, set, editing }) {
  const now = L.stamp(), yesterday = L.stamp(new Date(Date.now() - 864e5));
  const isYesterday = L.dayOf(form.at) === L.dayOf(yesterday);
  const [picking, setPicking] = useState(editing || (form.timed && !isYesterday));
  const input = <input type="datetime-local" id="at" name="at" className="text" aria-label="Date and time" value={form.at} onChange={e => set({ at: e.target.value, timed: true })} />;
  if (editing) return <div className="block"><label htmlFor="at">When</label>{input}</div>;
  const pick = v => { setPicking(v === 'other'); if (v !== 'other') set(v === 'today' ? { at: now, timed: false } : { at: yesterday, timed: true }); };
  return <fieldset className="block"><legend>When</legend><div className="chips wrapped">
    {[['today', 'Today'], ['yesterday', 'Yesterday'], ['other', 'Another day']].map(([v, name]) => <Radio key={v} className="chip" name="when" value={v} now={picking ? 'other' : isYesterday ? 'yesterday' : 'today'} onPick={pick}>{name}</Radio>)}</div>
    {picking && input}</fieldset>;
}

/** record: the one being changed. draft: what to start a new one with. again: the draft is complete, ready to save. */
export function RecordSheet({ record, draft, again, leaving, onSave, onDelete, onClose }) {
  const { records, say } = useApp(), mistake = useMistake();
  const [form, setForm] = useState(() => {
    if (record) return { ...record, amount: L.plainAmount(record.amount), timed: true };
    const f = draft || { type: 'out', amount: '', category: '', kind: L.newestFirst(records)[0]?.kind || 'cash', party: '', note: '', timed: false };
    return f.timed ? f : { ...f, at: L.stamp() }; // now, until the person picks a time
  });
  const set = patch => { setForm(f => ({ ...f, ...patch })); mistake.clear(); };
  const type = value => e => set({ [value]: e.target.value });
  const out = form.type === 'out';

  async function submit() {
    const amount = L.parseAmount(form.amount);
    if (!amount) return mistake.set('amount', form.amount.trim() ? 'Write the amount like 12.50.' : 'How much was it?');
    const rec = L.cleanRecord({
      ...form, amount, id: record?.id || L.newId(), category: form.category || 'other', party: form.party.replace(/\s+/g, ' '),
      at: form.timed && form.at ? form.at : L.stamp(), made: record?.made ?? Date.now()
    });
    if (!rec) return say('Check the date and try again.');
    await onSave(rec);
  }

  return <Sheet leaving={leaving} className={form.type} ready={again} title={record ? 'Edit record' : again ? 'Add again' : 'New record'} saveText={record ? 'Save changes' : out ? 'Save money out' : 'Save money in'}
    onSubmit={submit} onClose={() => onClose(form)} onDelete={record && (() => onDelete(record))} deleteLabel="Delete this record"
    top={<><div className="switch" role="group" aria-label="In or out">
      {[['out', 'Money out'], ['in', 'Money in']].map(([v, name]) => <Radio key={v} name="type" value={v} now={form.type}
        onPick={() => set({ type: v, category: Object.hasOwn(L.CATS[v], form.category) ? form.category : '' })}><Icon id={v} />{name}</Radio>)}</div>
      <AmountBox value={form.amount} onChange={amount => set({ amount })} wrong={mistake.at('amount')} focus={!record && !again} /></>}>
    <div className="block"><label htmlFor="party">{out ? 'Where did it go?' : 'Where is it from?'}</label>
      <input id="party" name="party" className="text" value={form.party} onChange={type('party')} maxLength="60" autoComplete="off" enterKeyHint="done" placeholder={out ? 'Shop, person or bill' : 'Boss, customer or person'} />
      <div className="chips" id="recents">{L.recentParties(records, form.type, form.party).map(r => <button key={r.id} type="button" className="chip"
        onClick={() => set({ party: r.party, category: r.category, kind: r.kind })}><span>{r.party}</span></button>)}</div></div>
    <KindChoices value={form.kind} onPick={kind => set({ kind })} />
    <CategoryChoices type={form.type} value={form.category} onPick={category => set({ category })} title={out ? 'What was it for?' : 'What was it?'} />
    <When form={form} set={set} editing={!!record} />
    <div className="block"><label htmlFor="note">Note, if you like</label><input id="note" name="note" className="text" value={form.note} onChange={type('note')} maxLength="200" autoComplete="off" enterKeyHint="done" /></div>
  </Sheet>;
}
