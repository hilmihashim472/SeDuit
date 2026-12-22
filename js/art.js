// Every picture in SeDuit is drawn here by hand as SVG. No emoji, no icon library.

/* ---------- Pundi, the coin purse ---------- */

const FACES = {
  happy: `
    <g class="p-eyes">
      <ellipse cx="91" cy="150" rx="8.5" ry="10.5" fill="#1d1446"/><ellipse cx="149" cy="150" rx="8.5" ry="10.5" fill="#1d1446"/>
      <circle cx="94.5" cy="145.5" r="3.4" fill="#fff"/><circle cx="152.5" cy="145.5" r="3.4" fill="#fff"/>
    </g>
    <path d="M110 158q10 12 20 0" fill="none" stroke="#1d1446" stroke-width="4.5" stroke-linecap="round"/>`,
  joy: `
    <path d="M81 152q10-14 20 0M139 152q10-14 20 0" fill="none" stroke="#1d1446" stroke-width="5" stroke-linecap="round"/>
    <path d="M106 157h28q-1 17-14 17t-14-17z" fill="#1d1446"/><path d="M112 170q8-7 16 0-3 4-8 4t-8-4z" fill="#ff7d66"/>`,
  worried: `
    <g class="p-eyes">
      <ellipse cx="91" cy="153" rx="8" ry="9.500" fill="#1d1446"/><ellipse cx="149" cy="153" rx="8" ry="9.500" fill="#1d1446"/>
      <circle cx="94" cy="149" r="3" fill="#fff"/><circle cx="152" cy="149" r="3" fill="#fff"/>
    </g>
    <path d="M78 139q8-2 15-8M162 139q-8-2-15-8" fill="none" stroke="#1d1446" stroke-width="4" stroke-linecap="round"/>
    <path d="M109 168q5-7 11-3t11-1" fill="none" stroke="#1d1446" stroke-width="4.500" stroke-linecap="round"/>
    <path d="M181 126q9 13 0 17-10-3 0-17z" fill="#bfe6ff"/>`,
  sleepy: `
    <path d="M81 151q10 9 20 0M139 151q10 9 20 0" fill="none" stroke="#1d1446" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="120" cy="165" rx="5" ry="6" fill="#1d1446"/>`
};

// The S from the logo, stamped on every coin.
const HALF = 'M26 7H50a3 3 0 0 1 3 3V21.5a3 3 0 0 1-3 3H30.75V37H26a15 15 0 0 1 0-30z';
const stamped = color => `<g fill="${color}" transform="scale(.27) translate(-32 -32)"><path d="${HALF}"/><path d="${HALF}" transform="rotate(180 32 32)"/></g>`;

const coin = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
  <circle cy="2.500" r="16" fill="#d98a00"/><circle r="16" fill="#ffc933"/><circle r="11.500" fill="#ffdf7a"/>
  ${stamped('#d98a00')}</g>`;

let uid = 0;
export function pundi(mood = 'happy', { cls = '', label = '' } = {}) {
  const id = 'pn' + (++uid);
  return `<svg class="pundi ${cls}" viewBox="0 0 240 240" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
  <defs><clipPath id="${id}"><path d="M48 106C14 138 12 214 68 221q52 6 104 0C228 214 226 138 192 106 170 92 70 92 48 106z"/></clipPath></defs>
  <ellipse class="p-shadow" cx="120" cy="228" rx="80" ry="8" fill="#06302b" opacity=".22"/>
  <g class="p-all">
    <path d="M80 212q-2 18 14 18t15-14zM160 212q2 18-14 18t-15-14z" fill="#2a2fa8"/>
    <g class="p-lid">
      <path d="M46 112C56 42 184 42 194 112z" fill="#221a6b"/>
      <path d="M46 112C56 42 184 42 194 112" fill="none" stroke="#d98a00" stroke-width="13" stroke-linecap="round"/>
      <path d="M46 110C56 40 184 40 194 110" fill="none" stroke="#ffc933" stroke-width="9" stroke-linecap="round"/>
      <path d="M70 78C82 62 98 57 114 56" fill="none" stroke="#fff1bd" stroke-width="4" stroke-linecap="round"/>
      <path d="M112 57q-3-10-9-14M128 57q3-10 9-14" fill="none" stroke="#d98a00" stroke-width="6" stroke-linecap="round"/>
      <circle cx="101" cy="37" r="12" fill="#ffc933"/><circle cx="139" cy="37" r="12" fill="#ffc933"/>
      <path d="M91 42a12 12 0 0 0 21 0 14 14 0 0 1-21 0zM129 42a12 12 0 0 0 21 0 14 14 0 0 1-21 0z" fill="#d98a00"/>
      <circle cx="97" cy="33" r="3.500" fill="#fff1bd"/><circle cx="135" cy="33" r="3.500" fill="#fff1bd"/>
    </g>
    <g class="p-coin">${coin(120, 40, 1.15)}</g>
    <g class="p-arm-l"><path d="M34 158q-22 4-20 20 14 8 30-6z" fill="#3a44cf"/></g>
    <g class="p-arm-r"><path d="M206 158q22 4 20 20-14 8-30-6z" fill="#3a44cf"/></g>
    <g class="p-front">
      <path d="M48 106C56 66 184 66 192 106z" fill="#4f5ff0"/>
      <path d="M48 106C14 138 12 214 68 221q52 6 104 0C228 214 226 138 192 106 170 92 70 92 48 106z" fill="#4f5ff0"/>
      <g clip-path="url(#${id})">
        <path d="M10 188q110 44 220-22v70H10z" fill="#3a44cf"/>
        <path d="M34 160q0-30 20-48" fill="none" stroke="#8d99ff" stroke-width="8" stroke-linecap="round"/>
        ${coin(182, 197, 1.05, 14)}${coin(57, 204, .68, -16)}
      </g>
      <path d="M84 84q-2 14-9 22M108 78q0 13-3 21M132 78q0 13 3 21M156 84q2 14 9 22" fill="none" stroke="#3a44cf" stroke-width="4" stroke-linecap="round"/>
      <path class="p-rim" d="M48 106C56 66 184 66 192 106" fill="none" stroke="#ffc933" stroke-width="9" stroke-linecap="round"/>
      <circle cx="48" cy="107" r="7.500" fill="#d98a00"/><circle cx="192" cy="107" r="7.500" fill="#d98a00"/>
      <ellipse cx="72" cy="167" rx="11" ry="7" fill="#ff9270"/><ellipse cx="168" cy="167" rx="11" ry="7" fill="#ff9270"/>
      ${FACES[mood] || FACES.happy}
    </g>
  </g></svg>`;
}

/* A slab of kuih lapis for Pundi to sit on, with loose coins around it. */
export const lapis = () => `<svg class="lapis" viewBox="0 0 260 76" aria-hidden="true">
  <path d="M8 18 34 2h218l-26 16z" fill="#fff"/><path d="M8 18 34 2h218l-26 16z" fill="#bdebcf" opacity=".6"/>
  ${['#14835a', '#fff', '#7ccf9d', '#fff', '#14835a'].map((c, i) =>
    `<path d="M8 ${18 + i * 11}h218v11H8z" fill="${c}"/><path d="M226 ${18 + i * 11}l26-16v11l-26 16z" fill="${c}"/>`).join('')}
  <path d="M226 18 252 2v55l-26 16z" fill="#063d2b" opacity=".28"/>
</svg>`;

export const bigCoin = (cls = '') => `<svg class="${cls}" viewBox="-20 -20 40 42" aria-hidden="true">${coin(0, 0, 1.1, -14)}</svg>`;
/** A pale coin for the background. */
export const ghostCoin = cls => `<svg class="${cls}" viewBox="-17 -17 34 34" aria-hidden="true"><circle r="14.500" fill="none" stroke="#fff" stroke-width="4"/><circle r="10" fill="#fff" opacity=".55"/><g transform="rotate(-14)">${stamped('#fff')}</g></svg>`;

/* ---------- Category pictures (32 x 32, flat, light from top left) ---------- */

const PIC = {
  food: ['#ffe2a8', `<path d="M4 16h24c0 7-4.500 11-9 11h-6C8.500 27 4 23 4 16z" fill="#e8552d"/><path d="M4 16h24c0 1.500-.2 2.800-.6 4H4.600C4.200 18.800 4 17.500 4 16z" fill="#ff9466"/><path d="M6.500 16c0-5 4-8 9.500-8s9.500 3 9.500 8z" fill="#fff"/><circle cx="13" cy="12.500" r="3" fill="#ffc933"/><path d="M18 14.500c0-3 2.500-4.500 5-4 .5 2.500-1.500 4.500-5 4z" fill="#2f9e6b"/>`],
  grocery: ['#cfeedd', `<path d="M16 9c1-4 4-6 7-6 0 4-2.500 6-7 6z" fill="#2f9e6b"/><path d="M12.500 10C15 8.500 17 8.500 19.500 10c4.500-1.500 8 1.500 7.500 7-.5 6-4 11-7 11-1.500 0-2-.8-4-.8s-2.500.8-4 .8c-3 0-6.500-5-7-11-.5-5.500 3-8.500 7.500-7z" fill="#f0453a"/><path d="M8 17c-.2-2.500 1-4 3-4.200" stroke="#ffb0a8" stroke-width="2" stroke-linecap="round" fill="none"/>`],
  transport: ['#cfe3ff', `<path d="M3.500 17c0-2 1-3 3-3.500L9 8.500C9.700 7.500 10.500 7 12 7h8c1.500 0 2.300.5 3 1.500l2.500 5c2 .5 3 1.500 3 3.500v6h-25z" fill="#3457e0"/><path d="M9.500 13.500 11.500 10H15v3.500zM17 10h3.500l2 3.500H17z" fill="#dff0ff"/><circle cx="9.500" cy="23" r="3.500" fill="#1d1446"/><circle cx="22.500" cy="23" r="3.500" fill="#1d1446"/><circle cx="9.500" cy="23" r="1.300" fill="#fff"/><circle cx="22.500" cy="23" r="1.300" fill="#fff"/><path d="M26 16.500h2.500v2H26z" fill="#ffc933"/>`],
  shopping: ['#ffdcc9', `<path d="M11 12V9.500a5 5 0 0 1 10 0V12" fill="none" stroke="#7a2a10" stroke-width="2.200" stroke-linecap="round"/><path d="M6.500 11h19l1.500 15.500c0 1-.7 1.500-1.500 1.500h-19C5.700 28 5 27.500 5 26.500z" fill="#e8552d"/><path d="M20 11h5.500L27 26.500c0 1-.7 1.500-1.500 1.500H21z" fill="#bf3f1c"/><path d="M11.500 17c1 4.500 8 4.500 9 0" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>`],
  bills: ['#e4dcff', `<path d="M7 4h18v24l-3-2-3 2-3-2-3 2-3-2-3 2z" fill="#fff"/><path d="M20 4h5v24l-3-2-2 1.300z" fill="#d6caff"/><path d="M17 7.500 11.500 16h4L14 22.500l6.500-9h-4z" fill="#ffb400"/>`],
  home: ['#ffd9c2', `<path d="M7 14h18v13H7z" fill="#fff"/><path d="M20 14h5v13h-5z" fill="#ffe9dc"/><path d="M16 4 3.500 15.500h25z" fill="#ef6a3a"/><path d="M13 19.500a3 3 0 0 1 6 0V27h-6z" fill="#3457e0"/><circle cx="16" cy="11.800" r="1.700" fill="#fff"/>`],
  health: ['#ffd6d6', `<path d="M16 27.500C8 22 4 17.500 4 12.500 4 8.500 7 6 10.200 6c2.500 0 4.500 1.200 5.800 3.500C17.300 7.200 19.300 6 21.800 6 25 6 28 8.500 28 12.500c0 5-4 9.500-12 15z" fill="#f0453a"/><path d="M14.300 11.500h3.400v3.300H21v3.400h-3.300v3.300h-3.400v-3.300H11v-3.400h3.300z" fill="#fff"/>`],
  fun: ['#d5f1ff', `<path d="M4 10h24v4a2.500 2.500 0 0 0 0 5v4H4v-4a2.500 2.500 0 0 0 0-5z" fill="#1597c9"/><path d="M20 10h8v4a2.500 2.500 0 0 0 0 5v4h-8z" fill="#0b78a5"/><path d="M20 11.500v10" stroke="#fff" stroke-width="1.500" stroke-dasharray="1.800 1.800"/><path d="m12 12.500 1.300 2.700 2.900.4-2.100 2 .5 3-2.600-1.400-2.600 1.400.5-3-2.100-2 2.900-.4z" fill="#ffc933"/>`],
  study: ['#fff0a8', `<path d="M4 8c4.500-1.500 8.500-1 12 1.500C19.500 7 23.500 6.500 28 8v17c-4.500-1.500-8.500-1-12 1.500C12.500 24 8.500 23.500 4 25z" fill="#fff"/><path d="M16 9.500C19.500 7 23.500 6.500 28 8v17c-4.500-1.500-8.500-1-12 1.500z" fill="#ffe08a"/><path d="M7.500 12.500c2-.4 3.800-.2 5.500.6M7.500 16.500c2-.4 3.800-.2 5.500.6" stroke="#e8552d" stroke-width="1.800" stroke-linecap="round" fill="none"/><path d="M21 7v8l2-1.500 2 1.500V7.200C23.700 6.900 22.300 6.800 21 7z" fill="#e8552d"/>`],
  family: ['#d3f0e6', `<circle cx="11" cy="10" r="4.500" fill="#ffb48a"/><path d="M6.300 9.500C6.500 6 8.500 4.500 11 4.500s4.500 1.500 4.700 5c-3-.2-4.700-1-5.700-2.500-.7 1.300-2 2.200-3.700 2.500z" fill="#3a2620"/><path d="M3.500 27c0-6.500 3-10.500 7.500-10.500s7.500 4 7.500 10.500z" fill="#e8552d"/><circle cx="22" cy="15" r="3.700" fill="#ffc9a5"/><path d="M18.200 14.800c0-3 1.600-4.300 3.800-4.300s3.800 1.300 3.800 4.300c-2 0-3.500-.6-4.300-1.800-.7 1-1.900 1.600-3.300 1.800z" fill="#3a2620"/><path d="M16 27c0-4.500 2.300-7.300 6-7.300s6 2.800 6 7.300z" fill="#ffc933"/>`],
  salary: ['#cdeedb', `<path d="M3 9h26v15H3z" fill="#2f9e6b"/><path d="M5.500 11.500h21v10h-21z" fill="#c8f0d9"/><circle cx="16" cy="16.500" r="3.800" fill="#2f9e6b"/><path d="M3 24h26v2.500H3z" fill="#1f7a50"/><path d="M8 15v3M24 15v3" stroke="#2f9e6b" stroke-width="2" stroke-linecap="round"/>`],
  business: ['#ffe2a8', `<path d="M6 14h20v13H6z" fill="#fff"/><path d="M9 18h6v9H9z" fill="#3457e0"/><path d="M18 18h5.500v5H18z" fill="#bfe6ff"/><path d="M5 5h22l2 7a3 3 0 0 1-5.200 1.500 3.400 3.400 0 0 1-5.200 0 3.400 3.400 0 0 1-5.200 0 3.400 3.400 0 0 1-5.200 0A3 3 0 0 1 3 12z" fill="#e8552d"/><path d="M10 5h4l-.7 8.500a3.400 3.400 0 0 1-5.100 0zM18 5h4l1.800 8.500a3.400 3.400 0 0 1-5.200 0z" fill="#fff"/>`],
  gift: ['#ffdcc9', `<path d="M5 14h22v13H5z" fill="#3457e0"/><path d="M3.500 10h25v5h-25z" fill="#5a78f5"/><path d="M13.500 10h5v17h-5z" fill="#ffc933"/><path d="M16 10C11 10.500 8 8.500 8.500 6S14 4 16 10c2-6 7-6.500 7.500-4S21 10.500 16 10z" fill="none" stroke="#ffb400" stroke-width="2.400" stroke-linejoin="round"/>`],
  refund: ['#d5f1ff', `<path d="M8 24A11 11 0 1 0 6.500 10" fill="none" stroke="#3457e0" stroke-width="3.200" stroke-linecap="round"/><path d="M4 5.500 5.500 13l7-2.500z" fill="#3457e0"/><circle cx="16" cy="16.500" r="5.500" fill="#ffc933"/><path d="M16 13.800v5.400" stroke="#c77d00" stroke-width="2.200" stroke-linecap="round"/>`],
  savings: ['#fff0a8', `<ellipse cx="16" cy="24" rx="11" ry="4.500" fill="#d98a00"/><path d="M5 19.500h22V24H5z" fill="#d98a00"/><ellipse cx="16" cy="19.500" rx="11" ry="4.500" fill="#ffc933"/><path d="M7 14h18v4.500H7z" fill="#d98a00"/><ellipse cx="16" cy="18" rx="9" ry="3.500" fill="#d98a00"/><ellipse cx="16" cy="13.500" rx="9" ry="3.800" fill="#ffc933"/><ellipse cx="16" cy="13.300" rx="5.500" ry="2" fill="#ffe9a3"/>`],
  other: ['#dde6e6', `<circle cx="11" cy="11" r="6" fill="#ff9466"/><path d="M18 5.500h9.500V15H18z" fill="#3457e0"/><path d="m11 18.500 6 9.500H5z" fill="#ffb400"/><circle cx="22.800" cy="23" r="5" fill="#2f9e6b"/>`]
};

export const catPic = id => {
  const [tint, art] = PIC[id] || PIC.other;
  return `<span class="pic" style="--tint:${tint}"><svg viewBox="0 0 32 32" aria-hidden="true">${art}</svg></span>`;
};

/* ---------- Kinds of money ---------- */

const KIND = {
  cash: `<path d="M3 10h22v13H3z" fill="#1f7a50"/><path d="M6 7h23v13H6z" fill="#2f9e6b"/><path d="M8.500 9.500h18v8h-18z" fill="#c8f0d9"/><circle cx="17.500" cy="13.500" r="2.800" fill="#2f9e6b"/>`,
  online: `<rect x="8" y="3" width="16" height="26" rx="3.500" fill="#1d1446"/><rect x="10" y="6" width="12" height="18" rx="1.500" fill="#bfe6ff"/><path d="M12.500 14.500a5 5 0 0 1 7 0M14.300 17a2.500 2.500 0 0 1 3.400 0" stroke="#3457e0" stroke-width="1.800" stroke-linecap="round" fill="none"/><circle cx="16" cy="19.500" r="1.200" fill="#3457e0"/><circle cx="16" cy="26.500" r="1.200" fill="#fff"/>`,
  debit: `<rect x="3" y="7" width="26" height="18" rx="3.500" fill="#3457e0"/><path d="M3 11h26v4H3z" fill="#1d1446"/><path d="M6.500 20.500h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M22.500 18.500v4M20.500 20.700l2 2 2-2" stroke="#fff" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  credit: `<rect x="3" y="7" width="26" height="18" rx="3.500" fill="#e8552d"/><rect x="6.500" y="11" width="6" height="5" rx="1.200" fill="#ffc933"/><path d="M6.500 20.500h8" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="21" cy="19.500" r="3.200" fill="#ffc933"/><circle cx="24.500" cy="19.500" r="3.200" fill="#fff" opacity=".85"/>`
};
export const kindPic = id => `<svg class="kind" viewBox="0 0 32 32" aria-hidden="true">${KIND[id] || KIND.cash}</svg>`;

/* ---------- Line icons for controls ---------- */

const UI = {
  home: `<path d="M4 11.500 12 4.500l8 7V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19z"/><path d="M9.500 15q2.500 2.500 5 0"/>`,
  records: `<path d="M6 3.500h12v17l-3-1.800-3 1.800-3-1.800-3 1.800z"/><path d="M9.500 8.500h5M9.500 12.500h5"/>`,
  report: `<path d="M5 20v-6M12 20V5M19 20v-9"/>`,
  me: `<path d="M5 9.500C6 5 18 5 19 9.500c2.500 3 2.500 10-2 10.500H7c-4.500-.5-4.500-7.500-2-10.500z"/><path d="M5 9.500h14M10.500 6 9.700 3.500M13.500 6l.8-2.500"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  calendar: `<path d="M4 7.5A1.500 1.500 0 0 1 5.500 6h13A1.500 1.500 0 0 1 20 7.500V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19zM8 3.500V8M16 3.500V8M8.500 14.500l2.500 2.500 4.500-5"/>`,
  close: `<path d="m6.500 6.500 11 11M17.500 6.500l-11 11"/>`,
  left: `<path d="m14.500 5.500-6.500 6.500 6.500 6.500"/>`,
  right: `<path d="m9.500 5.500 6.500 6.500-6.500 6.500"/>`,
  search: `<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>`,
  trash: `<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10.500 11v5M13.500 11v5"/>`,
  in: `<path d="M12 4v11M7.500 11 12 15.500 16.500 11M5 20h14"/>`,
  out: `<path d="M12 15.500v-11M7.500 9 12 4.500 16.500 9M5 20h14"/>`,
  check: `<path d="m5 12.500 4.500 4.500L19 7.500"/>`,
  save: `<path d="M12 4v10M8 10.500l4 4 4-4M5 17v3h14v-3"/>`,
  load: `<path d="M12 14.500v-10M8 8.500l4-4 4 4M5 17v3h14v-3"/>`,
  phone: `<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>`
};
export const icon = id => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UI[id]}</svg>`;
export const PIC_IDS = Object.keys(PIC), KIND_IDS = Object.keys(KIND), UI_IDS = Object.keys(UI);
