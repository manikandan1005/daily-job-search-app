# Jobs & Health API (`/api/v1`)

## Endpoints

### 1. Health Check
- **Method & URL:** `GET /api/v1/health`
- **Response (`200`):**
```json
{
  "status": true,
  "message": "Ready",
  "data": { "healthy": true }
}
```

### 2. List Jobs
- **Method & URL:** `GET /api/v1/jobs`
- **Query Params:**
  - `page` (integer, default `1`, min `1`)
  - `limit` (integer, default `20`, min `1`, max `100`)
  - `search` (optional string)
  - `type` (optional string)
  - `company`, `location`, `qualification`, `mode` (optional text)
  - `batch` (four digits), `exclude` (job UUID)
- **Response (`200`):**
```json
{
  "status": true,
  "message": "Jobs fetched successfully",
  "data": {
    "items": [
      {
        "id": "uuid",
        "title": "Software Engineer",
        "banner": "https://...",
        "description": "...",
        "author": "Admin",
        "date": "2026-11-30T00:00:00.000Z",
        "categories": ["Fresher"],
        "location": ["Remote"],
        "jobType": ["Full-time"]
      }
    ],
    "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
  }
}
```

### 3. Staff publishing

Use /admin with a private ADMIN_KEY generated from 32 random bytes. Set a separate production secret and use HTTPS. Sessions expire after eight hours. Rotating the key invalidates sessions.

GET /api/v1/admin?page=1 lists 30 staff records per page. Same-origin JSON POST /api/v1/admin accepts login, logout, catalog, save and hide operations. Public POST /api/v1/jobs is disabled.

Published listings remain visible through the deadline in India. Records without a status are legacy public listings. Saving as draft unpublishes immediately. Company and category lists are reusable suggestions. Changing suggestions leaves existing articles intact.

Optional WHATSAPP_CHANNEL_URL and TELEGRAM_CHANNEL_URL enable footer links. Use official whatsapp.com and t.me URLs.

### 4. Get Job Details
- **Method & URL:** `GET /api/v1/jobs/[id]`
- **Params:** `id` (UUID `publicId`)
- **Response (`200`):**
```json
{
  "status": true,
  "message": "Job details fetched successfully",
  "data": {
    "id": "uuid",
    "created_date": "2026-11-30T00:00:00.000Z",
    "job_detail": { }
  }
}
```
- **Errors:** `400 VALIDATION_ERROR`, `404 JOB_NOT_FOUND`, `500 INTERNAL_ERROR`

