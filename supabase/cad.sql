-- ServiceNow Cert Trainer · turn on the CAD section
-- Run this once in Supabase → SQL Editor → New query, after schema.sql and ranking-and-account.sql.
-- Safe to run more than once.

-- 1. The CAD becomes available
update public.certifications set active = true where id = 'cad';

-- 2. A code can give more than one certification (a class code gives the CSA and the CAD)
alter table public.access_codes
  add column if not exists extra_certs text[] not null default '{}';

-- 3. The class codes that already exist for the CSA also give the CAD
update public.access_codes
set extra_certs = array_append(extra_certs, 'cad')
where cert = 'csa' and not ('cad' = any (extra_certs));

-- 4. Everyone who already has the CSA gets the CAD too
insert into public.entitlements (user_id, cert, source, code)
select user_id, 'cad', source, code
from public.entitlements
where cert = 'csa'
on conflict (user_id, cert) do nothing;

-- 5. Using a code now gives its certification plus the extra ones
create or replace function public.redeem_access_code(p_code text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.access_codes%rowtype;
  ct text;
  n int;
  added int := 0;
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;

  select * into c from public.access_codes
  where code = upper(trim(p_code))
  for update;

  if not found or not c.active
     or (c.expires_at is not null and c.expires_at <= now())
     or (c.max_uses is not null and c.uses >= c.max_uses) then
    return null;
  end if;

  foreach ct in array (array[c.cert] || c.extra_certs) loop
    insert into public.entitlements (user_id, cert, source, code)
    values (auth.uid(), ct, 'code', c.code)
    on conflict (user_id, cert) do nothing;
    get diagnostics n = row_count;
    added := added + n;
  end loop;

  if added > 0 then
    update public.access_codes set uses = uses + 1 where code = c.code;
  end if;

  return c.cert;
end;
$$;

revoke all on function public.redeem_access_code(text) from public;
grant execute on function public.redeem_access_code(text) to authenticated;

-- Check: how many people have each certification
select cert, count(*) as people from public.entitlements group by cert order by cert;
