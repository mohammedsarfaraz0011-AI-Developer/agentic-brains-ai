// lib/hubspot.js: finds, updates or creates one contact, matched by email only.
const CONTACTS = 'https://api.hubapi.com/crm/objects/2026-09/contacts';

const call = (env, method, path, properties) => fetch(CONTACTS + path, { method, body: JSON.stringify({ properties }), signal: AbortSignal.timeout(6000),
  headers: { Authorization: `Bearer ${env.HUBSPOT_SERVICE_KEY}`, 'Content-Type': 'application/json' } });

// Anyone can type someone else's email, so an existing contact only ever gets these three.
const enquiry = l => ({ website_enquiry_industry: l.industry || '', website_enquiry_message: l.message || '', website_enquiry_page: l.page || '' });

const everything = l => {
  const [first, ...rest] = l.name.split(/\s+/);
  const all = { firstname: first, lastname: rest.join(' '), email: l.email, phone: l.phone, company: l.business, ...enquiry(l) };
  return Object.fromEntries(Object.entries(all).filter(([, v]) => v));
};

// Answers { contactId } or { error }, where error is a short code that is safe to store and log.
export async function syncContact(lead, env) {
  const update = () => call(env, 'PATCH', `/${encodeURIComponent(lead.email)}?idProperty=email`, enquiry(lead));
  try {
    let r = await update();
    if (r.status === 404) { r = await call(env, 'POST', '', everything(lead)); if (r.status === 409) r = await update(); } // 409: created by another request in between
    if (!r.ok) return { error: `hubspot_${r.status}` };
    return { contactId: String((await r.json()).id) };
  } catch (e) { return { error: e.name === 'TimeoutError' ? 'hubspot_timeout' : 'hubspot_unreachable' }; }
}
