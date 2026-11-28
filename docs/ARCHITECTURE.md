# Architecture Specification — `anyprint4u`

## 1. Repository Strategy
`anyprint4u` houses two completely independent applications within a single Git repository:
1. **`apps/web`** — Static-first Astro website with selective React islands (`ContactForm.tsx`, `WorkFilterGrid.tsx`), View Transitions (`ClientRouter`), and Tailwind CSS.
2. **`apps/api`** — Modular Node.js + Express + TypeScript REST API backed by Neon PostgreSQL via `pg`.

There is **no shared build lockfile or root workspace runtime dependency** between frontend and backend so that:
- Vercel builds only `apps/web` (`npm run build` -> `dist/`).
- Render builds only `apps/api` (`npm ci && npm run build` -> `node dist/server.js`).

## 2. Frontend Architecture (`apps/web`)
- **Static Editorial Shell**: Pages use Astro `.astro` templates so navigation, layout, service pages, and content ship zero unnecessary JavaScript.
- **Interactive Islands**: Only genuine stateful UI (`ContactForm.tsx`, `WorkFilterGrid.tsx`) hydrates via React `client:load`.
- **View Transitions & Motion**:
  - `BaseLayout.astro` enables Astro's `<ClientRouter fallback="animate" />`.
  - `src/scripts/motion.ts` manages `IntersectionObserver` reveals (`[data-reveal]`) and tears down observers on `astro:before-swap`.
  - `src/scripts/navigation.ts` binds mobile drawer controls idempotently and clears body scroll locks before navigation.
  - `src/scripts/interactions.ts` handles smooth scrolling and the back-to-top button.
  - All animations disable smoothly under `@media (prefers-reduced-motion: reduce)`.
- **Centralized API Client**: `src/lib/api.ts` resolves `VITE_API_URL`, handles `AbortController` timeouts, and normalizes API error/success responses.

## 3. Backend Architecture (`apps/api`)
Layered separation of concerns:
- **`config/`**: Zod environment validation (`env.ts`), centralized Neon connection pool (`database.ts`), and strict origin CORS policy (`cors.ts`).
- **`routes/`**: Versionless `/api/health` and `/api/enquiries` Express routers.
- **`controllers/`**: HTTP request/response handling and Zod input validation.
- **`services/`**: UUID generation and orchestration.
- **`repositories/`**: Parameterized PostgreSQL queries (`$1..$8`).
- **`validators/`**: Zod request validation and sanitization.
- **`middleware/`**: `helmet`, `express-rate-limit`, `notFoundHandler`, `errorHandler`.
- **`db/`**: Idempotent SQL migrations tracked via `schema_migrations`.
