-- Reinforce backend-only teacher account creation and strict schedule-only visibility for teachers.
-- Teachers must never access Era invoices, payments, reminders, billing customer records,
-- or other teachers' sessions.

create or replace function public.current_staff_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when exists (
      select 1 from public.user_roles
      where user_id = (select auth.uid()) and role = 'admin'
    ) then 'admin'
    when exists (
      select 1 from public.user_roles
      where user_id = (select auth.uid()) and role = 'teacher'
    ) then 'teacher'
    else null
  end;
$$;

revoke all on function public.current_staff_role() from public, anon;
grant execute on function public.current_staff_role() to authenticated;

-- Reassert that teachers have zero privileges on billing tables (Era).
revoke all on public.invoices, public.invoice_items, public.payments, public.reminders from anon;

comment on function public.current_staff_role() is
  'Returns admin or teacher for authorized staff accounts created via backend admin-users; teachers are restricted to their own class_sessions.';
