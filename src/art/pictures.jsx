// Every picture in SeDuit is drawn by hand as SVG. No emoji, no icon library.

/* ---------- Category pictures (32 x 32, flat, light from top left) ---------- */

const PIC = {
  food: ['#ffe2a8', <><path d="M4 16h24c0 7-4.5 11-9 11h-6C8.5 27 4 23 4 16z" fill="#e8552d"/><path d="M4 16h24c0 1.5-.2 2.8-.6 4H4.6C4.2 18.8 4 17.5 4 16z" fill="#ff9466"/><path d="M6.5 16c0-5 4-8 9.5-8s9.5 3 9.5 8z" fill="#fff"/><circle cx="13" cy="12.5" r="3" fill="#ffc933"/><path d="M18 14.5c0-3 2.5-4.5 5-4 .5 2.5-1.5 4.5-5 4z" fill="#2f9e6b"/></>],
  grocery: ['#cfeedd', <><path d="M16 9c1-4 4-6 7-6 0 4-2.5 6-7 6z" fill="#2f9e6b"/><path d="M12.5 10C15 8.5 17 8.5 19.5 10c4.5-1.5 8 1.5 7.5 7-.5 6-4 11-7 11-1.5 0-2-.8-4-.8s-2.5.8-4 .8c-3 0-6.5-5-7-11-.5-5.5 3-8.5 7.5-7z" fill="#f0453a"/><path d="M8 17c-.2-2.5 1-4 3-4.2" stroke="#ffb0a8" strokeWidth="2" strokeLinecap="round" fill="none"/></>],
  transport: ['#cfe3ff', <><path d="M3.5 17c0-2 1-3 3-3.5L9 8.5C9.7 7.5 10.5 7 12 7h8c1.5 0 2.3.5 3 1.5l2.5 5c2 .5 3 1.5 3 3.5v6h-25z" fill="#3457e0"/><path d="M9.5 13.5 11.5 10H15v3.5zM17 10h3.5l2 3.5H17z" fill="#dff0ff"/><circle cx="9.5" cy="23" r="3.5" fill="#1d1446"/><circle cx="22.5" cy="23" r="3.5" fill="#1d1446"/><circle cx="9.5" cy="23" r="1.3" fill="#fff"/><circle cx="22.5" cy="23" r="1.3" fill="#fff"/><path d="M26 16.5h2.5v2H26z" fill="#ffc933"/></>],
  shopping: ['#ffdcc9', <><path d="M11 12V9.5a5 5 0 0 1 10 0V12" fill="none" stroke="#7a2a10" strokeWidth="2.2" strokeLinecap="round"/><path d="M6.5 11h19l1.5 15.5c0 1-.7 1.5-1.5 1.5h-19C5.7 28 5 27.5 5 26.5z" fill="#e8552d"/><path d="M20 11h5.5L27 26.5c0 1-.7 1.5-1.5 1.5H21z" fill="#bf3f1c"/><path d="M11.5 17c1 4.5 8 4.5 9 0" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/></>],
  bills: ['#e4dcff', <><path d="M7 4h18v24l-3-2-3 2-3-2-3 2-3-2-3 2z" fill="#fff"/><path d="M20 4h5v24l-3-2-2 1.3z" fill="#d6caff"/><path d="M17 7.5 11.5 16h4L14 22.5l6.5-9h-4z" fill="#ffb400"/></>],
  home: ['#ffd9c2', <><path d="M7 14h18v13H7z" fill="#fff"/><path d="M20 14h5v13h-5z" fill="#ffe9dc"/><path d="M16 4 3.5 15.5h25z" fill="#ef6a3a"/><path d="M13 19.5a3 3 0 0 1 6 0V27h-6z" fill="#3457e0"/><circle cx="16" cy="11.8" r="1.7" fill="#fff"/></>],
  health: ['#ffd6d6', <><path d="M16 27.5C8 22 4 17.5 4 12.5 4 8.5 7 6 10.2 6c2.5 0 4.5 1.2 5.8 3.5C17.3 7.2 19.3 6 21.8 6 25 6 28 8.5 28 12.5c0 5-4 9.5-12 15z" fill="#f0453a"/><path d="M14.3 11.5h3.4v3.3H21v3.4h-3.3v3.3h-3.4v-3.3H11v-3.4h3.3z" fill="#fff"/></>],
  fun: ['#d5f1ff', <><path d="M4 10h24v4a2.5 2.5 0 0 0 0 5v4H4v-4a2.5 2.5 0 0 0 0-5z" fill="#1597c9"/><path d="M20 10h8v4a2.5 2.5 0 0 0 0 5v4h-8z" fill="#0b78a5"/><path d="M20 11.5v10" stroke="#fff" strokeWidth="1.5" strokeDasharray="1.8 1.8"/><path d="m12 12.5 1.3 2.7 2.9.4-2.1 2 .5 3-2.6-1.4-2.6 1.4.5-3-2.1-2 2.9-.4z" fill="#ffc933"/></>],
  study: ['#fff0a8', <><path d="M4 8c4.5-1.5 8.5-1 12 1.5C19.5 7 23.5 6.5 28 8v17c-4.5-1.5-8.5-1-12 1.5C12.5 24 8.5 23.5 4 25z" fill="#fff"/><path d="M16 9.5C19.5 7 23.5 6.5 28 8v17c-4.5-1.5-8.5-1-12 1.5z" fill="#ffe08a"/><path d="M7.5 12.5c2-.4 3.8-.2 5.5.6M7.5 16.5c2-.4 3.8-.2 5.5.6" stroke="#e8552d" strokeWidth="1.8" strokeLinecap="round" fill="none"/><path d="M21 7v8l2-1.5 2 1.5V7.2C23.7 6.9 22.3 6.8 21 7z" fill="#e8552d"/></>],
  family: ['#d3f0e6', <><circle cx="11" cy="10" r="4.5" fill="#ffb48a"/><path d="M6.3 9.5C6.5 6 8.5 4.5 11 4.5s4.5 1.5 4.7 5c-3-.2-4.7-1-5.7-2.5-.7 1.3-2 2.2-3.7 2.5z" fill="#3a2620"/><path d="M3.5 27c0-6.5 3-10.5 7.5-10.5s7.5 4 7.5 10.5z" fill="#e8552d"/><circle cx="22" cy="15" r="3.7" fill="#ffc9a5"/><path d="M18.2 14.8c0-3 1.6-4.3 3.8-4.3s3.8 1.3 3.8 4.3c-2 0-3.5-.6-4.3-1.8-.7 1-1.9 1.6-3.3 1.8z" fill="#3a2620"/><path d="M16 27c0-4.5 2.3-7.3 6-7.3s6 2.8 6 7.3z" fill="#ffc933"/></>],
  salary: ['#cdeedb', <><path d="M3 9h26v15H3z" fill="#2f9e6b"/><path d="M5.5 11.5h21v10h-21z" fill="#c8f0d9"/><circle cx="16" cy="16.5" r="3.8" fill="#2f9e6b"/><path d="M3 24h26v2.5H3z" fill="#1f7a50"/><path d="M8 15v3M24 15v3" stroke="#2f9e6b" strokeWidth="2" strokeLinecap="round"/></>],
  business: ['#ffe2a8', <><path d="M6 14h20v13H6z" fill="#fff"/><path d="M9 18h6v9H9z" fill="#3457e0"/><path d="M18 18h5.5v5H18z" fill="#bfe6ff"/><path d="M5 5h22l2 7a3 3 0 0 1-5.2 1.5 3.4 3.4 0 0 1-5.2 0 3.4 3.4 0 0 1-5.2 0 3.4 3.4 0 0 1-5.2 0A3 3 0 0 1 3 12z" fill="#e8552d"/><path d="M10 5h4l-.7 8.5a3.4 3.4 0 0 1-5.1 0zM18 5h4l1.8 8.5a3.4 3.4 0 0 1-5.2 0z" fill="#fff"/></>],
  gift: ['#ffdcc9', <><path d="M5 14h22v13H5z" fill="#3457e0"/><path d="M3.5 10h25v5h-25z" fill="#5a78f5"/><path d="M13.5 10h5v17h-5z" fill="#ffc933"/><path d="M16 10C11 10.5 8 8.5 8.5 6S14 4 16 10c2-6 7-6.5 7.5-4S21 10.5 16 10z" fill="none" stroke="#ffb400" strokeWidth="2.4" strokeLinejoin="round"/></>],
  refund: ['#d5f1ff', <><path d="M8 24A11 11 0 1 0 6.5 10" fill="none" stroke="#3457e0" strokeWidth="3.2" strokeLinecap="round"/><path d="M4 5.5 5.5 13l7-2.5z" fill="#3457e0"/><circle cx="16" cy="16.5" r="5.5" fill="#ffc933"/><path d="M16 13.8v5.4" stroke="#c77d00" strokeWidth="2.2" strokeLinecap="round"/></>],
  savings: ['#fff0a8', <><ellipse cx="16" cy="24" rx="11" ry="4.5" fill="#d98a00"/><path d="M5 19.5h22V24H5z" fill="#d98a00"/><ellipse cx="16" cy="19.5" rx="11" ry="4.5" fill="#ffc933"/><path d="M7 14h18v4.5H7z" fill="#d98a00"/><ellipse cx="16" cy="18" rx="9" ry="3.5" fill="#d98a00"/><ellipse cx="16" cy="13.5" rx="9" ry="3.8" fill="#ffc933"/><ellipse cx="16" cy="13.3" rx="5.5" ry="2" fill="#ffe9a3"/></>],
  other: ['#dde6e6', <><circle cx="11" cy="11" r="6" fill="#ff9466"/><path d="M18 5.5h9.5V15H18z" fill="#3457e0"/><path d="m11 18.5 6 9.5H5z" fill="#ffb400"/><circle cx="22.8" cy="23" r="5" fill="#2f9e6b"/></>]
};

export function CatPic({ id }) {
  const [tint, art] = PIC[id] || PIC.other;
  return <span className="pic" style={{ '--tint': tint }}><svg viewBox="0 0 32 32" aria-hidden="true">{art}</svg></span>;
}

/* ---------- Kinds of money ---------- */

const KIND = {
  cash: <><path d="M3 10h22v13H3z" fill="#1f7a50"/><path d="M6 7h23v13H6z" fill="#2f9e6b"/><path d="M8.5 9.5h18v8h-18z" fill="#c8f0d9"/><circle cx="17.5" cy="13.5" r="2.8" fill="#2f9e6b"/></>,
  online: <><rect x="8" y="3" width="16" height="26" rx="3.5" fill="#1d1446"/><rect x="10" y="6" width="12" height="18" rx="1.5" fill="#bfe6ff"/><path d="M12.5 14.5a5 5 0 0 1 7 0M14.3 17a2.5 2.5 0 0 1 3.4 0" stroke="#3457e0" strokeWidth="1.8" strokeLinecap="round" fill="none"/><circle cx="16" cy="19.5" r="1.2" fill="#3457e0"/><circle cx="16" cy="26.5" r="1.2" fill="#fff"/></>,
  debit: <><rect x="3" y="7" width="26" height="18" rx="3.5" fill="#3457e0"/><path d="M3 11h26v4H3z" fill="#1d1446"/><path d="M6.5 20.5h7" stroke="#fff" strokeWidth="2" strokeLinecap="round"/><path d="M22.5 18.5v4M20.5 20.7l2 2 2-2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
  credit: <><rect x="3" y="7" width="26" height="18" rx="3.5" fill="#e8552d"/><rect x="6.5" y="11" width="6" height="5" rx="1.2" fill="#ffc933"/><path d="M6.5 20.5h8" stroke="#fff" strokeWidth="2" strokeLinecap="round"/><circle cx="21" cy="19.5" r="3.2" fill="#ffc933"/><circle cx="24.5" cy="19.5" r="3.2" fill="#fff" opacity=".85"/></>
};
export const KindPic = ({ id }) => <svg className="kind" viewBox="0 0 32 32" aria-hidden="true">{KIND[id] || KIND.cash}</svg>;

/* ---------- Line icons for controls ---------- */

const UI = {
  home: <><path d="M4 11.5 12 4.5l8 7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 15q2.5 2.5 5 0"/></>,
  records: <><path d="M6 3.5h12v17l-3-1.8-3 1.8-3-1.8-3 1.8z"/><path d="M9.5 8.5h5M9.5 12.5h5"/></>,
  report: <><path d="M5 20v-6M12 20V5M19 20v-9"/></>,
  me: <><path d="M5 9.5C6 5 18 5 19 9.5c2.5 3 2.5 10-2 10.5H7c-4.5-.5-4.5-7.5-2-10.5z"/><path d="M5 9.5h14M10.5 6 9.7 3.5M13.5 6l.8-2.5"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  calendar: <><path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19zM8 3.5V8M16 3.5V8M8.5 14.5l2.5 2.5 4.5-5"/></>,
  close: <><path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/></>,
  left: <><path d="m14.5 5.5-6.5 6.5 6.5 6.5"/></>,
  right: <><path d="m9.5 5.5 6.5 6.5-6.5 6.5"/></>,
  down: <><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></>,
  back: <><path d="M9 6h10.5A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-6-6zM11.5 9.5l5 5M16.5 9.5l-5 5"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></>,
  trash: <><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10.5 11v5M13.5 11v5"/></>,
  in: <><path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/></>,
  out: <><path d="M12 15.5v-11M7.5 9 12 4.5 16.5 9M5 20h14"/></>,
  check: <><path d="m5 12.5 4.5 4.5L19 7.5"/></>,
  save: <><path d="M12 4v10M8 10.5l4 4 4-4M5 17v3h14v-3"/></>,
  load: <><path d="M12 14.5v-10M8 8.5l4-4 4 4M5 17v3h14v-3"/></>,
  key: <><circle cx="8" cy="15.5" r="4"/><path d="m11 12.5 8-8M15.5 8l3 3"/></>,
  leave: <><path d="M14 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H14M10 12h10M16.5 8.5 20 12l-3.5 3.5"/></>,
  phone: <><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></>
};
export const Icon = ({ id }) => <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{UI[id]}</svg>;
