
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE lead_source AS ENUM (
  'website',
  'instagram',
  'facebook',
  'phone',
  'referral'
);

CREATE TYPE lead_status AS ENUM (
  'new',
  'contacted',
  'qualified',
  'closed_won',
  'closed_lost'
);

CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  name VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),

  source lead_source NOT NULL,
  budget NUMERIC(14, 2) CHECK (budget IS NULL OR budget >= 0),

  looking_for TEXT,

  status lead_status NOT NULL DEFAULT 'new',

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lead_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  lead_id UUID NOT NULL
    REFERENCES leads(id) ON DELETE CASCADE,

  content TEXT NOT NULL CHECK (length(trim(content)) > 0),

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_leads_created_at
ON leads(created_at DESC, id DESC);

CREATE INDEX idx_leads_status_created
ON leads(status, created_at DESC);

CREATE INDEX idx_leads_source_created
ON leads(source, created_at DESC);

CREATE INDEX idx_lead_notes_lead_id
ON lead_notes(lead_id);
