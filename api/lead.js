// POST /api/lead  { name, phone, business, city, type, message, source }
// Sends demo requests to you. Set at least one of:
//   LEAD_WEBHOOK_URL  - any webhook (Google Apps Script for a Sheet, Zapier, Make, Slack)
//   RESEND_API_KEY + LEAD_EMAIL_TO (+ LEAD_EMAIL_FROM) - email via resend.com
// If neither is set it returns 503 and the site sends the visitor to WhatsApp instead.

const clean = (v, n = 200) => String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, n);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  if (b && b.website) return res.status(200).json({ ok: true }); // honeypot

  const lead = {
    name: clean(b?.name, 80), phone: clean(b?.phone, 20), email: clean(b?.email, 120),
    business: clean(b?.business, 120), city: clean(b?.city, 80), type: clean(b?.type, 40),
    message: clean(b?.message, 1000), topics: clean(b?.topics, 200), lang: clean(b?.lang, 5),
    source: clean(b?.source, 40), at: new Date().toISOString(),
  };
  if (lead.name.length < 2 || lead.phone.replace(/\D/g, '').length < 10) return res.status(400).json({ error: 'invalid' });

  const hook = process.env.LEAD_WEBHOOK_URL;
  const resend = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_EMAIL_TO;
  if (!hook && !(resend && to)) return res.status(503).json({ error: 'not_configured' });

  const jobs = [];
  if (hook) jobs.push(fetch(hook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(lead) }));
  if (resend && to) {
    const lines = Object.entries(lead).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
    jobs.push(fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${resend}` },
      body: JSON.stringify({
        from: process.env.LEAD_EMAIL_FROM || 'Picreview <onboarding@resend.dev>',
        to: to.split(',').map((s) => s.trim()),
        subject: `New Picreview lead: ${lead.name} (${lead.business || lead.type || 'business'})`,
        text: lines,
      }),
    }));
  }
  const results = await Promise.allSettled(jobs);
  const ok = results.some((r) => r.status === 'fulfilled' && r.value.ok);
  if (!ok) console.error('lead delivery failed', results.map((r) => r.status === 'fulfilled' ? r.value.status : String(r.reason)));
  return res.status(ok ? 200 : 502).json({ ok });
}
