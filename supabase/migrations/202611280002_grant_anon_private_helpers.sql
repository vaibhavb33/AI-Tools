-- ============================================================================
-- Migration 0005: Grant anon USAGE/EXECUTE on private RLS helper functions
-- Required because public SELECT policies (`TO anon, authenticated`) include
-- `OR private.is_staff()`. Both functions explicitly return non-staff defaults
-- when auth.uid() IS NULL, and the `private` schema is not exposed via API.
-- ============================================================================

GRANT USAGE ON SCHEMA private TO anon;
GRANT EXECUTE ON FUNCTION private.current_user_role() TO anon;
GRANT EXECUTE ON FUNCTION private.is_staff() TO anon;
