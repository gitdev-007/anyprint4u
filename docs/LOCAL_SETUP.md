# Local Setup Guide (Windows 11 & VS Code)

## Prerequisites
1. Install **Node.js 20+** (LTS or newer; verified on Node v24.12 / npm 11.6).
2. Open the **`anyprint4u`** folder in **VS Code**.
3. Obtain your Neon pooled connection string (`DATABASE_URL`) from the Neon Console (`anyprint4u` -> `neondb`).

---

## Step 1: Configure & Start the Backend (`apps/api`)
Open VS Code Terminal 1:
```powershell
cd apps\api
copy .env.example .env
```
Open `apps\api\.env` and fill in your real `DATABASE_URL`:
```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
FRONTEND_ORIGINS=http://localhost:4321
```
Run installation, migration, and dev server:
```powershell
npm install
npm run db:migrate
npm run dev
```
Verify health endpoint in a browser or PowerShell:
```powershell
Invoke-RestMethod http://localhost:4000/api/health
```

---

## Step 2: Configure & Start the Frontend (`apps/web`)
Open VS Code Terminal 2:
```powershell
cd apps\web
copy .env.example .env
```
Verify `apps\web\.env`:
```env
VITE_API_URL=http://localhost:4000
```
Install and start Astro:
```powershell
npm install
npm run dev
```
Open **`http://localhost:4321`** in your browser.

---

## Troubleshooting
- **CORS 403 error on form submit**: Verify `FRONTEND_ORIGINS=http://localhost:4321` in `apps\api\.env` matches the exact browser origin URL (without a trailing slash).
- **Enquiry form says `VITE_API_URL` is not configured**: Restart `npm run dev` in `apps\web` after creating `apps\web\.env`.
- **Database connection fails**: Ensure you used Neon's **pooled** connection string ending with `?sslmode=require` and your Neon project is active.
