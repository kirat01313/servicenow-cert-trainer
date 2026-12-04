-- ServiceNow Cert Trainer · class notes and the admin "Class" page
-- Run this once in Supabase → SQL Editor → New query, after cad.sql.
-- Safe to run more than once.

-- 1. Class notes: comments on a question, seen by everyone with access to that certification
create table if not exists public.comments (
  id bigint generated always as identity primary key,
  cert text not null references public.certifications (id),
  qid int not null,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  author text not null check (char_length(author) between 1 and 40),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  edited_at timestamptz
);

create index if not exists comments_cert_qid on public.comments (cert, qid);

alter table public.comments enable row level security;

drop policy if exists "students with access read the notes" on public.comments;
create policy "students with access read the notes" on public.comments
  for select to authenticated using (
    public.is_admin()
    or exists (
      select 1 from public.entitlements e
      where e.user_id = auth.uid() and e.cert = comments.cert
    )
  );

drop policy if exists "students with access write their own notes" on public.comments;
create policy "students with access write their own notes" on public.comments
  for insert to authenticated with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.entitlements e
      where e.user_id = auth.uid() and e.cert = comments.cert
    )
  );

drop policy if exists "authors edit their own notes" on public.comments;
create policy "authors edit their own notes" on public.comments
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "authors and admins delete notes" on public.comments;
create policy "authors and admins delete notes" on public.comments
  for delete to authenticated using (user_id = auth.uid() or public.is_admin());

grant select, insert, update, delete on public.comments to authenticated;

-- 2. The "Class" page: admins can read every student's progress (read only)
drop policy if exists "admins read all progress" on public.user_docs;
create policy "admins read all progress" on public.user_docs
  for select to authenticated using (public.is_admin());

-- Check
select (select count(*) from public.comments) as notes,
       (select count(*) from pg_policies where tablename = 'user_docs') as progress_policies;
