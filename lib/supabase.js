// lib/supabase.js: saves a lead and records its HubSpot sync status through the REST API.
const fail = code => Object.assign(new Error(code), { code });

// New secret keys are not JWTs: they go in "apikey" only, never in "Authorization".
export const headers = (key, extra = {}) => ({ apikey: key, 'Content-Type': 'application/json', ...extra });

// query: everything after /rest/v1/, for example "leads?id=eq.5"
export async function rest(env, query, { method = 'GET', body, prefer } = {}) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) throw fail('supabase_not_configured');
  let r;
  try {
    r = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${query}`, { method, signal: AbortSignal.timeout(8000),
      headers: headers(env.SUPABASE_SECRET_KEY, prefer ? { Prefer: prefer } : {}), body: body && JSON.stringify(body) });
  } catch (e) { throw fail(e.name === 'TimeoutError' ? 'supabase_timeout' : 'supabase_unreachable'); }
  if (!r.ok) throw fail(`supabase_${r.status}`);
  return r.status === 204 ? null : r.json();
}

export async function saveLead(lead, env) {
  const [row] = await rest(env, 'leads?select=id', { method: 'POST', prefer: 'return=representation',
    body: { ...lead, source: 'website', hubspot_sync_status: lead.email ? 'pending' : 'skipped_missing_email' } });
  return row.id;
}

// result comes from syncContact: { contactId } or { error }
export const updateSync = (id, { contactId, error }, env) => rest(env, `leads?id=eq.${id}`, { method: 'PATCH', prefer: 'return=minimal', body: error
  ? { hubspot_sync_status: 'failed', hubspot_sync_error: error }
  : { hubspot_sync_status: 'synced', hubspot_contact_id: contactId, hubspot_synced_at: new Date().toISOString(), hubspot_sync_error: null } });
