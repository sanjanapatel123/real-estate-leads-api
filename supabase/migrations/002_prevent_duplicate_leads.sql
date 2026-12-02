
CREATE UNIQUE INDEX uq_leads_name_phone
ON leads (LOWER(TRIM(name)), phone);
