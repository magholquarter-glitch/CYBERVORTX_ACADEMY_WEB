-- CYBERVORTX ACADEMY database setup
-- Safe to run after the earlier starter schema; does not set or expose passwords.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  role text not null default 'student' check (role in ('owner','admin','student')),
  created_at timestamptz default now()
);

create table if not exists public.courses (
  id bigint generated always as identity primary key,
  title text not null,
  description text,
  image_url text,
  published boolean not null default false,
  created_at timestamptz default now()
);

create table if not exists public.lessons (
  id bigint generated always as identity primary key,
  course_id bigint references public.courses(id) on delete cascade,
  title text not null,
  content text,
  video_url text,
  pdf_url text,
  position integer default 0,
  published boolean not null default false,
  created_at timestamptz default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, username, role)
  values(new.id, nullif(new.raw_user_meta_data ->> 'username',''), 'student')
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

insert into public.profiles(id,username,role)
select id,nullif(raw_user_meta_data ->> 'username',''),'student' from auth.users
on conflict(id) do nothing;

create or replace function public.is_staff()
returns boolean language sql security definer stable set search_path = '' as $$
  select exists(select 1 from public.profiles where id=(select auth.uid()) and role in ('owner','admin'));
$$;

-- Only an existing Owner may promote/demote Admin accounts. This does not create login credentials.
create or replace function public.set_academy_role(p_email text, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.profiles where id=(select auth.uid()) and role='owner') then
    raise exception 'Only the Owner can change staff roles';
  end if;
  if p_role not in ('admin','student') then raise exception 'Invalid role'; end if;
  update public.profiles p set role=p_role
  from auth.users u where p.id=u.id and lower(u.email)=lower(p_email);
  if not found then raise exception 'No account found for that email'; end if;
end; $$;
grant execute on function public.set_academy_role(text,text) to authenticated;

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;

drop policy if exists "Read own profile or staff" on public.profiles;
drop policy if exists "Read published courses or staff" on public.courses;
drop policy if exists "Staff manage courses" on public.courses;
drop policy if exists "Read published lessons or staff" on public.lessons;
drop policy if exists "Staff manage lessons" on public.lessons;

create policy "Read own profile or staff" on public.profiles for select to authenticated
using(id=(select auth.uid()) or public.is_staff());
create policy "Read published courses or staff" on public.courses for select to authenticated
using(published=true or public.is_staff());
create policy "Staff manage courses" on public.courses for all to authenticated
using(public.is_staff()) with check(public.is_staff());
create policy "Read published lessons or staff" on public.lessons for select to authenticated
using((published=true and exists(select 1 from public.courses c where c.id=lessons.course_id and c.published=true)) or public.is_staff());
create policy "Staff manage lessons" on public.lessons for all to authenticated
using(public.is_staff()) with check(public.is_staff());

-- After creating the Owner login in Supabase Authentication > Users, replace the email below
-- and run this separately (or change it here before running the entire file).
-- update public.profiles set role='owner'
-- where id=(select id from auth.users where email='YOUR_OWNER_EMAIL');

-- Optional initial course records (uncomment to add):
-- insert into public.courses(title,description,published) values
-- ('Cybersecurity','Learn the foundations of cybersecurity.',true),
-- ('Python Programming','Start programming with Python.',true),
-- ('C Programming','Learn programming fundamentals with C.',true);
