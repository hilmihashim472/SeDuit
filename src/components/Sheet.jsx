import { useLayoutEffect, useRef, useState } from 'react';
import * as L from '../../shared/logic.js';
import { useApp } from '../app-context.js';
import { CatPic, Icon, KindPic } from '../art/pictures.jsx';
import { Radio } from './shared.jsx';

/** A dialog that is open for as long as it is on the page. While leaving it is already closed and only plays its way out. */
export function Dialog({ onClose, leaving, children, ...rest }) {
  const ref = useRef(null);
  useLayoutEffect(() => { const el = ref.current; el.showModal(); el.querySelector('[data-focus]')?.focus(); return () => el.close(); }, []);
  useLayoutEffect(() => { if (leaving) ref.current.close(); }, [leaving]);
  return <dialog ref={ref} {...rest}
    onCancel={e => { if (e.target === ref.current) { e.preventDefault(); onClose(); } }}
    onClose={() => { if (!leaving && !ref.current?.open) onClose(); }}
    onClick={e => { if (e.target === ref.current) onClose(); }}>{children}</dialog>;
}

/** The full-screen form for adding and editing. top is the coloured part, children the scrolling part. */
export function Sheet({ className, title, saveText, top, children, ready, leaving, onSubmit, onClose, onDelete, deleteLabel }) {
  const { trouble } = useApp(), [busy, setBusy] = useState(false), [padOn, setPadOn] = useState(false);
  const isAmount = e => e.target.name === 'amount';
  const during = work => async () => { if (busy) return; setBusy(true); try { await work(); } finally { setBusy(false); } };
  const save = during(onSubmit);
  function moveOn(e) { // Enter on a phone keypad moves on. It never saves by accident.
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT' || e.target.type === 'radio') return;
    e.preventDefault();
    if (e.target.name === 'amount') e.currentTarget.elements.party.focus(); else e.target.blur();
  }
  return <Dialog id="sheet" leaving={leaving} className={leaving ? className + ' leaving' : className} aria-labelledby="sheet-title" onClose={onClose}>
    <form noValidate onFocus={e => setPadOn(TOUCH && isAmount(e))} onBlur={e => { if (isAmount(e)) setPadOn(false); }} onKeyDown={moveOn} onSubmit={e => { e.preventDefault(); save(); }}>
      <div className="sheet-top"><header><button type="button" className="round" aria-label="Close" onClick={onClose}><Icon id="close" /></button>
        <h2 id="sheet-title">{title}</h2>
        {onDelete ? <button type="button" className="round" aria-label={deleteLabel} disabled={busy} onClick={during(onDelete)}><Icon id="trash" /></button> : <span className="round-gap" />}</header>
        {top}</div>
      {/* Keep the keypad until the tap is done, so nothing moves from under the finger. */}
      <div className="sheet-body" onMouseDown={e => { if (padOn && !e.target.closest('.text')) e.preventDefault(); }}
        onClick={() => { if (padOn) document.activeElement.blur(); }}>{children}</div>
      {padOn && <Pad />}
      <footer><p className="trouble" role="alert">{trouble}</p><button type="submit" className="big" disabled={busy} data-focus={ready || undefined}><Icon id="check" /><span>{saveText}</span></button></footer>
    </form></Dialog>;
}

/** SeDuit's own number keys. They take less room than the phone's keyboard, so the choices stay in view. */
const TOUCH = matchMedia('(pointer: coarse)').matches;
function Pad() {
  function press(key) {
    const el = document.querySelector('#sheet [name=amount]');
    let { value, selectionStart: a, selectionEnd: b } = el;
    if (key === 'back' && a === b) a = Math.max(a - 1, 0);
    const add = key === 'back' ? '' : key === '.' && !value.slice(0, a) ? '0.' : key;
    const next = value.slice(0, a) + add + value.slice(b);
    if (!/^[\d,]{0,11}(\.\d{0,2})?$/.test(next)) return;
    // Type it the way a keyboard would, so the form hears about it as usual.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, next);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.setSelectionRange(a + add.length, a + add.length);
  }
  return <div className="pad" role="group" aria-label="Number keys" onMouseDown={e => e.preventDefault()}>
    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'].map(k => <button key={k} type="button" tabIndex={-1} aria-label={k === 'back' ? 'Delete' : k === '.' ? 'Point' : undefined} onClick={() => press(k)}>{k === 'back' ? <Icon id="back" /> : k}</button>)}</div>;
}

const ruler = document.createElement('canvas').getContext('2d');
/** The amount box is as wide as the number, so it stays centred. */
export function AmountBox({ value, onChange, wrong, focus }) {
  const { settings } = useApp(), ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current, s = getComputedStyle(el);
    ruler.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    el.style.width = Math.ceil(ruler.measureText(value || el.placeholder).width) + 6 + 'px';
  }, [value]);
  return <><label className="amount"><span>{settings.currency}</span><input ref={ref} name="amount" value={value} onChange={e => onChange(e.target.value)} data-focus={focus || undefined}
    inputMode={TOUCH ? 'none' : 'decimal'} enterKeyHint="next" autoComplete="off" placeholder="0.00" aria-label="Amount" aria-describedby="amount-help" aria-invalid={!!wrong} maxLength="14" /></label>
    <p id="amount-help" role="alert">{wrong}</p></>;
}

export const KindChoices = ({ value, onPick }) => <fieldset className="block"><legend>Kind of money</legend><div className="kinds">
  {Object.entries(L.KINDS).map(([k, name]) => <Radio key={k} name="kind" value={k} now={value} onPick={onPick}><KindPic id={k} />{name}</Radio>)}</div></fieldset>;
export const CategoryChoices = ({ type, value, onPick, title }) => <fieldset className="block"><legend>{title}</legend><div className="cats">
  {Object.entries(L.CATS[type]).map(([k, name]) => <Radio key={k} name="category" value={k} now={value} onPick={onPick}><CatPic id={k} />{name}</Radio>)}</div></fieldset>;

/** What is wrong with a form, as { field, text }, moving to that field. */
export function useMistake() {
  const [mistake, setMistake] = useState(null);
  return {
    at: field => mistake?.field === field ? mistake.text : '',
    clear: () => setMistake(null),
    set(field, text) { setMistake({ field, text }); document.querySelector(`#sheet [name=${field}]`)?.focus(); }
  };
}
