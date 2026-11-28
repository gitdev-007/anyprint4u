# Deployment Guide — Vercel, Render & Neon

Keep existing service and project names unchanged (`anyprint4u` on GitHub & Render, `anyprint4ufrontend` on Vercel, `anyprint4u` on Neon).

---

## 1. Database — Neon PostgreSQL
1. Use existing Neon project **`anyprint4u`** (branch `production`, DB `neondb`).
2. Copy the **Pooled Connection String** (from Neon Console -> Connection Details -> Pooled connection).
3. Run migration once from `apps/api` using that production `DATABASE_URL`:
   ```powershell
   cd apps\api
   npm run db:migrate
   ```

---

## 2. Backend — Render (`anyprint4u`)
Service URL: `https://anyprint4u.onrender.com`

Update Render Service Settings after pushing the reorganized repo:
- **Root Directory**: `apps/api`
- **Build Command**: `npm ci && npm run build`
- **Start Command**: `npm start`

Configure Render **Environment Variables**:
- `NODE_ENV=production`
- `DATABASE_URL=<YOUR_REAL_NEON_POOLED_CONNECTION_STRING>`
- `FRONTEND_ORIGINS=https://anyprint4ufrontend.vercel.app` *(comma-separate if you also bind a custom domain)*

Verify after deploy:
```text
GET https://anyprint4u.onrender.com/api/health
```

---

## 3. Frontend — Vercel (`anyprint4ufrontend`)
Update Vercel Project Settings after pushing the reorganized repo:
- **Root Directory**: `apps/web`
- **Framework Preset**: `Astro`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

Configure Vercel **Environment Variables**:
- `VITE_API_URL=https://anyprint4u.onrender.com`

> Never add `DATABASE_URL` or database secrets to Vercel or prefix any private key with `VITE_`.

Trigger a production redeploy in Vercel and test `/contact/` end-to-end against Render + Neon.
