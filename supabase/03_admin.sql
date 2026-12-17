-- =====================================================================
-- DiStudy · 03 · Әкімші рөлі, Daiyndal оқушыларын байланыстыру
-- 01_schema.sql мен 02_seed_codes.sql-дан КЕЙІН, бір рет іске қосыңыз.
-- Қайта іске қосуға болады (қайталанғанда зиян келмейді).
-- =====================================================================

-- ---------- Жаңа бағандар ----------
alter table public.profiles add column if not exists is_admin boolean not null default false;
alter table public.profiles add column if not exists source   text    not null default 'self';
alter table public.profiles add column if not exists ext_id   text;
create unique index if not exists profiles_ext_id_uq on public.profiles (source, ext_id) where ext_id is not null;

-- Әкімші де «мұғалім» құқығымен жұмыс істейді: role='teacher' және is_admin=true.

create table if not exists public.app_settings (
  key   text primary key,
  value text not null
);
alter table public.app_settings enable row level security;
-- Ешқандай ашық саясат жоқ: оқу/жазу тек төмендегі әкімші функциялары мен сервер арқылы.

insert into public.app_settings (key, value) values ('daiyndal_default', 'all')
on conflict (key) do nothing;

-- ---------- Көмекші ----------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and is_admin and role = 'teacher');
$$;

-- ---------- Профильді қорғау: рөл мен байланыс өрістерін тек әкімші өзгертеді ----------
create or replace function public.protect_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role <> old.role or new.login <> old.login or new.id <> old.id
       or new.is_admin <> old.is_admin or new.source <> old.source
       or new.ext_id is distinct from old.ext_id then
      raise exception 'Бұл өрісті өзгертуге рұқсат жоқ';
    end if;
  end if;
  return new;
end $$;

-- ---------- Мұғалімдер тізімі ----------
create or replace function public.admin_staff()
returns table (id uuid, login text, full_name text, role text, is_admin boolean, last_seen timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Рұқсат жоқ'; end if;
  return query
  select p.id, p.login, p.full_name, p.role, p.is_admin, p.last_seen
  from public.profiles p where p.role = 'teacher'
  order by p.is_admin desc, p.full_name;
end $$;

-- ---------- Рөл тағайындау: student | teacher | admin ----------
create or replace function public.admin_set_role(p_id uuid, p_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Рұқсат жоқ'; end if;
  if p_role not in ('student','teacher','admin') then raise exception 'Қате рөл'; end if;
  if p_id = auth.uid() then raise exception 'Өз рөліңізді өзгертуге болмайды'; end if;
  update public.profiles
     set role     = case when p_role = 'student' then 'student' else 'teacher' end,
         is_admin = (p_role = 'admin')
   where id = p_id;
  if not found then raise exception 'Қолданушы табылмады'; end if;
end $$;

-- ---------- Топтап қолжетімділік беру / алу (көзі бойынша: daiyndal, self, code ...) ----------
create or replace function public.admin_bulk_access(p_source text, p_course text, p_open boolean)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'Рұқсат жоқ'; end if;
  if p_course not in ('nat','bio','onat','obio') then raise exception 'Қате курс'; end if;
  if p_open then
    insert into public.entitlements (user_id, course, mode, source)
    select p.id, p_course, 'open', 'admin' from public.profiles p
     where p.role = 'student' and p.source = p_source
    on conflict (user_id, course) do update set mode = 'open';
  else
    delete from public.entitlements e using public.profiles p
     where e.user_id = p.id and p.role = 'student' and p.source = p_source and e.course = p_course;
  end if;
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------- Daiyndal-дан келген жаңа оқушыларға әдепкі қолжетімділік ----------
create or replace function public.admin_get_default()
returns text language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Рұқсат жоқ'; end if;
  return coalesce((select value from public.app_settings where key = 'daiyndal_default'), 'all');
end $$;

create or replace function public.admin_set_default(p_value text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Рұқсат жоқ'; end if;
  if p_value not in ('all','none') then raise exception 'Қате мән'; end if;
  insert into public.app_settings (key, value) values ('daiyndal_default', p_value)
  on conflict (key) do update set value = excluded.value;
end $$;

-- ---------- Мұғалім шолуына «source» бағанын қосу ----------
drop function if exists public.teacher_overview();
create or replace function public.teacher_overview()
returns table (
  id uuid, login text, full_name text, grade int, created_at timestamptz, last_seen timestamptz,
  courses text[], modules_done bigint, avg_pct numeric, pending_hw bigint, source text
) language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Рұқсат жоқ'; end if;
  return query
  select p.id, p.login, p.full_name, p.grade, p.created_at, p.last_seen,
    coalesce((select array_agg(e.course order by e.course) from public.entitlements e where e.user_id = p.id), '{}'),
    (select count(*) from public.progress g where g.user_id = p.id and g.done),
    (select round(avg(100.0 * t.score / nullif(t.total,0)), 0) from public.test_attempts t where t.user_id = p.id),
    (select count(*) from public.submissions s where s.user_id = p.id and s.status = 'submitted'),
    p.source
  from public.profiles p where p.role = 'student'
  order by p.full_name;
end $$;

-- ---------- Бірінші әкімшіні тағайындау (өз логиніңізді қойыңыз) ----------
-- update public.profiles set role = 'teacher', is_admin = true where login = 'СІЗДІҢ_ЛОГИНІҢІЗ';
