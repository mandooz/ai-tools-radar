# AI Tools Radar

100% Free, Automated, SEO-First AI Tools & Open-Source Radar built with **Astro**, **Google Gemini API**, **GitHub Actions**, and **Cloudflare Pages**.

## Features
- **Zero Server Cost:** Static edge hosting on Cloudflare Pages + daily GitHub Actions cron.
- **100% Legal Data:** Pulls from official GitHub Search API & HuggingFace Hub API.
- **Unique Competitive Features:**
  - Objective **Project Health Score** (0–100) from real stars, forks, license, and commit recency.
  - **Open-Source Alternative** & cost-savings comparison on every tool page.
  - Copy-ready **Quick-Start Prompt / CLI Snippet**.
- **SEO & Google-Ready:** Automatic `@astrojs/sitemap`, `robots.txt`, canonical URLs, Schema.org JSON-LD (`SoftwareApplication`, `BreadcrumbList`, `WebSite`), and full E-E-A-T trust pages.
- **Ad Network Ready:** Centralized config in `src/config/ads.ts` + `public/ads.txt` for Adsterra, Monetag, and PropPushMe with zero layout shift (CLS).

## Quick Setup (5 Minutes)
1. Push this repository to GitHub (Public repo = unlimited free GitHub Actions minutes).
2. Add your free `GEMINI_API_KEY` from Google AI Studio in **GitHub Repo → Settings → Secrets and variables → Actions**.
3. Connect the GitHub repo to **Cloudflare Pages** (Build command: `npm run build`, Output directory: `dist`) and attach your domain on Cloudflare.
4. Update `SITE_URL` in `astro.config.mjs` and `public/robots.txt`, and paste your Adsterra / Monetag / PropPushMe codes in `src/config/ads.ts`.
