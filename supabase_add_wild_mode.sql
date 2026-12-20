-- ============================================================================
-- 我们的两个人 - 新增「深夜大胆」游戏模式增量脚本
-- 请在 Supabase Dashboard -> SQL Editor 中运行此脚本，不影响任何已有数据
-- ============================================================================

alter table public.game_draws
  drop constraint if exists game_draws_mode_check;

alter table public.game_draws
  add constraint game_draws_mode_check
  check (mode in ('sweet', 'spicy', 'wild'));
