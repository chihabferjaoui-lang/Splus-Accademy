-- Enforce real email verification for all new registrations by removing the testing auto-confirm shortcut.
drop trigger if exists auto_confirm_before_insert on auth.users;
drop function if exists public.auto_confirm_user();
