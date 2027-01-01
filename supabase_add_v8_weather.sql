-- ============================================================================
-- 我们的两个人 - v8 增量脚本：两地天气与温差小卡片
-- 请在 Supabase Dashboard -> SQL Editor 中运行此脚本，不影响任何已有数据
-- ============================================================================

alter table public.profiles
  add column if not exists city_name text not null default '';
