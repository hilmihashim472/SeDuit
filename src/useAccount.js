import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULTS, cleanCommitment, cleanRecord, cleanSettings } from '../shared/logic.js';
import { api } from './api.js';

const COPY = 'seduit.copy'; // the last data seen, so SeDuit can still be read with no signal
const readCopy = () => { try { return JSON.parse(localStorage.getItem(COPY)); } catch { return null; } };
const writeCopy = d => { try { d ? localStorage.setItem(COPY, JSON.stringify(d)) : localStorage.removeItem(COPY); } catch { /* full or blocked: only reading offline is lost */ } };

const EMPTY = { user: null, records: [], commitments: [], settings: DEFAULTS };
const tidy = d => ({ user: d.user, records: d.records.map(cleanRecord).filter(Boolean), commitments: d.commitments.map(cleanCommitment).filter(Boolean), settings: cleanSettings(d.settings) });
const merge = (old, add) => [...new Map([...old, ...add].map(x => [x.id, x])).values()];
const without = (list, id) => list.filter(x => x.id !== id);

/**
 * Who is signed in, their data, and everything that changes it.
 * status: 'starting' (nothing to show yet), 'checking' (showing the kept copy while asking for news), 'ready',
 * 'offline' (still the kept copy), 'lost' (no answer and no copy)
 */
export function useAccount() {
  const [data, setData] = useState(() => { const copy = readCopy(); return copy?.user ? tidy(copy) : EMPTY; }); // opens at once
  const [status, setStatus] = useState(data.user ? 'checking' : 'starting');
  const [signup, setSignup] = useState('');       // 'first', 'open' or '': see server/app.js
  const changes = useRef(0); // goes up with every change, so a slower answer from before it is not shown

  const actions = useMemo(() => {
    const show = d => { setData(tidy(d)); setStatus('ready'); };
    const signedOut = canSignUp => { changes.current++; writeCopy(null); setSignup(canSignUp || ''); setData(EMPTY); setStatus('ready'); };

    async function load() {
      const before = changes.current;
      try {
        const d = await api('GET', '/data');
        if (changes.current !== before) return load();
        show(d);
      } catch (e) {
        if (changes.current !== before) return;
        if (e.status === 401) return signedOut(e.body.signup);
        setStatus(readCopy() ? 'offline' : 'lost');
      }
    }
    /** Save on the server first, then on screen. Throws when it was not saved. */
    async function change(method, path, body, apply, wait) {
      changes.current++;
      try {
        const answer = await api(method, path, body, wait);
        setData(apply);
        setStatus('ready');
        return answer;
      } catch (e) {
        if (e.status === 401) signedOut(e.body.signup);
        if (e.status === 0) setStatus('offline');
        throw e;
      } finally { changes.current++; }
    }
    const enter = path => async (username, password) => { const d = await api('POST', path, { username, password }); changes.current++; show(d); };

    return {
      load,
      signIn: enter('/login'),
      signUp: enter('/signup'),
      async signOut() { await api('POST', '/logout', {}); signedOut(''); load(); },
      changePassword: (now, next) => api('POST', '/password', { now, next }),
      saveRecord: r => change('PUT', '/records/' + r.id, r, d => ({ ...d, records: merge(d.records, [r]) })),
      removeRecord: id => change('DELETE', '/records/' + id, undefined, d => ({ ...d, records: without(d.records, id) })),
      saveCommitment: c => change('PUT', '/commitments/' + c.id, c, d => ({ ...d, commitments: merge(d.commitments, [c]) })),
      removeCommitment: id => change('DELETE', '/commitments/' + id, undefined, d => ({ ...d, commitments: without(d.commitments, id) })),
      saveSettings: s => change('PUT', '/settings', s, d => ({ ...d, settings: s })),
      addBackup: b => change('POST', '/import', b, d => ({ ...d, records: merge(d.records, b.records), commitments: merge(d.commitments, b.commitments), settings: b.settings || d.settings }), 60_000),
      eraseAll: () => change('DELETE', '/data', undefined, d => ({ ...d, records: [], commitments: [] }))
    };
  }, []);

  useEffect(() => {
    actions.load();
    const back = () => { if (!document.hidden) actions.load(); }; // another device may have added something
    document.addEventListener('visibilitychange', back);
    addEventListener('online', back);
    return () => { document.removeEventListener('visibilitychange', back); removeEventListener('online', back); };
  }, [actions]);
  useEffect(() => {
    if (status !== 'offline') return;
    const t = setInterval(actions.load, 15_000);
    return () => clearInterval(t);
  }, [status, actions]);
  useEffect(() => { if (data.user && status === 'ready') writeCopy(data); }, [data, status]);

  return { ...data, status, signup, ...actions };
}
