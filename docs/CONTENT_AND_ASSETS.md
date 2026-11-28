# Content & Assets Guide — Shree Computers & Printers

## Placeholder Content Policy
This codebase intentionally avoids inventing unverified phone numbers, email addresses, customer reviews, fake statistics, or false portfolio claims.

## Items to Update Before Production Launch
1. **Verified Shop Contact Details**:
   - Update [`apps/web/src/pages/contact/index.astro`](../apps/web/src/pages/contact/index.astro) and [`apps/web/src/components/layout/Footer.astro`](../apps/web/src/components/layout/Footer.astro) once the confirmed Jaipur street address, phone, WhatsApp, and email are finalized.
2. **Authentic Print & Gifting Photography**:
   - Currently, [`apps/web/src/data/services.ts`](../apps/web/src/data/services.ts), [`apps/web/src/data/portfolio.ts`](../apps/web/src/data/portfolio.ts), and hero sections reference illustrative Unsplash images labeled as visual showcase references.
   - Save real studio/product images inside `apps/web/public/images/` (e.g., `visiting-cards/`, `packaging/`, `gifting/`, `portfolio/`) and replace the image URLs in `data/services.ts` and `data/portfolio.ts` with local `/images/...` paths.
3. **Production Site URL**:
   - Confirm `site` in `apps/web/astro.config.mjs` and `apps/web/public/robots.txt` match the final live Vercel or custom domain.
