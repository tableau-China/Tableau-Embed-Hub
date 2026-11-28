# 可选示例

- [`server/`](./server/README.md)：Fastify + PostgreSQL 的真实身份后端参考实现，包含用户、团队、部门与登录会话。
  前端默认不需要它（默认走浏览器 Mock API）；需要真实数据库时按 [server/README.md](./server/README.md) 启动，
  并在仓库根目录用 `VITE_API_MODE=http pnpm dev`。
- 设计说明与接口契约见 [`docs/backend-postgres.md`](../docs/backend-postgres.md)。
