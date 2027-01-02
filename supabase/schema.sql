-- في حضرته — schema
-- شغّل الملف ده في Supabase → SQL Editor مرة واحدة.

create table if not exists public.profiles (
    id uuid primary key references auth.users on delete cascade,
    name text not null,
    phone text not null unique,
    role text not null default 'student' check (role in ('student', 'admin')),
    created_at timestamptz not null default now()
);

create table if not exists public.progress (
    user_id uuid not null references auth.users on delete cascade,
    part_id text not null,
    done_at timestamptz not null default now(),
    primary key (user_id, part_id)
);

create table if not exists public.answers (
    id bigserial primary key,
    user_id uuid not null references auth.users on delete cascade,
    week int not null,
    qid text not null,
    type text not null,
    value jsonb not null,
    created_at timestamptz not null default now(),
    unique (user_id, week, qid)
);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.answers enable row level security;

drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select using (auth.uid() = id);

drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id and role = 'student');

drop policy if exists "own progress" on public.progress;
create policy "own progress" on public.progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own answers read" on public.answers;
create policy "own answers read" on public.answers for select using (auth.uid() = user_id);

drop policy if exists "own answers write" on public.answers;
create policy "own answers write" on public.answers for insert with check (auth.uid() = user_id);

drop policy if exists "own answers update" on public.answers;
create policy "own answers update" on public.answers for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- بيتعمل بروفايل تلقائي مع كل تسجيل جديد
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
    insert into public.profiles (id, name, phone)
    values (
        new.id,
        coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), 'طالب'),
        coalesce(nullif(new.raw_user_meta_data ->> 'phone', ''), split_part(new.email, '@', 1))
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- أول مشرف: بعد ما تعمل حسابك، شغّل ده بموبايلك
-- update public.profiles set role = 'admin' where phone = '201281649807';

-- الصلاحيات: RLS بتحمي الصفوف، لكن الجداول نفسها محتاجة grants
-- (من غيرها الطالب المسجّل بياخد permission denied حتى لو الـpolicy سامحة)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.progress to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.answers to authenticated;
grant usage, select on sequence public.answers_id_seq to authenticated;
