-- ============================================================================
-- 我们的两个人 - v10.3 管理员权限增量脚本
-- 允许 车车 (管理员) 在「设置」中帮伴侣修改昵称、城市和头像
-- 请在 Supabase Dashboard -> SQL Editor 中粘贴运行，不影响任何已有数据
-- ============================================================================

drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update" on public.profiles
  for update to authenticated
  using (
    public.is_couple_member(couple_id)
    and (
      id = auth.uid()
      or auth.uid() = 'e5bea047-5b09-48cd-b85e-f7527350ea12'::uuid
    )
  )
  with check (
    public.is_couple_member(couple_id)
    and (
      id = auth.uid()
      or auth.uid() = 'e5bea047-5b09-48cd-b85e-f7527350ea12'::uuid
    )
  );