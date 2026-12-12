-- ============================================================================
-- 我们的两个人 - 新增「游戏与亲密申请」板块增量脚本
-- 直接在 Supabase SQL Editor 中运行即可，不会影响任何已有数据
-- ============================================================================

-- 1. 亲密申请 / 互动券表
create table if not exists public.love_requests (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined', 'completed')),
  reply_note text not null default '',
  responder_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. 心动盲盒 / 真心话大冒险抽卡记录表
create table if not exists public.game_draws (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  drawer_id uuid not null references auth.users(id) on delete cascade,
  mode text not null default 'sweet' check (mode in ('sweet', 'spicy')),
  card_type text not null default '大冒险' check (card_type in ('真心话', '大冒险')),
  prompt text not null check (char_length(trim(prompt)) > 0),
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. 索引与 updated_at 触发器
create index if not exists idx_love_requests_couple_created on public.love_requests(couple_id, created_at desc);
create index if not exists idx_game_draws_couple_created on public.game_draws(couple_id, created_at desc);

drop trigger if exists trg_love_requests_updated_at on public.love_requests;
create trigger trg_love_requests_updated_at
before update on public.love_requests
for each row execute function public.set_updated_at();

-- 4. 开启 RLS 与权限策略
alter table public.love_requests enable row level security;
alter table public.game_draws enable row level security;

drop policy if exists "love_requests_select" on public.love_requests;
create policy "love_requests_select" on public.love_requests
  for select to authenticated
  using (public.is_couple_member(couple_id));

drop policy if exists "love_requests_insert" on public.love_requests;
create policy "love_requests_insert" on public.love_requests
  for insert to authenticated
  with check (public.is_couple_member(couple_id) and sender_id = auth.uid());

drop policy if exists "love_requests_update" on public.love_requests;
create policy "love_requests_update" on public.love_requests
  for update to authenticated
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id));

drop policy if exists "love_requests_delete" on public.love_requests;
create policy "love_requests_delete" on public.love_requests
  for delete to authenticated
  using (public.is_couple_member(couple_id) and sender_id = auth.uid());

drop policy if exists "game_draws_select" on public.game_draws;
create policy "game_draws_select" on public.game_draws
  for select to authenticated
  using (public.is_couple_member(couple_id));

drop policy if exists "game_draws_insert" on public.game_draws;
create policy "game_draws_insert" on public.game_draws
  for insert to authenticated
  with check (public.is_couple_member(couple_id) and drawer_id = auth.uid());

drop policy if exists "game_draws_update" on public.game_draws;
create policy "game_draws_update" on public.game_draws
  for update to authenticated
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id));

drop policy if exists "game_draws_delete" on public.game_draws;
create policy "game_draws_delete" on public.game_draws
  for delete to authenticated
  using (public.is_couple_member(couple_id) and drawer_id = auth.uid());

-- 5. 授权给已登录角色 + 开启 Realtime 实时同步
grant select, insert, update, delete on public.love_requests, public.game_draws to authenticated;

do $$
declare
  tbl text;
  tables text[] := array['love_requests', 'game_draws'];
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
