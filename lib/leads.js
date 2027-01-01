// lib/leads.js: checks an enquiry, saves it to Supabase (Postgres) and tells you about it.
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, max);

export function validate(body) {
  const d = { name: clean(body.name, 80), business: clean(body.business, 120), phone: clean(body.phone, 20), email: clean(body.email, 120),
    industry: clean(body.industry, 60), message: String(body.message ?? '').trim().slice(0, 1500), page: clean(body.page, 200) };
  if (d.name.length < 2) return { error: 'Please add your name.' };
  if (d.phone.replace(/\D/g, '').length < 8) return { error: 'Please add a valid phone number.' };
  if (d.email && !/^\S+@\S+\.\S+$/.test(d.email)) return { error: 'Please check the email address.' };
  return { lead: d };
}

export async function saveLead(lead, env = process.env) {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error('Database is not configured');
  const r = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/leads`, { method: 'POST', body: JSON.stringify(lead),
    headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' } });
  if (!r.ok) throw new Error(`Database refused the enquiry (${r.status}): ${(await r.text()).slice(0, 300)}`);
}

// Optional: an n8n webhook that forwards the enquiry to your WhatsApp or email.
export async function notify(lead, env = process.env) {
  if (!env.LEAD_WEBHOOK_URL) return;
  try { await fetch(env.LEAD_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), signal: AbortSignal.timeout(5000) }); }
  catch (e) { console.error('Lead saved, but the webhook failed:', e.message); }
}
