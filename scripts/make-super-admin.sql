-- ============================================================
-- Bootstrap: make yourself Super Admin (+ optional company)
-- ============================================================
-- 1. Edit the values below (your login email).
-- 2. Run:  npx turso db shell <db-name> < scripts/make-super-admin.sql
--    or paste into the Turso web console.
-- ============================================================

-- ▼▼▼ EDIT THESE ▼▼▼
-- Your account email (the one you sign in with)
-- 'you@example.com'
-- Optional: name of a company to create and attach you to
-- NULL = no company
-- ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲

WITH vars(admin_email, company_name) AS (
  VALUES ('you@example.com', NULL)
),
new_company AS (
  INSERT INTO companies (id, name)
  SELECT lower(hex(randomblob(16))), company_name
  FROM vars
  WHERE company_name IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM companies WHERE name = company_name)
  RETURNING id, name
)
UPDATE "user"
SET role = 'super_admin',
    company_id = COALESCE(
      (SELECT id FROM new_company),
      (SELECT id FROM companies WHERE name = (SELECT company_name FROM vars)),
      company_id
    )
WHERE lower(email) = (SELECT lower(admin_email) FROM vars);

-- Verify:
-- SELECT id, name, email, role, company_id FROM "user";
