import { useState } from 'react';
import { GhostCoin, Lapis, Fendi } from '../art/Fendi.jsx';
import { Logo } from '../art/Logo.jsx';

export function SignIn({ account }) {
  const [joining, setJoining] = useState(account.signup === 'first'), [seen, setSeen] = useState(false);
  const [wrong, setWrong] = useState(''), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const { username, password } = Object.fromEntries(new FormData(e.target));
    if (!username.trim() || !password) return setWrong('Fill in both boxes.');
    setBusy(true);
    try { await (joining ? account.signUp : account.signIn)(username, password); }
    catch (x) { setWrong(x.status === 0 ? 'No connection. Try again.' : x.message); setBusy(false); }
  }
  return <main className="door">
    <header className="hero"><GhostCoin className="b1" /><GhostCoin className="b2" />
      <div className="wrap"><h1 className="brand"><Logo /></h1><div className="stage"><div id="fendi"><Fendi mood={wrong ? 'worried' : 'happy'} /></div><Lapis /></div></div></header>
    <form className="wrap stack" noValidate onSubmit={submit} onChange={() => setWrong('')}>
      <h2>{joining ? 'Create your account' : 'Sign in'}</h2>
      <label htmlFor="username">Username</label><input id="username" name="username" className="text" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck="false" maxLength="30" />
      <div className="label-row"><label htmlFor="password">Password</label><button type="button" className="link" aria-pressed={seen} onClick={() => setSeen(!seen)}>{seen ? 'Hide' : 'Show'}</button></div>
      <input id="password" name="password" type={seen ? 'text' : 'password'} className="text" autoComplete={joining ? 'new-password' : 'current-password'} maxLength="200" aria-describedby="door-help" />
      {joining && !wrong && <p className="hint">8 characters or more. There is no email reset, so keep it somewhere safe.</p>}
      <p id="door-help" className="help" role="alert">{wrong}</p>
      <button className="big wide" disabled={busy}>{joining ? 'Create account' : 'Sign in'}</button>
      {account.signup && <p className="swap">{joining ? 'Have an account?' : 'New here?'} <button type="button" className="link" onClick={() => { setJoining(!joining); setWrong(''); }}>{joining ? 'Sign in' : 'Create an account'}</button></p>}
    </form></main>;
}
