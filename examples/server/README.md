# 可选身份后端（Fastify + PostgreSQL 参考实现）

可选的真实后端示例：用户、团队、成员关系、部门与登录会话的 Fastify + PostgreSQL 实现。
**前端默认不依赖本目录**（默认走 `src/lib/mock-api.ts` 的浏览器 Mock API）；只有需要真实数据库时才启动本示例。完整设计见 [docs/backend-postgres.md](../../docs/backend-postgres.md)。

> 💡 **不想手动装 PostgreSQL？** 本目录提供 `docker-compose.yml` 与
> [pg-quickstart.md](./pg-quickstart.md)：`docker compose up -d` 起库后运行迁移/种子即可。

## 本地运行

```bash
cd examples/server
pnpm install

# 1) 建库（只需一次；也可用本目录 docker compose）
createdb -h 127.0.0.1 -U apple jst_dw

# 2) 迁移 + 演示数据
pnpm migrate
pnpm seed

# 3) 启动 API（默认 127.0.0.1:3001）
pnpm start
```

前端另开一个终端，在仓库根目录：

```bash
VITE_API_MODE=http pnpm dev   # http://127.0.0.1:5174
```

Vite 会把 `/api` 代理到 `http://127.0.0.1:3001`，Cookie 同源下发，不需要 CORS。

## 默认配置

| 变量 | 默认值 | 说明 |
|---|---|---|
| `HOST` | `127.0.0.1` | 只监听本机环回 |
| `PORT` | `3001` | API 端口 |
| `DATABASE_URL` | `postgres://apple@127.0.0.1:5432/jst_dw` | 本机 Postgres.app |
| `DEMO_PASSWORD` | `password` | 演示阶段共享登录口令 |
| `NODE_ENV` | 未设置 | 生产设为 `production` 时 Cookie 带 `Secure` |

复制 `.env.example` 为 `.env` 可覆盖（`.env.example.pg` 是配合 docker compose 的版本）；不建 `.env` 时以上默认值即可跑通。

## 数据表（`core` schema）

- `core.users`：全局用户；用户名大小写不敏感唯一
- `core.teams`：团队；slug 唯一且不可改
- `core.team_members`：成员关系 + 岗位 + 默认团队（每人最多一条默认）
- `core.departments`：部门（编码唯一、建后不可改、可指定部门管理员）
- `core.department_closure`：部门树的闭包表（树结构唯一事实源，每个节点一条 depth=0 自引用）
- `core.sessions`：HttpOnly Cookie 对应的服务端会话（库里只存 token 的 SHA-256）
- `core.schema_migrations`：迁移记录

迁移文件在 `db/migrations/`，演示数据在 `db/seed.sql`（幂等）。

## API

| 方法 | 路径 | 权限 |
|---|---|---|
| POST | `/api/auth/login` | 公开（共享演示口令） |
| POST | `/api/auth/logout` | 公开 |
| GET | `/api/auth/me` | 登录 |
| GET | `/api/org` | 登录 |
| GET | `/api/departments` | 登录（系统管理员全部；部门管理员只看自己管理的子树；其他人空） |
| GET | `/api/departments/:id/users` | 登录（部门管理员仅限自己管理的子树） |
| POST | `/api/departments` | 系统管理员 |
| PATCH | `/api/departments/:id` | 系统管理员 |
| POST | `/api/departments/:id/move` | 系统管理员 |
| DELETE | `/api/departments/:id` | 系统管理员 |
| POST | `/api/departments/assign` | 系统管理员 |
| POST | `/api/users` | 系统管理员 |
| PATCH | `/api/users/:id` | 系统管理员；本人可改资料/登录名 |
| POST | `/api/users/:id/status` | 系统管理员 |
| DELETE | `/api/users/:id` | 系统管理员 |
| POST | `/api/users/:id/password` | 系统管理员（当前只写时间戳） |
| POST | `/api/me/password` | 本人（校验共享口令） |
| POST | `/api/teams` | 系统管理员 |
| PATCH | `/api/teams/:id` | 系统管理员 / 该团队 team-admin |
| POST | `/api/teams/:id/status` | 系统管理员 |
| DELETE | `/api/teams/:id` | 系统管理员 |
| POST | `/api/teams/:id/members` | 系统管理员 / 该团队 team-admin |
| PATCH | `/api/teams/:id/members/:userId` | 系统管理员 / 该团队 team-admin |
| DELETE | `/api/teams/:id/members/:userId` | 系统管理员 / 该团队 team-admin |

## 边界（当前阶段）

- **口令仍是共享的 `password`**：服务端校验它，但不存密码哈希；`password_hash` 列留空，接真实口令时启用。
- **只监听 127.0.0.1**：本地自用。对外访问前必须补 HTTPS、CSRF、速率限制与真实口令。
- **权限矩阵仍在 localStorage**：服务端按固定角色（系统管理员 / 团队管理员）鉴权；`/permissions` 勾选暂不影响后端。
- **演示身份切换**：左下角用户菜单会用共享口令重新登录目标账号；接真实口令后应删除该入口。
