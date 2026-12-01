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

WITH vars(user_id, user_name, user_email, password_hash, email_verified) AS (
  VALUES (
    '6f1c2a9e-3b7d-4e5f-8a9c-1d2e3f4a5b6c',   -- user id (any unique UUID)
    'Jane Doe',                                 -- display name
    'jane@example.com',                         -- email (must be unique)
    '$2b$10$REPLACE_WITH_GENERATED_BCRYPT_HASH',-- bcrypt password hash
    NULL                                        -- emailVerified timestamp (ms), NULL = unverified
  )
)
INSERT INTO "user" (id, name, email, "emailVerified", image, password)
SELECT user_id, user_name, lower(user_email), email_verified, NULL, password_hash
FROM vars
WHERE NOT EXISTS (
  SELECT 1 FROM "user" WHERE lower(email) = lower(user_email)
);

-- Optional: verify it worked
-- SELECT id, name, email, password IS NOT NULL AS has_password FROM "user" WHERE email = 'jane@example.com';
