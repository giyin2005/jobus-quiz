'use strict';
// Standalone, same-origin Vercel Node function. Only fixed codes reach the log.
const cards = 'bed phone tv coffee clean party message study chill plan pet trip'.split(' ');
const codes = new Set([
  'start', 'reset', 'replay', 'vote.fun', 'vote.ok', 'vote.lost',
  ...cards.map(id => 'first.' + id),
  ...cards.filter(id => id !== 'plan').map(id => 'finish.' + id)
]);

module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const end = status => { res.statusCode = status; res.end(); };
  if (process.env.VERCEL_ENV === 'production') return end(404);
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return end(405);
  }
  const h = req.headers;
  const local = process.env.VERCEL_ENV !== 'preview' && /^127\.0\.0\.1:\d+$/.test(h.host);
  if (!h.host || h.origin !== (local ? 'http://' : 'https://') + h.host) return end(403);
  if (h['content-type']?.split(';')[0].trim() !== 'application/json') return end(415);
  if (Number(h['content-length']) > 80) return end(413);
  const body = req.body;
  if (!body || Object.keys(body).length !== 1 || !codes.has(body.code)) return end(400);
  console.log('H48F1[' + body.code + ']');
  res.setHeader('X-Holiday48', 'accepted');
  end(204);
};
