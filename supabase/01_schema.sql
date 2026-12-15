-- =====================================================================
-- DiStudy · дерекқор құрылымы (Supabase / PostgreSQL)
-- SQL Editor-ге толық көшіріп, бір рет іске қосыңыз.
-- =====================================================================
create extension if not exists pgcrypto with schema extensions;

-- ---------- Кестелер ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  login       text not null unique check (login ~ '^[a-z0-9._-]{3,24}$'),
  full_name   text not null check (char_length(full_name) between 2 and 80),
  grade       int  check (grade between 1 and 11),
  role        text not null default 'student' check (role in ('student','teacher')),
  created_at  timestamptz not null default now(),
  last_seen   timestamptz
);

create table if not exists public.access_codes (
  code_hash  text primary key,
  course     text not null check (course in ('nat','bio','onat','obio','main','oly','all')),
  max_uses   int,
  used_count int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.entitlements (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  course     text not null check (course in ('nat','bio','onat','obio')),
  mode       text not null default 'open' check (mode in ('open','guided')),
  source     text not null default 'code',
  granted_at timestamptz not null default now(),
  primary key (user_id, course)
);

create table if not exists public.module_grants (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  module_id  int  not null,
  granted_by uuid references public.profiles(id) on delete set null,
  granted_at timestamptz not null default now(),
  primary key (user_id, module_id)
);

create table if not exists public.progress (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  module_id  int  not null,
  viewed     int  not null default 0,
  total      int  not null default 0,
  done       boolean not null default false,
  best_score int,
  best_total int,
  attempts   int  not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, module_id)
);

create table if not exists public.test_attempts (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  module_id  int  not null,
  kind       text not null default 'module' check (kind in ('module','mock')),
  score      int  not null,
  total      int  not null,
  answers    jsonb,
  late       boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists test_attempts_user_idx on public.test_attempts(user_id, created_at desc);
create unique index if not exists mock_once on public.test_attempts(user_id, module_id) where kind = 'mock';

create table if not exists public.mock_sessions (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  module_id  int  not null,
  started_at timestamptz not null default now(),
  ends_at    timestamptz not null,
  primary key (user_id, module_id)
);

create table if not exists public.notes (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  module_id  int  not null,
  body       text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, module_id)
);

create table if not exists public.assignments (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 2 and 140),
  description  text not null default '',
  course       text check (course in ('nat','bio','onat','obio')),
  module_id    int,
  target_grade int check (target_grade between 1 and 11),
  due_at       timestamptz,
  max_score    int not null default 10 check (max_score between 1 and 100),
  created_by   uuid references public.profiles(id) on delete set null,
  created_at   timestamptz not null default now()
);

create table if not exists public.submissions (
  id            uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  body          text not null default '',
  file_path     text,
  status        text not null default 'submitted' check (status in ('submitted','graded','returned')),
  score         int,
  feedback      text,
  submitted_at  timestamptz not null default now(),
  graded_at     timestamptz,
  unique (assignment_id, user_id)
);
create index if not exists submissions_user_idx on public.submissions(user_id);

create table if not exists public.code_attempts (
  id      bigint generated always as identity primary key,
  user_id uuid not null,
  ok      boolean not null,
  at      timestamptz not null default now()
);

-- ---------- Көмекші функциялар ----------
create or replace function public.is_teacher()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher');
$$;

create or replace function public.has_course(p_course text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.entitlements where user_id = auth.uid() and course = p_course);
$$;

-- Тіркелгенде профиль автоматты түрде жасалады
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare g int;
begin
  begin g := nullif(new.raw_user_meta_data->>'grade','')::int; exception when others then g := null; end;
  insert into public.profiles (id, login, full_name, grade)
  values (new.id,
          lower(coalesce(new.raw_user_meta_data->>'login', split_part(new.email,'@',1))),
          coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'),''), split_part(new.email,'@',1)),
          g);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Рөлді тек SQL Editor арқылы (немесе мұғалім) өзгертуге болады
create or replace function public.protect_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_teacher() then
    if new.role <> old.role or new.login <> old.login or new.id <> old.id then
      raise exception 'Бұл өрісті өзгертуге рұқсат жоқ';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile_trg on public.profiles;
create trigger protect_profile_trg before update on public.profiles
  for each row execute function public.protect_profile();

-- ---------- Активация коды (сервер жағында тексеріледі) ----------
create or replace function public.redeem_code(p_code text)
returns text[] language plpgsql security definer set search_path = public, extensions as $$
declare
  v_uid uuid := auth.uid();
  v_hash text;
  v_row public.access_codes%rowtype;
  v_courses text[];
  c text;
begin
  if v_uid is null then raise exception 'Алдымен жүйеге кіріңіз'; end if;
  if (select count(*) from public.code_attempts
        where user_id = v_uid and ok = false and at > now() - interval '10 minutes') >= 8 then
    raise exception 'Тым көп қате әрекет. 10 минуттан кейін қайталаңыз';
  end if;
  v_hash := encode(extensions.digest(upper(trim(p_code)), 'sha256'), 'hex');
  select * into v_row from public.access_codes where code_hash = v_hash;
  if not found or (v_row.max_uses is not null and v_row.used_count >= v_row.max_uses) then
    insert into public.code_attempts(user_id, ok) values (v_uid, false);
    raise exception 'Код дұрыс емес';
  end if;
  v_courses := case v_row.course
    when 'all'  then array['nat','bio','onat','obio']
    when 'main' then array['nat','bio']
    when 'oly'  then array['onat','obio']
    else array[v_row.course] end;
  foreach c in array v_courses loop
    insert into public.entitlements(user_id, course, source) values (v_uid, c, 'code')
    on conflict (user_id, course) do nothing;
  end loop;
  update public.access_codes set used_count = used_count + 1 where code_hash = v_hash;
  insert into public.code_attempts(user_id, ok) values (v_uid, true);
  return v_courses;
end $$;

-- ---------- Айлық сынақ тест: таймер сервер жағында ----------
create or replace function public.start_mock(p_module int, p_mins int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_end timestamptz;
begin
  if v_uid is null then raise exception 'Жүйеге кіріңіз'; end if;
  if exists (select 1 from public.test_attempts where user_id = v_uid and module_id = p_module and kind = 'mock') then
    raise exception 'Бұл тест бұрын тапсырылған';
  end if;
  insert into public.mock_sessions(user_id, module_id, ends_at)
  values (v_uid, p_module, now() + make_interval(mins => greatest(1, least(p_mins, 240))))
  on conflict (user_id, module_id) do nothing;
  select ends_at into v_end from public.mock_sessions where user_id = v_uid and module_id = p_module;
  return jsonb_build_object('ends_at', v_end, 'now', now());
end $$;

create or replace function public.submit_mock(p_module int, p_answers jsonb, p_score int, p_total int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_end timestamptz; v_late boolean;
begin
  if v_uid is null then raise exception 'Жүйеге кіріңіз'; end if;
  select ends_at into v_end from public.mock_sessions where user_id = v_uid and module_id = p_module;
  if v_end is null then raise exception 'Тест басталмаған'; end if;
  v_late := now() > v_end + interval '45 seconds';
  insert into public.test_attempts(user_id, module_id, kind, score, total, answers, late)
  values (v_uid, p_module, 'mock', greatest(0, least(p_score, p_total)), p_total, p_answers, v_late);
  delete from public.mock_sessions where user_id = v_uid and module_id = p_module;
  insert into public.progress(user_id, module_id, done, best_score, best_total, attempts, updated_at)
  values (v_uid, p_module, true, p_score, p_total, 1, now())
  on conflict (user_id, module_id) do update
    set done = true, best_score = excluded.best_score, best_total = excluded.best_total,
        attempts = 1, updated_at = now();
  return jsonb_build_object('late', v_late);
end $$;

-- ---------- Мұғалімге арналған жиынтық ----------
create or replace function public.teacher_overview()
returns table (
  id uuid, login text, full_name text, grade int, created_at timestamptz, last_seen timestamptz,
  courses text[], modules_done bigint, avg_pct numeric, pending_hw bigint
) language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Рұқсат жоқ'; end if;
  return query
  select p.id, p.login, p.full_name, p.grade, p.created_at, p.last_seen,
    coalesce((select array_agg(e.course order by e.course) from public.entitlements e where e.user_id = p.id), '{}'),
    (select count(*) from public.progress g where g.user_id = p.id and g.done),
    (select round(avg(100.0 * t.score / nullif(t.total,0)), 0) from public.test_attempts t where t.user_id = p.id),
    (select count(*) from public.submissions s where s.user_id = p.id and s.status = 'submitted')
  from public.profiles p where p.role = 'student'
  order by p.full_name;
end $$;

-- ---------- RLS ----------
alter table public.profiles       enable row level security;
alter table public.access_codes   enable row level security;
alter table public.entitlements   enable row level security;
alter table public.module_grants  enable row level security;
alter table public.progress       enable row level security;
alter table public.test_attempts  enable row level security;
alter table public.mock_sessions  enable row level security;
alter table public.notes          enable row level security;
alter table public.assignments    enable row level security;
alter table public.submissions    enable row level security;
alter table public.code_attempts  enable row level security;

drop policy if exists profiles_sel on public.profiles;
create policy profiles_sel on public.profiles for select using (id = auth.uid() or public.is_teacher());
drop policy if exists profiles_upd on public.profiles;
create policy profiles_upd on public.profiles for update using (id = auth.uid() or public.is_teacher()) with check (id = auth.uid() or public.is_teacher());

drop policy if exists ent_sel on public.entitlements;
create policy ent_sel on public.entitlements for select using (user_id = auth.uid() or public.is_teacher());
drop policy if exists ent_ins on public.entitlements;
create policy ent_ins on public.entitlements for insert with check (public.is_teacher());
drop policy if exists ent_upd on public.entitlements;
create policy ent_upd on public.entitlements for update using (public.is_teacher()) with check (public.is_teacher());
drop policy if exists ent_del on public.entitlements;
create policy ent_del on public.entitlements for delete using (public.is_teacher());

drop policy if exists mg_sel on public.module_grants;
create policy mg_sel on public.module_grants for select using (user_id = auth.uid() or public.is_teacher());
drop policy if exists mg_ins on public.module_grants;
create policy mg_ins on public.module_grants for insert with check (public.is_teacher());
drop policy if exists mg_del on public.module_grants;
create policy mg_del on public.module_grants for delete using (public.is_teacher());

drop policy if exists pr_sel on public.progress;
create policy pr_sel on public.progress for select using (user_id = auth.uid() or public.is_teacher());
drop policy if exists pr_ins on public.progress;
create policy pr_ins on public.progress for insert with check (user_id = auth.uid());
drop policy if exists pr_upd on public.progress;
create policy pr_upd on public.progress for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists pr_del on public.progress;
create policy pr_del on public.progress for delete using (public.is_teacher());

drop policy if exists ta_sel on public.test_attempts;
create policy ta_sel on public.test_attempts for select using (user_id = auth.uid() or public.is_teacher());
drop policy if exists ta_ins on public.test_attempts;
create policy ta_ins on public.test_attempts for insert with check (user_id = auth.uid() and kind = 'module');
drop policy if exists ta_del on public.test_attempts;
create policy ta_del on public.test_attempts for delete using (public.is_teacher());

drop policy if exists ms_sel on public.mock_sessions;
create policy ms_sel on public.mock_sessions for select using (user_id = auth.uid() or public.is_teacher());
drop policy if exists ms_del on public.mock_sessions;
create policy ms_del on public.mock_sessions for delete using (public.is_teacher());

drop policy if exists notes_all on public.notes;
create policy notes_all on public.notes for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists as_sel on public.assignments;
create policy as_sel on public.assignments for select using (
  public.is_teacher() or (
    (course is null or public.has_course(course)) and
    (target_grade is null or target_grade = (select grade from public.profiles where id = auth.uid()))
  ));
drop policy if exists as_ins on public.assignments;
create policy as_ins on public.assignments for insert with check (public.is_teacher());
drop policy if exists as_upd on public.assignments;
create policy as_upd on public.assignments for update using (public.is_teacher()) with check (public.is_teacher());
drop policy if exists as_del on public.assignments;
create policy as_del on public.assignments for delete using (public.is_teacher());

drop policy if exists sub_sel on public.submissions;
create policy sub_sel on public.submissions for select using (user_id = auth.uid() or public.is_teacher());
drop policy if exists sub_ins on public.submissions;
create policy sub_ins on public.submissions for insert with check (
  user_id = auth.uid() and status = 'submitted' and score is null and exists (select 1 from public.assignments a where a.id = assignment_id));
drop policy if exists sub_upd_student on public.submissions;
create policy sub_upd_student on public.submissions for update using (user_id = auth.uid() and status in ('submitted','returned'))
  with check (user_id = auth.uid() and status = 'submitted' and score is null);
drop policy if exists sub_upd_teacher on public.submissions;
create policy sub_upd_teacher on public.submissions for update using (public.is_teacher()) with check (public.is_teacher());
drop policy if exists sub_del on public.submissions;
create policy sub_del on public.submissions for delete using (public.is_teacher());

-- access_codes және code_attempts үшін policy жоқ: тек redeem_code функциясы арқылы жұмыс істейді

-- ---------- Файлдар (үй жұмысы) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('homework', 'homework', false, 8388608,
        array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;

drop policy if exists hw_ins on storage.objects;
create policy hw_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'homework' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists hw_upd on storage.objects;
create policy hw_upd on storage.objects for update to authenticated
  using (bucket_id = 'homework' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists hw_sel on storage.objects;
create policy hw_sel on storage.objects for select to authenticated
  using (bucket_id = 'homework' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_teacher()));
drop policy if exists hw_del on storage.objects;
create policy hw_del on storage.objects for delete to authenticated
  using (bucket_id = 'homework' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_teacher()));

grant execute on function public.redeem_code(text) to authenticated;
grant execute on function public.start_mock(int, int) to authenticated;
grant execute on function public.submit_mock(int, jsonb, int, int) to authenticated;
grant execute on function public.teacher_overview() to authenticated;

-- Жаңа Supabase жобаларында кестелер Data API-ге өздігінен ашылмайды: кірген пайдаланушыға рұқсат (деректерді RLS қорғайды)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
