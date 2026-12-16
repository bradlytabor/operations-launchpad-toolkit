# Operations Toolkit (Free PayScale & TimeScale Toolkit)

Free, zero-login tools from the Operations Series. Everything a visitor types into the tools stays in their own browser (localStorage). The only data that leaves the browser is the name and email from the gate and anonymous page-view counts (screen name and link source only) sent to the cash site.

Live URL: https://www.operationslaunchpad.com/tools/ (served by the main site on Railway)

## Tools
- **Pay Band & Tier Builder** (`#/bands`): market median, spread, and tiers give you a band and tier rates, with step-size and percentile checks plus a stacking pay sheet. Math from *Operations PayScale* ch. 2.
- **Machine Pay Ladder** (`#/machines`): entry pay and top pay for one machine, its positions listed easiest to hardest, and the range split into A, B, C (2 to 5) tiers per position at an even % step. Market medians per position show the gap; a market move % shifts the whole ladder (Apply makes it the new entry and top), and Fit to market sets entry and top so the first and last positions' middles land on their medians. Several machines can be saved. Book basis: *Operations PayScale* ch. 2 and the yearly market check.
- **Tier Checklist Library** (`#/criteria`): editable, printable starter checklists for 7 roles (ch. 3). Visitors can add, rename and delete their own roles (`crit:custom` holds the names) and add pay tiers up to E.
- **Crew Pay Check** (`#/compa`): compa-ratio per person, underpaid/on-target/over buckets, cost to fix (ch. 2, 5).
- **Turnover Cost & Payroll Guardrail** (`#/turnover`) (ch. 6).
- **Time Zone Map** (`#/timescale`): the five zones, a "whose problem is it" sorter, and a printable wall one-pager (*Operations TimeScale* ch. 1).
- **Leader Self-Check** (`#/selfcheck`): five prompts per level, scored, with local history (TimeScale checklists).

The footer has one quiet link to the MPC 13-Week Cash Control System (`cash.operationslaunchpad.com`).

## Analytics (free, self-hosted)

GoatCounter was dropped on 2026-12-16: its free plan is for non-commercial sites only, and this is a lead magnet. Instead, `src/analytics.js` sends each screen shown and a few events to the counter on the cash site (`POST https://cash.operationslaunchpad.com/api/hit`, allowed origins only), which appends a line to `/data/hits.csv` on its Railway volume: `timestamp,kind,name,source`. No IP, cookie or visitor ID is stored. Brad sees it in the **Toolkit visits** section of OL Leads.

- **Views:** `gate` (not yet signed up), `home`, and each tool route (`bands`, `machines`, `criteria`, `compa`, `turnover`, `timescale`, `selfcheck`). The server rejects any other name.
- **Events:** `print-<tool>` (Print button or Ctrl+P, counted once per print), `signup-toolkit-email`, `toolkit-backup`, `toolkit-restore`.
- **Source:** `utm_source` from the link, else the referring site, else `direct`. To tag a link you post: `https://www.operationslaunchpad.com/tools/?utm_source=linkedin`.
- Sends use `navigator.sendBeacon` and are fire-and-forget, so a blocked request never breaks a tool.

## Email gate

Visitors see a "Get free access" screen first (name and email, both required). This applies to every link, including direct tool links like `#/bands`. On submit:

1. The name and email go to the lead list on the cash site (`https://cash.operationslaunchpad.com/api/signup`, source `toolkit`). Brad reads it with the **OL Leads** desktop shortcut; see `Projects/Operations Launchpad/Leads/README.md`.
2. The browser remembers the visitor (localStorage key `opstk:v1:access`) and the toolkit opens right away, on the tool they asked for. They see the gate only once per browser.

If the lead list can't be reached (8 second timeout, server error, rate limit), the visitor still gets in, so the tools never look broken. Only a 400 "not a valid email" reply keeps them on the gate. A hidden `_honey` field filters bots. This is a soft gate: someone technical could skip it, which is fine for a free lead magnet.

## Backup and restore

The home view has a "Your saved work" box. **Download backup** saves every `opstk:v1:*` key (except the gate pass) to `operations-toolkit-backup-YYYY-MM-DD.json`. **Restore from backup** loads that file back, after a confirm, replacing what is saved in this browser. Same idea as the backup in the MPC Cash app.

## Run
```
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## Deploy

**Main copy: www.operationslaunchpad.com/tools/** (no DNS, no extra cost). The built Toolkit lives inside the main site repo at `operations-launchpad-site/public/tools/`. After changing anything here:

```
npm run sync-site
```

That builds and replaces `../operations-launchpad-site/public/tools/`. Then commit and push `operations-launchpad-site`; Railway redeploys it.

**Backup copy: GitHub Pages.** Every push to this repo's `main` also publishes to https://bradlytabor.github.io/operations-launchpad-toolkit/ through `.github/workflows/deploy.yml`. No custom domain is set there. (The `tools.operationslaunchpad.com` subdomain was dropped on 2026-12-12 because the DNS change was blocked by a Squarespace login problem.)
