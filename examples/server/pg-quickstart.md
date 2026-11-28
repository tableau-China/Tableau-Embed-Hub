# PostgreSQL 身份后端 · 一键部署（本机）

本目录是**可选后端示例**：默认的纯前端版本不需要 PostgreSQL（数据走浏览器 Mock API）。
本文只针对「需要真实数据库」的场景：**不必手动装 Postgres.app**，一条命令起库，再跑迁移/种子即可。

## 前置

- Node.js 24 + pnpm 12.9.1（仓库已锁定 `packageManager`）
- Docker Desktop（或任意 Docker + Compose 插件）

## 三步启动

```bash
# 0) 进入示例目录并安装依赖
cd examples/server
pnpm install

# 1) 起数据库（127.0.0.1:5432，库 jst_dw，用户 teh）
docker compose up -d

# 2) 建表 + 演示数据（首次即可；幂等，可重复跑）
cp .env.example.pg .env                   # 用 compose 的连接串
pnpm migrate
pnpm seed

# 3) 起后端（终端 A）
pnpm start        # API → http://127.0.0.1:3001

# 4) 起前端（终端 B，仓库根目录）
VITE_API_MODE=http pnpm dev   # 前端 → http://127.0.0.1:5174
```

打开 http://127.0.0.1:5174 ，用演示账号登录（默认共享口令 `password`，如 `admin`）。

## 常用命令

| 操作 | 命令 |
|---|---|
| 看数据库日志 | `docker compose logs -f db` |
| 停库（保留数据） | `docker compose stop` |
| 停库并删数据卷（干净重来） | `docker compose down -v` |
| 进 psql | `docker exec -it teh-postgres psql -U teh -d jst_dw` |
| 重跑迁移/种子 | `pnpm migrate && pnpm seed` |

## 端口冲突

若本机已有 Postgres 占用 5432：

1. 改 `docker-compose.yml` 的 `ports` 为 `"127.0.0.1:5433:5432"`；
2. 改 `examples/server/.env` 的 `DATABASE_URL` 端口为 5433。

## 换成自己的数据库

不使用 Docker 时，只需把 `examples/server/.env` 的 `DATABASE_URL` 指向任意 PostgreSQL 18 实例：

```bash
DATABASE_URL=postgres://<user>:<password>@<host>:5432/<dbname>
```

然后 `pnpm migrate && pnpm seed` 即可（`pnpm migrate` 会自动建 `core` schema）。

## 安全边界（务必阅读）

这是**本机自用**阶段的简化部署，不是生产就绪方案：

- 只监听 `127.0.0.1`；对外访问前必须补 HTTPS、CSRF、速率限制。
- 登录仍用共享演示口令 `password`，服务端不存密码哈希（`password_hash` 列留空）。
- compose 里的 `POSTGRES_PASSWORD` 是**开发用固定口令**，切勿用于生产，务必替换。
- 权限矩阵前端仍在 localStorage，后端按固定角色鉴权。
