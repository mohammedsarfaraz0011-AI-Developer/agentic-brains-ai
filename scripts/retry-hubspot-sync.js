// scripts/retry-hubspot-sync.js: resends leads marked pending or failed. Safe to run twice.
// Run: npm run retry:hubspot (reads the keys from .dev.vars on your own computer)
import { pathToFileURL } from 'node:url';
import { rest, updateSync } from '../lib/supabase.js';
import { syncContact } from '../lib/hubspot.js';

export async function retry(env, { log = console.log, pause = 200 } = {}) {
  if (!env.HUBSPOT_SERVICE_KEY) throw new Error('hubspot_not_configured');
  const count = { synced: 0, failed: 0 }; let after = 0;
  // pending leads from the last two minutes may still be syncing in the Worker
  const old = new Date(Date.now() - 120000).toISOString();
  for (;;) {
    const leads = await rest(env, `leads?select=id,name,business,phone,email,industry,message,page&id=gt.${after}&email=neq.&or=(hubspot_sync_status.eq.failed,and(hubspot_sync_status.eq.pending,created_at.lt.${old}))&order=id.asc&limit=100`);
    if (!leads.length) return count;
    for (const lead of leads) {
      after = lead.id;
      // a later enquiry from the same person already reached HubSpot: do not replace it with this older one
      const [newer] = await rest(env, `leads?select=hubspot_contact_id&email=eq.${encodeURIComponent(lead.email)}&id=gt.${lead.id}&hubspot_sync_status=eq.synced&order=id.desc&limit=1`);
      const result = newer ? { contactId: newer.hubspot_contact_id } : await syncContact(lead, env);
      await updateSync(lead.id, result, env);
      count[result.error ? 'failed' : 'synced']++; log(`lead ${lead.id}: ${result.error || 'synced'}`);
      if (/_(401|403|429)$/.test(result.error)) { log('Stopped: HubSpot is refusing requests. Check the key, or wait and run this again.'); return count; }
      await new Promise(r => setTimeout(r, pause));
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try { process.loadEnvFile('.dev.vars'); } catch {}
  try { const c = await retry(process.env); console.log(`Done. ${c.synced} synced, ${c.failed} failed.`); }
  catch (e) { console.error('Could not run:', e.code || e.message); process.exitCode = 1; }
}
