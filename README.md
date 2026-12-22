# Ameer Hamza — Agentic AI & Automation Engineer Portfolio

Production static Astro site deployed on Cloudflare Pages at **[https://ameeragents.pages.dev](https://ameeragents.pages.dev)**.

Machine-readable profile for AI agents and crawlers: [`/llms.txt`](https://ameeragents.pages.dev/llms.txt).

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

- **Primary (Cloudflare Pages):** Connected directly to `main` (`npm run build` → `dist`, Node `24`) serving `https://ameeragents.pages.dev` with automatic HTTPS and unlimited static bandwidth.
- **GitHub Actions mirror:** `.github/workflows/deploy.yml` also builds `dist/` on push to `main`.

## Custom Domain Notes

Currently live at `https://ameeragents.pages.dev`. Preferred future custom domain candidates (registrar availability unverified):

- **Primary:** `ameer.ai`
- **Secondary:** `ameeragents` / `ameeragents.com`
