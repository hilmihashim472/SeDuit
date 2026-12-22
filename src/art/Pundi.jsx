import { useId } from 'react';

/* ---------- Coins ---------- */

// The S from the logo, stamped on every coin.
const HALF = 'M26 7H50a3 3 0 0 1 3 3V21.5a3 3 0 0 1-3 3H30.75V37H26a15 15 0 0 1 0-30z';
const Stamp = ({ color }) => <g fill={color} transform="scale(.27) translate(-32 -32)"><path d={HALF} /><path d={HALF} transform="rotate(180 32 32)" /></g>;

const Coin = ({ x = 0, y = 0, s = 1, r = 0 }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
  <circle cy="2.5" r="16" fill="#d98a00" /><circle r="16" fill="#ffc933" /><circle r="11.5" fill="#ffdf7a" />
  <Stamp color="#d98a00" /></g>;
export const BigCoin = ({ className }) => <svg className={className} viewBox="-20 -20 40 42" aria-hidden="true"><Coin s={1.1} r={-14} /></svg>;
/** A pale coin for the background. */
export const GhostCoin = ({ className }) => <svg className={className} viewBox="-17 -17 34 34" aria-hidden="true">
  <circle r="14.5" fill="none" stroke="#fff" strokeWidth="4" /><circle r="10" fill="#fff" opacity=".55" /><g transform="rotate(-14)"><Stamp color="#fff" /></g></svg>;

/* ---------- Pundi, the coin purse ---------- */

const FACES = {
  happy: <>
    <g className="p-eyes">
      <ellipse cx="91" cy="150" rx="8.5" ry="10.5" fill="#1d1446"/><ellipse cx="149" cy="150" rx="8.5" ry="10.5" fill="#1d1446"/>
      <circle cx="94.5" cy="145.5" r="3.4" fill="#fff"/><circle cx="152.5" cy="145.5" r="3.4" fill="#fff"/>
    </g>
    <path d="M110 158q10 12 20 0" fill="none" stroke="#1d1446" strokeWidth="4.5" strokeLinecap="round"/></>,
  joy: <>
    <path d="M81 152q10-14 20 0M139 152q10-14 20 0" fill="none" stroke="#1d1446" strokeWidth="5" strokeLinecap="round"/>
    <path d="M106 157h28q-1 17-14 17t-14-17z" fill="#1d1446"/><path d="M112 170q8-7 16 0-3 4-8 4t-8-4z" fill="#ff7d66"/></>,
  worried: <>
    <g className="p-eyes">
      <ellipse cx="91" cy="153" rx="8" ry="9.5" fill="#1d1446"/><ellipse cx="149" cy="153" rx="8" ry="9.5" fill="#1d1446"/>
      <circle cx="94" cy="149" r="3" fill="#fff"/><circle cx="152" cy="149" r="3" fill="#fff"/>
    </g>
    <path d="M78 139q8-2 15-8M162 139q-8-2-15-8" fill="none" stroke="#1d1446" strokeWidth="4" strokeLinecap="round"/>
    <path d="M109 168q5-7 11-3t11-1" fill="none" stroke="#1d1446" strokeWidth="4.5" strokeLinecap="round"/>
    <path d="M181 126q9 13 0 17-10-3 0-17z" fill="#bfe6ff"/></>,
  sleepy: <>
    <path d="M81 151q10 9 20 0M139 151q10 9 20 0" fill="none" stroke="#1d1446" strokeWidth="5" strokeLinecap="round"/>
    <ellipse cx="120" cy="165" rx="5" ry="6" fill="#1d1446"/></>
};

/** move: 'eat', 'give' or 'poke' plays once. Change the key to play it again. */
export function Pundi({ mood = 'happy', move = '' }) {
  const id = 'pundi' + useId().replace(/\W/g, '');
  return <svg className={`pundi ${move}`} viewBox="0 0 240 240" aria-hidden="true">
  <defs><clipPath id={id}><path d="M48 106C14 138 12 214 68 221q52 6 104 0C228 214 226 138 192 106 170 92 70 92 48 106z"/></clipPath></defs>
  <ellipse className="p-shadow" cx="120" cy="228" rx="80" ry="8" fill="#06302b" opacity=".22"/>
  <g className="p-all">
    <path d="M80 212q-2 18 14 18t15-14zM160 212q2 18-14 18t-15-14z" fill="#2a2fa8"/>
    <g className="p-lid">
      <path d="M46 112C56 42 184 42 194 112z" fill="#221a6b"/>
      <path d="M46 112C56 42 184 42 194 112" fill="none" stroke="#d98a00" strokeWidth="13" strokeLinecap="round"/>
      <path d="M46 110C56 40 184 40 194 110" fill="none" stroke="#ffc933" strokeWidth="9" strokeLinecap="round"/>
      <path d="M70 78C82 62 98 57 114 56" fill="none" stroke="#fff1bd" strokeWidth="4" strokeLinecap="round"/>
      <path d="M112 57q-3-10-9-14M128 57q3-10 9-14" fill="none" stroke="#d98a00" strokeWidth="6" strokeLinecap="round"/>
      <circle cx="101" cy="37" r="12" fill="#ffc933"/><circle cx="139" cy="37" r="12" fill="#ffc933"/>
      <path d="M91 42a12 12 0 0 0 21 0 14 14 0 0 1-21 0zM129 42a12 12 0 0 0 21 0 14 14 0 0 1-21 0z" fill="#d98a00"/>
      <circle cx="97" cy="33" r="3.5" fill="#fff1bd"/><circle cx="135" cy="33" r="3.5" fill="#fff1bd"/>
    </g>
    <g className="p-coin"><Coin x={120} y={40} s={1.15} /></g>
    <g className="p-arm-l"><path d="M34 158q-22 4-20 20 14 8 30-6z" fill="#3a44cf"/></g>
    <g className="p-arm-r"><path d="M206 158q22 4 20 20-14 8-30-6z" fill="#3a44cf"/></g>
    <g className="p-front">
      <path d="M48 106C56 66 184 66 192 106z" fill="#4f5ff0"/>
      <path d="M48 106C14 138 12 214 68 221q52 6 104 0C228 214 226 138 192 106 170 92 70 92 48 106z" fill="#4f5ff0"/>
      <g clipPath={`url(#${id})`}>
        <path d="M10 188q110 44 220-22v70H10z" fill="#3a44cf"/>
        <path d="M34 160q0-30 20-48" fill="none" stroke="#8d99ff" strokeWidth="8" strokeLinecap="round"/>
        <Coin x={182} y={197} s={1.05} r={14} /><Coin x={57} y={204} s={.68} r={-16} />
      </g>
      <path d="M84 84q-2 14-9 22M108 78q0 13-3 21M132 78q0 13 3 21M156 84q2 14 9 22" fill="none" stroke="#3a44cf" strokeWidth="4" strokeLinecap="round"/>
      <path className="p-rim" d="M48 106C56 66 184 66 192 106" fill="none" stroke="#ffc933" strokeWidth="9" strokeLinecap="round"/>
      <circle cx="48" cy="107" r="7.5" fill="#d98a00"/><circle cx="192" cy="107" r="7.5" fill="#d98a00"/>
      <ellipse cx="72" cy="167" rx="11" ry="7" fill="#ff9270"/><ellipse cx="168" cy="167" rx="11" ry="7" fill="#ff9270"/>
      {FACES[mood]}
    </g>
  </g></svg>;
}

/** The slab of kuih lapis Pundi sits on. */
export const Lapis = () => <svg className="lapis" viewBox="0 0 260 76" aria-hidden="true">
  <path d="M8 18 34 2h218l-26 16z" fill="#fff" /><path d="M8 18 34 2h218l-26 16z" fill="#bdebcf" opacity=".6" />
  {['#14835a', '#fff', '#7ccf9d', '#fff', '#14835a'].map((c, i) => <g key={i} fill={c}>
    <path d={`M8 ${18 + i * 11}h218v11H8z`} /><path d={`M226 ${18 + i * 11}l26-16v11l-26 16z`} /></g>)}
  <path d="M226 18 252 2v55l-26 16z" fill="#063d2b" opacity=".28" />
</svg>;
