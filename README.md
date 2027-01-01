# Agentic Brains AI website

The website of [Agentic Brains AI](https://agenticbrainsai.com), an AI automation agency in Hyderabad. One long page that flies from a lake at night, through four chapters of light, up into space.

Plain HTML, CSS and JavaScript with WebGL2. No framework and no runtime packages.

## How it works

```mermaid
flowchart LR
  V[Visitor] -->|pages| A[Cloudflare static assets<br>public/]
  V -->|POST /api/lead| W[Cloudflare Worker]
  W -->|spam check| T[Turnstile]
  W -->|1. save| S[(Supabase)]
  W -.->|2. sync after the reply| H[HubSpot]
  R[npm run retry:hubspot] -.->|failed syncs| H
```

Supabase holds every enquiry. HubSpot is where sales are managed. If HubSpot is down, the enquiry is still saved and can be resent later.

## Set up

You need Node.js 22.19 or newer.

```sh
npm install
cp .dev.vars.example .dev.vars   # then fill it in yourself
npm run dev                      # http://localhost:8787
```

Run the files in `db/migrations/` in number order on a new Supabase project. In HubSpot, create three custom contact properties: `website_enquiry_industry` (text), `website_enquiry_message` (multi-line text) and `website_enquiry_page` (text).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site and the API on your computer |
| `npm test` | Runs the tests. No keys or network needed |
| `npm run build:pages` | Writes the words into the HTML so search engines and AI assistants can read them. Run it after changing `public/content.js` or `scripts/pages.js` |
| `npm run retry:hubspot` | Resends enquiries that did not reach HubSpot. Safe to run twice |
| `npm run deploy` | Puts the site live |

## Secrets

Never put a key in a file that git tracks. Set each one on Cloudflare from your own terminal:

```sh
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_SECRET_KEY
npx wrangler secret put HUBSPOT_SERVICE_KEY
npx wrangler secret put TURNSTILE_SECRET_KEY
```

The Turnstile site key is public and sits in `public/content.js`.

## Change the words

Almost every list, link and contact detail is in `public/content.js`. Read `DESIGN.md` before changing how anything looks, and `CLAUDE.md` before changing the code.

## When something goes wrong

| What you see | What to check |
|---|---|
| The form shows a phone number in place of the button | Turnstile could not load: check the site key and that its hostnames include this domain |
| "The spam check is not available" from the API | `TURNSTILE_SECRET_KEY` is missing, wrong, or still the test key |
| "Your message could not be saved" | The Supabase secrets, and whether the project is paused |
| Enquiries in Supabase but not in HubSpot | Look at `hubspot_sync_error`, fix the cause, then run `npm run retry:hubspot` |

`npx wrangler tail` shows the live log. It holds lead ids and short error codes, never what people typed.
