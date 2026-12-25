-- 用户 ↔ Tableau Server 用户绑定
--
-- 一个本应用用户可选地绑定一个 Tableau 站点登录名（Tableau 的 `name` / JWT `sub`）：
--   · 绑定后，该用户登录时签发 JWT 的 sub = tableau_username，Tableau 按这个用户的站点权限放行内容；
--   · 未绑定（NULL）时回退到 VITE_TABLEAU_EMBED_USER / TABLEAU_EMBED_USER（兼容旧行为）。
--
-- 约束：
--   · 大小写不敏感唯一 —— 一个 Tableau 用户只能被一个应用用户绑定，避免权限归属漂移；
--   · 不接受空串（空串统一由应用层归一化为 NULL）。

alter table core.users
  add column if not exists tableau_username text;

alter table core.users
  drop constraint if exists users_tableau_username_format;

alter table core.users
  add constraint users_tableau_username_format
    check (
      tableau_username is null
      or (char_length(btrim(tableau_username)) between 2 and 128 and btrim(tableau_username) = tableau_username)
    );

create unique index if not exists users_tableau_username_lower_uidx
  on core.users (lower(tableau_username))
  where tableau_username is not null;
