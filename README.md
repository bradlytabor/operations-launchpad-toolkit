# Operations Toolkit (Free PayScale & TimeScale Toolkit)

Free, zero-login, zero-backend tools from the Operations Series. Everything a visitor types stays in their own browser (localStorage).

Live URL: https://www.operationslaunchpad.com/tools/ (served by the main site on Railway)

## Tools
- **Pay Band & Tier Builder** (`#/bands`): market median, spread, and tiers give you a band and tier rates, with step-size and percentile checks plus a stacking pay sheet. Math from *Operations PayScale* ch. 2.
- **Tier Checklist Library** (`#/criteria`): editable, printable starter checklists for 7 roles (ch. 3).
- **Crew Pay Check** (`#/compa`): compa-ratio per person, underpaid/on-target/over buckets, cost to fix (ch. 2, 5).
- **Turnover Cost & Payroll Guardrail** (`#/turnover`) (ch. 6).
- **Time Zone Map** (`#/timescale`): the five zones, a "whose problem is it" sorter, and a printable wall one-pager (*Operations TimeScale* ch. 1).
- **Leader Self-Check** (`#/selfcheck`): five prompts per level, scored, with local history (TimeScale checklists).

The footer has one quiet link to the MPC 13-Week Cash Control System (`cash.operationslaunchpad.com`).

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
