# Your setup checklist

Claude Code does the building. These are the parts only you can do, because they need your accounts.

## Before you start (about 20 minutes)
- [ ] Install **Node.js 22 or newer**, **Git** and **Claude Code**
- [ ] Install the **GitHub CLI** and run `gh auth login`
- [ ] Know your **domain name**, and check it is active in your Cloudflare account
- [ ] Create a **Supabase** account
- [ ] Create a **HubSpot** free account

## Connect Claude Code to Supabase and HubSpot
Easiest way: on claude.ai, open Customize > Connectors and connect **Supabase** and **HubSpot**. They appear in Claude Code when you sign in with the same Claude account. Type `/mcp` in Claude Code to check.

If Supabase is missing there, run this in your terminal, then sign in through `/mcp`:

    claude mcp add --transport http supabase https://mcp.supabase.com/mcp

The connectors help Claude Code set things up. The live website uses the separate keys below.

## Start
1. Unzip the project and open a terminal inside the `agentic-brains-ai` folder.
2. Run `claude`.
3. Paste: **Read PROMPT.md and follow it.**

`CLAUDE.md` loads by itself. The prompt tells Claude Code to read everything else, so there is nothing to attach.

## Keys you will create when Claude Code asks
| Key | Where |
|---|---|
| `SUPABASE_URL` | Supabase project settings |
| `SUPABASE_SECRET_KEY` | Supabase > Settings > API Keys. Starts with `sb_secret_` |
| `HUBSPOT_SERVICE_KEY` | HubSpot > Development > Keys > Service keys |
| `TURNSTILE_SECRET_KEY` and site key | Cloudflare > Turnstile |

Put them in `.dev.vars` on your computer, and in Cloudflare with `npx wrangler secret put NAME`. **Never paste a key into a chat.**

## Say yes only after you have looked
Claude Code stops and asks before it changes the database, creates the GitHub repository, puts the site live or touches your domain.

## Check before launch
- [ ] The FAQ says you work with clients in the US, UK and Australia. Keep it only if true.
- [ ] The FAQ lists English, Hindi, Telugu and Hinglish. Keep only what you can deliver.
- [ ] "How a project runs" in About matches how you work.
- [ ] You collect names and phone numbers, so add a short privacy page. Ask Claude Code to draft it and have someone qualified check it.
- [ ] Check whether your Supabase plan pauses unused projects. If the database is paused, enquiries cannot be saved.
