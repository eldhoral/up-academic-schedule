-- ==============================================================================
-- Migration: 20261130000002_grant_service_role_draf.sql
-- Description: loadDrafSidang reads nilai_sidang_draf through the admin client (service_role),
-- which bypasses RLS but still needs the table GRANT (same gotcha as 20261119000005).
-- 20261127000001 never granted it, so the read failed ("permission denied for table
-- nilai_sidang_draf") and an unvalidated examiner's form opened empty (kiprat 2026-11-30).
-- ==============================================================================

grant select on nilai_sidang_draf to service_role;
