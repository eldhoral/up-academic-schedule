-- ==============================================================================
-- Migration: 20261211000001_profil_hanya_dari_admin.sql
-- Description: A new auth.users row no longer gets a profiles row by itself.
-- handle_new_user() gave every new login role VIEWER, and is_staff() counts
-- VIEWER as staff, so a self sign-up through the public anon key (if sign-up
-- is ever on in the Supabase dashboard) could read every prodi's data.
-- Profiles are now inserted only by the service-role flows that create
-- accounts (Pengguna page, Akun Penguji Eksternal). A login with no profile
-- has no role: is_staff() is false and the app treats it as signed out.
-- Existing profiles are unchanged.
-- ==============================================================================

drop trigger if exists on_auth_user_created on auth.users;
drop function if exists handle_new_user();
