-- Neighbor Hero database schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '이웃',
  created_at timestamptz not null default now()
);
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  helper_id uuid references public.profiles(id) on delete set null,
  title text not null,
  category text not null check (category in ('운반','설치/조립','반려동물','기타')),
  description text not null,
  reward integer not null default 0 check (reward >= 0),
  minutes integer not null default 20 check (minutes > 0),
  urgency text not null default '오늘 중',
  address text not null,
  status text not null default 'open' check (status in ('open','matched','completed')),
  created_at timestamptz not null default now()
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  reviewee_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique(task_id,reviewer_id)
);
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,name) values(new.id,coalesce(new.raw_user_meta_data->>'name',split_part(new.email,'@',1)));
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
create policy "profiles readable" on public.profiles for select to authenticated using (true);
create policy "profile self insert" on public.profiles for insert to authenticated with check (auth.uid()=id);
create policy "profile self update" on public.profiles for update to authenticated using (auth.uid()=id) with check (auth.uid()=id);
create policy "tasks readable" on public.tasks for select to anon,authenticated using (true);
create policy "task owner creates" on public.tasks for insert to authenticated with check (auth.uid()=owner_id);
create policy "owner or helper updates task" on public.tasks for update to authenticated using (auth.uid()=owner_id or auth.uid()=helper_id or (status='open' and helper_id is null)) with check (auth.uid()=owner_id or auth.uid()=helper_id);
create policy "participants read messages" on public.messages for select to authenticated using (exists(select 1 from public.tasks t where t.id=task_id and (t.owner_id=auth.uid() or t.helper_id=auth.uid())));
create policy "participants send messages" on public.messages for insert to authenticated with check (sender_id=auth.uid() and exists(select 1 from public.tasks t where t.id=task_id and (t.owner_id=auth.uid() or t.helper_id=auth.uid())));
create policy "reviews readable" on public.reviews for select to anon,authenticated using (true);
create policy "task participants review" on public.reviews for insert to authenticated with check (reviewer_id=auth.uid() and exists(select 1 from public.tasks t where t.id=task_id and t.status='completed' and (t.owner_id=auth.uid() or t.helper_id=auth.uid())));
-- Enable Realtime for task feed and chat in Supabase Dashboard > Database > Publications.
