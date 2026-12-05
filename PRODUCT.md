# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML5, CSS3, and Vanilla JavaScript (ES6+) with inline SVG and zero bundler, deployed to GitHub Pages (per README.md, GEMINI.md, and DEPLOYMENT.md).

## Users

Primary user: an individual tracking personal monthly spending and staying on budget across desktop and mobile browsers.

## Product Purpose

Monthly Expense Tracker helps an individual log expenses quickly, track monthly category budgets, stay ahead of recurring bills, and review monthly spending summaries. Success means knowing where money went and how much remains in each category without friction or account setup overhead.

## Positioning

A frictionless, account-free, local-only personal expense tracker centered on fast manual entry, recurring bills, and monthly category budgets—giving the user full data ownership via browser persistence and CSV/JSON export with zero login or cloud lock-in.

## Operating Context

- Used continuously throughout the month on desktop and mobile web browsers: quick ad-hoc expense logging after purchases, checking remaining category budgets, tracking recurring monthly bills, and performing end-of-month reviews and data exports.
- All user data persists locally in the browser with no server or account dependency; users can export their data as CSV or JSON for backup or external analysis.

## Capabilities and Constraints

- **Confirmed core capabilities:**
  - Fast manual expense entry
  - Monthly category budgets
  - Recurring bills tracking
  - Monthly spending summaries
  - Local-only browser persistence (no login or backend required)
  - CSV and JSON data export
- **Confirmed technical constraints:**
  - Runs as a web application in both desktop and mobile browsers
  - Must function without user accounts, authentication, or a backend database
- **Explicitly undecided product facts:**
  - Final product/brand name (working title: `Monthly Expense Tracker`)
  - Default currency and whether multi-currency support is needed
  - Hosting/deployment target (e.g., GitHub Pages, Netlify, Cloudflare Pages, Vercel)
  - Specific accessibility compliance standard beyond general web usability

## Evidence on Hand

- Greenfield workspace (`c:\Monthly-Expense-Tracker`) with no existing source code, live UI, real user data, testimonials, benchmarks, or brand assets.
- Future work must not fabricate customer quotes, usage metrics, press mentions, or third-party proof.

## Product Principles

1. **Seconds-to-log entry:** Recording a manual expense must require minimal steps and friction on both desktop and mobile browsers.
2. **Monthly clarity over accounting complexity:** Center every workflow around the monthly cycle—category budgets, recurring bills, and monthly summaries—rather than full double-entry bookkeeping.
3. **Local-first ownership:** Never gate core use behind sign-up or cloud sync; keep data local in the browser and always exportable via CSV/JSON.
4. **Desktop and mobile parity:** Quick entry, budget checks, and monthly review must work reliably on both phone and desktop viewports.
