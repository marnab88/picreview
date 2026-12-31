// POST /api/revo  { messages: [{role, content}], lang, page }
// Runs on Vercel (Node 18+). Needs ANTHROPIC_API_KEY. Without it the widget
// falls back to its built-in answers, so the site still works.
import { systemPrompt } from './_knowledge.js';

const hits = new Map(); // best-effort per-instance rate limit

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ error: 'no_key' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'anon';
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (list.length >= 12) return res.status(429).json({ error: 'slow_down' });
  list.push(now); hits.set(ip, list);

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const lang = ['en', 'hi', 'or'].includes(body?.lang) ? body.lang : 'en';
  const page = String(body?.page || '/').slice(0, 80);
  const messages = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1200) }));
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length) return res.status(400).json({ error: 'empty' });

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.REVO_MODEL || 'claude-haiku-5-5',
        max_tokens: 450,
        system: systemPrompt(process.env, lang, page),
        messages,
      }),
    });
    if (!r.ok) {
      console.error('anthropic', r.status, await r.text());
      return res.status(502).json({ error: 'upstream' });
    }
    const data = await r.json();
    const text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    return res.status(200).json({ reply: text });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: 'upstream' });
  }
}
