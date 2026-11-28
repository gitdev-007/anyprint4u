# API Documentation (`apps/api`)

- **Local Base URL**: `http://localhost:4000`
- **Production Base URL**: `https://anyprint4u.onrender.com`
- **Content-Type**: `application/json` (32 KB max request body)

---

## 1. Health Check
`GET /api/health`

Checks HTTP readiness and verifies Neon PostgreSQL connectivity (`SELECT 1`).

### Healthy Response (`200 OK`)
```json
{
  "success": true,
  "service": "shree-computers-printers-api",
  "status": "ok",
  "database": "connected",
  "timestamp": "2026-11-28T15:45:00.000Z"
}
```

### Degraded Response (`503 Service Unavailable`)
```json
{
  "success": false,
  "service": "shree-computers-printers-api",
  "status": "degraded",
  "database": "unavailable",
  "timestamp": "2026-11-28T15:45:00.000Z"
}
```

---

## 2. Submit Customer Enquiry
`POST /api/enquiries`

Validates visitor input via Zod, saves a new row in Neon PostgreSQL (`enquiries`), and returns a generated UUID.
**Rate limit**: 15 submissions per 15 minutes per IP (`HTTP 429` if exceeded).

### Request Body
```json
{
  "name": "Customer Name",
  "phone": "+91 98290 12345",
  "email": "customer@example.com",
  "service": "Visiting Cards",
  "quantity": 500,
  "message": "I need matte visiting cards with spot finish.",
  "source": "Shree Computers & Printers Website"
}
```

| Field | Required | Rules |
| :--- | :--- | :--- |
| `name` | Yes | 2–120 characters |
| `phone` | Yes | Valid phone format, 7–15 digits |
| `email` | No | Optional valid email up to 160 characters |
| `service` | Yes | 2–120 characters |
| `quantity` | No | Optional positive integer (`1` to `10,000,000`) |
| `message` | Yes | 5–2000 characters |
| `source` | No | Optional up to 120 characters |

### Success Response (`201 Created`)
```json
{
  "success": true,
  "message": "Your enquiry has been submitted successfully.",
  "data": {
    "id": "b1f4c76e-9c0c-4a4c-a552-24b53447db9e"
  }
}
```

### Validation Error (`400 Bad Request`)
```json
{
  "success": false,
  "message": "Please provide a valid phone number."
}
```

### CORS Rejection (`403 Forbidden`)
Returned when an unrecognized browser `Origin` sends requests not listed in `FRONTEND_ORIGINS`.

> Note: Public `GET /api/enquiries` listing endpoints are intentionally omitted until admin authentication and authorization are added.
