# Operations Toolkit (Free PayScale & TimeScale Toolkit)

Free, zero-login, zero-backend tools from the Operations Series. Everything a visitor types stays in their own browser (localStorage).

Target URL: `tools.operationslaunchpad.com`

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

## Deploy (free static hosting)
Cloudflare Pages or Vercel: build command `npm run build`, output directory `dist`, no environment variables. Add the custom domain `tools.operationslaunchpad.com` in the host's dashboard, then add the CNAME it gives you at the DNS provider.
