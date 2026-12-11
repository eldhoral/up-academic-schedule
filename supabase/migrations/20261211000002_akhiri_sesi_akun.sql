-- ==============================================================================
-- Migration: 20261211000002_akhiri_sesi_akun.sql
-- Description: When the Super Admin resets a user's password, end every session
-- of that user. updateUserById changes the password but keeps existing sessions,
-- so someone holding a stolen session kept access after the reset.
-- Deleting auth.sessions also deletes their refresh tokens (FK cascade); an access
-- token already issued stays valid until it expires (JWT expiry, default 1 hour).
-- The sesi_aktif row goes too: otherwise the old session would keep the account
-- (one login per account) and the owner could not sign in with the new password.
-- Only the service role (the Pengguna server action) may call it.
-- ==============================================================================

create or replace function akhiri_sesi_akun(p_user uuid)
returns void
language sql
security definer
set search_path = public
as $$
    delete from auth.sessions where user_id = p_user;
    delete from sesi_aktif where user_id = p_user;
$$;

revoke execute on function akhiri_sesi_akun(uuid) from public, anon, authenticated;
grant execute on function akhiri_sesi_akun(uuid) to service_role;
