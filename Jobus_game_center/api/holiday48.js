'use strict';

// Only the preview function knows the ingestion credential. Never forward
// browser headers, cookies or other request data to the database.
const cards = 'bed phone tv coffee clean party message study chill plan pet trip'.split(' ');
const codes = new Set([
  'start', 'reset', 'replay', 'vote.fun', 'vote.ok', 'vote.lost',
  ...cards.map(id => 'first.' + id),
  ...cards.filter(id => id !== 'plan').map(id => 'finish.' + id)
]);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const friends = 'dev/holiday48-friends';
const acceptance = 'dev/holiday48-acceptance';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const end = status => { res.statusCode = status; res.end(); };
  const branch = process.env.VERCEL_GIT_COMMIT_REF;
  if (process.env.VERCEL_ENV !== 'preview' || ![friends, acceptance].includes(branch)) return end(404);
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return end(405);
  }
  const h = req.headers;
  if (!h.host || h.origin !== 'https://' + h.host) return end(403);
  if (h['content-type']?.split(';')[0].trim() !== 'application/json') return end(415);
  if (Number(h['content-length']) > 192) return end(413);
  let body;
  try { body = req.body; } catch { return end(400); }
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).length !== 4 || typeof body.id !== 'string' || !uuid.test(body.id) ||
      !codes.has(body.code) || typeof body.test !== 'boolean') return end(400);
  // Explicit votes are independent of the optional automatic event stream.
  if (body.basis !== (body.code.startsWith('vote.') ? 'vote' : 'opt-in')) return end(400);
  const { H48_SUPABASE_URL: url, H48_PUBLISHABLE_KEY: key, H48_INGEST_SECRET: secret } = process.env;
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) ||
      !key?.startsWith('sb_publishable_') || !/^[a-f0-9]{64}$/.test(secret || '')) return end(503);
  const test = branch === acceptance || body.test;
  try {
    const response = await fetch(url + '/rest/v1/rpc/h48_record_v1', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(4000),
      headers: { apikey: key, 'Content-Type': 'application/json', 'x-h48-ingest': secret },
      body: JSON.stringify({ p_id: body.id, p_code: body.code, p_test: test })
    });
    if (!response.ok) return end(503);
    const result = await response.json();
    if (result === 'conflict') return end(409);
    if (result !== (test ? 'test' : 'friends')) return end(503);
    res.setHeader('X-Holiday48', 'accepted');
    res.setHeader('X-Holiday48-Scope', result);
    return end(204);
  } catch { return end(503); }
};
