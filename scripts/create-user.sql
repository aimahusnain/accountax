-- ============================================================
-- Create a new user
-- ============================================================
-- SQLite can't compute bcrypt hashes, so generate the hash first:
--
--   node -e "const b=require('bcryptjs');b.hash('YOUR_PASSWORD',10).then(h=>console.log(h))"
--
-- Then paste the output into PASSWORD_HASH below.
-- Run with:  turso db shell <db-name> < scripts/create-user.sql
--         or: npx drizzle-kit ... / any SQLite client (edit literals directly)
-- ============================================================

-- ▼▼▼ EDIT THESE VALUES ▼▼▼
-- A bcrypt hash for the user's password (generate with the command above)
-- Example shape: $2b$10$N9qo8uLOickgx2ZMRZoMye...
-- NOTE: keep the surrounding single quotes
--
-- Company (optional — pick ONE):
--   company_id:   id of an existing row in "companies". Takes priority.
--   company_name: name of a company. If a company with this name exists it
--                 is reused; otherwise a new company is created.
--   If both are empty/NULL the user is created with no company.

WITH vars(user_id, user_name, user_email, password_hash, email_verified, company_id, company_name) AS (
  VALUES (
    '6f1c2a9e-3b7d-4e5f-8a9c-1d2e3f4a5b6c',   -- user id (any unique UUID)
    'Jane Doe',                                 -- display name
    'jane@example.com',                         -- email (must be unique)
    '$2b$10$REPLACE_WITH_GENERATED_BCRYPT_HASH',-- bcrypt password hash
    NULL,                                       -- emailVerified timestamp (ms), NULL = unverified
    NULL,                                       -- company id (existing) OR NULL/'' to use company name
    NULL                                        -- company name (create if missing) OR NULL/'' for none
  )
),
existing_company AS (
  SELECT c.id
  FROM companies c, vars v
  WHERE COALESCE(v.company_id, '') <> ''
    AND c.id = v.company_id
),
named_company AS (
  SELECT c.id
  FROM companies c, vars v
  WHERE COALESCE(v.company_id, '') = ''
    AND COALESCE(v.company_name, '') <> ''
    AND c.name = v.company_name
),
new_company AS (
  INSERT INTO companies (id, name, created_at)
  SELECT
    lower(hex(randomblob(4))) || '-' ||
    lower(hex(randomblob(2))) || '-4' ||
    substr(lower(hex(randomblob(2))), 2) || '-' ||
    substr('89ab', abs(random()) % 4 + 1, 1) ||
    substr(lower(hex(randomblob(2))), 2) || '-' ||
    lower(hex(randomblob(6))),
    v.company_name,
    CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER)
  FROM vars v
  WHERE COALESCE(v.company_id, '') = ''
    AND COALESCE(v.company_name, '') <> ''
    AND NOT EXISTS (SELECT 1 FROM companies c WHERE c.name = v.company_name)
  RETURNING id
),
resolved_company AS (
  SELECT id FROM existing_company
  UNION ALL
  SELECT id FROM named_company
  UNION ALL
  SELECT id FROM new_company
  LIMIT 1
)
INSERT INTO "user" (id, name, email, "emailVerified", image, password, company_id)
SELECT user_id, user_name, lower(user_email), email_verified, NULL, password_hash,
       (SELECT id FROM resolved_company)
FROM vars
WHERE NOT EXISTS (
  SELECT 1 FROM "user" WHERE lower(email) = lower(user_email)
);

-- Optional: verify it worked
-- SELECT u.id, u.name, u.email, u.password IS NOT NULL AS has_password,
--        c.name AS company
-- FROM "user" u LEFT JOIN companies c ON c.id = u.company_id
-- WHERE u.email = 'jane@example.com';
