# 部门（Department）

> 同步自 order-center 的「部门」功能（原设计见 `order-center/docs/部门-设计方案.md`，2026-11-27）。
> 本仓库默认是纯前端：部门数据由浏览器内 Mock API（`src/lib/mock-api.ts`）提供；`examples/server/` 提供可选的 Fastify + PostgreSQL 参考实现，口径与 order-center 保持一致。

## 目标

在「全局用户 × 团队」之上增加一层**部门组织树**：部门表达「同团队内谁属于哪个组织」，用户归属一个部门；
部门管理员可**只读**查看自己管理的部门及全部下级部门，系统管理员可全量管理，普通成员看不到部门页。
团队（`core.teams`）仍是工作区/数据隔离边界，两者正交。

## 数据模型

```sql
core.departments (
  id, code, name, description, sort_order, status,
  admin_user_id -> core.users(id) on delete set null,
  created_at, updated_at
)

core.department_closure (
  ancestor_id -> core.departments(id) on delete cascade,
  descendant_id -> core.departments(id) on delete cascade,
  depth,
  primary key (ancestor_id, descendant_id)
)
```

- 树结构以**闭包表**为唯一事实源：每个节点一条 `(id, id, 0)` 自引用；父级由 `depth = 1` 推导，主表不存 `parent_id`。
- `code` 全局唯一、创建后不可改（用于稳定引用）；删除部门前校验无子部门、无成员。
- `core.users.department_id` 非空，默认「未分配(NA)」；迁移会创建 `总部(ROOT)` 根部门与 `未分配(NA)` 子部门，并把已有用户回填到 NA。

## 可见范围

| 身份 | 部门树 / 成员可见范围 | 写操作 |
| --- | --- | --- |
| 系统管理员 | 全部 | 可建/改/移/停用/删除/分配 |
| 部门管理员（`departments.admin_user_id = 我`） | 所管理部门及全部下级部门（只读） | 无 |
| 其他登录用户 | 空（页面无入口） | 无 |

> 本仓库当前没有业务数据表，部门可见范围暂未接入业务列表；如果后续加业务页，按 order-center 的
> `DepartmentScope` 口径接入（登录名集合 + 姓名集合双键，避免“登录名/姓名”两套字段漂移）。

## API

| 方法 | 路径 | 权限 |
| --- | --- | --- |
| GET | `/api/departments` | 登录（按身份收口） |
| GET | `/api/departments/:id/users` | 登录（部门管理员仅限自己管理的子树） |
| POST | `/api/departments` | 系统管理员 |
| PATCH | `/api/departments/:id` | 系统管理员 |
| POST | `/api/departments/:id/move` | 系统管理员 |
| DELETE | `/api/departments/:id` | 系统管理员 |
| POST | `/api/departments/assign` | 系统管理员 |
| POST | `/api/departments/bulk-users` | 系统管理员（批量冻结/解冻/换部门） |

`/api/org` 的 `me` / `users` 会带 `departmentId`、`departmentName`、`isDepartmentAdmin`；用户页的
「部门」列与用户表单的「所属部门」下拉都基于这些字段。

## 前端

- `/departments`：左树右成员，支持建/改/移/停用/删除/分配；新建部门支持选择上级部门与部门管理员；成员列表支持「增加用户」、勾选后批量冻结/解冻/换部门、每页 10 人分页；部门管理员进入时隐藏全部写操作并显示只读提示。
- `/users`：新增「部门」列；用户表单新增「所属部门」下拉（仅系统管理员可改）。
- 权限目录登记 `page.departments`（`defaultRoles: []`，默认 fail-closed；部门管理员由 `actorCan` 隐式放行只读入口）。

## 迁移

`examples/server/db/migrations/002_departments.sql` 幂等：

1. 建 `core.departments` / `core.department_closure`；
2. 播种 `ROOT`（总部）与 `NA`（未分配）及闭包边；
3. 给 `core.users` 加 `department_id`，回填 NA 后收紧为 `NOT NULL`。

`examples/server/db/seed.sql` 的演示用户默认：`admin` 归总部，其余用户归未分配。
