-- ============================================================================
-- 我们的两个人 - 新增「心情日记 · 每日打卡」增量脚本
-- 请在 Supabase Dashboard -> SQL Editor 中运行此脚本，不影响任何已有数据
-- ============================================================================

-- 1. 心情打卡记录表（每人每天一条，可随时修改更新）
create table if not exists public.mood_entries (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  mood_date date not null default current_date,
  mood_key text not null check (mood_key in ('happy', 'love', 'calm', 'tired', 'missing', 'sad', 'spicy')),
  mood_emoji text not null,
  mood_label text not null,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (couple_id, author_id, mood_date)
);

-- 2. 索引与 updated_at 自动更新触发器
create index if not exists idx_mood_entries_couple_date
  on public.mood_entries(couple_id, mood_date desc);

drop trigger if exists trg_mood_entries_updated_at on public.mood_entries;
create trigger trg_mood_entries_updated_at
before update on public.mood_entries
for each row execute function public.set_updated_at();

-- 3. 开启行级安全策略 (RLS)
alter table public.mood_entries enable row level security;

drop policy if exists "mood_entries_select" on public.mood_entries;
create policy "mood_entries_select" on public.mood_entries
  for select to authenticated
  using (public.is_couple_member(couple_id));

drop policy if exists "mood_entries_insert" on public.mood_entries;
create policy "mood_entries_insert" on public.mood_entries
  for insert to authenticated
  with check (public.is_couple_member(couple_id) and author_id = auth.uid());

drop policy if exists "mood_entries_update" on public.mood_entries;
create policy "mood_entries_update" on public.mood_entries
  for update to authenticated
  using (public.is_couple_member(couple_id) and author_id = auth.uid())
  with check (public.is_couple_member(couple_id) and author_id = auth.uid());

drop policy if exists "mood_entries_delete" on public.mood_entries;
create policy "mood_entries_delete" on public.mood_entries
  for delete to authenticated
  using (public.is_couple_member(couple_id) and author_id = auth.uid());

-- 4. 授权给已登录用户 + 开启 Realtime 实时同步
grant select, insert, update, delete on public.mood_entries to authenticated;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'mood_entries'
  ) then
    alter publication supabase_realtime add table public.mood_entries;
  end if;
end;
$$;
