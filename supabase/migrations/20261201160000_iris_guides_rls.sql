-- Iris Customer Support Module: Database table & strict Row Level Security (RLS)
-- Enforces admin-side-only access, hides payment guides from teachers and students,
-- and keeps internal unpublished FAQ drafts restricted to administrators.

create table if not exists public.iris_guides (
  slug text primary key check (slug in ('overview', 'access', 'payment', 'scheduling', 'lessons', 'technical', 'faq')),
  category text not null check (category in ('guidelines', 'access', 'payment', 'scheduling', 'lessons', 'technical', 'faq')),
  audience text not null default 'staff' check (audience in ('staff', 'admin_only', 'draft')),
  title text not null check (char_length(title) between 2 and 160),
  content_md text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.iris_guides enable row level security;

revoke all on public.iris_guides from public, anon;
grant select, insert, update, delete on public.iris_guides to authenticated;

create policy "Admins manage iris guides"
  on public.iris_guides for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Teachers read non-payment iris guides"
  on public.iris_guides for select
  to authenticated
  using (
    (select public.is_teacher())
    and audience = 'staff'
    and category <> 'payment'
  );

comment on table public.iris_guides is
  'Internal Iris support guides. Restricted to admin and teacher roles; payment and draft guides are admin-only via RLS.';
