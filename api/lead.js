// api/lead.js: POST /api/lead (runs on Vercel, no framework needed)
import { validate, saveLead, notify } from '../lib/leads.js';

const hits = new Map(); // light rate limit per server instance: 5 enquiries in 10 minutes per address
const tooMany = ip => { const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 600000); list.push(now); hits.set(ip, list); if (hits.size > 5000) hits.clear(); return list.length > 5; };

export default async function handler(req, res, save = saveLead) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Use POST.' }); }
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (body.website) return res.status(200).json({ ok: true }); // hidden field filled in: a bot
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'local';
  if (tooMany(ip)) return res.status(429).json({ error: 'Too many enquiries. Please call us instead.' });
  const { lead, error } = validate(body);
  if (error) return res.status(400).json({ error });
  try { await save(lead); await notify(lead); return res.status(201).json({ ok: true }); }
  catch (e) { console.error(e); return res.status(500).json({ error: 'Your message could not be saved.' }); }
}
