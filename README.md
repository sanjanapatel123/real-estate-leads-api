# Real Estate Leads API

A RESTful API for managing real estate leads, built with Node.js, Express, TypeScript, and Supabase PostgreSQL.

## Live API

**Base URL:**  
https://real-estate-leads-api.vercel.app

**Health Check:**  
`GET /health`

## Features

- API key authentication using `x-api-key`
- Create, retrieve, list, and update leads
- Canadian phone number validation and E.164 normalization
- Duplicate lead detection
- Lead status management with transition validation
- Add notes to leads
- Filtering by status and source
- Search by name, phone, and email
- Pagination and sorting
- PostgreSQL database with SQL migrations
- Input validation using Zod
- Automated tests using Vitest and Supertest
- Production deployment on Vercel

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express 5 | REST API |
| TypeScript | Type safety |
| PostgreSQL | Database |
| Supabase | Hosted PostgreSQL |
| `pg` | PostgreSQL client |
| Zod | Request validation |
| libphonenumber-js | Canadian phone validation |
| Helmet | HTTP security headers |
| Vitest | Automated testing |
| Supertest | API testing |
| Vercel | Deployment |

## Project Structure

```text
real-estate-leads-api/
├── src/
│   ├── config/
│   ├── constants/
│   ├── controllers/
│   ├── middlewares/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── types/
│   ├── utils/
│   ├── validators/
│   ├── app.ts
│   └── server.ts
├── supabase/
│   └── migrations/
│       ├── 001_create_leads.sql
│       └── 002_prevent_duplicate_leads.sql
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Supabase account
- PostgreSQL database

### 1. Clone the repository

```bash
git clone YOUR_PUBLIC_GITHUB_REPOSITORY_URL
cd real-estate-leads-api
```

Replace the repository URL with your actual public GitHub repository URL.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=your_supabase_postgresql_connection_string
API_KEY=your_generated_api_key
```

Never commit `.env` or expose your database password and API key.

### 4. Run database migrations

Execute the SQL migration files in order using the Supabase SQL Editor:

1. `001_create_leads.sql`
2. `002_prevent_duplicate_leads.sql`

These migrations create the leads table, lead notes table, enums, indexes, and duplicate prevention constraint.

### 5. Start the development server

```bash
npm run dev
```

API runs at:

```text
http://localhost:5000
```

### 6. Build the project

```bash
npm run build
```

### 7. Run tests

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

## Authentication

All `/api/*` endpoints require an API key.

Include the following header in every API request:

```http
x-api-key: YOUR_API_KEY
```

The `/health` endpoint is public and does not require authentication.

Missing or invalid API keys return `401 Unauthorized`.

## API Endpoints

Base URL:

```text
https://real-estate-leads-api.vercel.app
```

### 1. Health Check

**GET** `/health`

Checks whether the API is running.

Example response:

```json
{
  "success": true,
  "message": "Leads API is running",
  "timestamp": "2026-12-02T10:00:00.000Z"
}
```

### 2. Create Lead

**POST** `/api/leads`

Creates a new real estate lead.

Request body:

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

Supported sources:

- `website`
- `instagram`
- `facebook`
- `phone`
- `referral`

The status defaults to `new`.

Successful response: `201 Created`.

### 3. Get All Leads

**GET** `/api/leads`

Returns a paginated list of leads.

Supported query parameters:

| Parameter | Description | Default |
|---|---|---|
| `page` | Page number | 1 |
| `limit` | Records per page (maximum 100) | 10 |
| `status` | Filter by lead status | — |
| `source` | Filter by lead source | — |
| `search` | Search name, phone, or email | — |
| `sortBy` | `created_at`, `updated_at`, or `name` | `created_at` |
| `order` | `asc` or `desc` | `desc` |

Example:

```http
GET /api/leads?page=1&limit=10&status=new&source=website
```

Example response:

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

### 4. Get Lead by ID

**GET** `/api/leads/:id`

Returns one lead with its associated notes.

Example:

```http
GET /api/leads/LEAD_UUID
```

Returns `404 Not Found` if the lead does not exist.

### 5. Update Lead

**PATCH** `/api/leads/:id`

Updates the lead status and/or adds a note.

Request body:

```json
{
  "status": "contacted",
  "note": "Called the lead and discussed property requirements."
}
```

Both fields are optional, but at least one must be provided.

You can also add a note without changing the status:

```json
{
  "note": "Follow-up scheduled for next week."
}
```

Successful response: `200 OK`.

## Lead Statuses and Transitions

Supported statuses:

- `new`
- `contacted`
- `qualified`
- `closed_won`
- `closed_lost`

Allowed transitions:

| Current Status | Allowed Next Statuses |
|---|---|
| `new` | `contacted`, `closed_lost` |
| `contacted` | `qualified`, `closed_lost` |
| `qualified` | `closed_won`, `closed_lost` |
| `closed_won` | None |
| `closed_lost` | None |

Invalid status transitions are rejected with `400 Bad Request`.

Closed statuses are terminal.

## Duplicate Lead Handling

A lead is considered a duplicate when both conditions match:

- The phone number is the same after normalization.
- The name matches case-insensitively after trimming whitespace.

Duplicate leads return `409 Conflict`.

The same phone number with a different name is allowed.

A unique database index provides additional protection against duplicate records during concurrent requests.

## Phone Number Validation

Phone numbers are validated as Canadian numbers using `libphonenumber-js`.

Valid numbers are normalized into E.164 format before storage.

Example:

```text
Input:  (416) 555-0123
Stored: +14165550123
```

Invalid or non-Canadian numbers are rejected with `400 Bad Request`.

## Error Handling

The API uses consistent JSON error responses.

Example:

```json
{
  "success": false,
  "message": "Validation failed"
}
```

Common HTTP status codes:

| Status | Meaning |
|---|---|
| `200` | Successful request |
| `201` | Lead created |
| `400` | Validation error or invalid transition |
| `401` | Missing or invalid API key |
| `404` | Resource not found |
| `409` | Duplicate lead |
| `500` | Internal server error |

## Database Design

The application uses two main tables:

**leads**
- Lead information
- Contact details
- Source and budget
- Current status
- Created and updated timestamps

**lead_notes**
- Notes associated with a lead
- Foreign key referencing `leads`
- Creation timestamp

The relationship is one-to-many: one lead can have multiple notes.

## Testing

Automated tests cover:

- Health endpoint
- Missing API key
- Invalid API key
- Invalid lead data
- Successful lead creation
- Lead listing and pagination
- Fetching a lead by ID
- Updating status and adding notes
- Empty PATCH body
- Non-existent lead
- Invalid status transition
- Invalid status value
- Duplicate lead detection

Run:

```bash
npm test
```

## Deployment

The API is deployed on Vercel and uses Supabase PostgreSQL.

Production environment variables are configured through Vercel Project Settings:

- `NODE_ENV`
- `DATABASE_URL`
- `API_KEY`

The database connection uses the Supabase Session Pooler for production connectivity.

## Design Decisions

- **API key authentication:** A simple API key was chosen because the assessment requires server-to-server API authentication rather than user login.
- **Phone normalization:** Canadian phone numbers are normalized to E.164 for consistent storage and duplicate detection.
- **Duplicate handling:** Duplicate leads return `409 Conflict` instead of silently overwriting existing records.
- **Status transitions:** Invalid transitions are rejected to preserve lead lifecycle consistency.
- **Notes separation:** Notes are stored in a separate table to support multiple notes per lead.
- **Pagination:** Pagination is applied at the database level to avoid loading all records into application memory.
- **SQL parameterization:** Parameterized queries are used to protect against SQL injection.

## AI Usage Disclosure

AI assistance was used during development for:

- Reviewing implementation approaches and project structure.
- Debugging TypeScript and PostgreSQL issues.
- Discussing validation and status transition logic.
- Troubleshooting Vercel deployment and database connectivity.
- Reviewing test cases and preparing documentation.

All generated suggestions were reviewed and tested before being applied.

One debugging limitation encountered was that the initial deployment troubleshooting did not immediately identify the Supabase connection issue. Further investigation showed that using the Supabase Session Pooler connection string resolved the production database connectivity problem.

## Future Improvements

- Rate limiting for API requests.
- Structured logging and monitoring.
- API key rotation and management.
- OpenAPI/Swagger documentation.
- More integration tests against a dedicated test database.
- CI/CD pipeline for automated build and test checks.

---

**Project:** Real Estate Leads API  
**Runtime:** Node.js  
**Deployment:** Vercel  
**Database:** Supabase PostgreSQL
