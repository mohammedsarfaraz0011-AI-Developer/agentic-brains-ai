// worker/index.js: runs for /api/* only. Every other address is a static file from public/.
import { handleLead } from './routes/lead.js';
import { json } from '../lib/responses.js';

export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).pathname === '/api/lead') return handleLead(request, env, ctx);
    return json(404, { error: 'Not found.' });
  },
};
