# Jobs & Health API (`/api/v1`)

## Endpoints

### 1. Health Check
- **Method & URL:** `GET /api/v1/health`
- **Response (`200`):**
```json
{
  "status": true,
  "message": "Server start",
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

### 3. Create Job
- **Method & URL:** `POST /api/v1/jobs`
- **Body:** `JobDetail` JSON payload (validated by `createJobSchema`)
- **Response (`201`):**
```json
{
  "status": true,
  "message": "Job created successfully",
  "data": {
    "id": "uuid",
    "created_date": "2026-11-30T00:00:00.000Z",
    "job_detail": { }
  }
}
```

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

