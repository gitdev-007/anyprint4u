# Shree Computers & Printers — Full-Stack Platform (`anyprint4u`)

Production-ready monorepo for **Shree Computers & Printers** (Jaipur, Rajasthan, India) — covering commercial printing, graphic design, custom packaging, and corporate gifting.

- **Repository / Project Name**: `anyprint4u`
- **Customer-Facing Brand**: Shree Computers & Printers (Jaipur, Rajasthan)
- **Frontend**: Astro + TypeScript + React + Tailwind CSS (deployed to **Vercel**)
- **Backend**: Node.js + TypeScript + Express + PostgreSQL (`pg`) (deployed to **Render**)
- **Database**: **Neon PostgreSQL** (`anyprint4u` / branch `production` / database `neondb` / AWS Singapore)

---

## Directory Architecture

```text
anyprint4u/
├── .editorconfig
├── .gitignore
├── README.md
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE_SCHEMA.md
│   ├── DEPLOYMENT_GUIDE.md
│   ├── LOCAL_SETUP.md
│   ├── SECURITY.md
│   └── CONTENT_AND_ASSETS.md
└── apps/
    ├── web/                 # Independent Astro + React + Tailwind frontend
    │   ├── public/
    │   ├── src/
    │   │   ├── components/  # layout/, ui/, home/, services/, portfolio/, forms/
    │   │   ├── data/        # site.ts, services.ts, portfolio.ts
    │   │   ├── layouts/     # BaseLayout.astro (View Transitions + SEO)
    │   │   ├── lib/         # api.ts, seo.ts, constants.ts, formatters.ts
    │   │   ├── pages/       # Multi-page routes + sitemap.xml.ts
    │   │   ├── scripts/     # motion.ts, navigation.ts, interactions.ts
    │   │   └── styles/      # global.css
    │   ├── .env.example
    │   ├── astro.config.mjs
    │   ├── package.json
    │   ├── package-lock.json
    │   ├── tailwind.config.cjs
    │   └── tsconfig.json
    └── api/                 # Independent Node.js + TypeScript + Express backend
        ├── src/
        │   ├── config/      # env.ts, database.ts, cors.ts
        │   ├── controllers/ # enquiry.controller.ts
        │   ├── db/          # migrate.ts + migrations/001_create_enquiries.sql
        │   ├── middleware/  # error-handler.ts, not-found.ts, rate-limiter.ts
        │   ├── repositories/# enquiry.repository.ts
        │   ├── routes/      # index.ts, health.routes.ts, enquiry.routes.ts
        │   ├── services/    # enquiry.service.ts
        │   ├── utils/       # logger.ts
        │   ├── validators/  # enquiry.schema.ts
        │   ├── app.ts
        │   └── server.ts
        ├── tests/           # health.test.ts, enquiry.test.ts
        ├── .env.example
        ├── package.json
        ├── package-lock.json
        └── tsconfig.json
```

---

## Quick Start (Windows 11 & VS Code — Two Terminals)

### Requirements
- **Node.js**: 20.10+ (LTS / 22+ / 24+)
- **npm**: 10+
- **Neon PostgreSQL**: Pooled connection string for `DATABASE_URL`

### Terminal 1 — Backend (`apps/api`)
```powershell
cd apps\api
copy .env.example .env
# Edit apps\api\.env and insert your real Neon DATABASE_URL
npm install
npm run db:migrate
npm run dev
```
- Local API URL: `http://localhost:4000`
- Health Check: `http://localhost:4000/api/health`

### Terminal 2 — Frontend (`apps/web`)
```powershell
cd apps\web
copy .env.example .env
# Confirm VITE_API_URL=http://localhost:4000
npm install
npm run dev
```
- Local Website URL: `http://localhost:4321`

---

## Scripts Reference

| App | Command | Purpose |
| :--- | :--- | :--- |
| `apps/web` | `npm run dev` | Start Astro dev server on port `4321` |
| `apps/web` | `npm run check` | Run Astro & TypeScript diagnostics |
| `apps/web` | `npm run build` | Build static site to `apps/web/dist/` |
| `apps/web` | `npm run preview` | Preview built static site locally |
| `apps/api` | `npm run dev` | Run Express dev server (`tsx watch`) |
| `apps/api` | `npm run typecheck` | Run strict TypeScript check |
| `apps/api` | `npm run build` | Compile TypeScript to `apps/api/dist/` |
| `apps/api` | `npm start` | Start compiled server (`node dist/server.js`) |
| `apps/api` | `npm test` | Run backend automated test suite |
| `apps/api` | `npm run db:migrate` | Apply idempotent SQL migrations to Neon |

---

## Documentation Index

- [Architecture Overview](./docs/ARCHITECTURE.md)
- [API Documentation](./docs/API_DOCUMENTATION.md)
- [Database Schema & Migrations](./docs/DATABASE_SCHEMA.md)
- [Local Setup (Windows 11 & VS Code)](./docs/LOCAL_SETUP.md)
- [Production Deployment Guide (Vercel + Render + Neon)](./docs/DEPLOYMENT_GUIDE.md)
- [Security Architecture](./docs/SECURITY.md)
- [Content & Asset Replacement Guide](./docs/CONTENT_AND_ASSETS.md)
