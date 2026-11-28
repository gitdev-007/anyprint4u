# Database Schema & Migrations — Neon PostgreSQL

- **Provider**: Neon PostgreSQL
- **Project**: `anyprint4u` (`production` branch / database `neondb` / AWS Asia Pacific 1 - Singapore)
- **Driver**: Node.js `pg` (`Pool` with SSL enabled automatically for Neon / production)

---

## Tables

### `schema_migrations`
Tracks executed SQL scripts so repeated runs of `npm run db:migrate` never re-execute or alter existing tables.

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` |
| `filename` | `TEXT` | `UNIQUE NOT NULL` |
| `executed_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |

### `enquiries` (`001_create_enquiries.sql`)
Stores print, packaging, design, and corporate gifting enquiries submitted via the website.

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` |
| `name` | `TEXT` | `NOT NULL CHECK (char_length(trim(name)) >= 2)` |
| `phone` | `TEXT` | `NOT NULL CHECK (char_length(trim(phone)) >= 7)` |
| `email` | `TEXT` | `NULL` |
| `service` | `TEXT` | `NOT NULL CHECK (char_length(trim(service)) >= 2)` |
| `quantity` | `INTEGER` | `NULL CHECK (quantity IS NULL OR quantity > 0)` |
| `message` | `TEXT` | `NOT NULL CHECK (char_length(trim(message)) >= 5)` |
| `source` | `TEXT` | `NULL` |
| `status` | `TEXT` | `NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'closed'))` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |

### Indexes
- `idx_enquiries_created_at` on `enquiries (created_at DESC)`
- `idx_enquiries_status` on `enquiries (status)`
- `idx_enquiries_phone` on `enquiries (phone)`

---

## Running Migrations Safely
```powershell
cd apps\api
npm run db:migrate
```
To verify connectivity without exposing secrets:
```powershell
curl http://localhost:4000/api/health
```
Look for `"database": "connected"` with HTTP `200`.
