# CreditBridge — Make Every Transaction Count

**Live demo:** https://credit-bridge-alpha.vercel.app/

CreditBridge helps newer sole proprietors, microbusinesses, and first-time
borrowers turn permissioned transactions — or clearly-labelled sample data —
into an organized, explainable picture of cash flow.

It targets the documentation gap: thin credit histories can obscure capable
owners' financial activity. It does **not** make lending decisions, bypass
lender review, or claim to be a credit score.

> **This educational indicator is not a credit score, credit decision, loan
> approval, or guarantee of access to credit.**

Status: **concept / prototype** for a hackathon demo. All businesses,
transactions, and figures on the site are fictional demo data.

## What is on the site

1. **Hero** — Three.js 3D suspension bridge: amber transaction particles
   travel across the bridge and settle into a floating glass dashboard.
   Mouse parallax; respects `prefers-reduced-motion`.
2. **The Gap** — thin borrowing record, first-time borrowers, scattered records.
3. **Why Current Paths Miss Context** — thin credit files, raw transactions,
   manual records, alternative data.
4. **How It Works** — clickable 5-step journey: Consent → Activity →
   Categorize → Explain → User-controlled summary.
5. **Interactive Demo Dashboard** — 48 fictional transactions (Sep–Nov 2026)
   for a fictional sole proprietor, labelled **DEMO DATA** throughout.
   Snapshot cards, inflow/outflow bars, net trend line, category donut,
   editable categories (amber "Review" tags on uncertain labels), search /
   filter, 1-month / 3-month selector, in-browser CSV upload with template,
   JSON summary export. Every total is calculated live from the table.
6. **Explain the Indicator** — four explainable components (income
   consistency, expense visibility, cash-flow trend, data completeness),
   each with its formula and underlying transactions.
7. **Trust, Safety & Fairness** — consent and control, incomplete records,
   categories and seasonality, fairness, security and compliance.
8. **Roadmap & Partners** — hypotheses to test; partner pathways
   (community lenders, small-business support groups, bookkeeping platforms,
   financial education nonprofits).
9. **Closing CTA / Join the waitlist** — prototype waitlist, in-session only:
   nothing is sent or stored.

## Demo totals to expect

Load the sample data and the dashboard should show exactly:

| Period | Inflows | Outflows | Net |
| --- | --- | --- | --- |
| 3 months (Sep–Nov 2026) | ₹2,62,350 | ₹1,88,600 | +₹73,750 |
| Nov 2026 only (1-month view) | ₹98,200 | ₹64,850 | +₹33,350 |

Indicator components: **74 / 95 / 80 / 69**, illustrative average **80/100**,
capped for short history (3 months).

Search `rent` in the transaction table: exactly **3 rows**. Correcting
"Cash deposit" from Other to Sales moves the donut's Sales slice from
₹2,51,050 to ₹2,57,150.

## Project structure

```
creditbridge-local/
├── index.html          # Page, sections 1–9 in order, with section comments
├── css/
│   └── style.css       # All styles
├── js/
│   ├── data.js         # 48 fictional demo transactions (Sep–Nov 2026)
│   ├── dashboard.js    # Snapshot cards, charts, table, CSV, JSON export
│   ├── hero3d.js       # Three.js bridge scene (THREE from CDN, not inlined)
│   └── main.js         # Stepper, nav, reveal, waitlist (in-session only)
├── README.md
└── .gitignore
```

## Run locally

```bash
cd creditbridge-local
python3 -m http.server 8000
# open http://localhost:8000/
```

No build step, no dependencies to install. Three.js loads from CDN
(`cdnjs.cloudflare.com`, three@0.152.2); Google Fonts (Inter) also loads
from CDN. Everything else is local. If the CDN is unreachable, the hero
falls back to its CSS gradient and the dashboard still works.

## Push to GitHub (once you have a repo URL)

```bash
cd creditbridge-local
git remote add origin <YOUR-REPO-URL>
git branch -M main
git push -u origin main
```

The repo already has one local commit (`Initial commit: CreditBridge local
project`). No remote is configured yet — nothing has been pushed.

## Placeholders — do not invent

Traction, revenue, team, market size, funding, pilot partner, target cohort,
data source, success measure, waitlist size, and launch date are all
**[TBD]** in the site. Do not replace them with invented figures.
