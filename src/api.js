/** The server answered with a refusal, or did not answer at all (status 0). */
export class ApiError extends Error {
  constructor(status, body) { super(body?.error || 'No connection.'); this.status = status; this.body = body; }
}

export async function api(method, path, body, wait = 15_000) {
  let res, data = null;
  try {
    res = await fetch('/api' + path, {
      method, signal: AbortSignal.timeout(wait),
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    });
    data = await res.json();
  } catch { /* no signal, or a proxy page instead of our answer */ }
  if (!data || res.status >= 502) throw new ApiError(0);
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}
