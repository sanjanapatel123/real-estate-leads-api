# Real Estate Leads API

A REST API for managing real estate leads, built with Express, TypeScript, and Supabase PostgreSQL.

**Live API:** https://real-estate-leads-api.vercel.app

## 1. Local Setup

Requirements: Node.js, npm, and a Supabase PostgreSQL database.

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd real-estate-leads-api
npm install
```

Create `.env`:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=your_postgresql_connection_string
API_KEY=your_api_key
```

Run the SQL files in `supabase/migrations/` in order using Supabase SQL Editor.

Start the server:

```bash
npm run dev
```

Build and run tests:

```bash
npm run build
npm test
```

## 2. Authentication

All `/api/*` endpoints require this header:

```http
x-api-key: YOUR_API_KEY
```

`/health` is public.

## 3. API Endpoints

Base URL: `https://real-estate-leads-api.vercel.app`

### Health Check

`GET /health`

Response (`200`):

```json
{
  "success": true,
  "message": "Leads API is running"
}
```

### Create Lead

`POST /api/leads`

Request:

```json
{
  "name": "John Smith",
  "phone": "+14165550123",
  "email": "john@example.com",
  "source": "website",
  "budget": 750000,
  "looking_for": "3-bed detached in Brampton"
}
```

Response (`201`):

```json
{
  "success": true,
  "message": "Lead created successfully",
  "data": {
    "id": "LEAD_UUID",
    "name": "John Smith",
    "phone": "+14165550123",
    "source": "website",
    "status": "new"
  }
}
```

### List Leads

`GET /api/leads?page=1&limit=10&status=new&source=website`

Response (`200`):

```json
{
  "success": true,
  "message": "Leads fetched successfully",
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0,
    "hasNextPage": false,
    "hasPrevPage": false
  }
}
```

Supports filtering by `status` and `source`, searching by name/phone/email, and sorting by `created_at`, `updated_at`, or `name`. Page size is limited to 100.

### Get Lead by ID

`GET /api/leads/:id`

Example: `GET /api/leads/LEAD_UUID`

Response (`200`):

```json
{
  "success": true,
  "message": "Lead fetched successfully",
  "data": {
    "id": "LEAD_UUID",
    "name": "John Smith",
    "status": "new",
    "notes": []
  }
}
```

### Update Lead / Add Note

`PATCH /api/leads/:id`

Request:

```json
{
  "status": "contacted",
  "note": "Discussed property requirements."
}
```

Response (`200`):

```json
{
  "success": true,
  "message": "Lead updated successfully",
  "data": {
    "id": "LEAD_UUID",
    "status": "contacted"
  }
}
```

*Response examples are shortened to show the relevant fields.*

## 4. Assumptions and Decisions

- **Duplicates:** A lead is a duplicate when normalized phone and case-insensitive trimmed name both match. Returns `409 Conflict`. Same phone with a different name is allowed.
- **Phone numbers:** Only valid Canadian numbers are accepted and stored in E.164 format.
- **Status changes:** `new → contacted/closed_lost`, `contacted → qualified/closed_lost`, `qualified → closed_won/closed_lost`. Closed statuses are terminal.
- **Errors:** `400` validation/invalid transition, `401` missing or invalid API key, `404` missing lead, `409` duplicate, `500` unexpected server error.
- **Pagination:** Default page 1 and limit 10; maximum limit 100. Results are sorted by creation date descending by default.
- **Notes:** Stored separately in `lead_notes` so each lead can have multiple notes.

## 5. Testing

Run `npm test`. Automated tests cover health, authentication, validation, creation, listing, pagination, retrieval, updates, invalid transitions, and duplicate handling.

## 6. AI Usage and Trade-offs

AI tools helped with project structure, implementation guidance, debugging, test cases, and documentation. One incorrect initial deployment assumption was that the direct Supabase database connection would work from Vercel. Production logs showed a database connection issue; switching to the Supabase Session Pooler resolved it. Suggestions were reviewed and tested before use.

With more time, I would add rate limiting, structured logging, Swagger documentation, CI/CD, and integration tests against a dedicated test database. A frontend and advanced API key management were outside the current scope.

