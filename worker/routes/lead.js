// worker/routes/lead.js: POST /api/lead. Supabase is the source of truth; HubSpot is synced after the reply.
import { overLimit, readJson, sameOrigin, verifyTurnstile } from '../../lib/security.js';
import { validate } from '../../lib/validation.js';
import { saveLead, updateSync } from '../../lib/supabase.js';
import { syncContact } from '../../lib/hubspot.js';
import { json, PHONE } from '../../lib/responses.js';

export async function handleLead(request, env, ctx) {
  if (request.method !== 'POST') return json(405, { error: 'Use POST.' }, { Allow: 'POST' });
  if (!/^application\/json\s*(;|$)/i.test(request.headers.get('Content-Type') || '')) return json(415, { error: 'Send JSON.' });
  if (!sameOrigin(request)) return json(403, { error: 'This form can only be sent from our website.' });
  const { body, status, error: unreadable } = await readJson(request);
  if (unreadable) return json(status, { error: unreadable });

  if (body.website) return json(201, { ok: true }); // hidden field filled in: a bot

  if (await overLimit(request, env)) return json(429, { error: `Too many enquiries. Please call ${PHONE} instead.` });

  const { lead, error } = validate(body);
  if (error) return json(400, { error });

  const check = await verifyTurnstile(body.turnstileToken, request, env);
  if (check === 'down') return json(503, { error: `The spam check is not available right now. Please call ${PHONE}.` });
  if (check !== 'ok') return json(403, { error: `The spam check did not pass. Please try again, or call ${PHONE}.` });

  let id;
  try { id = await saveLead(lead, env); }
  catch (e) { console.error('lead not saved', e.code || 'unknown'); return json(500, { error: `Your message could not be saved. Please call ${PHONE}.` }); }

  if (lead.email) ctx.waitUntil(syncLead(id, lead, env));
  return json(201, { ok: true });
}

async function syncLead(id, lead, env) {
  if (!env.HUBSPOT_SERVICE_KEY) { console.error('lead', id, 'hubspot_not_configured'); return; } // stays "pending" for the retry script
  const result = await syncContact(lead, env);
  if (result.error) console.error('lead', id, result.error);
  try { await updateSync(id, result, env); }
  catch (e) { console.error('lead', id, 'sync status not stored', e.code || 'unknown'); }
}
