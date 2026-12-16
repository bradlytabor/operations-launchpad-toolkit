# Operations Toolkit (Free PayScale & TimeScale Toolkit)

Free, zero-login tools from the Operations Series. Everything a visitor types into the tools stays in their own browser (localStorage). The only data that leaves the browser is the optional email sign-up and anonymous GoatCounter page counts (once turned on).

Live URL: https://www.operationslaunchpad.com/tools/ (served by the main site on Railway)

## Tools
- **Pay Band & Tier Builder** (`#/bands`): market median, spread, and tiers give you a band and tier rates, with step-size and percentile checks plus a stacking pay sheet. Math from *Operations PayScale* ch. 2.
- **Tier Checklist Library** (`#/criteria`): editable, printable starter checklists for 7 roles (ch. 3).
- **Crew Pay Check** (`#/compa`): compa-ratio per person, underpaid/on-target/over buckets, cost to fix (ch. 2, 5).
- **Turnover Cost & Payroll Guardrail** (`#/turnover`) (ch. 6).
- **Time Zone Map** (`#/timescale`): the five zones, a "whose problem is it" sorter, and a printable wall one-pager (*Operations TimeScale* ch. 1).
- **Leader Self-Check** (`#/selfcheck`): five prompts per level, scored, with local history (TimeScale checklists).

The footer has one quiet link to the MPC 13-Week Cash Control System (`cash.operationslaunchpad.com`).

## Analytics (GoatCounter)

Free, privacy friendly, no cookies. Off until a site code is set.

1. Create a free account at https://www.goatcounter.com and pick a site code (for example `opslaunchpad`).
2. In `src/analytics.js`, change the one line `export const GOATCOUNTER_CODE = 'YOUR-GOATCOUNTER-CODE'` to your code.
3. Rebuild and deploy (see Deploy below). Stats are at `https://<code>.goatcounter.com`.

While the placeholder is in place, `count.js` is never loaded and no requests are sent. If an ad blocker stops GoatCounter, the tools keep working.

What gets counted:
- **Pageviews per tool:** `/tools/` (home), `/tools/bands`, `/tools/criteria`, `/tools/compa`, `/tools/turnover`, `/tools/timescale`, `/tools/selfcheck`. The github.io backup shows up as `/operations-launchpad-toolkit/...`.
- **Events:** `print-<tool>` (Print button or Ctrl+P, counted once per print) and `signup-toolkit-email` (sign-up form submitted).
- **Traffic sources:** GoatCounter's referrer report shows LinkedIn, Facebook, X and others automatically. To tag a link you post, add `utm_source`, for example `https://www.operationslaunchpad.com/tools/?utm_source=linkedin` or `...tools/?utm_source=facebook#/bands`.

## Email sign-up

The home view has an optional "Email me the toolkit" box (name optional, email required) below the tool cards. Each sign-up is sent two places at once, and either one succeeding counts as success:

1. **The lead list** on the cash site (`https://cash.operationslaunchpad.com/api/signup`, source `toolkit`). Brad reads it with the **OL Leads** desktop shortcut; see `Projects/Operations Launchpad/Leads/README.md`.
2. **An email alert** through FormSubmit, described below.

The FormSubmit part posts with `fetch` to FormSubmit (`https://formsubmit.co/ajax/2n0avbrj@mail.grokbot.com`), no account needed. Each sign-up arrives as an email with the subject "New toolkit sign-up: PayScale & TimeScale Toolkit" and includes the visitor's name, email, source (`utm_source` or referrer) and page URL. A hidden `_honey` field filters bots.

**One-time activation:** the very first submission makes FormSubmit send an activation email to that address. Click the link in it; after that, sign-ups are delivered. The box is hidden when printing, and the tools work the same whether or not anyone signs up.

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
