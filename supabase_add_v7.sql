-- ============================================================================
-- 我们的两个人 - v7 新功能增量脚本
-- 包含：1.实时状态小气泡 2.我想你了戳一戳 4.双人每日一题 6.线上大转盘
-- 请在 Supabase Dashboard -> SQL Editor 中一次性粘贴运行，不影响已有数据
-- ============================================================================

-- 1. 实时状态小气泡（给 profiles 表加字段）
alter table public.profiles
  add column if not exists status_emoji text not null default '',
  add column if not exists status_text text not null default '',
  add column if not exists status_updated_at timestamptz;

-- 2. 「我想你了」一键戳一戳记录表
create table if not exists public.miss_pokes (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists idx_miss_pokes_couple_created
  on public.miss_pokes(couple_id, created_at desc);

alter table public.miss_pokes enable row level security;

drop policy if exists "miss_pokes_select" on public.miss_pokes;
create policy "miss_pokes_select" on public.miss_pokes
  for select to authenticated
  using (public.is_couple_member(couple_id));

drop policy if exists "miss_pokes_insert" on public.miss_pokes;
create policy "miss_pokes_insert" on public.miss_pokes
  for insert to authenticated
  with check (public.is_couple_member(couple_id) and sender_id = auth.uid());

-- 4. 双人每日一题（防剧透解锁）
create table if not exists public.daily_qa (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  question_date date not null default current_date,
  question text not null,
  author_id uuid not null references auth.users(id) on delete cascade,
  answer text not null check (char_length(trim(answer)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (couple_id, question_date, author_id)
);

create index if not exists idx_daily_qa_couple_date
  on public.daily_qa(couple_id, question_date desc);

drop trigger if exists trg_daily_qa_updated_at on public.daily_qa;
create trigger trg_daily_qa_updated_at
before update on public.daily_qa
for each row execute function public.set_updated_at();

alter table public.daily_qa enable row level security;

drop policy if exists "daily_qa_select" on public.daily_qa;
create policy "daily_qa_select" on public.daily_qa
  for select to authenticated
  using (public.is_couple_member(couple_id));

drop policy if exists "daily_qa_insert" on public.daily_qa;
create policy "daily_qa_insert" on public.daily_qa
  for insert to authenticated
  with check (public.is_couple_member(couple_id) and author_id = auth.uid());

drop policy if exists "daily_qa_update" on public.daily_qa;
create policy "daily_qa_update" on public.daily_qa
  for update to authenticated
  using (public.is_couple_member(couple_id) and author_id = auth.uid())
  with check (public.is_couple_member(couple_id) and author_id = auth.uid());

-- 6. 线上大转盘（今晚听谁的）记录表
create table if not exists public.wheel_spins (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  spinner_id uuid not null references auth.users(id) on delete cascade,
  topic text not null default '今晚听谁的',
  options_text text not null default '',
  result_text text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_wheel_spins_couple_created
  on public.wheel_spins(couple_id, created_at desc);

alter table public.wheel_spins enable row level security;

drop policy if exists "wheel_spins_select" on public.wheel_spins;
create policy "wheel_spins_select" on public.wheel_spins
  for select to authenticated
  using (public.is_couple_member(couple_id));

drop policy if exists "wheel_spins_insert" on public.wheel_spins;
create policy "wheel_spins_insert" on public.wheel_spins
  for insert to authenticated
  with check (public.is_couple_member(couple_id) and spinner_id = auth.uid());

drop policy if exists "wheel_spins_delete" on public.wheel_spins;
create policy "wheel_spins_delete" on public.wheel_spins
  for delete to authenticated
  using (public.is_couple_member(couple_id) and spinner_id = auth.uid());

-- 统一授权 + 开启 Realtime 实时同步
grant select, insert, update, delete on public.miss_pokes, public.daily_qa, public.wheel_spins to authenticated;

do $$
declare
  tbl text;
  tables text[] := array['miss_pokes', 'daily_qa', 'wheel_spins'];
begin
  foreach tbl in array tables loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end;
$$;
