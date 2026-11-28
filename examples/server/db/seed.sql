-- 演示数据：与 v0.15.0 前端种子一致（6 用户 / 3 团队 / 10 条成员关系）
-- 部门默认：admin 归「总部(ROOT)」，其余用户归「未分配(NA)」（部门由 002_departments.sql 初始化）
-- 所有账号的登录口令仍是共享的 password（见 examples/server/src/config.ts 的 DEMO_PASSWORD）

begin;

insert into core.teams (id, name, slug, description, logo, suspended, created_at) values
  (1, 'Acme HQ', 'acme_hq', 'Headquarters workspace · default team of the Administrator', 'building2', false, '2026-08-01T00:00:00Z'),
  (2, 'Acme Analytics', 'acme_analytics', 'Tableau workbooks, views and embedded analytics demos', 'monitor-play', false, '2026-08-02T00:00:00Z'),
  (3, 'Acme Data Platform', 'acme_data_platform', 'Data platform & governance pipeline demos', 'workflow', false, '2026-08-03T00:00:00Z')
on conflict (id) do nothing;

insert into core.users (id, username, name, email, initials, is_system_admin, status, created_at, department_id) values
  (1, 'admin', 'Admin', 'admin@example.com', 'AD', true, 'active', '2026-08-01T00:00:00Z', (select id from core.departments where code = 'ROOT')),
  (2, 'alice.chen', 'Alice Chen', 'alice@example.com', 'AC', false, 'active', '2026-08-02T00:00:00Z', (select id from core.departments where code = 'NA')),
  (3, 'bob.martin', 'Bob Martin', 'bob@example.com', 'BM', false, 'active', '2026-08-03T00:00:00Z', (select id from core.departments where code = 'NA')),
  (4, 'carol.white', 'Carol White', 'carol@example.com', 'CW', false, 'disabled', '2026-08-04T00:00:00Z', (select id from core.departments where code = 'NA')),
  (5, 'dave.kim', 'Dave Kim', 'dave@example.com', 'DK', false, 'active', '2026-08-05T00:00:00Z', (select id from core.departments where code = 'NA')),
  (6, 'eve.torres', 'Eve Torres', 'eve@example.com', 'ET', false, 'disabled', '2026-08-06T00:00:00Z', (select id from core.departments where code = 'NA'))
on conflict (id) do nothing;

insert into core.team_members (team_id, user_id, role, is_default) values
  (1, 1, 'team-admin', true),
  (2, 1, 'analyst', false),
  (3, 1, 'team-admin', false),
  (1, 2, 'analyst', true),
  (3, 2, 'viewer', false),
  (2, 3, 'team-admin', true),
  (1, 3, 'viewer', false),
  (1, 4, 'viewer', true),
  (3, 5, 'analyst', true),
  (3, 6, 'viewer', true)
on conflict (team_id, user_id) do nothing;

-- 显式插入了 id，需要把 identity 序列推到最大值之后
select setval(pg_get_serial_sequence('core.users', 'id'), coalesce((select max(id) from core.users), 1));
select setval(pg_get_serial_sequence('core.teams', 'id'), coalesce((select max(id) from core.teams), 1));

commit;
