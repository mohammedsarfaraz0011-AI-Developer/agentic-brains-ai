# Build prompt: Agentic Brains AI website

You are the senior engineer taking this website live. The frontend design is finished and is in this folder. Your job is to move it to Cloudflare, build the enquiry backend, connect Supabase and HubSpot, push it to GitHub and launch it on my domain, **without changing how the site looks or moves.**

## Read first, in this order
1. `CLAUDE.md`: architecture, rules, database, security.
2. `DESIGN.md`: visual rules.
3. `design/README.md`, then the screenshots in `design/` (24 views each at 1440, 768 and 390px).
4. Everything in `public/`, then `api/`, `lib/`, `db/`, `test/` and `server.js`.

`public/` is the source code of my design artifact: https://claude.ai/artifact/DnB7Bmf3QwEn8x1fF3U4wS
Open the link if you can. If you can't, don't stop: `public/` and `design/` hold the same design.

## Design rule, above everything else
`public/` already is the approved design. Do not rebuild it, restyle it, swap it for a template, add sections, or rewrite its words. The only frontend changes allowed are:
- turning the three scripts into ES modules
- adding Turnstile to the form
- search and sharing tags, `robots.txt`, `sitemap.xml`, `404.html`
- fixing a real bug, which you tell me about first

Before you change anything, run the current site (`npm run dev`) and take your own baseline screenshots at the three sizes. Compare against them after every frontend change. The clocks, stars and star flight move, so ignore those differences.

## Stack
HTML5, CSS3, vanilla JavaScript ES modules, WebGL2 and GLSL. Cloudflare Workers with Static Assets, Wrangler, Node.js 22+. Supabase PostgreSQL. HubSpot Free CRM. Cloudflare Turnstile and Web Analytics. Git and GitHub.

No React, Next.js, Tailwind, Express or any framework. Zero runtime npm packages. Wrangler is the only dev dependency. No Vercel. No n8n in the website backend (the n8n mentions in the site's own text stay, because they describe my work).

## Before you start, ask me once for
1. My domain, and whether the main address is with or without `www`
2. The GitHub account and repository name (suggest `agentic-brains-ai-website`, private)
3. Which Supabase project to use, or whether to create one. Tell me the region and any cost first.

Carry on with phases 1 to 3 while you wait, because they need none of this.

## Connections
- **Supabase:** use the Supabase connector (MCP) to inspect the project, run migrations and check rows.
- **HubSpot:** use the HubSpot connector if it is available, to check contacts and properties.
- **The live site never uses connectors.** It uses its own keys, stored as Worker secrets.
- If a connector is missing, tell me the exact steps to connect it and keep working on the rest.

## Secrets
Never ask me to paste a key into this chat, and never print, log or commit one. Create `.dev.vars.example` with empty names and tell me to fill in `.dev.vars` myself. For production, give me the `npx wrangler secret put NAME` commands to run in my own terminal. `.claude/settings.json` blocks you from reading `.dev.vars`. Leave that in place.

## Phases
Work through these in order. After each, show me what changed, the test results and what comes next.

### Phase 1: Safe start
- `git init`, branch `main`, and commit the project exactly as received.
- Work on a branch called `cloudflare-migration`.
- Record the baseline screenshots outside the repository.

### Phase 2: Cloudflare Worker
- Create `wrangler.jsonc`, `worker/index.js`, `worker/routes/lead.js` and the `lib/` files listed in `CLAUDE.md`.
- Serve `public/` with Static Assets. Only `/api/*` runs the Worker.
- Convert `content.js`, `scene.js` and `app.js` to ES modules with imports and exports instead of `window` globals. Remove the `window.saveLead` hook and the `claude:search` meta tag, which only the preview used.
- Add `public/_headers` with the security headers in `CLAUDE.md`. Move the calculator form's inline `onsubmit` into `app.js`, because the content policy blocks inline handlers.
- Add `robots.txt`, `sitemap.xml`, `404.html`, a canonical link and Open Graph tags with a 1200 x 630 image captured from the real hero.
- Pin Wrangler and commit `package-lock.json`.
- Delete `server.js`, `vercel.json`, `.env.example` and `api/` once `wrangler dev` replaces them.

### Phase 3: Enquiry backend
Build `POST /api/lead` exactly as described under "Enquiry flow" in `CLAUDE.md`. Write the tests first, with fake `fetch` responses, so they run without real keys. Cover:
- a valid enquiry, missing name, short phone, bad email, hidden field filled in
- wrong method, wrong content type, body too large, broken JSON, foreign origin
- Turnstile pass, fail and outage
- rate limit reached
- Supabase failure: the visitor sees the error with my phone number
- HubSpot failure: the visitor still sees success, and the lead is marked `failed`
- no email: the lead is saved and marked `skipped_missing_email`, and HubSpot is never called
- new contact, existing contact, and two requests racing to create the same contact

### Phase 4: Supabase
- Inspect the database before changing it. Never drop or overwrite an existing table.
- Show me the migration SQL and wait for my yes, then apply it.
- Confirm row level security is on and the public key cannot read or insert leads.
- Save one test lead named "Test enquiry" and read it back.

### Phase 5: HubSpot
- Give me the click path to create a Service Key with only `crm.objects.contacts.read` and `crm.objects.contacts.write`.
- Create the three custom contact properties listed in `CLAUDE.md`, or walk me through it if you don't have access.
- Test with one contact at an address I own. Send it twice and confirm there is one contact, not two.

### Phase 6: GitHub
- Check the files and the full git history for secrets, and check `.gitignore`.
- Write a clear `README.md`: what it is, architecture diagram, setup, commands, deployment and troubleshooting. Use my GitHub repo design skill if it is available.
- Ask for my yes, then create the **private** repository, push, and open a pull request from `cloudflare-migration`.

### Phase 7: Deploy and domain
Ask for my yes before each step that changes something live.
1. Deploy to the `workers.dev` address. Have me set the secrets, then test the form there.
2. Merge, then guide me through connecting the GitHub repository under Workers & Pages, so that a push to `main` deploys.
3. Check my existing DNS records, and do not touch email (MX, SPF, DKIM, DMARC) records.
4. Attach the main address as a Custom Domain. Redirect the other one with a Cloudflare Redirect Rule, because static pages never reach the Worker code.
5. Create the production Turnstile widget for my real hostnames and replace the test keys.
6. Turn on Web Analytics.

### Phase 8: Launch check
Test the live domain and give me a pass or fail table:
- HTTPS works, and the other address redirects
- every header word and dropdown lands on its section
- screenshots at 1440, 768 and 390px match `design/`, with no sideways scroll
- keyboard use, visible focus, and reduced motion
- no console errors or blocked resources
- one real enquiry appears in Supabase and HubSpot
- no secret appears in any public file or in git history
- Lighthouse scores on mobile, reported honestly

Then remove the test records, with my yes, and update `CLAUDE.md` so it describes what is really there.

## How to work
- Check current official docs for Cloudflare, Supabase and HubSpot before using a setting. If they disagree with this prompt, tell me and follow the docs.
- Ask before anything that costs money, changes live data, makes something public or cannot be undone.
- Never say something works unless you ran it. Show the evidence.
- Never invent clients, reviews, results or numbers.
- If something fails twice, stop and explain it in plain words with options.

Start by reading the files. Then give me a short plan and your questions, and begin phase 1.
