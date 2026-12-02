# Real Estate Leads API

A RESTful API for managing real estate leads, built with Node.js, Express, TypeScript, and Supabase PostgreSQL.

**Live API:** https://real-estate-leads-api.vercel.app

## Features

- API key authentication (`x-api-key`)
- Create, list, retrieve, and update leads
- Canadian phone validation and E.164 normalization
- Duplicate lead detection
- Lead status transitions and notes
- Filtering, searching, sorting, and pagination
- SQL migrations and automated tests

## Tech Stack

- Node.js, Express 5, TypeScript
- Supabase PostgreSQL, `pg`
- Zod, libphonenumber-js
- Helmet, Vitest, Supertest
- Vercel

## Setup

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

Run SQL migrations in Supabase SQL Editor, in order:

1. `001_create_leads.sql`
2. `002_prevent_duplicate_leads.sql`

Start the server:

```bash
npm run dev
```

Build and test:

```bash
npm run build
npm test
```

## Authentication

All `/api/*` endpoints require:

```http
x-api-key: YOUR_API_KEY
```

The `/health` endpoint is public.

## API Endpoints

Base URL: `https://real-estate-leads-api.vercel.app`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/leads` | Create a lead |
| GET | `/api/leads` | List leads |
| GET | `/api/leads/:id` | Get one lead |
| PATCH | `/api/leads/:id` | Update status or add note |

### Create Lead

`POST /api/leads`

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

Allowed sources: `website`, `instagram`, `facebook`, `phone`, `referral`.

### List Leads

`GET /api/leads?page=1&limit=10&status=new&source=website`

Supported filters: `status`, `source`, `search`.

Sorting: `sortBy=created_at|updated_at|name` and `order=asc|desc`.

Maximum page size: 100.

### Get Lead

`GET /api/leads/:id`

Returns lead details and associated notes.

### Update Lead

`PATCH /api/leads/:id`

```json
{
  "status": "contacted",
  "note": "Called the lead and discussed requirements."
}
```

At least one field (`status` or `note`) is required.

## Lead Status Transitions

| Current Status | Allowed Next Status |
|---|---|
| `new` | `contacted`, `closed_lost` |
| `contacted` | `qualified`, `closed_lost` |
| `qualified` | `closed_won`, `closed_lost` |
| `closed_won` | None |
| `closed_lost` | None |

Closed statuses are terminal.

## Business Rules

- Canadian phone numbers are validated and stored in E.164 format.
- Duplicate means same normalized phone and case-insensitive name.
- Duplicate records return `409 Conflict`.
- Same phone with a different name is allowed.
- Notes are stored separately in `lead_notes`.
- SQL queries use parameterized values.

## Error Responses

| Status | Meaning |
|---|---|
| 400 | Validation error or invalid transition |
| 401 | Missing or invalid API key |
| 404 | Lead not found |
| 409 | Duplicate lead |
| 500 | Internal server error |

## Testing

Run automated tests:

```bash
npm test
```

Tests cover authentication, validation, creation, listing, pagination, retrieval, updates, status transitions, and duplicate handling.

## AI Usage

AI assistance was used for implementation guidance, debugging, test-case review, and documentation.

During deployment debugging, the initial database connection configuration caused a production failure. Switching to the Supabase Session Pooler connection resolved it. All applied changes were tested.

## Future Improvements

- Rate limiting
- Structured logging and monitoring
- API key rotation
- Swagger/OpenAPI documentation
- CI/CD pipeline

## Deployment

- Hosting: Vercel
- Database: Supabase PostgreSQL
- Production secrets are configured in Vercel Environment Variables and are not committed to Git.
