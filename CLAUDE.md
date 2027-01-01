# Agentic Brains AI website

Marketing site for Agentic Brains AI, an AI automation agency in Hyderabad. One long page that flies from a lake at night, through four chapters of light, up into space. The idea behind every choice: **the agents work while the owner sleeps.**

This file covers code, data and deployment. `DESIGN.md` covers everything visual: read it before touching `public/`.

## Status
Live at `https://agenticbrainsai.com` on Cloudflare; `www` redirects to it. The form saves to Supabase. Enquiries sync to HubSpot. Still to do: connect the GitHub repository to Cloudflare so that a push to `main` deploys (until then, run `npm run deploy`). Delete this section once that is done.

## Stack
| Layer | Technology |
|---|---|
| Page | HTML5, CSS3, vanilla JavaScript ES modules |
| Graphics | WebGL2 and GLSL, no library |
| API and hosting | Cloudflare Workers with Static Assets |
| Tools | Node.js 22+, Wrangler 4.36 or newer |
| Database | Supabase PostgreSQL through its REST API |
| CRM | HubSpot Free CRM through a Service Key |
| Spam protection | Cloudflare Turnstile, plus a rate limit |
| Analytics | Cloudflare Web Analytics |

No frameworks. Zero runtime npm packages. Wrangler is the only dev dependency. Ask before adding anything.

## Commands
- `npm run dev`: `wrangler dev`, the site and API together
- `npm test`: `node --test`, no network or real keys needed
- `npm run build:pages`: writes the words into the HTML for search engines. Run it after any change to `content.js` or `scripts/pages.js`, or `npm test` fails
- `npm run retry:hubspot`: resend leads marked `pending` or `failed`
- `npm run deploy`: `wrangler deploy`. Normally a push to `main` deploys instead.

## Files
| File | What it holds |
|---|---|
| `public/content.js` | Every list, link, FAQ and contact detail. **Change words here first.** |
| `public/index.html` | Page structure, headings, product chapters, form |
| `public/privacy.html` | Privacy policy, linked from the footer. Update it when the form or its services change |
| `public/styles.css` | Tokens in `:root`, then sections in page order |
| `public/scene.js` | WebGL2 scenes, star flight, particle brain |
| `public/app.js` | Fills lists, header, scroll story, product screens, form |
| `public/_headers` | Security and cache headers for static files |
| `scripts/pages.js` | Words on the search pages (`/whatsapp-ai-assistant`, `/about` and so on) |
| `scripts/build-pages.js` | Writes those pages, the lists in `index.html`, structured data, `sitemap.xml` and `llms.txt` |
| `worker/index.js` | Sends `/api/lead` to its route, answers other `/api/*` with a JSON 404 |
| `worker/routes/lead.js` | The enquiry flow |
| `lib/validation.js` | Cleans and checks the form fields |
| `lib/security.js` | Origin, body size, Turnstile, rate limit |
| `lib/supabase.js` | Save a lead, update its sync status |
| `lib/hubspot.js` | Find, create or update a contact |
| `lib/responses.js` | JSON responses with safe headers |
| `db/migrations/` | Numbered SQL, never edited after it has been applied |
| `scripts/retry-hubspot-sync.js` | Resends failed syncs, safe to run twice |
| `design/` | Reference screenshots. Not deployed. |

## Worker configuration
```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "agentic-brains-ai",
  "main": "./worker/index.js",
  "compatibility_date": "2026-12-17",
  "observability": { "enabled": true },
  "routes": [{ "pattern": "agenticbrainsai.com", "custom_domain": true }],
  "assets": {
    "directory": "./public",
    "binding": "ASSETS",
    "not_found_handling": "404-page",
    "run_worker_first": ["/api/*"]
  },
  "ratelimits": [
    { "name": "LEAD_LIMITER", "namespace_id": "1001", "simple": { "limit": 10, "period": 60 } }
  ]
}
```
The `www` redirect is a Cloudflare Redirect Rule, not part of this file.

## Enquiry flow
`POST /api/lead`

1. Accept only `POST`, `application/json`, an `Origin` equal to the request's own origin, and a body of at most 20 KB. Count the real bytes, don't trust `Content-Length`.
2. If the hidden `website` field is filled in, answer success and save nothing.
3. Check `LEAD_LIMITER` with `CF-Connecting-IP`. Many mobile users share one address, so keep the limit loose. It is approximate and counted per location: Turnstile is the real protection. If the limiter itself errors, continue.
4. Validate with `lib/validation.js`.
5. Verify the Turnstile token with Cloudflare, including hostname and action. Do this after validation, because a token works once. If Turnstile is down, refuse politely and show the phone number.
6. Save to Supabase. If this fails, answer 500 and stop.
7. Answer 201 straight away.
8. Sync to HubSpot inside `ctx.waitUntil()`, so the visitor never waits for it. Then store the result in `hubspot_sync_status`.

**Supabase is the source of truth.** HubSpot is where sales are managed. A HubSpot failure never loses a lead and never shows the visitor an error. Use a timeout on every outside call.

## Database
`status` tracks the sale. `hubspot_sync_status` tracks the sync. Never mix them.

Migration 1 creates the table. Migration 2 adds the sync columns:
```sql
alter table public.leads
  add column if not exists hubspot_sync_status text not null default 'pending',
  add column if not exists hubspot_contact_id text,
  add column if not exists hubspot_synced_at timestamptz,
  add column if not exists hubspot_sync_error text,
  add column if not exists source text not null default 'website';

do $$ begin
  if not exists (select 1 from pg_constraint
    where conname = 'leads_hubspot_sync_status_check' and conrelid = 'public.leads'::regclass) then
    alter table public.leads add constraint leads_hubspot_sync_status_check
      check (hubspot_sync_status in ('pending', 'synced', 'failed', 'skipped_missing_email'));
  end if;
end $$;

create index if not exists leads_hubspot_sync_status_idx on public.leads (hubspot_sync_status);

alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
grant select, insert, update on public.leads to service_role;
```

**Keys:** use the new secret key (`sb_secret_...`), not `service_role`, which Supabase is retiring in early 2027. Send it in the `apikey` header only. It is not a JWT, so never send it as `Authorization: Bearer`. `headers` in `lib/supabase.js` is the one place that sets it.

`hubspot_sync_error` holds a short code and status only. Never store the full response or customer details there.

## HubSpot
Base URL `https://api.hubapi.com`, `Authorization: Bearer <service key>`. Scopes: `crm.objects.contacts.read` and `crm.objects.contacts.write`, nothing more.

| Form field | Property |
|---|---|
| Name, first word | `firstname` |
| Name, the rest | `lastname` |
| Email | `email` |
| Phone | `phone` |
| Business | `company` |
| Industry | `website_enquiry_industry` (custom) |
| Message | `website_enquiry_message` (custom, multi-line) |
| Page | `website_enquiry_page` (custom) |

The free plan allows 10 custom properties. These use 3.

**Matching by email, one contact at a time:**
1. `PATCH /crm/objects/2026-09/contacts/{email}?idProperty=email` with only the three `website_enquiry_*` properties. Encode the email. Never let the form overwrite the name, phone or company on an existing contact: anyone can type someone else's email.
2. On 404, `POST /crm/objects/2026-09/contacts` with all the fields that have a value.
3. On 409, someone created it in between: repeat step 1 once.

Don't use batch upsert by email. HubSpot's docs limit it and developers report errors with it. HubSpot now uses dated versions, each supported for 18 months, so move off `2026-09` before early 2028.

No email means no HubSpot call: mark `skipped_missing_email`. Never match by phone or name. On 429 or 5xx, mark `failed` for the retry script. No deals are created yet.

## Secrets
| Name | Where |
|---|---|
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Worker secret, `.dev.vars` |
| `HUBSPOT_SERVICE_KEY` | Worker secret, `.dev.vars` |
| `TURNSTILE_SECRET_KEY` | Worker secret, `.dev.vars` |

The Turnstile site key is public and sits in `public/content.js`. For local work use Cloudflare's test pair: site key `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`. They must never reach production: the Worker accepts the test secret on localhost and `workers.dev` only.

`.gitignore` covers `node_modules`, `.dev.vars*` (except the example), `.env*`, `.wrangler` and `data`.

## Security rules
- Keys never appear in `public/`, git, logs or chat. Logs hold a lead id and an error code, never form contents.
- Form text is untrusted. Show it with `textContent`, never `innerHTML`.
- `_headers`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` with camera, microphone and location off, and this content policy, tested in a browser before launch:
  `default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://cloudflareinsights.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`
- `_headers` covers static files only. `lib/responses.js` sets headers for the API, with `Cache-Control: no-store`.
- File names have no version in them, so don't give HTML, CSS or JS a long cache. Fonts and media can have one.

## Turnstile on the form
Use the version that appears only when it needs the visitor, so the design stays as it is. Load its script when the form comes near the screen. Reset it after every failed send. If it can't load, show the phone number in place of a dead button.

## How the scroll works
- `#world` is a fixed canvas behind the page. Black sections cover it. `.chapter` and `.frame` are windows on to it. A `.frame` uses thick black borders as the mask, so do not give its parents a background.
- `data-scene="0..5"` picks the scene: 0 night, 1 amber (Answer), 2 crimson (Acquire), 3 violet (Create), 4 green (Know), 5 space.
- `data-name` sets the floating pill's text. `data-nav` says which header word lights up. `data-tilt` makes a screen lean back and rise.
- `app.js` writes to `Scene.state` and `scene.js` only reads it. Keep that one-way flow when converting to modules.

## Common jobs
- **New search page:** add it to `scripts/pages.js`, set `UPDATED`, then run `npm run build:pages`. Write one only when it answers a different question, never the same text with another city or trade swapped in. Do not edit the generated HTML by hand. Link it from the home page text too (an industry's last item in `content.js`), not only from the footer. Overseas work is described as projects we take on, never as clients, until there is a client to name.
- **Header:** built from `menu` in `content.js`.
- **Social links:** fill `social` in `content.js`. Empty ones stay hidden.
- **Client story:** add to `clientStories` in `content.js`. Real clients only, with written permission.
- **Founder section:** planned. Goes at the end of About.
- **New product chapter:** copy a `.chapter` and `.prod` pair, give it a `data-scene`, add it to the menus.

## Content rules
- Never invent clients, reviews, results, partner badges or numbers.
- Example screens keep their "sample data" label. QR ordering stays "In development" until it ships.
- No product prices on the site.
- Use the company LinkedIn only, never the founder's personal profile.

## Not in this release
n8n, WhatsApp follow-up, automatic deals, accounts, payments, a content management system.
