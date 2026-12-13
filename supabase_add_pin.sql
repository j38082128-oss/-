-- ============================================================================
-- 我们的两个人 - 恋爱日历「首页置顶倒计时」增量脚本
-- 请在 Supabase Dashboard -> SQL Editor 中运行此脚本，不影响任何已有数据
-- ============================================================================

alter table public.anniversaries
  add column if not exists is_pinned boolean not null default false;
