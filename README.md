# Ameer Hamza — Agentic AI & Automation Engineer Portfolio

Production static Astro site deployed to GitHub Pages at **[https://ameer-agent-dev.github.io](https://ameer-agent-dev.github.io)**.

Machine-readable profile for AI agents and crawlers: [`/llms.txt`](https://ameer-agent-dev.github.io/llms.txt).

## Stack

- **Framework:** Astro `7.5.2` (static output + Content Layer API with Zod validation)
- **Styling:** Tailwind CSS `4.3.5` (`@tailwindcss/vite@4.3.5`) + Slate & Teal custom properties
- **Images:** Sharp (`<Picture formats={['avif', 'webp']}>`) for dual theme-synced cutouts and `16:10` project visuals
- **SEO & Discovery:** `@astrojs/sitemap`, OpenGraph + Twitter card (`public/og-card.png`), `Person` + `WebSite` JSON-LD, `/llms.txt`, `robots.txt`, and branded `404.astro`
- **Verification:** Deterministic Python static audit (`scripts/audit_portfolio.py`) + Playwright E2E suite (`tests/e2e.spec.ts`)

## Local Commands

```bash
npm install
npm run dev
npm run build
python scripts/audit_portfolio.py dist/index.html
npx playwright test
```

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, builds `dist/` with Astro, and deploys directly to GitHub Pages via `actions/upload-pages-artifact` and `actions/deploy-pages` (`public/.nojekyll` keeps `/_astro/` assets intact).

## Custom Domain Notes

Currently deployed at `https://ameer-agent-dev.github.io`. Preferred future custom domain candidates (registrar availability unverified):

- **Primary:** `ameer.ai`
- **Secondary:** `ameeragents` / `ameeragents.com`
