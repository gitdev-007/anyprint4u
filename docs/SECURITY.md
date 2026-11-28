# Security Controls — `anyprint4u`

1. **HTTP Security Headers**: Express uses `helmet()` and disables `X-Powered-By`.
2. **Strict Origin CORS**: Only explicit origins listed in `FRONTEND_ORIGINS` are permitted. Wildcard `*` with credentials is forbidden.
3. **Rate Limiting**:
   - General `/api` traffic is capped at `120` requests / 15 minutes / IP.
   - `POST /api/enquiries` is capped at `15` submissions / 15 minutes / IP.
4. **Input Validation & Sanitization**: Zod strictly validates name, phone, optional email, service, optional positive integer quantity, message length, and source; strips ASCII control characters.
5. **SQL Injection Defense**: `apps/api/src/repositories/enquiry.repository.ts` uses `$1..$8` parameterized SQL queries exclusively.
6. **Payload Bounds**: `express.json({ limit: '32kb' })` prevents oversized JSON body exhaustion.
7. **Error Isolation**: Centralized `errorHandler` catches unexpected exceptions and returns opaque messages without exposing stack traces, credentials, or SQL strings.
8. **No Public Read Endpoint**: Customer enquiries are write-only from the public internet (`POST /api/enquiries`). Listing enquiries requires future authenticated admin endpoints.
9. **Secret Hygiene**: `.gitignore` blocks `.env` and `.env.*` (except `.env.example`). Frontend uses `VITE_API_URL` only.
