/**
 * 我们的两个人 - Supabase 前端配置文件
 *
 * 【重要安全提示】
 * 1. 这里只能填写 Supabase 的 Project URL 和 Publishable / Anon Key。
 * 2. 严禁将 Service Role Key 或 Secret Key 写入此文件或任何前端代码中！
 */
window.APP_CONFIG = {
  // 在 Supabase Dashboard -> Project Settings -> API 中获取 Project URL
  SUPABASE_URL: 'https://ekgzfdhmveftrpryqcsi.supabase.co/rest/v1/',

  // 在 Supabase Dashboard -> Project Settings -> API 中获取 Publishable Key (或 anon public key)
  SUPABASE_ANON_KEY: sb_publishable_okaP2UpgXYVYaUEI-RINOw_x_4n9XcH',

  // 私有图片存储桶名称（需与 supabase_init.sql 中一致）
  STORAGE_BUCKET: 'couple-media'
};
