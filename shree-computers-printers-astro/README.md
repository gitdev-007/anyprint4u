# Shree Computers & Printers — Astro website

A redesigned, multi-page website for Shree Computers & Printers, Jaipur. This version uses **Astro + TypeScript + React + Tailwind CSS** and replaces the previous noisy CSS mockup artwork with a calmer editorial layout, photographic product panels, clearer whitespace and more restrained typography.

## What's improved

- Dedicated pages for Home, Work, Services, Corporate Gifting, Studio and Contact.
- Five separate service detail pages: Visiting Cards, Flyers & Brochures, Corporate Gifting, Packaging & Labels, and Custom Print & Stationery.
- Smooth page-to-page transitions using Astro's `ClientRouter` / View Transitions.
- Scroll reveal animations with staggered entrances.
- Refined hover and press feedback on links, buttons, portfolio images and service rows.
- Responsive navigation with a mobile menu.
- Interactive portfolio filters.
- Contact form UI that can post to the Node/Express backend.
- Reduced-motion support for users who prefer less animation.

## Quick visual preview

Open `preview/index.html` in a browser to click through the static multi-page preview without installing packages. The files in `preview/` are for visual review; the editable application source is in `src/`.

## Requirements

- Node.js 20.3+ recommended.
- npm.

## Run locally

1. Extract this ZIP.
2. Open the `shree-computers-printers-astro` folder in VS Code.
3. Open the VS Code terminal in that folder.
4. Run:

```bash
npm install
npm run dev
```

5. Open the Local URL shown by the terminal (normally `http://localhost:4321`).

## Build and test production output

```bash
npm run build
npm run preview
```

Astro writes the static website into `dist/`.

## Vercel deployment

This project is Astro, not a Vite SPA project. Import the repository/folder in Vercel and use:

- Framework Preset: `Astro` (or allow Vercel to detect it)
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install` (default is fine)
- Root Directory: the folder containing this `package.json`

Static Astro sites can deploy to Vercel without a server adapter.

## Backend connection

The frontend reads the public backend base URL from `VITE_API_URL` and sends enquiries to:

```text
POST /api/enquiries
```

Add this variable in Vercel → Project → Settings → Environment Variables:

```text
VITE_API_URL=https://your-render-service.onrender.com
```

The Render backend must implement `POST /api/enquiries` and allow the deployed Vercel domain through CORS. The form shows an error message if the endpoint is not configured or the API request fails. The exact request schema is in `src/components/ContactForm.tsx`.

**Security:** Never put Neon `DATABASE_URL`, database passwords, private API keys or other server secrets in Vercel variables prefixed with `VITE_`. Store `DATABASE_URL` only in Render's backend Environment settings.

## Replace the photos and business details

- Sample photo URLs are in `src/data.ts` and the page files. Replace them with the shop's real project photos before launch.
- Portfolio cards are currently labelled as visual showcase/reference images. Do not present these as completed client work until replaced with actual work.
- Add verified phone, WhatsApp, email, physical address, opening hours and social links once confirmed.

## Motion and accessibility

- Page transitions: `src/layouts/BaseLayout.astro` and `src/styles/global.css`.
- Scroll reveals / mobile menu: `src/scripts/site.ts`.
- Hover, press and responsive styling: `src/styles/global.css`.
- Reduced motion: `prefers-reduced-motion` rule in the global stylesheet.

The linked reference Framer site could not be loaded by the inspection environment, so a true frame-by-frame screen recording comparison was not possible in this session. I reviewed the previous website ZIP source (HTML, CSS and JavaScript) and rebuilt the visual system and interactions based on the chosen direction and the feedback in this conversation. This is an original implementation, not a pixel-perfect copy. A screen recording of the reference can be used to tune exact movement timings and section details further.
