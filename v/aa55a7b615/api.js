// Requests to our own server.
export async function api(path, body, { method, headers, raw } = {}) {
  const res = await fetch('/api/' + path, { method: method ?? (body === undefined ? 'GET' : 'POST'), headers: { ...(body === undefined || raw ? {} : { 'content-type': 'application/json' }), ...headers }, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) });
  const out = await res.json().catch(() => ({ error: 'server' }));
  if (!res.ok) throw Object.assign(new Error(out.error), { code: out.error, status: res.status, fields: out.fields });
  return out;
}
