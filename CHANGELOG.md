# Changelog（变更记录）

> 每次版本变更在此记录。**跨文件检查**：版本号需与 `package.json`、侧边栏版本显示、`PROGRESS.md`、本文件四者保持一致。

## 版本对照表

| 版本 | package.json | 侧边栏显示 | PROGRESS.md | CHANGELOG 条目 | 日期 |
| --- | --- | --- | --- | --- | --- |
| 0.19.0 | ✅ `0.19.0` | ✅ `v0.19.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0190---2026-12-25) | 2026-12-25 |
| 0.18.0 | ✅ `0.18.0` | ✅ `v0.18.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0180---2026-12-25) | 2026-12-25 |
| 0.17.3 | ✅ `0.17.3` | ✅ `v0.17.3`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0173---2026-12-25) | 2026-12-25 |
| 0.17.2 | ✅ `0.17.2` | ✅ `v0.17.2`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0172---2026-12-08) | 2026-12-08 |
| 0.17.1 | ✅ `0.17.1` | ✅ `v0.17.1`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0171---2026-11-29) | 2026-11-29 |
| 0.17.0 | ✅ `0.17.0` | ✅ `v0.17.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0170---2026-11-28) | 2026-11-28 |
| 0.16.0 | ✅ `0.16.0` | ✅ `v0.16.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0160---2026-11-27) | 2026-11-27 |
| 0.15.0 | ✅ `0.15.0` | ✅ `v0.15.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0150---2026-11-08) | 2026-11-08 |
| 0.14.8 | ✅ `0.14.8` | ✅ `v0.14.8`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0148---2026-10-23) | 2026-10-23 |
| 0.14.7 | ✅ `0.14.7` | ✅ `v0.14.7`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0147---2026-10-23) | 2026-10-23 |
| 0.14.6 | ✅ `0.14.6` | ✅ `v0.14.6`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0146---2026-10-23) | 2026-10-23 |
| 0.14.5 | ✅ `0.14.5` | ✅ `v0.14.5`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0145---2026-10-23) | 2026-10-23 |
| 0.14.4 | ✅ `0.14.4` | ✅ `v0.14.4`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0144---2026-10-23) | 2026-10-23 |
| 0.14.3 | ✅ `0.14.3` | ✅ `v0.14.3`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0143---2026-10-23) | 2026-10-23 |
| 0.14.2 | ✅ `0.14.2` | ✅ `v0.14.2`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0142---2026-10-23) | 2026-10-23 |
| 0.14.1 | ✅ `0.14.1` | ✅ `v0.14.1`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0141---2026-10-23) | 2026-10-23 |
| 0.14.0 | ✅ `0.14.0` | ✅ `v0.14.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0140---2026-10-23) | 2026-10-23 |
| 0.13.4 | ✅ `0.13.4` | ✅ `v0.13.4`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0134---2026-10-20) | 2026-10-20 |
| 0.13.3 | ✅ `0.13.3` | ✅ `v0.13.3`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0133---2026-10-12) | 2026-10-12 |
| 0.13.2 | ✅ `0.13.2` | ✅ `v0.13.2`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0132---2026-10-12) | 2026-10-12 |
| 0.13.1 | ✅ `0.13.1` | ✅ `v0.13.1`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0131---2026-10-11) | 2026-10-11 |
| 0.13.0 | ✅ `0.13.0` | ✅ `v0.13.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0130---2026-10-09) | 2026-10-09 |
| 0.12.0 | ⚠️ 未单独发布（并入 0.13.0） | — | ✅ 已同步 | ✅ [本节](#0120---2026-10-09) | 2026-10-09 |
| 0.11.1 | ✅ `0.11.1` | ✅ `v0.11.1`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0111---2026-10-08) | 2026-10-08 |
| 0.11.0 | ✅ `0.11.0` | ✅ `v0.11.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0110---2026-10-07) | 2026-10-07 |
| 0.10.1 | ✅ `0.10.1` | ✅ `v0.10.1`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0101---2026-10-04) | 2026-10-04 |
| 0.10.0 | ✅ `0.10.0` | ✅ `v0.10.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#0100---2026-09-23) | 2026-09-23 |
| 0.9.0 | ✅ `0.9.0` | ✅ `v0.9.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#090---2026-09-21) | 2026-09-21 |
| 0.8.1 | ✅ `0.8.1` | ✅ `v0.8.1`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#081---2026-09-21) | 2026-09-21 |
| 0.8.0 | ✅ `0.8.0` | ✅ `v0.8.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#080---2026-09-21) | 2026-09-21 |
| 0.7.1 | ✅ `0.7.1` | ✅ `v0.7.1`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#071---2026-09-19) | 2026-09-19 |
| 0.7.0 | ✅ `0.7.0` | ✅ `v0.7.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#070---2026-09-19) | 2026-09-19 |
| 0.5.0 | ✅ `0.5.0` | ✅ `v0.5.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#050---2026-09-18) | 2026-09-18 |
| 0.4.2 | ✅ `0.4.2` | ✅ `v0.4.2`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#042---2026-09-18) | 2026-09-18 |
| 0.4.1 | ✅ `0.4.1` | ✅ `v0.4.1`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#041---2026-09-04) | 2026-09-04 |
| 0.4.0 | ✅ `0.4.0` | ✅ `v0.4.0`（`src/config/app.ts`） | ✅ 已同步 | ✅ [本节](#040---2026-09-04) | 2026-09-04 |
| 0.2.1 | ✅ `0.2.1` | ✅ `v0.2.1` | ✅ 已同步 | ✅ [本节](#021---2026-08-16) | 2026-08-16 |
| 0.2.0 | ✅ `0.2.0` | ✅ `v0.2.0` | ✅ 已同步 | ✅ [本节](#020---2026-08-16) | 2026-08-16 |
| 0.1.0 | ✅ `0.1.0` | ✅ `v0.1.0` | ✅ 已同步 | ✅ [本节](#010---2026-08-16) | 2026-08-16 |

> 约定：新版本发布时，先升 `package.json` 的 `version`，再更新本表与下方条目。

> ⚠️ **0.12.0（登录页模板）与 0.13.0 在同一次提交里一起发布**：0.12.0 的内容线先完成但未单独发布，
> 线上版本号因此直接从 `0.11.1` 跳到 `0.13.0`。两条记录都留在本文件里以便追溯。

> 📌 **0.13.1 的范围**：把 2026-10-09 与 2026-10-11 两条「未发布」内容线**一起收口**（TS 7 dev 刷新、README 排版重做、
> 登录框「纸上语言」换装），并补上 README 宣传向重构、页面截图、`@/` 别名修复与文档绝对路径订正。

## [0.19.0] - 2026-12-25

### Added

- **工作簿浏览全链路对齐 Tableau Online**（参照 10ax.online / xilejunchina 的「浏览 → 项目 → 工作簿 → 视图」）：
  浏览页标题「浏览」+ 范围下拉「顶层项目 / 所有项目 / 所有工作簿」，工具条带文字标签
  `卡大小: 查看方式: 排序依据: 内容类型:` 与 `切换筛选器`；项目详情把子项目 / 工作簿 / 数据源 / 流程
  混排进同一网格（默认按类型排序），支持内容类型筛选、全选、网格视图 / 列表视图；
  新增 `workbook-detail.tsx`（`?workbook=<id>` 工作簿详情：面包屑 + 所有者/修改时间/数据提取 +
  「视图 N」选项卡 + 视图卡片网格）；视图页隐藏全局 Header，仅留 56px 顶部路径栏 + 全高画布，
  `TableauEmbed` 恢复 `toolbar=top` 与工作表标签。
- 新增 `content-toolbar.tsx`、`project-card.tsx`、`workbook-detail.tsx`、`content-cards.tsx`、
  `project-group.ts`（含 `project-group.test.ts` 7 条纯函数用例）。
- 新增 `fetchDatasources()` 与 `fetchFlows()`；`fetchWorkbooks` 增补 `owner / description / hasExtracts /
  sheetCount` 字段；新增 `site-flows` 能力域（`tableau:content:read` + `tableau:flows:read`，
  examples/server 的 `ALLOWED_SCOPES` 同步）。

### Changed

- 工作簿页改为 Tableau Online 的层级与文案：面包屑统一以「浏览」开头；移除「按项目 / 按工作簿」自造切换与
  「Tableau Online 工作簿」副标题；旧 `/workbooks` 重定向桩透传 `project` / `workbook` / `view` 查询参数。
- 新增 i18n 三语 key（`workbooks.*`、`views.breadcrumb`）。

### Verified

- `pnpm typecheck` / `pnpm lint`（0 error）/ `pnpm test`（15 文件 158 用例）/ `pnpm build` /
  `pnpm check:i18n` / `check:i18n:keys` / `check:routes` / `check:team-routes` 全过。
- 无头 Chrome 实测：浏览页 8 张顶层项目卡、范围菜单 8/10/16；default 项目页 5 张混排卡；
  工作簿详情 `视图 2` + 所有者/修改时间/数据提取；视图页 `tableau-viz toolbar=top`。

## [0.18.0] - 2026-12-25

### Added

- **用户 ↔ Tableau Server / Cloud 用户绑定**（`/users` 新增「Tableau 用户」列 + 行末绑定入口）：
  系统管理员可从 Tableau 站点用户下拉选择（带登录名/展示名/站点角色）或手动输入登录名，也可解除绑定。
  绑定后该用户登录时 JWT `sub` 使用绑定值，REST 与嵌入视图均由 Tableau 按该用户权限放行；未绑定回退
  `VITE_TABLEAU_EMBED_USER`，旧配置行为不变。详见 [docs/tableau-user-binding.md](./docs/tableau-user-binding.md)。
- **数据模型与 API**：新增迁移 `examples/server/db/migrations/003_tableau_user_binding.sql`
  （`core.users.tableau_username` + 大小写不敏感部分唯一索引）；`POST /api/users` 与
  `PATCH /api/users/:id` 支持 `tableauUsername`；浏览器 Mock API 同步支持。
- **可选后端 JWT 签发 `POST /api/tableau/token`**（`VITE_API_MODE=http`）：
  `sub` 由服务端从 HttpOnly 会话 + `core.users.tableau_username` 推导，前端只能申请 scope，
  凭据从 `TABLEAU_CLIENT_ID` / `TABLEAU_SECRET_ID` / `TABLEAU_SECRET_VALUE` 读取、不进 bundle ——
  这是「按登录人隔离 Tableau 权限」真正的服务端安全边界。
- **缓存与嵌入隔离**：所有 Tableau Query 键、REST 认证键、预览图 Cache API 键都带当前 `sub`；
  切用户/改绑定时清空 Query 缓存并卸载旧 `TableauViz`，避免串数据；`/help` 环境检查卡显示「当前 Tableau 身份」。
- **i18n**：三语各新增 27 个 key（`tableauBinding.*`、`users.tableau/unbound/bindTableau`、`help.config.tableauIdentity*`）。

### Verified

- `pnpm typecheck` / `pnpm lint`（0 error）/ `pnpm test`（15 文件 158 用例）/ `pnpm build` 全绿；
  `pnpm check:i18n` / `check:i18n:keys` / `check:routes` / `check:versions` 全过；
  `examples/server` 的 `pnpm typecheck` 通过；新增 `pnpm check:tableau-binding`
  浏览器端到端用例（绑定 → JWT sub 切换 → 权限内容隔离 → 唯一约束 → 解绑回退）通过。

## [0.17.3] - 2026-12-25

### Changed

- **TypeScript 7 编译器 7.1.1-rc → 7.1.2（正式版）**：`@typescript/native` 由 `npm:typescript@7.1.1-rc`
  升至 `npm:typescript@7.1.2` —— 这正是 0.17.2 里写的「两周内出正式版 `7.1.2`」那一步，
  **7.1 的 RC 通道到此结束**。`typescript`（`npm:@typescript/typescript6@6.0.2`）**保持不动**：
  typescript-eslint 的 peer 仍为 `>=4.8.4 <6.1.0`，两份并存的「阶段 2」仍未到期。
- **顺带把 TS 引用改到 stable 的说法**：README 中英文的「TypeScript 为什么装了两份」把
  `@typescript/native` 从「RC 通道」改为 stable；「阶段 1」那条从「待做」改为已完成（7.1.2）。
- **依赖巡检升级（2026-12-25）**：19 项待升级全部清零，首次跨 `i18next` 26.7.2→**27.2.17** /
  `react-i18next` 17.1.13→**18.0.5** 两个 major；`radix-ui` 1.8.4→1.9.1、`lucide-react`
  1.89.0→1.96.0、`vite` 8.4.2→8.4.6、`eslint` 10.16.0→10.17.0、`typescript-eslint` 8.75.0→8.77.0、
  `@tanstack/router-plugin` 1.170.1→1.170.3、`@tanstack/react-table` 9.3.1→9.3.8、
  `tw-animate-css` 1.4.0→1.5.0、`lightweight-charts` 5.3.0→5.4.0 等其余 17 项一并更新。
  **解除 6 项精确锁定**（`lucide-react` / `@types/react` / `@types/node` / `shadcn` /
  `typescript-eslint` / `vitest` 改 `^`）；`typescript`（TS 6 别名，peer `<6.1.0`）与
  `@typescript/native`（TS 7 编译器，需显式升级决策）继续精确锁定。
  i18next 27 的 `strictInterpolationChecks` 导致 `login-config-page.tsx` 4 处
  `t(check.messageKey, check.params)` 报类型错，改为 `check.params ?? {}`。

### Verified

- `tsc --version` = `7.1.2`、`tsc6 --version` = `6.0.3`；`tsc -b --force` 0 error。
- `pnpm lint` 0 error（38 个既有 warning）、`pnpm test` 13 文件 / 144 用例全过、
  `pnpm build` 成功（vite 1.92s + PWA 86 项预缓存）。
- `pnpm check:versions` 在 7.1.2 之后不再报 `@typescript/native` 待升级。
- 升级后全量复验：`pnpm check:versions` 45 项待升级 **0**（暂缓 `@types/node` 1 项）；
  `typecheck` / `lint`（0 error）/ `test`（144）/ `build` 全绿；6 项静态 check + 5 套浏览器用例
  （login / permissions / filters / smtp / account）全部通过。

## [0.17.2] - 2026-12-08

### Changed

- **TypeScript 7 编译器切 RC 通道**：`@typescript/native` 由 `npm:typescript@7.1.0-beta` 升至 `npm:typescript@7.1.1-rc`（TS 7.1 于 2026-12-04 发布 RC，功能已冻结，官方称两周内出正式版 `7.1.2`）。`typescript`（`@typescript/typescript6@6.0.2`）保持不动——typescript-eslint 8.75.0 的 peer 仍为 `>=4.8.4 <6.1.0`，两份并存的第二阶段仍未解锁。
- **依赖巡检升级（2026-12-08）**：范围内 12 项 + 跨范围 3 项，共 15 个包升到当时最新 —— `@tanstack/react-router` 1.171.0、`@tanstack/router-plugin` 1.170.1、`@tanstack/react-query` / `-devtools` / `eslint-plugin-query` 5.108.7、`eslint` 10.16.0、`globals` 17.15.0、`jose` 6.3.1、`vite` 8.4.2、`@fontsource-variable/geist` 5.3.1、`radix-ui` 1.8.4、`tailwind-merge` 3.7.3、`lucide-react` 1.89.0、`shadcn` 4.24.1、`typescript-eslint` 8.75.0（三个精确锁定的包按惯例改 package.json）。`@types/node` 维持 24.19.4（类型线必须与 Node 24 运行时同 major）。**暂不升 `i18next` 26→27 / `react-i18next` 17→18**：均为 major，需单独评估 i18n 破坏性变更。
- **README 补「阶段 2」判据现状**：中英文 README 的「TypeScript 为什么装了两份」追加 2026-12-08 实测结论（parser 加载即 `require("typescript")`、TS 7 根导出只有版本桩）、三条判据现状表，以及上游 `EXPERIMENTAL_backend: 'tsgo'` 的进展与局限。

### Verified

- `tsc --version` = `7.1.1-rc`、`tsc6 --version` = `6.0.3`；`tsc -b --force` 与 `tsc6 -b --force` 双线 0 error。
- `pnpm lint` 0 error（32 个既有 `react-refresh` warning）、`pnpm test` 13 文件 / 144 用例全过、`pnpm build` 成功（vite 541ms + PWA 86 项预缓存）。
- `pnpm check:versions`：45 个依赖中 42 个已最新，仅剩 i18next / react-i18next 两个 major 待决策；`@typescript/native` 不再被报为待升级。

## [0.17.1] - 2026-11-29

### Added

- **首页指标视觉**：首页新增四张指标卡（团队成员 / 可访问页面 / 待处理事项 / 可登录成员）、岗位分布 SVG 环图与可视化说明弹层；不引入额外图表库，README 与英文 README 截图同步更新。
- **默认演示视图**：收藏与最近访问首次进入时默认展示三个演示视图（Superstore Overview / Performance / Regional）；用户主动清空后保持空状态。

### Changed

- **导航结构**：设置分组调整为「团队 → 用户 → 部门 → 权限」；新增 Tableau 折叠菜单，包含工作簿、视图、站点用户、定时任务，默认展开；股票行情 / K 线图归入「可视化 Demo」折叠菜单。
- **首页文案**：默认「仪表板」统一改为「首页」（zh-CN / zh-TW / en-US）。
- **股票行情**：每日交易明细改用公共 DataTable，增加每页条数选择、页码导航、首末页与排序能力。
- **部门页**：成员列表增加分页、批量冻结/解冻/换部门、增加用户、部门管理员只读态；新建部门支持选择上级部门与部门管理员；用户页支持 `?user=` 深链打开编辑弹窗。
- **可选后端**：`examples/server` 的批量用户操作增加目标部门与管理权限校验；部门 API 文档同步更新。

### Fixed

- 移除部门页 `set-state-in-effect` 反模式；修复分页成员选择、`existingIds`、新建部门上级覆盖、`/users?user=` 失效链接等问题。
- `check:bundle` 总 JS gzip 预算由 603 调至 610 KB（部门页成员批量 UI、股票明细 DataTable 分页与首页指标视觉；首屏预算保持 262 KB）。

### 验证

`pnpm typecheck`、`pnpm test`（144 passed）、`pnpm build`、`pnpm lint`（0 errors）通过；
`check:bundle` / `check:i18n` / `check:i18n:keys` / `check:permissions` 15/15 / `check:filters` 7/7 / `check:team-routes` 16/16 / `check:account` 8/8 通过。

---

## [0.17.0] - 2026-11-28

### Changed（开源结构）

- **默认纯前端运行**：新增浏览器内 Mock API（`src/lib/mock-api.ts`），覆盖登录、组织快照、用户/团队/部门全部接口，数据保存到 localStorage；`pnpm dev` 不再需要 PostgreSQL 或后端。
- **可选后端独立**：原 `server/` 整体移动到 `examples/server/`，移出根 pnpm workspace，不再提供根目录 `dev:api` / `db:migrate` / `db:seed` 脚本；需要真实数据库时按 `examples/server/README.md` 单独安装启动。
- **配置**：新增 `VITE_API_MODE=mock|http`（默认 mock）；真实后端模式由 Vite 继续代理 `/api` 到 `127.0.0.1:3001`。
- **文档**：新增/整理 `docs/backend-postgres.md`（表结构、API 契约、迁移步骤与安全边界），README/README.en 与 `.env.example` 同步说明纯前端默认值与可选后端。
- **体积预算**：总 JS gzip 600 → 603 KB（Mock API 懒加载 chunk 约 4 KB；首屏预算 262 KB 不变）。

### 验证

`pnpm install --frozen-lockfile`、`pnpm build`、`pnpm typecheck`、`pnpm test`（144 passed）通过；
`check:i18n` / `check:i18n:keys` / `check:routes` 通过；
`check:filters` 7/7、`check:permissions` 15/15、`check:team-routes` 16/16、`check:account` 8/8、`check:login` 8/8 通过；
`examples/server` 独立 `pnpm typecheck` 与 `/api/health` 冒烟通过。

---

## [0.16.0] - 2026-11-27

### Added

- **部门（Department）管理**：新增 `core.departments` + `core.department_closure` 闭包表；
  用户默认归属「未分配(NA)」，部门管理员可只读查看本部门及下级，系统管理员可建/改/移/停用/删除/分配。
  同步落地 `/departments` 页面、用户页「部门」列与用户表单部门下拉、三语文案与权限目录 `page.departments`。
- **身份底座切到 PostgreSQL**：`server/` 提供 Fastify + PostgreSQL 的用户/团队/成员/会话接口，
  前端通过 `/api` 读取真实数据（设计文档现为 `docs/backend-postgres.md`）。
- **PWA 更新提示**：`pwa-update-notifier` 独立组件，生产环境挂载，发现新版本时提示刷新。

### Changed

- `check:bundle` 首屏静态 JS 预算 260 → 262 KB（部门页三语文案与导航接线，部门页本身为懒加载 chunk）。
- `check:filters` 用户表列数断言随「部门」列更新：管理员 7→8 列、非管理员 6→7 列。

### 本地验证

`pnpm build` / 前后端 `typecheck` / `pnpm test`（144 passed）通过；
`check:filters` 7/7、`check:permissions` 15/15、`check:team-routes` 16/16 通过；
部门 API + 浏览器端到端验证通过（创建用户、部门归属、部门管理员只读、普通成员拦截）。

---

## [0.15.0] - 2026-11-08

### Added（底座能力）：中文默认界面 + 标准数据表 + 命令面板 + 表单契约 + 国内账号流

这一版把「底座」补齐到可以直接被别的项目接走：列表、导航、语言、表单、账号流五件事各有一套公共件，
新页面照着抄即可，而不是每页重写。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/i18n/locales/zh-CN/common.json`、`zh-TW/common.json` | **新增**两套完整词典（各 1119+ key，与 en-US 严格同键） |
| `src/i18n/index.ts` | 默认语言改为 **zh-CN**；其余语言按需 `dynamic import`；初始语言显式读 `localStorage.language`（显式设 `lng` 会让 i18next 的 detector 失效，这是「切了英文刷新又变回中文」的根因）；缺失词条经 `logger` 在 DEV 提示 |
| `src/components/language-toggle.tsx` | 三语切换（简体中文 / 繁體中文 / English），语言目录来自 `src/i18n/index.ts` 单一数据源 |
| `src/lib/i18n-format.ts` | **新增**：日期/时间/数字按当前语言格式化，钉死「一周从周一开始」（`WEEK_START = 1`）；`lib/utils.formatDateTime` 与各页面的 `toLocale*` 全部收口到这里 |
| `src/components/data-table/*`、`src/hooks/use-table-url-state.ts` | **新增**标准数据表公共件（排序/筛选/分页/行选择/列显隐+密度、服务端模式）+ 把列表状态挂到 URL 的 hook；`/users` 作为首个使用者重写 |
| `src/components/command-palette.tsx`、`src/hooks/use-command-palette.ts` | **新增**全局命令面板（`Ctrl/Cmd+K`），条目来自 `ROUTE_CATALOG` + 当前团队，权限过滤；`header` 增加触发按钮 |
| `src/components/form-schema.ts`、`src/features/settings/*` | **新增** zod 表单契约（`defineFormSchema` + `useZodForm` → 复用 `FormField` 的 `FieldIssue` 与「碰过才报」时机）；设置页收成 **资料 / 外观 / 通知** 三块 |
| `src/features/auth-phone/*`、`src/routes/{phone-login,sms-login,forgot-password}.tsx` | **新增**国内账号流三页（手机号登录 / 验证码 / 忘记密码，纯前端演示，真实校验留给服务端） |
| `src/lib/login.ts`、`src/features/login/*` | 第三方目录扩为 5 家：GitHub / Google + **飞书 / 钉钉 / 企业微信**；国内三家用 `kind: 'domestic'` 标记，登录页单独一行渲染，**配置项与 Google 完全一致**（Client ID / 授权端点 / 回调 / scope） |
| `src/routes/config.third-party.tsx`、`src/features/config/login-config-page.tsx` | **拆页**：第三方 provider 配置独立成 `/config/third-party`，`/config/login` 只保留登录样式 + 宣传图；两页共用同一份 `LoginConfig` |
| `src/config/permissions.ts` | **按钮级权限落地**：`ACTION_CATALOG` 登记 `action.users.create` / `action.users.resetPassword`，`ActionKey` 由目录派生 |
| `src/features/permissions/permissions-page.tsx` | 动作行嵌在所属页面行下面（缩进 + 「按钮」徽章）；整列「All / Clear」一并覆盖动作键 |
| `src/routes/users.tsx` | 「添加用户」「重置密码」两个按钮改由 `useCan()` 守卫（页面可见 ≠ 允许操作） |
| `src/features/errors/error-pages.tsx`、`src/routes/{401,500}.tsx` | **新增** 401（会话失效 → 回登录）与 500（**复用**现有带 errorId 的错误页，不另写一套视觉） |
| `src/routes/t.$teamSlug.index.tsx`、`src/features/tableau/dashboard-recents-card.tsx`、`src/features/registry-ui.tsx` | **工作台重做**：快捷入口（按权限从目录派生）+ 待处理事项（冻结账号/冻结团队/空团队）+ 团队概览（成员与岗位分布）+ 可选功能区块（Tableau「最近访问」）。**移除全部假数据**（收入 / 在线率 / 活跃任务） |
| `src/components/thumbnail-card.tsx`、三个 Tableau 列表页 | 缩略图样式对齐参考实现：卡片标题独占一行、`info`/「更多」下移到元数据行（日期 · info · 访问次数 靠左，更多靠右）；网格改用 `repeat(auto-fill, minmax(200px, 1fr))`；新增 `overlayCaption` / `dateTitle` |
| `package.json` | 依赖新增 `@tanstack/react-table ^9.3.1`、`zod ^4.6.7` |
| `scripts/capture-readme-shots.mjs` | **修既有 bug**：v0.14.9 加了登录会话门禁后，脚本没有种会话，`/users`、`/permissions`、`/t/*` 全被重定向到 `/login`，README 四张截图实际全是登录页（两张图字节数完全相同即是证据）。现改为先 `seedDemoSession()` 再截图，并把语言固定为 zh-CN、种几条「最近访问 / 收藏」让图能体现对应区块 |
| `README.md` / `README.en.md` / `docs/images/*.png` | 同步 v0.15.0：技术栈补 TanStack Table 9 / zod、按钮级权限从「未实现」改为已落地、新增四节（标准数据表 / 命令面板 / 表单契约 / 国内账号流与错误页）、通用件表与路线图补条目；四张截图按新界面重拍 |

### Changed（破坏性 / 行为变更）

| 变更 | 影响与迁移 |
| --- | --- |
| **默认界面语言 zh-CN** | 首次访问不再是英文。`localStorage.language` 有值则尊重（切过英文的用户不受影响）；`en-US` 词典保留并作为第二种语言 |
| **`/config/login` 拆分** | 第三方 provider 配置移到 `/config/third-party`（侧栏顺序：**第三方登录 → SMTP → 登录页 → 组件**）；`/config` 的落点改为 `third-party → smtp → login` |
| **`@tanstack/react-table` 9.x** | v9 是破坏性重写（`useReactTable` → `useTable`、`get*RowModel` → `create*RowModel`、`table.getState()` 移除）。本仓库用 `TABLE_FEATURES`（`stockFeatures` + 六个行模型工厂）统一特性组合，页面只写 `AppColumnDef<TData, TValue>` |
| **`ACTION_CATALOG` 不再为空** | 权限矩阵多出两行；已持久化的授权矩阵里没有这两个键 = 未授权（fail-closed），系统管理员恒为 `*` 不受影响 |
| **浏览器校验脚本固定 en-US** | `scripts/lib/seed-session.mjs` 新增 `resetStorage()`：每个用例清空 localStorage 后把 `language` 钉回 `en-US`。这些脚本断言的是**行为**，与产品默认中文互不影响；否则会把「中文渲染」误判成回归 |

### 设计说明

| 决策 | 理由 |
| --- | --- |
| 语言不交给 LanguageDetector 决定 | 显式设 `lng` 会让 detector 的 localStorage 检测失效；而底座要求「首访中文」，同时必须尊重用户手动切换（以及 CI 里钉 en-US 的浏览器用例），因此显式读 `localStorage.language`，缺失才回落 zh-CN |
| 国内三家并入 `OAUTH_PROVIDERS` 而非另开目录 | 用户要求「与 Google 同等待遇」。合并后配置页/预检/归一化/登录页渲染全部复用一套代码；代价是 `login.test.ts` 与 `check:login` 的目录断言要同步改成 5 家 |
| 数据表用 v9 原生 API，不走 `/legacy` | v9 自带 v8 兼容层，但那是过渡入口；新项目直接用 `useTable` + 特性组合，避免一年后再迁一次 |
| 动作用 `action.*` 独立命名空间 | 授权支持通配；若写成 `page.users.create`，一条 `page.users.*` 会顺带把动作权限授出去 —— 页面可见 ≠ 允许操作 |
| 500 页复用现有错误页 | 运维只认「错误号」一个值；两套视觉会让用户报错时不知道该抄哪个 |

### 本地验证

`pnpm typecheck` 0 error；`pnpm lint` 0 error（20 条既有 fast-refresh warning）；`pnpm build` 通过；
`pnpm test` **135 passed**；`check:i18n`（三语 1131 key 全对齐）/ `check:i18n:keys` / `check:routes` 全绿；
浏览器套件：`check:filters` 7/7、`check:login` **8/8**（新增 `/config/third-party` 用例）、`check:account` 8/8、
`check:permissions` 15/15（**17 路由 × 5 角色**，矩阵含 2 行动作权限）、`check:smtp` 6/6、`check:team-routes` 16/16。

> 迁移提示：老浏览器若已存授权矩阵，`/config/third-party` 与新动作键均视为未授权（fail-closed），
> 系统管理员在 `/permissions` 点一次「补齐默认授权」即可。

## [0.14.8] - 2026-10-23

### Changed（依赖）：TS 7 切到 beta 通道 + i18next 新 patch

`@typescript/native` 从 nightly `7.1.0-dev.20261023.1` 切到 `7.1.0-beta`（10-20 发布）。beta 比 nightly
平台覆盖更全（21 vs 7 个原生二进制，多出 aix/sunos/loong64/riscv64 等 14 个），是临近发布的补全信号；
代价是比 nightly 少 4 天修复。另升 i18next 26.5.10 / react-i18next 17.1.8。应用版本仍为 0.14.8。

| 文件 | 改动 |
| --- | --- |
| `package.json` | `@typescript/native` → `npm:typescript@7.1.0-beta`（nightly → beta 通道切换）；i18next 26.5.7→26.5.10、react-i18next 17.1.5→17.1.8 |
| `scripts/check-versions.mjs` | 订正预发布线提示：本地 beta 而 `next` 指向 nightly 时，原输出「next=… 已是最新」有误导——那是不同通道。改为「next=…（不同通道，不作比较）」 |
| `README.md` / `README.en.md` / `PROGRESS.md` | TS 版本号与通道描述同步为 beta；两阶段路线「不再跟 next 通道」→「不再跟预发布通道」 |

验证：`tsc --version` = `7.1.0-beta`；`tsc -b`（beta）与 `tsc6 -b`（TS 6）双线 0 error；`eslint` 0 error；
`vite build` 通过；`vitest` 130 passed；check:i18n / check:i18n:keys / check:routes / check:team-routes(16/16) /
check:filters(7/7) / check:smtp(6/6) / check:bundle 全绿；`check:versions` 40 个依赖待升级 0。

> `pnpm-workspace.yaml` 无需再为 TS 7 加 release-age 豁免：beta 已发布 4 天，越过 pnpm 12 默认 1440 分钟门槛。

### Changed（依赖）：21 项依赖全量升级 + 修 nightly 巡检盲区 + 新增组件漂移巡检

背景：`check:versions` 巡检报出 20 项待升级，另有 1 项 nightly 因脚本盲区被漏报。逐项核对上游
changelog 确认无破坏性变更后一次升完，并补上两处巡检能力缺口。

### 落点

| 文件 | 改动 |
| --- | --- |
| `package.json` | 21 项依赖升级：radix-ui 1.6.7→1.8.1、lucide-react 1.49.0→**1.61.0**（12 个 minor，纯新增图标）、react/react-dom 19.3.1、react-i18next 17.1.5、i18next 26.5.7、shadcn 4.22.1、eslint 10.13.0、vite 8.3.5、globals 17.13.0、@tanstack/react-query / -devtools / eslint-plugin-query 5.104.5、@tanstack/react-router 1.170.46、@tanstack/router-plugin 1.168.48、zustand 5.0.16、jose 6.2.13、i18next-browser-languagedetector 8.2.2；跨范围 2 项改精确锁定（typescript-eslint 8.71.0→8.72.0、vitest 5.0.3→5.0.5，均无 major 跨越）；`@typescript/native` → `npm:typescript@7.1.0-dev.20261023.1`。`@types/node` 保持 `^24.19.0` 不动（登记暂缓：类型线不高于 Node 24 运行时） |
| `scripts/check-versions.mjs` | **修 nightly 盲区**：本地装的是预发布版（`-dev.` / `-beta.` / `-rc.`）时，不再只比 `latest` dist-tag（该 tag 指向稳定线，semver 上预发布号必然更大，于是 nightly 永远被误判为「本地高于 latest」），改为额外查 `next` tag，且仅在同一条预发布线（major/minor/patch 与 `-` 前缀都相同）时才比对。修复后 `@typescript/native` 从「已最新」变为正确报出 14 个 nightly 的差距 |
| `scripts/shadcn-drift.mjs` | **新增**（`pnpm check:shadcn-drift`）：把 `src/components/ui/*` 26 个原语逐个与上游 registry 比对，并自动过滤本项目**故意的本地约定**（`cn` 从 `@/lib/utils` 导入而非上游的 `cn` 包、无 `"use client"` 指令），只报实质漂移。当前 26 个组件零漂移 |
| `src/components/org/team-switcher.tsx`、`src/routes/t.$teamSlug.tsx`、`src/routes/teams.tsx` | 冻结徽章图标 `PauseCircle` → `Snowflake`（lucide 1.x 的图标改名，与 lucide-react 1.61.0 配套） |
| 版本 | 依赖线升级，应用版本 **0.14.8 不变** |

### 设计说明

| 决策 | 理由 |
| --- | --- |
| 不用 `pnpm update -r --latest` | 该命令会连带升 `@types/node` 到 26.6.5，违背已登记的暂缓理由（类型线高于运行时会写出「类型通过、运行时炸」的代码）。改用**精确包清单**逐项升级，暂缓项与跨范围项都可控 |
| nightly 升级只动 `@typescript/native` 不动 `typescript` | `typescript`（TS 6 稳定线）是 typescript-eslint 的 peer 依赖（`>=4.8.4 <6.1.0`），越过 6.1 会直接破坏 lint；README「TypeScript 为什么装了两份」写明的两阶段路线不变 |
| 升级前逐项核对上游 changelog | radix-ui 1.8.0 的 breaking 仅限 `unstable` 系列内部 API（本项目无使用）；lucide-react 1.50→1.61 全是新增图标；i18next / react-i18next 的破坏性变更都在 major（v25→v26 移除 `interpolation.format` 等），26.x / 17.x 线内无破坏 |
| 组件漂移脚本必须过滤本地约定 | 不过滤时 26 个组件**全部**报「有差异」，逐条人工筛 `cn` 导入噪音不现实；过滤后才能真正看出有没有功能性漂移 |

### 本地验证

`tsc -b`（TS 7 nightly）与 `tsc6 -b`（TS 6 稳定线）双线 0 error；`eslint` 0 error（17 个既有 warning）；
`vite build` 通过；`vitest` 130 passed（12 个文件）；`check:i18n` / `check:i18n:keys` / `check:routes` /
`check:team-routes`(16/16) / `check:filters`(7/7) / `check:smtp`(6/6) / `check:bundle` 全绿；
`check:versions` 巡检 40 个依赖**待升级 0**；`shadcn add <组件> --diff` 复查 26 个组件零实质漂移。

> ⚠️ `check:permissions`(12/14) 与 `check:account`(5/8) 有失败项，**已用 stash 退回升级前依赖复跑验证为既有问题**，
> 与本次升级无关（permissions：Help 页默认授权 + Config 分组缺 `/help`；account：/profile 三项页面用例）。


### Refined（版式）：/profile 视觉收尾 —— 去掉信息重复、统一四行表单节奏

背景：页面已能跑通，但还有三处「像没做完」的地方：横幅把 username / email 又抄了一遍；
口令区是唯一不走 `field` 布局的块，输入框与上面几列不对齐；改登录名表单靠 `pl-24` 手工缩进。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/features/profile/profile-page.tsx` | **横幅瘦身**：只留头像 / 显示名称 / 角色 / 状态 / 头像缩写说明，username 与 email 不再重复（它们在表单里各占一行，重复只会让读者在两处间来回确认「哪个是权威值」）。**四行表单统一节奏**：username（只读 + 按钮）→ display name → email → password，口令区改用与标签列对齐的缩进容器。改登录名表单去掉手工缩进，直接跟在字段下方。`max-w-2xl` → `max-w-3xl` 与其它设置页一致。删掉无用的空 fragment 包裹 |
| `src/i18n/locales/en-US/common.json` | 恢复 `profile.avatarHint`（`check:i18n:keys` 报出的漏网 key —— 精简时删了，横幅里还在用） |
| 版本 | 0.14.7 → **0.14.8** |

### 设计说明

| 决策 | 理由 |
| --- | --- |
| 横幅只回答「这是不是我」 | 具体字段值交给表单；同一页出现两处同名信息时，用户一定会问「以哪个为准」 |
| 口令区也排进 `field` 节奏 | 五块内容里四块对齐、一块凸出，看着就像漏改；对齐后整张卡是一条垂直基线 |
| 头像缩写留一句说明 | 用户看到缩写常会问「这是什么」；一句话解释来源，比让用户猜好 |
| 整卡 `max-w-3xl` | 与 `/users`、`/teams` 等设置页宽度一致，不再一个页一个宽度 |

### 本地验证

`tsc -b`、`eslint`、`check:i18n`、`check:i18n:keys`、`check:route-catalog` 全通过
（`check:i18n:keys` 还抓出了 `avatarHint` 漏删的问题，已补回）；
jsdom 渲染断言 16 条全过：横幅无重复输入框、username 全页仅一个输入框且在 Your details 卡内、
四行顺序与 `field` 布局一致、说明位于控件下方、口令区与标签列对齐、共 3 张卡、
显示名称保存落库、展开改登录名表单正常。

## [0.14.7] - 2026-10-23

### Changed（版式）：标签与输入框同一行、说明挂在下方；username 前置且只读

背景：0.14.6 把说明放在「标签右侧、输入框左边」那一栏，长说明会与输入框抢横向空间；
同时 username 夹在可编辑字段中间，让人看不出「哪个能改、哪个不能改」。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/components/form-field.tsx` | `layout="field"` 重写为**标签与控件同一行**（标签 `w-24 sm:w-32` 固定宽），**说明 / 错误统一挂在控件下方**并与输入框左边缘对齐（`pl-24 sm:pl-32`）。`label` 传空串时不渲染标签节点（也不挂说明缩进），供口令这类「无标签单行」使用 |
| `src/features/profile/profile-page.tsx` | **username 提到第一位且只读**：`disabled` 输入框（等宽字体）+ 右侧「更改登录名」按钮；点开后才在下方渲染需要当前口令的 `UsernameForm`。之后依次是显示名称、邮箱（均 `field` 布局可编辑），保存条与字段同宽对齐。删除不再使用的 `ProfileRow` 组件 |
| `src/components/org/account-dialogs.tsx` | 行内改密去掉「New password」标签与占位文案，两个输入框改为「只有占位符 + 图标」的紧凑单行（`aria-label` 保留可访问名），按钮与输入框垂直居中对齐 | 
| `src/i18n/locales/en-US/common.json` | 新增 `profile.usernameHint` / `passwordPlaceholder` / `confirmPasswordPlaceholder`；删除 `profile.newPasswordPlaceholder` |
| `scripts/check-account.mjs` | 顺序断言改为 `profile-username → profile-name → profile-email`；新增「username 只读」断言 |
| 版本 | 0.14.6 → **0.14.7** |

### 设计说明

| 决策 | 理由 |
| --- | --- |
| 说明放控件下方而不是左侧 | 长说明（如邮箱唯一性）放在左侧会挤压输入框；放到下方可以整行铺开，且与输入框左边缘对齐，扫读仍是「标签 → 值」一条线 |
| username 前置 + 只读 | 它是账号的锚点（「我在改哪个账号」），放第一位先交代身份；不可编辑就直说 —— 想改要点明确按钮，而不是给一个看起来能改的输入框 |
| 口令行去掉标签 | 这一行只有「填密码 → 点按钮」一个动作，标签是噪音；用占位符说明要求 |
| 空 `label` 不渲染节点 | 否则 `FormField` 会留下空 `<label>`，破坏其它行的对齐基准 |

## [0.14.6] - 2026-10-23

### Fixed（版式）：显示名称 / 邮箱改为 GitHub Settings 式表单行

背景：0.14.5 的 `layout="inline"` 把标签固定在左侧（`w-32`），输入框挤在右侧剩余空间里；
两个字段之间还夹着一个「登录名」只读行，三者形状各不相同，视觉上很乱。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/components/form-field.tsx` | 新增 `layout="field"`：**标签独占一行并加粗**，下一行是「说明（左）+ 控件（右，`sm:w-80`）」；错误信息单独占标签下方一行。`inline` 保留给纯单行场景，`stacked` 仍是默认 |
| `src/features/profile/profile-page.tsx` | 显示名称与邮箱改用 `layout="field"`，宽度统一 `max-w-2xl`；**登录名从两者中间移到邮箱之后**，让两个常编辑字段连续；保存工具条宽度与字段对齐 |
| `src/i18n/locales/en-US/common.json` | 恢复 `profile.displayNameHint` / `profile.emailHint`（0.14.4 精简时删掉，`field` 布局需要它作为左栏说明） |
| `scripts/check-account.mjs` | 字段顺序断言更新为 显示名称 → 邮箱 → 登录名 → 口令 |
| 版本 | 0.14.5 → **0.14.6** |

### 设计说明

| 决策 | 理由 |
| --- | --- |
| 采用 GitHub Settings 的「标签在上 / 说明 + 控件在下」 | 这是成熟后台表单的通行排布：标签永不被输入框挤压，说明与控件同高不会出现错位的半行空白；也比「标签在左固定宽」更适应长标签与长说明 |
| 说明移到控件左侧而非下方 | GitHub 的做法；说明与输入框基线对齐（`leading-9`），一行读完，不再多占一层垂直空间 |
| 登录名挪到邮箱之后 | 显示名称与邮箱是一组「常编辑字段」，中间夹一个只读行会让这组被切断 |
| 加粗标签 | `field` 布局里标签独立成行后需要与正文区分，否则「说明」和「标签」字重相同、层级塌陷 |

## [0.14.5] - 2026-10-23

### Changed（版式）：显示名称行内排布；改口令改为「输入框 + 按钮」直接改

背景：/profile 上每个字段都是「标签在上、输入框在下」，占两行；改口令还要先点「修改」展开
三段式表单（当前口令 + 新口令 + 确认），对一个「顺手换把钥匙」的动作来说太重。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/components/form-field.tsx` | `FormField` 新增 `layout?: 'stacked' \| 'inline'`：`inline` 时标签在左（`w-32 sm:w-40`）、控件占满剩余宽度；说明与错误仍占下方整行（左侧留出标签宽度对齐），避免错误把标签挤走 |
| `src/features/profile/profile-page.tsx` | 显示名称与邮箱改为 `layout="inline"`；口令区不再用折叠行 + `PasswordForm`，改为常驻的 `InlinePasswordForm`（标题行保留「最后修改时间」状态） |
| `src/components/org/account-dialogs.tsx` | 新增 `InlinePasswordForm`：**一个输入框 + 一个「Change password」按钮**；确认框只在输入新口令后出现（空表单只有一个框）；支持 Enter 提交；失败时揭示校验错误而非置灰按钮。弹窗形态 `PasswordForm` 保持原样（仍要求当前口令） |
| `src/i18n/locales/en-US/common.json` | 新增 `profile.newPasswordPlaceholder` |
| `scripts/check-account.mjs` | 口令用例改为行内流程（`#account-password-inline-next` / `-confirm` + `clickPasswordSubmit`）；用例 2 的断言改为「口令区直接有输入框 + 按钮」，顺序断言末项改为口令输入框 |
| 版本 | 0.14.4 → **0.14.5** |

### 设计说明

| 决策 | 理由 |
| --- | --- |
| 行内排布只用于「单标签 + 单输入」 | 标签固定宽度后视觉上成列，字段多时比上下堆叠更易扫读；但不适用于带 hint 的复杂字段 |
| 行内改密不要求当前口令 | 页面本身就在已登录会话内。需要严格鉴权的场景仍走弹窗 `ChangePasswordDialog`（要求当前口令），两条路径保留各自的语义 |
| 确认框延迟出现 | 空状态只摆一个输入框才不会显得重；一旦开始输入立刻给第二次确认，防打错 |
| 按钮不置灰 | 点不动就看不到「哪里不对」；点了才统一揭示错误 |

### 已知边界

- 口令仍只写 `passwordUpdatedAt`，明文不进前端状态。接后端时把 `setOwnPassword` 换成 `PUT /api/me/password`；若后端需要旧口令，把 `current` 字段加回 `InlinePasswordForm` 即可。

## [0.14.4] - 2026-10-23

### Changed（文案 + 导航）：精简 config 页提示词，Help 入口移到用户菜单

背景：config 各页的说明文案偏长、偏「教学」（例如 SMTP/登录名那句把「为什么需要当前口令、
改了会怎样」整段讲一遍），而 /profile 上又留着几句纯属废话的提示（「其他人看到的名字和邮箱。
改动立即生效。」）。同时 Help 占着侧边栏 Config 分组的一格，但它是给用户本人看的说明书，
不是系统配置。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/i18n/locales/en-US/common.json` | **配置页文案精简**：`smtp.serverSubtitle` / `presetHint` / `hostHint` / `encryptionHint` / `usernameHint` / `checkSubtitle` / `referenceSubtitle` / `localCheckNote` / `secretNote` / `resetHint` / `resetDialogMessage` 与 12 条 `smtp.check.*`、`loginConfig.subtitle` / `providersSubtitle` / 4 条字段 hint / `pageNote` / `secretBody` 与 6 条 `loginConfig.check.*` 全部改写为单句；**删除空泛说明** `profile.detailsSubtitle` / `displayNameHint` / `emailHint` / `avatarHint` / `teamsHint` / `languageHint`；`changeUsernameHint` / `changePasswordHint` 各压成一句 |
| `src/features/profile/profile-page.tsx` | 移除对应的空泛提示渲染（卡片副标题、两个字段说明、头像缩写说明、语言占位图标、团队说明）；`ProfileRow` 去掉 `description` 参数，折叠行只留「图标 + 标题 + 当前值 + 修改」 |
| `src/config/permissions.ts` | `page.help` 增加 `navHidden: true` —— 不再进侧边栏 Config 分组，但仍在权限目录内，守卫与权限矩阵照常生效 |
| `src/components/org/user-menu.tsx` | 下拉新增 **Help 入口**（`data-user-menu="help"`，紧跟在 Profile 下面），受 `page.help` 权限控制；分隔线改为「有 Profile 或 Help 时才出现」 |
| `src/routes/help.tsx` | 注释同步新的入口位置 |
| `scripts/check-account.mjs` | 用例 1 增加 Help 入口断言：存在、指向 `/help`、且 DOM 顺序在 Profile 之后 |
| 版本 | 0.14.3 → **0.14.4** |

### 设计说明

| 决策 | 理由 |
| --- | --- |
| 保留安全类说明，只压缩长度 | `secretNote` / `secretBody` / `pageNote` 讲的是「口令不落 localStorage」「OAuth secret 不能进浏览器」这类真实约束，删掉会让人误以为可以照做；因此改成一句话，不删 |
| 删除「废话型」提示 | 「其他人看到的名字」「缩写来自显示名」不提供任何决策信息，只会稀释真正重要的说明 |
| Help 归入用户菜单 | 它是「我的说明书」，与 Profile 同属个人层；侧边栏各组则都是工作区/管理面 |

## [0.14.3] - 2026-10-23

### Changed（版式）：/profile 四项资料合并为「Your details」单卡，移除 Manage users

背景：0.14.2 把登录名、口令各做成一张并列的卡，显示名称与邮箱又在另一张卡里 ——
同一件事（我的账号资料）被切成三块，版面上出现大片空白，视觉上也让人误以为它们是三个独立功能。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/features/profile/profile-page.tsx` | 三张卡合并为一张 **Your details**，字段自上而下：**显示名称 → 登录名 → 邮箱 → 口令**；登录名与口令仍是折叠行（`ProfileRow`：标签 + 当前值 + 修改），用 `Separator` 分行；邮箱**独占一行**（`max-w-xl`，不与显示名称并排）；保存 / 放弃工具条紧跟在这两个常驻字段之后并同为 `max-w-xl`；删除 `EditableSection` 与 `FormGrid` 依赖 |
| `src/features/profile/profile-page.tsx` | **移除 Manage users 链接**（团队卡里那条通往 `/users` 的按钮）以及随之不再使用的 `ArrowUpRight` / `Link` 导入 |
| `src/i18n/locales/en-US/common.json` | 删除已无引用的 `profile.manageUsers` |
| `scripts/check-account.mjs` | `clickProfileSave` 的作用域从 `[data-profile-section]` 改为 `[data-profile-row]`（展开的那一行），否则会点错到详情卡的 Save；用例 2 新增三条断言：只剩「Your details + Teams」两张卡、字段顺序为 `profile-name → edit-username → profile-email → edit-password`、不再出现 Manage users |
| `README.md` / `README.en.md` | 能力表两行合并为一行「个人资料（详情 + 改显示名称 / 登录名 / 口令）」，入口标注为左下角用户菜单唯一入口 |
| 版本 | 0.14.2 → **0.14.3** |

### 设计说明

| 决策 | 理由 |
| --- | --- |
| 四项合成一张卡 | 它们都属于「我的账号资料」；拆卡只是把同一件事摊成三块空白。合并后靠 `Separator` + 字重区分层级，比三层 Card 嵌套更清晰 |
| 顺序定为 显示名称 → 登录名 → 邮箱 → 口令 | 按「最常改的放前面」+「凭证类归堆」：显示名称高频，邮箱与口令是低频/敏感项 |
| 邮箱独占一行 | 它是最长的一项；与显示名称并排时两列都被撑成半宽，长邮箱反而更容易折行 |
| 保存按钮紧跟显示名称与邮箱之后 | 它只保存这两个常驻字段，放在它们紧邻处并按同一宽度上限对齐，避免「按钮飘在卡片右下角」造成作用范围误解 |
| 登录名 / 口令保持折叠 | 低频敏感动作，展开才渲染表单（收起即卸载，重开是干净表单） |

### 已知边界

- 改登录名仍需校验**当前口令**；改显示名称 / 邮箱不需要。口令仍只写 `passwordUpdatedAt`，不回显。

## [0.14.2] - 2026-10-23

### Changed（重构）：左下角菜单只留「Profile」入口，账号详情与自助改密移到 /profile

背景：0.14.0 把账号摘要（登录名 / 显示名 / 角色 / 口令状态）与两个自助弹窗入口塞进了左下角下拉。
下拉本质是「切换身份」的容器，再叠两个敏感表单入口后：菜单变长、切换用户区被挤到下面；
「我」与「我的账号」两种心智混在同一浮层；改密码的触发点藏在下拉里，不易发现。
0.14.2 收敛到 `/profile`：下拉只留一个入口，详情 / 改显示名称 / 改登录名 / 改口令都在页面上。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/components/org/user-menu.tsx` | **删除**菜单内的个人信息摘要（登录名 / 显示名 / 角色 / 口令状态）与「修改登录名」「修改口令」两个菜单项；只保留 `Profile`（`data-user-menu="profile"`，链到 `/profile`）与切换身份区 —— 下拉回到「身份切换器」的单一职责 |
| `src/features/profile/profile-page.tsx` | 版面重构：① 顶部身份横幅（头像 / 显示名称 / 登录名 / 邮箱 / 角色与状态徽标）；② 「Your details」卡编辑**显示名称 + 邮箱**（保留原校验与脏检查）；③ 改登录名、改口令两张卡**默认折叠只读**，点「修改」才展开表单；④ 团队归属徽标 + `/users` 入口 |
| `src/components/org/account-dialogs.tsx` | 表单与弹窗外壳拆开：新增可复用 `UsernameForm` / `PasswordForm`（自带校验与落库，按钮位置由 `footer` 渲染函数决定），`ChangeUsernameDialog` / `ChangePasswordDialog` 退化为薄壳。菜单弹窗与页面内联共用同一份校验 |
| `src/i18n/locales/en-US/common.json` | `profile` 段新增 `displayNameHint` / `detailsTitle` / `detailsSubtitle` / `passwordUpdatedAt`；`profile.subtitle` 改写为账号总览口径 |
| `scripts/check-account.mjs` | 用例按新 IA 重写：菜单只剩 Profile 入口且旧三项消失 → 点开到 `/profile` 校验详情 → 页面内改显示名称 → 折叠区展开后走完改登录名 / 改口令（含「口令不落盘」的查盘断言） |
| 版本 | 0.14.1 → **0.14.2** |

### 设计说明

| 决策 | 理由 |
| --- | --- |
| 下拉不再平铺摘要 | 触发器上已显示姓名与角色，下拉里再列登录名 / 角色 / 口令时间只是重复，还把菜单撑长。口令状态属于「账号详情」，不属于身份切换器 |
| 改登录名 / 改口令默认折叠 | 一页同时立着 5 个输入框（含 2 个密码框）会淹没真正常改的「显示名称」；折叠后每块只留一行「当前值 + 修改」，收起即卸载，重开是干净表单 |
| 表单组件与弹窗分离 | 两个入口共用一个表单实现，校验规则只有一份；`footer` 渲染函数让按钮落到各自容器（页面上是卡片工具条），业务逻辑不动 |
| 口令状态带时间文案 | 「Last changed {time}」比裸时间戳更好读 |

### 已知边界

- 演示态仍**不保存口令**：`setOwnPassword()` 只记 `passwordUpdatedAt`。接后端时替换 `UsernameForm` / `PasswordForm` 内部动作为 `PUT /api/me/username`（`{ password }`）与 `PUT /api/me/password`（`{ old, new }`），UI 无需再改。
- 改登录名仍需校验**当前口令**（登录名是账号主键口径）；改显示名称不需要，它只是展示名。

### 踩坑记录（2026-10-23）

| 现象 | 原因 | 修法 |
| --- | --- | --- |
| 本机 `pnpm build` / `pnpm dev` / `vitest` 起不来：`dlopen ... rolldown-binding.darwin-arm64.node: code signature ... different Team IDs` | Vite 8 的 rolldown 原生 binding 签名与运行时 Node 的 Team ID 不一致，macOS 拒绝加载，属机器级问题，与本次代码无关 | 本次用 `tsc -b` + ESLint + jsdom 渲染断言覆盖验证；换系统 Node 或对本机 `node_modules` 里的 `.node` 重新 ad-hoc 签名可解（未入库） |

## [0.14.1] - 2026-10-23

### Fixed（修复）：缩略图卡片 6 个图标按钮的可访问性

背景：`src/components/thumbnail-card.tsx` 里的收藏 / 置顶 / Info / ⋯菜单 6 个控件都用
`<span role='button' tabIndex={0}>` 手写实现。这类写法只响应 Enter、**不响应空格**，
且没有可访问名——星标与图钉是纯图标控件，读屏软件只能报出「按钮」两个字，
切换型控件也没有 `aria-pressed` 表达当前状态。此外其中 4 个 overlay 变体渲染在
`<Link>`（卡片本体）**内部**，属于交互元素嵌套进链接，靠 `preventDefault` 打补丁掩盖结构问题。

| 文件 | 改动 |
| --- | --- |
| `src/components/thumbnail-card.tsx` | 6 个 `span role='button'` 全部换成原生 `<button>`：Enter/**Space** 由浏览器接管，删掉 6 段手写 `onKeyDown`；星标 / 图钉补 `aria-pressed` + `aria-label` + `title`（文案复用既有 `thumbnailCard.favorite`/`unfavorite`/`pin`/`unpin`）；`InfoPopover` / `MoreMenu` 改用 `PopoverTrigger asChild` / `DropdownMenuTrigger asChild` + `<Button>`，由 Radix 挂 `aria-expanded` / `aria-controls` / `aria-haspopup`；overlay 变体尺寸映射到既有 `icon-xs` / `icon-sm`，视觉不变 |
| `src/components/thumbnail-card.tsx` | `SelectionCheckbox` 的 `aria-label` 从硬编码中文 `'选择卡片'` 改为 i18n key（界面语言当前仅 en-US，中文串会直接漏到英文界面） |
| `src/i18n/locales/en-US/common.json` | 新增 `thumbnailCard.selectCard` / `viewDetails` / `moreActions` 三个 key |

### Docs（文档）：版本号与用例数同步

- `README.md` / `README.en.md`：脚本表 `pnpm test` 的用例数 **113 → 130**（0.14.0 新增 6 个 org-store 用例后漏更新）
- `docs/deployment.md`：错误上报负载示例里的 `"version"` 字段 **0.13.4 → 0.14.0**（版本号升级时漏同步的示例值）

### Changed（变更）：版本号 0.14.0 → 0.14.1

- `package.json` / `src/config/app.ts` / `README.md` / `README.en.md` / `Dockerfile` / `docs/deployment.md` / `PROGRESS.md` / `CHANGELOG.md` 同步升级到 **0.14.1**

### Verification（验证）

| 验证 | 命令 | 结果 |
| --- | --- | --- |
| 单测 | `pnpm test` | 130 passed（12 文件） |
| 类型检查 | `pnpm typecheck` | 通过 |
| Lint | `pnpm lint` | 0 error / 17 warning（全部为既有 `react-refresh/only-export-components`，无新增） |
| 静态校验 | `check:i18n` / `check:i18n:keys` / `check:routes` | 全绿（974 key） |
| 生产构建 | `pnpm build` | 通过 |
| 体积门禁 | `pnpm check:bundle` | PASS（预算内） |
| 产物核对 | dev server 返回的 `thumbnail-card.tsx` | `role='button'` 由 6 处降为 0（仅剩注释说明），`aria-pressed` / `aria-label` 各新增 3 / 5 处 |

> ⚠️ 遗留待办：`pnpm check:account`（0.14.0 新增的脚本）**未在 `package.json` 注册为 script**，CI 也未运行它；
> 0.14.0 的 CHANGELOG 记录 lint 为「23 warning」，本机实测为 17。两条均记入待办，不在本版改动范围内。

## [0.14.0] - 2026-10-23

### Added（新增）：左下角「个人信息」—— 摘要展示 + 自助改登录名 / 改口令

背景：左下角用户菜单此前只有「Profile」（跳页）与「切换用户」两项，看不到「我是谁」的关键信息，
更没有自己改登录名 / 口令的入口（管理员能在 `/users` 改别人的姓名邮箱，但改不了任何人的登录名与口令）。
本版把这两件事收在左下角：**一段只读摘要 + 两个自助动作**。

| 文件 | 改动 |
| --- | --- |
| `src/components/org/user-menu.tsx` | 新增「个人信息」区块：登录名（等宽字体）/ 显示名 / 全局角色 / **口令状态**四行只读摘要；下方两个入口「修改登录名」「修改口令」。口令**只报状态**（`passwordUpdatedAt` 时间戳或「未设置」），永不回显 |
| `src/components/org/account-dialogs.tsx` | **新增**两个自助对话框：`ChangeUsernameDialog`（新登录名 + **当前口令**，校验唯一性与字符集）、`ChangePasswordDialog`（当前口令 + 新口令两次输入，最短 8 位，新口令框带眼睛按钮）。表单形状按真实后端设计（`PUT /api/me/username` / `PUT /api/me/password`），接后端时只换动作内部 |
| `src/stores/org-store.ts` | `updateUser()` 的 patch 新增 `username` 通道，并在 store 内做唯一性兜底（大小写不敏感，`usernameIssue(..., excludeUserId)`，重复 / 非法字符**抛错**）；新增 `setOwnPassword()` 动作（与管理员重置的 `setUserPassword()` 同形状，只记时间戳） |
| `src/i18n/locales/en-US/common.json` | `profile` 段新增 16 个 key：`personalInfo` / `passwordNotSet` / `currentPassword`(×3) / `changeUsername`(×3) / `changePassword`(×3) / `passwordMinHint` / `passwordSameAsCurrent` / `passwordConfirmHint` |
| `src/stores/org-store.test.ts` | 新增 6 个单测：登录名大小写不敏感撞名被拒、**保留自己的登录名不算占用**、非法字符集被拒、合法新登录名落库且不动姓名派生的缩写、`setOwnPassword` 只记时间戳且账号对象无口令字段、只改指定账号 |
| `scripts/check-account.mjs` | **新增** CDP 行为校验（`pnpm check:account`，6 用例）：摘要内容与「口令不回显」、改登录名不填口令被拦 / 撞名被拦 / 成功后落库且摘要同步、改口令两次不一致被拦 / 成功后**localStorage 里不出现任何口令文本** |
| `package.json` / `.github/workflows/ci.yml` | 新增 `check:account` 脚本并加入 CI 的 ui-checks job |

### Changed（变更）

- **`/users` 的编辑弹窗仍然不给改登录名与口令** —— 那是管理员视角；登录名的自助修改统一走左下角「个人信息」，
  两处入口刻意分开（管理员重置不需要旧口令，本人自助必须校验旧口令，语义不同）。
- `docs/ui-conventions.md` §3 增补「复合控件 + 眼睛按钮」的接线范例（新口令输入框）。
- `docs/org-rules.md` 增补「登录名的修改边界」一节：唯一性在 store 兜底、改登录名必须校验当前口令、
  `OrgUser.username` 的注释同步说明缩写与登录名解耦。
- 版本号 0.13.4 → **0.14.0**（`package.json` / `src/config/app.ts` / `README.md` / `README.en.md` / `Dockerfile` / `docs/deployment.md` / `PROGRESS.md` / `CHANGELOG.md`）。

### 口令边界（本版刻意不做的事）

- **口令不进前端状态**：与 v0.8.0 的管理员重置同一口径 —— 演示态只写 `passwordUpdatedAt` 时间戳，
  明文口令既不渲染、也不落 localStorage。`check:account` 有一条用例**直接查 localStorage** 断言这一点。
- **不伪造登录态**：当前口令在演示态无后端可校验，输入框照收（保持与真实后端一致的形状），
  但界面上如实说明「真实后端在此校验」。

### Verification（验证）

| 验证 | 命令 | 结果 |
| --- | --- | --- |
| 单测 | `pnpm test` | 130 passed（12 文件，新增 6 个） |
| 类型检查 | `pnpm typecheck` | 通过 |
| Lint | `pnpm lint` | 0 error / 23 warning（与改动前基线一致，无新增） |
| 静态校验 | `check:i18n` / `check:i18n:keys` / `check:routes` | 全绿；`--unused` 无新增死 key |
| 生产构建 | `pnpm build` | 通过 |
| 体积门禁 | `pnpm check:bundle` | 首屏 229.8 KB gzip（预算 260 KB） |
| 新功能行为 | `pnpm check:account` | **6/6 通过**（连跑 3 次稳定） |
| 回归 | `pnpm check:permissions` | 15/15 通过（左下角 Profile 入口未被破坏） |

## [0.13.4] - 2026-10-20

### Added（新增）：Toast 一键复制

背景：新增用户、保存配置等操作的反馈是右下角 toast；排查 / 反馈问题时需要把文案复制出来，此前只能手动选中，而 toast 4 秒后就会消失。

| 文件 | 改动 |
| --- | --- |
| `src/components/ui/sonner.tsx` | **新增**复制感知的 `toast` 包装：默认 / success / info / warning / error / message 自动在消息右侧挂复制按钮；点击 → 对勾（1.6s 复原），失败 → 叉，且**不会关闭 toast**；支持 `copyText` / `copyText: false` 选项 |
| `src/lib/clipboard.ts` | **新增**统一剪贴板降级：安全上下文用 Clipboard API，内网 http 回退 `execCommand`；错误页的「复制 Error ID」改为复用 |
| `src/lib/toast-copy.ts` | **新增** toast 文本解析：字符串 / 数字标题，有描述时按换行拼接；ReactNode 标题不瞎复制 |
| `src/lib/clipboard.test.ts` / `src/lib/toast-copy.test.ts` | **新增** 11 个单测 |
| 17 个调用点 | `toast` 统一改从 `@/components/ui/sonner` 导入（不再直接 `import 'sonner'`） |
| `src/i18n/locales/en-US/common.json` | 新增 `toast.copy` / `toast.copied` / `toast.copyFailed` |
| `docs/ui-conventions.md` | 新增 §6「Toast（右下角消息）」；原章节 6 → 7 |

### Changed（变更）：版本号 0.13.3 → 0.13.4

- `package.json` / `src/config/app.ts` / `README.md` / `README.en.md` / `Dockerfile` / `docs/deployment.md` / `PROGRESS.md` / `CHANGELOG.md` 同步升级到 **0.13.4**

### Verification（验证）

- `pnpm test`：124 passed（12 文件）
- `pnpm lint`：0 error / 17 warning（既有 warning）
- `pnpm typecheck`：通过
- `pnpm check:routes` / `check:i18n` / `check:i18n:keys`：全绿
- `pnpm build`：通过；`pnpm check:bundle`：首屏 226.9 KB gzip（预算 260 KB）
- 真实 Chrome CDP 冒烟：点击示例 toast → 复制图标出现 → 剪贴板为 “Saved”、图标变 Copied、toast 不关闭、1.6s 后复原

## [0.13.3] - 2026-10-12

### Added（新增）：README 架构图 + 截图脚本

| 文件 | 改动 |
| --- | --- |
| `docs/diagrams/*.html` | **新增 4 张 SVG 架构图**：应用架构、多租户组织模型、权限矩阵、Tableau 嵌入流程（自包含 HTML + inline SVG，遵循 diagram-design 规范） |
| `docs/images/*.png` | 上述 4 张图的高清 PNG 截图（1800×N @2x） |
| `scripts/capture-diagram-shots.mjs` | **新增**：可重复生成架构图截图的脚本，使用原生 Chrome CDP（与 `capture-readme-shots.mjs` 同技术栈） |
| `README.md` / `README.en.md` | 在正文前增加「核心设计一览 / Core design overview」板块，每张图配一段文字说明；删除仓库原名说明、「它为什么长这样」段落和「能力速览」表格；英文版同步中文版结构；「页面与入口」→「功能页面与入口」 |

### Changed（变更）：版本号 0.13.2 → 0.13.3

- `package.json` / `src/config/app.ts` / `README.md` / `README.en.md` / `PROGRESS.md` / `CHANGELOG.md` 同步升级到 **0.13.3**

### Verification（验证）

- `pnpm test`：113 passed
- `pnpm lint`：0 error / 17 warning（既有 warning）
- `pnpm typecheck`：通过
- `pnpm check:routes` / `check:i18n` / `check:i18n:keys`：全绿
- `node scripts/capture-diagram-shots.mjs`：4 张 PNG 成功生成

## [0.13.2] - 2026-10-12

### Added（新增）：行为准则 `CODE_OF_CONDUCT.md`

采用 **Contributor Covenant 2.1** 官方正文（从上游抓取正文后逐行比对：只差被替换的举报渠道那一行）。
本仓库定制两处：**举报渠道**指向 `src/config/app.ts` 的维护者信息（与 SECURITY.md 同一口径，并明确要求走私密渠道），
**fork 提示**提醒换成自己真会看的渠道；顶部附官方简体中文译本直链。

入口三处：README（中英）的文档地图、`CONTRIBUTING.md` 的「报告 bug 与安全问题」一节 ——
GitHub 仓库的 Community Standards 清单会据此点亮。

### Changed（变更）：README（中英）「5 分钟快速上手」+ 头部徽章 + 底部贡献者墙

| 文件 | 改动 |
| --- | --- |
| `README.md` / `README.en.md` | 「快速开始」→「**5 分钟快速上手**」：三步命令 +「你会看到什么」表（**不需要登录**、`/` 跳 `/t/acme_hq`、三个演示团队、`/help` 环境自检）+「接下来做什么」表（接站点 / 加页面 / 登录页 / 接模型 / 部署 / 提 PR）+ 部署前安全提示 |
| `README.md` / `README.en.md` | 头部新增 3 枚徽章：GitHub Stars（动态）、PRs Welcome、Node.js 24 —— 全部实测可解析 |
| `README.md` / `README.en.md` | 底部新增「贡献者」（contrib.rocks 头像墙）与「Star 趋势」（star-history） |
| `CONTRIBUTING.md` | 已知 fast-refresh warning 数订正 **16 → 17**（实测），并补行为准则入口 |

### Verification（验证）

`tsc -b` / `eslint`（0 error，17 warning）/ `vitest run`（**113 passed**）/ `check:i18n` / `check:i18n:keys` /
`check:routes` / `scripts/check-public-paths.sh` / `vite build` 全绿。
README 结构自检（临时脚本，跑完即删）：**相对链接 70 条 0 缺失**、表格列数一致、站内锚点 0 缺失；
新增/改动的外部 URL 逐个实测（11 个直接 200；4 个 `github.com` 页面本机网络不可达，改用 GitHub API 交叉验证）。

> ⚠️ 本版本**没有任何依赖变化**：`pnpm-lock.yaml` 未改动，`--frozen-lockfile` 不受影响。
## [0.13.1] - 2026-10-11

### Changed（变更）：登录框换装「纸上语言」（`/login` 的登录框）

按设计稿 `sandbox/design/order-center-login-breakthrough.html` 把**三套样式共用的登录内容**换成纸上语言：
去掉白卡盒子、标签改 mono 小字大写、输入框只留下划线（聚焦时从左长出薄荷强调线、右端方块同时变色）、
主按钮改薄荷方角（`#0b7a5e`、圆角 2px、mono 字距 .28em）、第三方入口用两根发丝夹住一行小字、
按钮下方一条渐隐强调线。`fullscreen-card` 因背景是图，额外垫一层半透明面板（`surface="panel"`）。

| 文件 | 改动 |
| --- | --- |
| `src/index.css` | 新增登录页令牌 `--login-accent(-foreground)` / `--login-line(-strong)` / `--login-warn`（浅色 + 深色两套）并在 `@theme inline` 注册成工具类 |
| `src/features/login/paper-field.tsx` | **新增**：下划线字段件（mono 标签 / 下划线输入 / 生长线 / 端部方块 / 字段级错误行；验证码占位图形走 `suffix`） |
| `src/features/login/login-form.tsx` | 换用纸上语言；新增 `surface: 'bare' \| 'panel'`。**文案、字段顺序、`data-*` 钩子、「无后端只提示」的行为都未变** |
| `templates/{centered-card,split-hero,fullscreen-card}.tsx` | 去掉 `max-w-sm`（宽度收进 `LoginForm` 的 `max-w-[340px]`）；`split-hero` 宽屏下登录框贴右栏左缘（设计稿 `justify-self:start`）；`fullscreen-card` 传 `surface="panel"` |
| `docs/login-setup.md` | 第 3 节补「纸上语言」小节；§5 的模板示例宽度订正 |

**验证**：`pnpm build && pnpm check:login` **7/7 通过**；`pnpm typecheck` / `check:i18n` / `check:i18n:keys` /
`check:routes` / `check:team-routes` / `check:smtp` / `check:permissions` 全绿；1440×900 与 390×844、
浅色/深色、聚焦态与空提交态逐一截图核对（关键计算样式实测：主按钮 `rgb(11,122,94)` + 圆角 2px、
输入框上边框 0px / 下边框 1px、聚焦生长线 `scale: 1`）。

**已知问题（非本次引入）**：

- `split-hero` 深色主题下左下角站点名（`text-primary-foreground`）压在黑色遮罩上几乎读不出来，属未改动的左栏既有问题。

### Fixed（修复）：`@/` 别名在纯 node 脚本里不解析 —— `check:filters` 的长期假失败

`src/stores/org-store.ts:4` 有一句**运行时**导入 `@/lib/storage-migration`，而 `node scripts/*.mjs` 直接导入源模块时
**没有别名解析**：v0.13.0 改名引入 `storage-migration` 后，`check:filters` 就以
`ERR_MODULE_NOT_FOUND: Cannot find package '@/lib'` 红了一版。应用本身照常运行，所以这类失败最容易被漏掉
（CI 里它是 `ui-checks` 的 advisory 项，也因此在本地没人看见）。

| 文件 | 改动 |
| --- | --- |
| `scripts/lib/alias-loader.mjs` | **新增**：用 node 内置的 `module.registerHooks()` 把 `@/x` 解析到 `src/x`，并按 node ESM 的规矩补全候选扩展名（`x` → `x.ts` → `x.tsx` → `x/index.ts` → `x/index.tsx`），规则与 `vite.config.ts` 的 `resolve.alias` 对齐 |
| `scripts/check-filters.mjs` | 顶部**副作用导入** loader → 再用**动态 `import()`** 取 `org-store` 的常量 |

**为什么必须动态导入**：ESM 的静态 import 全部先于模块体求值 —— 写在模块体里的 `registerHooks()` 拦不住同一文件顶部的静态
import，只有动态 `import()` 发生在注册之后。这条写进了 loader 的注释，避免后人「顺手改回静态导入」再踩一遍。

**同类风险自查**：其余 check 脚本引的模块要么没有 `@/` 运行时导入（`lib/login`、`lib/smtp`），要么只有 `import type`
（`config/permissions` —— 类型导入会被 node 的类型剥离整句删除，不触发解析），所以当前只有 `check:filters` 会中招。

### Added（新增）：README 宣传向重构 + 真实页面截图 + 截图脚本

背景：GitHub 仓库名已改为 **`tableau-China/Tableau-Embed-Hub`**（显示名与 `APP_NAME` 一致；旧名
`tableau-China/shadcn-admin-cn` 现在 301 跳转，旧链接不失效）。README 要作为对外推广与公众号文章的模板，故重做结构。

| 文件 | 改动 |
| --- | --- |
| `README.md` / `README.en.md` | **宣传向重构**：顶部徽章 + 仓库链接 + `git clone` 步骤 + 「能力速览」表 + 「十秒判断它适不适合你」+「核心能力」叙述 + 「文档地图」；原有技术事实（凭据边界、TS 两份的来龙去脉、fail-closed 权限、fail-open 路由守卫、SMTP 不落盘、AI Key 不进前端）**逐条保留**，只做位置与措辞收敛 |
| `docs/images/{dashboard,users,permissions,login}.png` | **新增**：4 张真实页面截图（1440×900 视口 @2x，浅色主题，构建产物上截取），README 中引用 |
| `scripts/capture-readme-shots.mjs` | **新增**：CDP 极简客户端与其它 check 脚本同构（端口 4336 / 9349 与之错开）；`pnpm build` 后一条命令重出这 4 张图，避免截图与 UI 版本悄悄脱节 |

截图脚本另含两处健壮性处理：常量 `SHOTS` 与 README 引用的图**一一对应**（多截一张就会让 README 与素材脱节）；
以及 `uncaughtException` / `unhandledRejection` 兜底清理 —— 实测本机 undici 会抛 `setTypeOfService EINVAL`，
该异常会**绕过 `main().catch`** 直接结束进程，留下孤儿 `vite preview` 占住端口，让下一次运行报出「端口已被占用」这种
与真实原因无关的假故障。端口占用的提示文案同时订正为可用的 pkill 关键字（`--port 4336`，原先写的 `port=4336` 搜不到）。

### Docs（文档）：仓库内不再出现机器绝对路径

本仓库在**多台 Mac 上各有一份工作副本**（同一远端，内容一致）。此前 `PROGRESS.md` 把「项目根目录」写成其中**另一台**
的绝对路径，并据此把本机的目录标成「已失效」—— 在另一台机器上读会直接误判（实测该路径在本机不存在，
而本机这份才是与 `origin/main` 一致的副本）。

- `PROGRESS.md`：删除全部**机器绝对路径**（家目录前缀 + 用户名的写法）；标题改为「一切命令与路径以**仓库根目录**为基准」，
  `日常开发命令` 的 `cd` 示例改为 `cd <仓库根目录>`，并补一条「多机副本」说明解释为何不写机器路径。
- 顺带订正该文件里一处过期状态：登录框换装标注「未提交」，实际已提交在 `916a661`。
- **加了守卫，防止写回去**：`scripts/check-public-paths.sh` 增加第二条规则 —— 变更文件里出现
  `/Users/<用户名>/` 形式的机器绝对路径即失败，并给出改法（`/usr/bin`、`/Applications` 等系统路径不受影响）。
  实测三态：全量自检 ✅ → 故意塞一个路径 ❌（并打印文件与行号）→ 清理后 ✅。
- 写这条规则时踩了一个坑：脚本开着 `set -e` + `pipefail`，`hit="$(grep …)"` 在**无匹配**时退出码为 1，
  会被当成脚本失败而在第一个干净文件处静默退出（第一次的「负例通过」其实是假通过）。已在注释里写明 `|| true` 不可省。

### ✅ 验证（0.13.1 发布前实测）

| 验证 | 命令 | 结果 |
| --- | --- | --- |
| 构建 | `pnpm build` | ✓ built |
| 类型 | `pnpm typecheck` | EXIT=0 |
| 单测 | `pnpm test` | 113 通过（10 个文件） |
| Lint | `pnpm lint` | 0 error（17 个 warning 全在 `src/` 既有文件） |
| **筛选栏用例** | `node scripts/check-filters.mjs` | **静态自检 + 7/7 页面用例通过**（修复前：`ERR_MODULE_NOT_FOUND`） |
| 登录页用例 | `node scripts/check-login.mjs` | 7/7 通过 |
| 截图 | `node scripts/capture-readme-shots.mjs` | **4/4 通过**，退出后无残留进程 |
| 中英 README 链接 | 逐条 `existsSync` + 锚点比对标题 | 相对链接 **30/30 可达**、文内锚点全部有效 |
| 路径守卫 | `bash scripts/check-public-paths.sh` | ✅ 新增路径未命中任何内部前缀 |
| 版本核对 | `package.json` / `APP_VERSION` / PROGRESS.md / 本表 | 均为 **0.13.1** |

### Changed（变更）：TS 7 dev 刷新 + README 排版重做（2026-10-09 内容线，并入本版）

- **TS 7 原生编译器刷新**：`@typescript/native` → `npm:typescript@7.1.0-dev.20261009.1`（原 `7.1.0-dev.20260930.4`，next 通道当日构建）。
  实测 `tsc -v` 正确；typecheck / lint(0 error) / vitest(113) / check:i18n / check:i18n:keys / check:routes / build 全绿，
  且 **`dist` 产物哈希与升级前完全一致**（换编译器没有改变输出）。
- **README（中英）排版重做**：
  - 开头三段提示原本同属一个引用块、渲染时挤成一段 —— 改为「当前状态」段落 + 两个独立告示块
    （`[!WARNING]` 非官方项目 / `[!CAUTION]` 凭据边界），**凭据边界独立成块、强制换行**；
  - 「页面与入口」表格中间被插入引用块，被断成两张表（第二张没有表头）—— 引用块移到表下，表格合并为一张；
    同时补齐漏登记行：中文补 `/components`，英文补 `/login`、`/config/login`、`/components` 与 Views 落点说明；
  - 订正技术栈表的 shadcn/ui 预设（`new-york` → `radix-nova`，与 `components.json` 对齐）；脚本表补 `check:i18n:keys`、`check:versions` 两行。
- **TS 升级路线写进 README**：新增「TypeScript 为什么装了两份」小节 + **两阶段计划** —— ① TS 7.1 正式版发布后把第一份换成 stable（仍两份）；
  ② 等上游支持 TS 7 后再逐步替换掉 TS 6 线，最终只留一份。判据三条与上游 issue 链接一并写明。

### Known issues（已知问题）

- `pnpm check:versions` 只跟 registry 的 `latest` 比对：当前 pin 是 next 通道的 prerelease（语义上高于 `latest` 7.0.2），
  所以**巡检不会提示 TS dev 有新构建** —— 盯 dev 通道需要另看 `next` dist-tag。
- typescript-eslint 仍不支持 TS 7（peer `>=4.8.4 <6.1.0`，上游 #10940 仍 open），**两份 TypeScript 暂时无法合并**。
- `ui-checks` 在 CI 里仍是 advisory（`check:filters` 的几何断言依赖字体渲染，Linux 侧尚未实测）——
  `check:filters` 本地已转绿，但**要等它在 CI 上连续跑绿几次**再去掉 `continue-on-error`。

## [0.13.0] - 2026-10-09

### Added（新增：Tableau 站点用户与角色 / 定时计划运行情况）

- **两个新页面（团队工作区，导航与 workbooks/views 同组）**：
  - `/t/{slug}/tableau/users` —— **Tableau 站点用户与角色**：直接读 `GET /sites/{id}/users`（自动翻页），
    可按"关键词 / 站点角色"筛选，并对任意用户执行 `PUT /sites/{id}/users/{user-id}` 改站点角色（**本应用唯一的写操作**，二次确认弹窗 + 失败按 Tableau 错误码给文案）。
  - `/t/{slug}/tableau/schedules` —— **定时计划运行情况**：提取刷新任务（`/tasks/extractRefreshes`，含频率 / 下次运行 / 连续失败次数）、
    后台作业（`/jobs`，状态 / 类型 / 耗时，作业对象名按需展开时取 `/jobs/{id}`）、订阅计划（`/subscriptions`）。
- **REST 传输层按能力域拆 scope**：新增 `src/lib/tableau-rest.ts`（从 `tableau-api.ts` 抽出 signin / 令牌 Query 缓存 / 请求 / 错误分类 / 翻页 / 重试策略），
  三个能力域各自一条认证 Query：content（既有，scope 未动）、site-users（`tableau:users:*`）、site-tasks（`tableau:tasks:read` + `tableau:jobs:read`）。
  依据：Connected App 的 JWT scope 是 Tableau 侧真正的授权边界（实测 `users:read` 只能读、写必须通配 `users:*`；`tasks:read` 与 `jobs:read` 各管一半）。
- **新通用件 `ListState`**（加载 / 失败 / 空三态外壳，两种页面共用），已登记进组件目录 `src/config/component-catalog.ts` 并带 /components 实时预览；
  `COMPONENT_CATALOG` 的 `workbookRefQueryOptions` / `workbooksQueryOptions` 让"内容名解析"与 workbooks 页共用同一份缓存。
- **权限目录**：`page.tableau.users`（**fail-closed，默认仅系统管理员** —— 它会写站点级权限）、`page.tableau.schedules`（只读监控，默认给三个团队岗位）；
  header 的段映射支持团队作用域下的两级路径（`tableau/users`、`tableau/schedules`）。
- **测试**：`src/lib/tableau-site-roles.test.ts`、`src/lib/tableau-tasks.test.ts`（夹具用**实测响应**与官方示例），vitest 用例 75 → 108；
  另用无头 Chrome 对两页做了真实数据核对（见 PROGRESS 的验证段）。
- **文档**：`docs/tableau-setup.md` 增补「站点管理页需要哪些 scope」与边界说明；README 页面表补两行。

### Changed（变更）

- **`/views` 的落点改为"上次打开的视图 → 固定兜底视图"**：不带参数打开 `/t/{slug}/views`
  （侧边栏 Views、书签、旧路径 `/views` 重定向都会走到这里）时，先落到**上次打开的视图**（recents 第一条，团队作用域），
  找不到就落到固定兜底视图 `VITE_TABLEAU_FALLBACK_VIEW`（新增站点绑定项，缺省是演示站点上的 `Superstore/Overview`，
  即 `5959968c-c18b-4ada-bff1-99ac36af1dc1`）。规则只接管「完全没参数」与「只给了视图 UUID」两种入口：
  带 `?workbook=` 或旧式名称参数的链接保持原有解析（`check:team-routes` 的 `/views?view=abc` 用例不受影响）。
  落点解析抽成纯函数 `src/lib/view-entry.ts` + 5 项单测（含"UUID 优先于名称""没有最近记录就用兜底"）。
- **views 页版面收紧与交互补齐**：① 视图名与工作簿名**同一行**（都可截断，不再各占一行）；
  ② 收藏星标从右上角按钮组**移到工作簿名右侧**（离标题更近，点起来不用横跨整行）；
  ③ info 弹层里的 Tableau URL 改为**换行显示**（原来单行 truncate，长 URL 会顶出下边框）并且**本身是链接** ——
  点击在新标签页打开该视图（外链图标提示可点，复制按钮仍在右侧）。
- **删除 views 页的空态提示**"Select a workbook and view above, or paste a view URL to embed."（含词典里的死键 `views.embedEmpty`）：
  页面现在总会先解析出目标视图再嵌入，"请选择视图"这句话在兜底也打不开时只会变成一条误导性死文案。

- **项目更名**：`shadcn-admin-cn` → **`tableau-embed-hub`**，显示名 **`Tableau Embed Hub`**（品牌唯一来源仍是 `src/config/app.ts` 的 `APP_NAME`）。同步更新：`package.json` name/description、`index.html` `<title>` + `<meta name="description">`、README ×2（H1 与定位句）、LICENSE 署名、侧边栏注脚、AI 默认系统提示词、i18n 关于正文与 SMTP 发件人占位、nginx 样例、PROGRESS.md。
  - `package.json` 的 `description` 一并改写为「Tableau 嵌入可视化」定位（原文只写"管理后台模板"，搜索面为零）。
  - 侧边栏注脚原先**写死** `shadcn-admin`（与 `APP_NAME` 并不一致），本版改为读 `APP_NAME`：以后再改名只需动一个常量。
- **持久化 key 前缀**：`shadcn-admin-cn:` → `tableau-embed-hub:`（favorites / recents / org / permissions / config 五处，外加两个自定义事件名）。
  - 新增 `src/lib/storage-migration.ts`：应用启动时一次性把旧前缀 key 复制到新前缀，**旧 key 保留不删**（回滚安全、已有用户不丢收藏与配置）。顺序敏感：必须在 store 模块加载前执行（见 `src/main.tsx` 首行 import 与文件内注释）。
  - 四个 CDP 用例里硬编码的 key 同步更新（check:team-routes / check:permissions / check:smtp / check:login）。
- **Help 页位置与内容**：侧边栏 Config 分组里 `/help` 从「紧跟 SMTP」挪到**分组最末（Components 之后）**——顺序由 `src/config/permissions.ts` 的目录顺序决定，`check:permissions` 的顺序断言与 README ×2 的说明同步更新。
  - Help 页新增**「第三方版权与商标」**卡片：直接依赖的「组件 / 许可 / 版权所有者」一览（21 项，数据源 `src/config/third-party.ts`，与 `THIRD-PARTY.md` 同源同改）、非开源的 `@tableau/embedding-api` 高亮警示、Salesforce 商标归属声明。**说明随发行物一起走**：使用者拿到的是构建产物，看不到仓库里的 `THIRD-PARTY.md`。
- **合规与文档**：新增 `THIRD-PARTY.md`（标注 `@tableau/embedding-api` 适用 Salesforce 二进制许可、使用者需自行接受其条款）；README ×2 首屏增加「非官方 / 无担保 / 凭据自负」声明与商标归属声明。

### Known issues（已知问题）

- 构建产物仍**内联打包** `@tableau/embedding-api`（Salesforce Binary Code License，非开源；实测 `dist/assets/t._teamSlug.views-*.js` 约 337 KB 含其代码）。计划改为运行时从使用者自己的 Tableau 站点加载 `javascripts/api/tableau.embedding.3.latest.min.js`，届时仓库不再分发 Salesforce 代码；**脚本 URL 与版本策略（latest / 固定版本）待定**。
- 0.12.0 与 0.13.0 在同一次提交发布（见版本对照表下方的说明），因此线上历史里没有单独的 0.12.0 发布点。

## [0.12.0] - 2026-10-09

### 登录页模板（3 种样式）+ 第三方联合登录配置（`/login`、`/config/login`）

#### Added（新增）

- **登录页 `/login`（裸布局：不套 App shell、也不经过权限门禁）**，三种样式可在 `/config/login` 切换：
  - `centered-card`（默认）：品牌标识 + 登录框（用户名 / 密码 / 验证码）+ 第三方入口，不放宣传图；
  - `split-hero`：左侧 **2/3** 宣传图 + 右侧 **1/3** 登录面板；窄屏（< lg）收起宣传图、表单居中
    （手机上一张 2/3 宽的图只会把登录框挤出屏幕）；
  - `fullscreen-card`：全屏背景图 + 居中卡片，图上压一层遮罩保证卡片对比度（遮罩不是装饰）。
- **样式注册表** `src/features/login/templates/`：**登录内容只有一份**（`login-form.tsx`），模板只负责摆放。
  新增样式 = 一个模板文件 + 注册表一行 + `LOGIN_TEMPLATES` 一条（`Record<LoginTemplateId, …>` 漏登记 tsc 报错）。
- **路由级版面开关**：`__root.tsx` 扩展 TanStack Router 的 `StaticDataRouteOption`，路由用
  `staticData: { layout: 'bare' }` 声明「跳出 App shell」——版面归属是路由自己的元信息，
  root 不需要认识任何一条具体路径（也就不会退化成一张路径白名单）。
- **系统配置 → 登录页 `/config/login`**（权限键 `page.config.login`，fail-closed：默认只有系统管理员）：
  样式选择（带**线框缩略图**，不是真截图）、宣传图 URL + 实时缩略图、GitHub / Google 的公开参数
  （启用开关 / Client ID / 授权端点 / 回调地址 / scope）、实时预检清单、恢复默认二次确认、新标签页预览。
- **`src/lib/login.ts`（领域层：纯函数 + 常量，不依赖 React / zustand / window）**：模板目录、provider 目录、
  `normalizeLoginConfig`（脏数据收敛：未知键丢弃、类型不对退回家底值）、`validateLoginConfig`（error 拦保存 /
  warning 放行）、`loginStatus`、`sameLoginConfig`、`resolveHeroImageUrl`。
- **内置宣传图 `public/login-hero.svg`**：本地、离线可用、浅色深色都不糊；配置页可填 URL 覆盖，
  **远程图加载失败自动退回内置图**（登录页是访客看到的第一屏，不该因为一张图失败而破相）。
- **品牌标识 `src/features/login/brand-icons.tsx`**：GitHub mark 与 Google 四色 G 内联 SVG
  （lucide-react 已不提供品牌图标，而联合登录按钮的品牌识别性是功能的一部分）。
- **`src/lib/login.test.ts`**（22 项）：目录不变量、脏数据归一化、预检规则逐条、状态推导，
  以及**安全不变量**——配置结构与归一化结果里不得出现 `secret` / `password` / `token` 字段。
- **`scripts/check-login.mjs`（`pnpm check:login`）**：领域层规则断言 + **7 项真实 Chrome 用例**
  （保存 → 整页刷新 → `/login` 真的换版面；provider 开关与宣传图一路传到模板；校验不通过**不写盘**；
  点第三方入口只提示不跳转；恢复默认回出厂值；`/login` 确实没有侧边栏/头部；并直接检查 localStorage 无 secret）。
- **`docs/login-setup.md`**：三种样式、配置项、预检规则表、新增样式 / provider 的步骤，
  以及**接后端的完整契约**（会话接口、验证码接口、OAuth 授权码流程——换 token 只能在服务端）。

#### Changed（变更）

- `src/stores/config-store.ts`：新增 `login` / `loginUpdatedAt` 与 `saveLogin` / `resetLogin`；
  `partialize` 把登录配置落盘（**全是非敏感字段**），`merge` 统一走 `normalizeLoginConfig`。
  **persist version 保持 1**：加字段能用 normalize 兜住就不要升 version —— 升了却不写 migrate
  会让 zustand 判定「无法迁移」而丢弃整份持久化数据，老用户已填好的 SMTP 配置会一起消失。
- `/config` 根路径的落点链改为 **SMTP → 登录页 → 团队首页**（配置页可以分别授权，写死跳某一页
  会让只被授权另一页的用户一进 /config 就撞上无权页）。
- `scripts/check-route-catalog.mjs`：白名单判定标准新增第 ④ 类「**登录前页面**」，
  并显式登记 `/login` 的豁免理由（该脚本存在的意义就是不让页面**静默**脱离权限体系，有意豁免必须留痕）。

#### Notes（边界与取舍）

- **登录页这一版是 UI 模板，不做鉴权**：点「登录」只提示「尚未接入鉴权后端」，不创建会话、不拦截任何页面。
  纯前端伪造登录态是安全剧场 —— 与「SMTP 密码不落盘」同一条原则。
- **不收集 Client Secret**：前端存 Secret 等于把它发给所有人，授权码换 token 必须由服务端完成。
  因此「已启用但没填 Client ID」只是 warning（按钮先做展示）—— 否则只想换版式的用户会被迫先编一个 Client ID 才能保存。
- **验证码是占位**：不生成、不校验（服务端校验才是唯一有意义的做法）；页面上写明了这一点，避免被误认为已具备校验。
- **本轮不拼 OAuth 授权链接**：字段先按公开参数存下来供后端使用，点入口只提示尚未接入。

## [0.11.1] - 2026-10-08

### 组件总览页（`/components`）+ 窄屏侧栏宽度修复 + 内容 padding 收紧

#### Added（新增）

- **组件总览页 `/components`**（权限键 `page.components`，跨团队、默认授权给 member，入口在侧边栏 Config 分组 →
  Components）：动手写之前先看一眼的**公共件清单 + 实时预览**。共 10 章 / 36 条 ——
  App shell 规格与主题 token 两章讲"每个页面都要遵守的数值与颜色"；其余八章（布局 / 操作 / 表单 / 数据 / 筛选 /
  浮层 / 反馈 / 配套 hook）逐条给出 import 路径、一句话用途与**可交互预览**（筛选栏带结果计数与重置、
  表单失焦才报错、弹窗/抽屉/toast 可直接点开），关键件附用法片段。
- **`src/config/component-catalog.ts`（组件目录，唯一数据源）**：纯数据模块，不依赖 React / zustand / window
  （同 `src/config/permissions.ts` 的做法），因此 node 脚本可直接 import 做静态校验；加一个公共件 =
  加一行 +（可选）一个预览组件，章节与条目顺序由目录驱动，版面不用改。
- **`src/config/component-catalog.test.ts`**：目录不变量随 `pnpm test`（CI 第一段）一起跑 —— id 唯一、
  每个 `descKey` 都在词典里（`descKey` 是动态拼接的，`check:i18n:keys` 看不到）、`importPath` 指向真实存在的模块、
  `src/components/ui/*` 原语**全部已登记**（外壳件走白名单并写明理由）。防止"加了公共件忘了登记"让页面越用越不准。
- **规格数值单一来源**：`SIDEBAR_WIDTH` / `SIDEBAR_WIDTH_ICON`（`src/components/ui/sidebar.tsx`）、
  `MOBILE_BREAKPOINT`（`src/hooks/use-mobile.ts`）改为导出，组件页直接 import 展示 —— 文档与实现不再各写一份。

#### Fixed（修复）

- **窄屏抽屉比桌面侧栏还宽**：移动端分支的 `w-(--sidebar-width)` 被 `SheetContent` 自带的
  `data-[side=left]:w-3/4`（特异度 0,2,0 > 0,1,0）盖掉，宽度实际变成 **75vw**（≥640px 时再被
  `data-[side=left]:sm:max-w-sm` 截到 384px），而桌面端只有 11rem —— 于是窗口一缩小，侧栏反而更宽。
  修法两处：宽度类加 `!` 提升优先级；删除 `SIDEBAR_WIDTH_MOBILE`，移动端与桌面**共用同一个宽度常量**。
  实测（无头 Chrome + 构建产物 CSS）：767px 视口 **384px → 176px**。
- **`/teams` 团队描述列把整页顶宽**：该列补 `whitespace-normal` + `break-words`
  （`TableCell` 默认 `whitespace-nowrap`，1152px 视口实测溢出 35px、底部冒出横向滚动条）。

#### Changed（变更）

- **页面与顶栏 padding 减半**：`<main>` `p-4 md:p-8` → `p-2 md:p-4`；顶栏 `px-4` → `px-2 md:px-4`
  （两处必须同步改，否则窄屏下标题与卡片左边缘会错开 8px）。
- **默认团队不可冻结**（`docs/org-rules.md` 铁律 4 扩展）：`setTeamSuspended()` 加护栏，`/teams` 行内与
  编辑弹窗的冻结开关一并禁用并说明原因；**只拦冻结方向**——老数据里已冻结的默认团队仍可解冻。
- **移除 `My default` / `Current` 徽章**（`/teams` 表格与侧栏 TeamSwitcher）：与系统级 `Default` 徽章并列
  容易被误读为同一个东西；侧栏 TeamSwitcher 下拉里的 `My default` 保留（那是"切身份后落到哪个团队"，含义不同）。
- **工具链：pnpm 11.28.2 → 12.9.1**（`package.json` / CI / 各文档同版本）。⚠️ pnpm 12 会在 lock 头部写入
  `packageManagerDependencies`（含 pnpm 自身各平台 `@pnpm/exe.*`，+158 行）：**不提交这份 lock，
  CI 的 `--frozen-lockfile` 会直接失败**。
- **开发地址统一** `http://127.0.0.1:5174`（README / README.en / CONTRIBUTING / docs/tableau-setup.md）。
- **只读提示文案统一**为 "Only System Admin can …"，`check:filters` / `check:permissions` 的断言同步更新。
- 版本 0.11.0 → 0.11.1（package.json / `src/config/app.ts` / README / PROGRESS.md / CHANGELOG.md）

#### Verified（验证）

- tsc / lint（0 error，16 warning 为既有 fast-refresh 提示）/ build / vitest（53 项）/
  check:i18n（713 key）/ check:i18n:keys / check:routes / check:filters /
  check:permissions（真实 Chrome，15/15）**全绿**
- `/components` 用无头 Chrome 实测：10 个章节、36 个条目、侧边栏入口全部渲染，无横向滚动条

## [0.11.0] - 2026-10-07

### 依赖版本巡检脚本 + 每周定时检查（`pnpm check:versions`）

#### Added（新增）

- **`scripts/check-versions.mjs`**：把 `package.json` 里全部依赖与 registry 的 `latest` 逐个比对，
  并判断 latest 是否**仍在声明范围内**，以此区分两类升级：
  - 范围内 → `pnpm update` 即可；
  - 跨范围 → 要改 `package.json`、可能有破坏性变更，必须人工评估。

  实现要点：零第三方依赖（自带最小 semver）；`npm:` 别名依赖按**别名真实目标包**查 registry、
  按**别名声**读 `node_modules`（两者不同名，混用会读错版本）；registry 依次取
  `--registry` → `npm_config_registry` → 项目/用户 `.npmrc` → npmjs.org；带并发、超时与重试；
  `--md` / `--json` 供文档与周报，`--strict` 在存在跨范围升级时退出码 1（0 正常 / 2 脚本自身出错）。
- **`package.json` → `checkVersions.hold`**：已知要**刻意暂缓**的包（包名 → 理由）。`@types/node` 的 `24 → 26` major
  是故意的（类型线不高于最低支持的 Node 24 运行时），登记后不再计入「待升级」，改为单独列出 ——
  否则每周都会重复误报同一个假警报。
- **每周定时检查**：DSH 会话内每周六 21:00（Asia/Shanghai）触发一次巡检，产出简报并**等确认后再动手**（不自动升级）。

#### Changed（变更）

- 版本 0.10.1 → 0.11.0（package.json / `src/config/app.ts` / README / PROGRESS.md / CHANGELOG.md）
- 修复上一条提交在本地被覆盖的两处：`package.json` 的 `check:i18n:keys` 脚本行、PROGRESS 里该条的措辞
  （CI 一直在调用 `pnpm check:i18n:keys`，脚本行必须留在 package.json 里）

#### Fixed（修复）

- **`check:permissions` 的「假通过」用例**（2026-10-01 起记录在 PROGRESS「阻塞点」）：该用例 `switchUser('Carol White')`，
  而 Carol 的种子状态是 `status: 'disabled'`（刻意保留用于演示用户冻结），`setCurrentUser` 按设计拒绝切换，
  用例没察觉就以管理员身份继续断言 —— 三条用例因此长期「假通过」。修法：
  ① 三处改用 acme_hq 里**活跃**的 viewer（Bob Martin）；② `switchUser` 切换后**核实身份真的变了**，失败即抛错，
  不再静默沿用旧身份。本地 `pnpm check:permissions` **15/15 全绿**。
  CI 注释与 PROGRESS 阻塞点同步更新：`ui-checks` 仍为 advisory，但只剩「几何断言依赖字体渲染」一条待观察。

#### Verified（验证）

- `pnpm check:versions` 实跑通过：40 个依赖、registry 可达、报告可读
- `pnpm check:permissions` 15/15（修好的假通过用例首次全绿）
- `tsc -b` / `pnpm lint` / `vite build` / `pnpm check:i18n` / `pnpm check:i18n:keys` / `pnpm check:routes` / `pnpm check:team-routes` / `pnpm check:filters` / `pnpm check:smtp` / `pnpm test` 全绿

#### 备注（组件本体漂移）

- `node_modules/.bin/shadcn add <组件> --diff` 可看 `src/components/ui/*` 与上游 registry 的差异（只读）；
  当前它建议把 `button.tsx` 的 `import { cn } from "@/lib/utils"` 改成 `from "cn"` —— 这是本项目故意的本地约定，
  该命令只作参考，**不作升级依据**。

## [0.10.1] - 2026-10-04

### 默认团队不可删除 + 团队冻结补进编辑对话框 + 修 12 个漏键

#### Added（新增）

- **默认团队（创建最早的团队）不可删除**：`defaultTeamId()` / `isDefaultTeam()` 两个判定函数，
  `deleteTeam()` 命中即返回 `false`；`/teams` 行内该行删除按钮 **disabled** 并在 title 说明原因，
  行内新增系统级 `Default` 徽章（与「我的默认团队」`My default` 徽章区分——前者是系统兜底团队，
  后者是当前用户切换身份时的初始团队）。规则写进 [`docs/org-rules.md`](./docs/org-rules.md) 铁律 4。
- **团队编辑对话框新增 `Suspended` 开关**：此前冻结只能从列表行的 ⏸ 按钮操作，现在编辑弹窗里也能改
  （走 `setTeamSuspended()`，会一并重算 `activeTeamId`，避免有人停在刚冻结、自己又进不去的团队）。
- **`scripts/check-i18n-keys.mjs`（反向漏键检查）**：`check:i18n` 只比对语言之间是否对齐，
  发现不了「代码在用、词典缺失」的 key；新脚本扫描全部 `t('literal')` 调用（含复数 `_one/_other`），
  缺失即退出码 1。

#### Fixed（修复）

- **12 个「代码在用、词典缺失」的 key**（界面上会把 key 名原样渲染出来）：
  - `teams.slugLabel` / `slugPlaceholder` / `slugLocked` / `slugRequired` / `slugInvalid` / `slugTaken`
    —— v0.4.2 把 slug 改成手工输入后词典没跟上（`teams.slugHint` 的旧文案 `URL slug (auto): {{slug}}`
    既过时又没传插值，会原样显示 `{{slug}}`，本次改写为「仅英文/数字/下划线，创建后固定」）；
  - `views.tableauUrl` / `copyUrl` / `copied` / `copyFailed` —— 团队作用域 Views 页的链接弹层；
  - `settings.language` —— 词典里没有 `settings` 命名空间，语言按钮改用已有的 `profile.language`。

#### Changed（变更）

- `teams.defaultLabel` 语义明确为**系统级默认团队**徽章；当前用户的默认团队徽章改用 `teams.myDefaultLabel`（`My default`）
- 版本 0.10.0 → 0.10.1（package.json / `src/config/app.ts` / README / PROGRESS.md / CHANGELOG.md）

#### Verified（验证）

- `tsc -b` / `pnpm lint`（0 error）/ `vite build` / `pnpm check:i18n`（516 keys）/ 新脚本 `check-i18n-keys`（381 个字面量 key 全在）✅
- **store 单测**：默认团队删除被拒、非默认且无孤儿成员的团队可删、冻结/解冻开关生效 ✅
- **无头 Chrome 端到端**：默认团队行删除按钮 `disabled: true`、其余两行可删；编辑对话框内 `Suspended` 开关 →
  行内出现 `Suspended` 徽章；超级管理员仍可进入冻结团队；切到 Bob 后该团队从侧栏消失、直进 URL 命中
  `Team suspended` 兜底页；再切回 Admin 关闭开关 → 恢复 ✅

## [0.10.0] - 2026-09-23

### 列表筛选栏公共件 + Users 页筛选（登录名 / 状态 / 团队）

筛选这件事在本模板里第一次出现，因此**先立公共件再用**：控件长什么样、什么时候出现「重置」、
「没有数据」与「被筛掉」怎么区分，都收在两处（`components/filter-bar.tsx` + `hooks/use-list-filters.ts`），
后续列表页直接复用（约定见 [`docs/ui-conventions.md`](./docs/ui-conventions.md) §5）。

#### Added（新增）

- **`src/components/filter-bar.tsx`（公共件，与 `action-bar.tsx` / `form-field.tsx` 同级）**
  - `FilterBar` —— 筛选栏容器：`flex-wrap` 一行排布，**有筛选生效时**才在右侧显示
    `Showing X of Y` 与「重置筛选」（没有筛选时不该出现无处发力的按钮）；
  - `FilterSearch` —— 关键词搜索框（`InputGroup` + 放大镜），有内容时出现一键清空；
    用 `type="search"` 保留语义与 Esc 清空，但隐藏 WebKit 自带的清除叉（否则界面上会有两个「✕」）；
  - `FilterSelect` —— 单选下拉，**首项恒为「全部」**（`'all'`），触发器上是「字段名 + 当前值」
    （`Status  All`）—— 收起后仍要知道这一格筛的是什么字段；
    `aria-label` 带上当前值（`role="combobox"` 上 `aria-label` 会盖掉可见文本，只写字段名会让读屏用户听不到筛掉了什么）。
  - 三条刻意的约束：**受控**（状态归页面，控件不碰数据源，因此也能用在弹窗里）、
    **值一律字符串**（数字 id 用 `String(id)`）、**带 `data-filter-*` 钩子**（供端到端脚本定位）。
- **`src/hooks/use-list-filters.ts`** —— 筛选状态：`values / set / reset / activeCount / isFiltered / isDirty`。
  默认值只在挂载时取一次快照（调用方通常写字面量），因此 `reset` 与 `activeCount` 不会每帧变化而拖累下游 `useMemo`。
- **`/users` 筛选**：登录名搜索（包含匹配、大小写不敏感、去首尾空格）+ 状态（Active / Frozen，选项与文案同源于
  `USER_STATUSES` / `USER_STATUS_LABEL_KEYS`）+ 团队（**成员关系命中**，不区分岗位、不看默认团队）；
  三者可叠加；筛选只影响视图，行内动作与表头列数不变。
- **第三种空态**：列表里**有账号但被筛掉**时，显示「No users match the current filters.」+ 一键重置 ——
  与「还没有用户」（`users.empty`）、「无权限」（`users.noPermission`）严格区分。
- **i18n**：新增 `filters.*` 命名空间（`all` / `search` / `clearSearch` / `clearAll` / `clearAllHint` / `showing`）
  与 `users.searchPlaceholder` / `users.filterTeam` / `users.noMatch`；词典 452 → **461 keys**。
- **`scripts/check-filters.mjs`（`pnpm check:filters`）**：静态自检（公共件用到的 key 是否在词典里、
  `USER_STATUSES` 与 `USER_STATUS_LABEL_KEYS` 是否一一对应、`filters.showing` 的插值占位符是否齐全）
  + **7 项页面用例**（CDP）：初始态安静、搜索口径与一键清空、无匹配空态与重置出口、
  状态 × 团队组合取交集、团队筛选按成员关系命中、非管理员视角、宽窄屏几何断言（单行 / 堆叠 / 无横向滚动条）。

#### Changed（变更）

- `/users` 顶部新增筛选栏（`CardContent` 内、表格之上）；**一条账号都没有时不渲染筛选栏** ——
  没有数据可筛，摆一排控件只会让人以为坏了。
- 表格行新增 `data-user-row="<username>"`、空态行新增 `data-user-empty="none|filtered"`，
  与既有的 `data-smtp-*` / `data-perm-*` 一致，作为端到端脚本的稳定钩子。
- 版本 0.9.0 → 0.10.0（package.json / `src/config/app.ts` / README / PROGRESS.md / CHANGELOG.md）

#### 说明（边界，刻意的）

- **只搜登录名**（`username`），不搜展示名与邮箱：登录名是账号的主键口径，与展示名刻意分开
  （见 [`docs/org-rules.md`](./docs/org-rules.md)）。要扩到展示名/邮箱，改 `users.tsx` 里
  `visibleUsers` 的一行判断即可 —— 控件、hook、i18n 都不用动。
- **筛选是视图态**：默认不进 URL（刷新回默认）。需要「可分享 / 刷新不丢」时，把同一组受控组件接到
  TanStack Router 的 `useSearch` + `navigate({ search })`，**公共件一行都不用改**。
- 本版只有 `/users` 接入；`/teams` 与 Tableau 各列表页未动（公共件已就绪，下一步按需接）。

#### Verified（验证）

- `tsc -b` / `pnpm lint`（0 error，16 条既有 fast-refresh warning）/ `vite build` / `pnpm check:i18n`（**461 keys**）
- `pnpm check:filters`：静态自检 PASS + **7/7 页面用例通过**（真实 Chrome CDP，见上）
- 几何实测（1440 / 390 两档）：三个控件宽屏同一行（top 均为 174，搜索 256px、下拉各 160px、高 32px）、
  窄屏纵向堆叠且等宽（326px）、两档 `scrollWidth - innerWidth = 0`（无横向滚动条）；
  触发器文本 `Status All` / `Team All`、`aria-label="Status: All"`、占位符 `Search username…`

#### Changed（工具链与依赖同步，2026-10-01 补记；仍属未发布的 0.10.0）

本版发布前做了一次依赖面核对：**39 项依赖里没有任何包存在更高的大版本**，因此只做了小版本升级，
并把三处「版本线不匹配」的问题一次修掉。

- **TS 7 原生编译器刷新**：`@typescript/native` → `npm:typescript@7.1.0-dev.20260930.4`（原 `…20260918.1`）。
  `tsc6` 线（`typescript` → `npm:@typescript/typescript6@6.0.2`）**保持不动**：typescript-eslint 8.71.0 的
  peer 仍为 `>=4.8.4 <6.1.0`，**尚不支持 TS 7**，所以「TS 6 API 并行」的两条线都必须留着
  （**升级 TS 7 只能动 `@typescript/native`**，写成 `pnpm add -D typescript@next` 会把 lint 那条线顶掉）。
  退路已实测：TS `7.0.2` 稳定版对本项目同样零诊断，若 next 线出问题可直接回落。
- **`@types/node` 26 → 24 线**（`^24.19.0`）：运行时与 CI 都是 Node 24，而类型装的是 Node 26 —— 类型线高于运行时
  等于允许写出「`tsc` 通过、运行时才炸」的代码。**类型线以最低支持的运行时为准**。
- **pnpm 版本收敛**：`package.json` 新增 `"packageManager": "pnpm@11.28.2"`，`ci.yml` 的 `version: 11`
  → `11.28.2`。此前本地 corepack 是 11.10.0、CI 浮动到 11 线最新，同一个 lockfile 被两个版本处理。
- **依赖小版本升级（9 项，全部在现有 range 内，无大版本跳跃）**：@tanstack/react-router 1.170.38→1.170.41、
  @tanstack/router-plugin 1.168.40→1.168.42、@tanstack/react-query / react-query-devtools / eslint-plugin-query
  5.103.1→5.104.0、vite 8.3.0→8.3.1、lucide-react 1.47.0→1.49.0、react-i18next 17.0.14→17.0.15、
  typescript-eslint 8.70.0→8.71.0（**沿用精确锁定，未改成 `^`**）。
- **文档订正**：`PROGRESS.md` 的 TS 版本号（20260815.1 → 20260930.4）、升级命令、lint 状态与阻塞点全部对齐实际；
  `README.md` 技术栈表补 pnpm / Node 版本行与「TS 为什么装两份」说明。

#### Fixed（公开路径守卫，2026-10-01 补记；仍属未发布的 0.10.0）

- **`scripts/check-public-paths.sh` 不再把 `src/features/` 整体列为内部内容**：该前缀是守卫上线时（8/29）
  写的，当时 `src/features/` 确实只有内部页；v0.7.0 起 `config` / `help` / `permissions` / `profile`
  四个**公开页**也搬了进去，于是规则变成误报 —— 任何一次改动这四个页面都会被 CI 拦下，
  而无基线运行（首次推送 / 强推）**在当时的 main 上直接 exit 1**。
  实测：`bash scripts/check-public-paths.sh` 修复前报 4 个违规、exit 1；修复后 ✅ exit 0。
- **改为按真实内部路径列举**（依据 `git diff --name-status main custom`，即 custom 分支专有文件）：
  `src/features/{amro,clean-layer,flows,sql-icon-map}/`、`src/routes/flows*`、
  `src/routes/t.$teamSlug.flows*`、内部文档与抽取/构建/校验脚本，以及只在 custom 线的
  框架同步与评审材料（`GIT_SYNC.md`、`scripts/sync-framework.sh`、`docs/architecture-review.html`）。
  顺带补上原来**漏拦**的 6 个团队作用域路由 `src/routes/t.$teamSlug.flows*.tsx`
  （旧规则 `src/routes/flows` 是前缀匹配，够不到 slug 那一段）。
- 规则自检（一次性核对，未入库）：应拦的 custom 专有文件 **56/56 命中**，main 已跟踪文件 **0 误伤**，
  custom 专有文件 **0 未覆盖**。脚本头部补了维护要点：**不要再用整目录前缀**，改规则后必须跑一次无基线全量自检。

#### Changed（通用起点：站点绑定 env 化 + 接入/部署文档，2026-10-01 补记；仍属未发布的 0.10.0）

目标：让**别人 clone 下来就能接自己的站点**，而不是"必须改作者的代码"。

- **品牌信息不再被测试钉死**（原先 fork 必然 CI 红）：`scripts/check-permissions.mjs` 的 Help 用例
  改为**从 `src/config/app.ts` 导入期望值**（`APP_NAME` / `APP_AUTHOR` / `APP_WEBSITE` / `APP_WEBSITE_LABEL`），
  不再写死 `'xilejun'` / `'xilejun.com'`；`APP_WEBSITE_LABEL` 由 `APP_WEBSITE` **派生**（fork 只改一处）。
  **实测**：把品牌改成 `acme-admin` / `ACME Inc` / `https://acme.example.com` 后重新构建，Help 用例仍 ✅，
  失败数没有任何增加；`app.ts` 头部补了「fork 时改这里」的说明。
- **站点绑定全部 env 化**（原先 serverUrl / siteName / siteContentUrl / embedUser / 项目过滤 / API 版本 /
  代理路径**六项硬编码**，只有凭据走 env）：新增 7 个 `VITE_TABLEAU_*` 变量，`src/vite-env.d.ts` 全量声明，
  `.env.example` 重写为「站点绑定 / 凭据」两段并逐项注释。
- **dev 代理与运行时同源读取 `.env`**：`vite.config.ts` 改用 `loadEnv`，`serverUrl` 不再有第二份拷贝
  （原先改 .env 只改了应用、dev 代理仍打旧站点）。
- **项目过滤缺省规则修正**：演示站点默认 `Samples`；**配了自己的站点则默认不过滤** ——
  原先新人接上自己的站点会"只看到 2 个工作簿"且无从归因。
- **新增「Environment check」卡（`/help`）**：显示实际生效的站点、凭据来源（演示/`.env`）、项目过滤与代理路径，
  让"我配对了没有"有个界面答案；`check:permissions` 的 Help 用例已覆盖该卡，并支持两个可选严格断言
  `EXPECT_TABLEAU_SITE_SOURCE=demo|own` / `EXPECT_TABLEAU_PROJECT=<项目名>|all` 用于验证 `.env` 覆盖。
- **新增 `docs/tableau-setup.md`**（Connected App 创建、域名白名单、访问级别 vs REST、五分钟接入、排查表、安全边界）
  与 **`deploy/nginx.conf.example`**（REST 反代要点：`proxy_ssl_server_name`、`Host` 覆盖、SSE 段预留）；
  README 新增「配置自己的 Tableau 站点」「部署」两节，并修掉**重复的 `## 路线图`**标题、刷新路线图。
- **公开线移除内部功能宣传**：Help 页的「Core features」原有一条 *Processing flow atlas*（文案点名
  FOC / AMRO / clean-layer）与一条指向 `docs/flow-page-conventions.md` 的文档入口 —— 这两样在公开线**都不存在**
  （页面与文档只在 custom 分支），且属于内部代号外泄。已从 `FEATURES` / `DOCS` 与 i18n 中移除，
  并在注释里写明「这里只列 main 真实存在的功能」。路径守卫管不了文案，这条只能靠人守。

#### Added（AI 应用起点：`src/lib/ai` + `/ai` 页面 + 代理契约，2026-10-01 补记；仍属未发布的 0.10.0）

目标：让它同时是「AI 应用起点」——**clone 下来零配置就能看到 AI 页在动**，配一个代理就能换成真模型，且**API Key 永不进浏览器**。

- **抽象层 `src/lib/ai/`**（照 Tableau 那套的三段式：配置 / 客户端 / 错误类型）：
  - `types.ts`：`AiProvider` 接口（`chat({ messages, signal, onDelta })`）+ `AiError` 错误分类
    （config / http / network / aborted / parse）与 `retryable` 语义 —— UI 据此区分"重试有没有用"；
  - `config.ts`：环境变量 → 运行时配置。**留空 `VITE_AI_PROXY_URL` 即演示模式**；
  - `demo.ts`：内置演示 provider，本地流式输出、**输出确定**（便于断言），并把"怎么接真模型"写进回复；
  - `deepseek.ts`：OpenAI 兼容 `/chat/completions` 的 **SSE 流式**客户端 —— 只 POST 同源代理、**请求里不带任何 Key**；
  - `index.ts`：`resolveAiProvider()`（换上游只改这里，页面不动）。
- **`src/lib/env.ts`（新）**：抽出「空串算未配置 / 取缺省值 / 取可选值」三个后处理工具，
  `src/config/tableau.ts` 改为复用（去掉一份重复实现）。注释里写明**为什么不提供按名字取 env 的函数**：
  Vite 只内联静态引用，`import.meta.env[key]` 在产物里拿不到值。
- **`src/hooks/use-ai-chat.ts`（新）**：流式增量写入、失败时**移除空的占位气泡**、
  取消时**保留已生成内容**、`retry / stop / clear`；卸载时中断进行中的请求。
- **`/ai` 页面**（`src/features/ai/ai-chat-page.tsx`）：流式渲染 + Stop + Retry + Clear + 起始提示 +
  错误分级提示 + provider 徽章（Demo / Proxy）；演示模式下给出一条明确的接入指引。
- **一行接入权限体系**：`ROUTE_CATALOG` 新增 `page.ai`（`scope: 'global'`、新分组 `ai`、默认授权 `member`）——
  侧边栏入口、URL 直达拦截、权限页勾选三处同时生效；侧边栏与权限页的**分组文案由 tsc 强制补齐**
  （`Record<NavGroup, string>` 漏了 `ai` 直接编译报错，这正是这套目录设计想要的效果）。
- **配置面**：`vite-env.d.ts` 声明 3 个 AI 变量；`.env.example` 新增「③ AI 能力」段（含"Key 只能放网关"的警示）；
  `/help` 环境自检卡新增 **AI provider** 行（demo / proxy + 模型名与代理路径）。
- **文档**：新增 `docs/ai-integration.md`（铁律、数据流、**契约**、nginx / 约 20 行 Node 网关 / Serverless 三种落法、
  环境变量、验收清单、排查表、以及"把 AI 接到 Tableau 上（VizQL Data Service）"的思路）；
  Help 页文档入口从 3 条改为 4 条（新增 AI 接入）。
- **用例**：
  - 新增「**AI 页默认授权给成员，且演示 provider 能流式回复**」——真实浏览器里点起始提示、
    等流式完成、断言消息条数与内容；
  - 修掉「补齐默认授权」用例**把缺口数写死为 4** 的问题（新增 `page.ai` 后立刻误报，应用其实是对的）：
    改为**从 `ROUTE_CATALOG` 动态计算**期望缺口数 —— 与「品牌硬编码」同一类"fixture 跟不上目录"的坑。

#### Changed（起点信誉：静态断言进 CI、用例跨平台、路由级分割、单测、社区文件、双语 README，2026-10-01 补记；仍属未发布的 0.10.0）

目标：让"别人 clone 下来 CI 是绿的、坏了自己能查"这件事成立。

- **路由 ↔ 权限目录一致性断言**（`scripts/check-route-catalog.mjs` / `pnpm check:routes`）：
  路由守卫是 **fail-open** 的（目录里没登记的路径一律放行），因此"新建页面文件却忘了登记"会静默
  产生权限盲区。新脚本做三件事：未登记路由报错、目录里的死条目报错、白名单里的路径消失也报错
  （防止白名单腐烂成"什么都放行"）。**纯静态、不需要浏览器，已加入 CI 的阻塞步骤**。
  **实测**：把 `createFileRoute('/ai')` 临时改成别的路径，脚本同时报出"未登记路由"与"目录死条目"两条。
- **路由级代码分割**：`tanstackRouter({ autoCodeSplitting: true })` —— **路由文件一行没改**，
  但入口 chunk 从 **1.14 MB 降到 419 KB（gzip 133 KB）**；Tableau Embedding SDK 被隔离进
  按需加载的 `t._teamSlug.views` chunk（337 KB），没打开过 Views 的人不再下载它。
  **实测**：四套浏览器用例在懒加载后全部照常通过（说明分割没有破坏首屏与等待逻辑）。
- **4 套 CDP 用例跨平台**：原先 4 个脚本都硬编码 macOS 的 Chrome 路径（Linux/CI 上根本起不来，
  这也是它们长期只在作者本机跑、坏了没人发现的原因之一）。改为 `resolveChrome()`：
  `CHROME_PATH` 优先 → 依次探测 macOS / Debian-Ubuntu / chromium 的常见位置，找不到时给出
  带候选清单的明确报错。**实测**：默认探测与 `CHROME_PATH` 覆盖两种方式在本机均通过。
- **CI 新增 `ui-checks` job**（`continue-on-error: true`，advisory）：在 ubuntu runner 上跑
  `check:team-routes` / `check:smtp` / `check:filters` / `check:permissions` —— 四套浏览器用例全部进 CI。
  **刻意标为 advisory 并写明原因**：① 首次在 Linux 上运行，`check:filters` 的**几何断言**依赖字体渲染，
  可能与 macOS 有细微差异；② `check:permissions` 有一条**已知失败**用例（切到刻意冻结的种子用户，
  见 PROGRESS「阻塞点」）。两条都解决后再去掉 `continue-on-error` 并加入必需检查 ——
  在此之前它只提供可见性，不能当作"权限没问题"的证据。
- **单元测试**：新增 `vitest`（`pnpm test`，`vitest.config.ts` 只保留 `@` 别名、不带路由插件）+
  **45 个纯函数用例**：环境变量口径（空串必须落回缺省，否则 `.env` 里留空的 `VITE_AI_PROXY_URL`
  会变成空代理地址）、权限通配与作用域语义（含 `page.user.*` **不**命中 `page.users` 的前缀陷阱）、
  目录不变量（key/路由唯一、`defaultRoles` 合法且适用于该作用域、**每条 labelKey 在词典里都存在**、
  动作的 owner 必须是已登记页面）、SMTP 校验规则与归一化。**已加入 CI**（毫秒级、无需浏览器）。
- **社区文件**：`CONTRIBUTING.md`（含 5 条易踩的约定：一行登记页面、不要把密钥写进 `VITE_*`、
  共用组件优先、注释写"为什么"、版本号到处核对）、`SECURITY.md`（把"纯前端不是安全边界""演示凭据
  是有意的""AI Key 只能放服务端"写成明确条目）、`.github/ISSUE_TEMPLATE/{bug_report,feature_request}.yml`、
  `.github/PULL_REQUEST_TEMPLATE.md`（勾选项直接对应 CI 跑的命令）。
- **README 双语**：新增 `README.en.md`（英文完整版），中文版与英文版顶部互相链接；
  同步了页面表（新增 `/ai`）、脚本表（新增 `test` / `check:routes`）与路线图（Phase 3–4 勾上）。

#### Verified（补记，2026-10-01）

- `tsc -b --force` ✅ ／ `pnpm lint` ✅（**0 error**，16 条既有 fast-refresh warning，与升级前一致，无新增）
- `pnpm build` ✅（vite 8.3.1，2491 modules transformed）
- 公开路径守卫 ✅（无基线全量自检 exit 0）
- 静态检查：`pnpm test` **45/45**（vitest 0.9s）、`pnpm check:routes` ✅、`pnpm check:i18n` ✅ 501 keys
- 四套浏览器用例回归：`check:permissions` **13/14**（唯一红的是「整列 Clear」那条 —— 它切到了刻意冻结的
  种子用户 Carol White，store 按设计拒绝切换，属用例问题，按当前决策不修，见 PROGRESS「阻塞点」）、
  `check:team-routes` **16/16**、`check:smtp` 6/6、`check:filters` 7/7
- 通用起点改造的端到端实测：① 不写 `.env` → 运行时自检卡为 `demo` / `Samples`；
  ② 写 `.env` 指向 `env-test.example.com` → 运行时为 `own` / `all`（`EXPECT_TABLEAU_*` 严格断言通过，
  证明 `.env` 覆盖**改变的是运行时行为**，不只是产物里的字面量）；③ fork 模拟（改品牌）后 Help 用例仍 ✅；
  ④ `/ai` 页在无 `.env` 时走演示 provider 并**真的流式出字**（新用例在真实浏览器中断言）；
  ⑤ 代码分割后入口 chunk **1.14MB → 419KB**（gzip 133KB），且四套浏览器用例在懒加载后全部照常通过；
  ⑥ `check:routes` 反向验证：故意把路由路径改错，脚本同时报出"未登记路由"与"目录死条目"。
- 依赖漏洞审计**未完成**：npmmirror 不提供 audit 端点（`ERR_PNPM_AUDIT_ENDPOINT_NOT_EXISTS`），
  需 `pnpm audit --registry=https://registry.npmjs.org` 才能核验（见 PROGRESS「阻塞点」）。

## [0.9.0] - 2026-09-21

### 团队冻结（suspend）+ 用户冻结（freeze）+ 用户必须归属某个团队

三件事一起做，因为它们共享同一条线索：**状态属于数据模型，拦截必须落在 store，界面只负责把话说清楚**。
新规则集中写在 [`docs/org-rules.md`](./docs/org-rules.md)（含三条铁律与接后端映射）。

#### Added（新增）

- **团队冻结** `OrgTeam.suspended`：冻结后**仅系统管理员可进入**——
  TeamSwitcher 对非管理员不再列出该团队、`setActiveTeam()` 直接拒绝、`/t/$teamSlug` 守卫渲染
  `TeamSuspended` 兜底页（直接粘 URL 也进不去）；管理员在列表与 `/teams` 行内看到 `Suspended` 徽章。
  冻结是**临时停用**：团队、成员关系、数据都保留，成员自动回落到自己所属的其它团队
  （不需要把人逐个移出去再拉回来，那会丢岗位设置）。
- **`setTeamSuspended(id, suspended)`** + `/teams` 行内一键冻结/解冻（`PauseCircle` / `Play`），
  冻结后立即重算 `activeTeamId`，避免有人「停在一个进不去的团队」。
- **用户冻结** `freezeUser(id, frozen)`：冻结即 `status: 'disabled'`，**该用户无法登录**
  —— `setCurrentUser()` 返回 `false`，侧栏用户菜单里该项 `disabled` 并标 `Frozen`。
  账号与团队关系保留，解冻即恢复（与「删除账号」是两件事）。
- **`/users` 行内冻结/解冻按钮**（`Ban` / `CircleCheck`）+ 状态徽章文案改为 **Frozen**。
- **用户归属不变量**：每个用户必须至少属于一个团队。
  - 新建用户默认加入**当前团队**（岗位 `viewer`，并作为其默认团队），表单里明确写出「New users join the current team (X) as Viewer」；
  - 没有任何团队可用时**拒绝创建**（`addUser()` 返回 `null`）；
  - 移除成员关系时，若是该用户唯一的团队 → 拒绝（按钮同步禁用）；
  - 删除团队时，若团队里有成员**只属于它** → 拒绝删除，确认框直接列出受影响人数；
  - `persist.migrate` **v2 → v3**：给老数据里的「无归属」账号补一条成员关系，团队补 `suspended: false`。
- **`docs/org-rules.md`**：三条铁律、各拦截点、接后端映射（`status` 列 / `suspended_at` / `(team_id,user_id)` 唯一约束）、改这块代码的自查清单。

#### Changed（变更）

- `USER_STATUS_LABEL_KEYS.disabled` → `users.frozen`（**值不变**，仍是 `disabled`；只是界面口径统一为「冻结」）
- `/teams` 行内「当前团队」徽章由 `Active` 改名为 **`Current`**（`teams.currentLabel`），与新增的冻结状态区分开
- `removeMember()` / `deleteTeam()` / `setActiveTeam()` / `setCurrentUser()` 现在**返回布尔值**表达「是否执行」，
  调用方据此提示原因（原先静默失败）；`addUser()` 返回 `OrgUser | null`
- 版本 0.8.1 → 0.9.0（package.json / `src/config/app.ts` / README / PROGRESS.md / CHANGELOG.md）

#### Verified（验证）

- `tsc -b` / `pnpm lint`（0 error）/ `vite build` / `pnpm check:i18n`（452 keys）全绿
- **store 单测**（Node + TS strip-types）：冻结团队进入判定、非管理员切换被拒、默认团队被冻结时自动回落、
  冻结用户无法登录、不能冻结自己、不能冻结最后一名管理员、新用户落入当前团队、唯一团队不可移除、
  含「唯一团队成员」的团队不可删除、迁移 v1→v3 / v2→v3 —— 全部通过
- **无头 Chrome 端到端**：冻结 Analytics → 行内 `Suspended` 徽章；管理员仍可进入；切到 Bob 后侧栏不再出现该团队、
  直接访问 `/t/acme_analytics` 命中 `Team suspended` 兜底页；解冻恢复；冻结 Dave → 行内 `Frozen`、
  用户菜单该项 `disabled` + `Frozen`；新建用户落进当前团队（`Viewer · Acme Analytics`）；
  删除 `Acme Data Platform` 被拦下并提示「2 members belong only to this team」

## [0.8.1] - 2026-09-21

### 侧栏团队切换器只保留团队名称（去掉 default 星标与说明文字）

- **去掉头部 default 星标**：team 名称旁的琥珀色五角星在窄侧栏会挤压标题，改为只显示名称（下拉列表里的
  `★ Default` 徽章保留 —— 那里不影响标题，且是「默认团队」的唯一标识位）
- **去掉头部说明文字**：左上角不再显示 team 的 description 第二行，名称独占一行、`truncate` 完整可读
- 交互不变：点击仍弹出团队列表切换；`/teams` 页的 `★ Default` 徽章不受影响
- 版本 0.8.0 → 0.8.1（package.json / `src/config/app.ts` / README / PROGRESS.md / CHANGELOG.md 五处同步）

## [0.8.0] - 2026-09-21

### Users 页补齐「登录名」与「重置口令」，状态口径收敛为 active / disabled

来自 order-center（聚水潭订单中心）那条线的回灌：它在接真实后端时发现模板的 Users 页
缺了三样「账号本来就该有」的东西。本次只回灌**与后端无关**的部分 —— 模板仍是纯前端，
`pnpm dev` 开箱即跑；api 层 / session-store / team-store 属于「有后端才有意义」，没有搬。

#### Added（新增）

- **登录名（`OrgUser.username`）**：列表新增一列（等宽字体，便于对照日志），新建表单必填。
  登录名是账号的**主键口径**（登录、日志、按录入人隔离的业务归属都认它），与展示名
  `name` 刻意分开 —— 展示名可中文可重名，登录名改一次历史归属就全漂。
  规则与真实后端同口径（`USERNAME_PATTERN`：2-64 位 `[A-Za-z0-9_.@-]`，大小写不敏感去重），
  `usernameIssue()` 与既有的 `teamSlugIssue()` 写法一致。
- **「重置口令」独立入口 + `ResetPasswordDialog`**：列表行上的钥匙按钮。三条刻意的取舍：
  ① 管理员重置**不需要旧口令**（要求旧口令等于要求管理员知道对方的私人口令，
  那是「改密」不是「重置」）；② 两次输入 + 最短 8 位（口令不可见，敲错一个字符
  管理员无法自查）；③ 说明重置会让旧会话失效。
- **`setUserPassword(id)`**（store 动作）：演示态**只记录 `passwordUpdatedAt` 时间戳，
  不保存口令** —— 把明文口令写进 localStorage 是最容易被抄进真实项目的一段坏示范。
  接后端时把这个动作内部换成 `PUT /api/users/{id}/password` 即可，调用方无需改动
  （与 `config-store.ts` 的处理方式一致）。
- **老数据迁移**（`persist.migrate` v1 → v2）：为已存在 localStorage 里的账号补登录名
  （按邮箱前缀，重名加序号），并把 `invited` / `inactive` 归到 `disabled`。

#### Changed（变更）

- **用户状态收敛为 `active` / `disabled`**（原 `active` / `invited` / `inactive`）：
  `invited` 要有「发邀请 → 接受 → 激活」的流程支撑，模板没有；真实系统里那通常是
  `active` + 一张独立的邀请令牌表，而不是账号状态。`inactive` 与 `disabled` 同义，
  两个词并存必然有人用错。接后端时这个类型不用改：接口返回 `active` / `disabled`，直接对上。
- **空态区分「无权限」与「真的没有账号」**：非系统管理员看到的不再是
  「No users yet. Add the first user to get started.」（会让人以为库里真的没人）。
- 用户表单的「编辑」态不再显示口令字段，改为提示「改口令请用列表里的 Reset password」；
  登录名在编辑态禁用（与后端一致：登录名建后不可改）。

#### 说明（边界）

- 本模板**没有** `RefreshBar` / `PageToolbar` 这两个通用件（它们在 order-center 里是
  另一条线的产物），因此 Users 页仍用卡片头承载标题与「Add user」按钮，未引入新布局。
- 演示态的口令**不会被校验、也不会被保存**：表单收集它是为了让形状与真实后端一致。

## [0.7.1] - 2026-09-19

**文档订正（无功能改动）。** `PROGRESS.md` 的目标描述与实际不符：原文写「**不含** Tableau / AI 功能」，
但本线含 favorites / recents / workbooks / views 四个 Tableau 页面（浏览器内签发 Connected App JWT
嵌入真实视图，凭据见 README「凭据配置」）。

### Fixed（订正）

- **`PROGRESS.md` 目标描述**：改为「**含 Tableau 页面**（favorites / recents / workbooks / views）；
  **不含 AI 功能**」，并补一句「**不含**内部流程页（flows / amro / clean-layer / sql-icon-map）——
  那些只存在于本地开发线」，避免后来者误以为本线有流程页或没有 Tableau。
- 版本四处同步 0.7.1（package.json / `src/config/app.ts` / PROGRESS.md / CHANGELOG.md）。

### 说明

- 本版**只改文档与版本号**：`vite build` / `tsc -b` / `pnpm lint` / `check:i18n` 与三套 CDP 校验
  （`check:permissions` 14 项、`check:smtp`、`check:team-routes` 16 项）均无行为改动，结果与 0.7.0 一致。
- 本地开发线（custom）的同版本条目里还有一项 `GIT_SYNC.md` 远端仓库名订正 —— 该文件只存在于开发线，不在本线。

## [0.7.0] - 2026-09-19

**页面权限 + 个人资料归位 + Config/SMTP + 帮助页 + 前端通用件。** 本版把此前只在本地开发线完成的
**v0.6.0 页面权限**一并入库，并落地四个新页面与一套通用件；全站页面宽度统一、横向滚动条缺陷修复。

### Added（新增）

- **页面权限（v0.6.0 内容）**：
  - `src/config/permissions.ts` —— `ROUTE_CATALOG` 11 条路由（侧边栏 / 路由守卫 / 权限页**三处同源**，
    新增页面只登记一行）+ 5 个角色（全局 `system-admin`/`member` + 团队岗位三名）+ 由 `defaultRoles`
    派生的 `DEFAULT_GRANTS` + `normalizeGrants`/`withDefaultRoles`；`RouteEntry.navHidden`（入口不在侧边栏
    但仍受权限约束）、`LEGACY_PERMISSION_ALIASES`（页面改名时迁移持久化矩阵里的旧键）
  - `src/lib/permissions.ts`（通配匹配、作用域求值、pathname → 目录条目）、`src/stores/permission-store.ts`
    （三条硬规则写在 store 里）、`src/hooks/use-permissions.ts`、`src/components/route-guard.tsx`
    （`GlobalRouteGate` 挂在 `__root.tsx`，新增页面无需各写守卫）
  - 权限页 `/permissions`：角色 × 页面勾选矩阵（勾选即时生效、**无保存按钮**；整表操作只有「补齐默认授权」
    与「重置全部授权」，且刻意做得不像一对「取消/保存」）
- **个人资料 `/profile`**：`/settings` → `/profile`，入口移到左下角用户菜单；表单绑定当前登录用户，
  校验与 `/users` 用户弹窗同源；去掉旧页的占位字段与假控件
- **系统配置 `/config/smtp`**（Config 分组，fail-closed 默认仅系统管理员）：服务商预设一键回填、
  三态加密方式（none / STARTTLS / SSL）、7 项**实时预检**、字段级 inline 错误、密码留空即保持、
  `Discard`/`Reset`（二次确认）、服务商参考表；`src/lib/smtp.ts` 纯函数领域层 + `src/stores/config-store.ts`
  （**密码只存内存、永不落盘**，接后端的接口形状写在文件头）
- **帮助页 `/help`**：核心功能 8 条 + 开发者与版本（`src/config/app.ts` 为元信息唯一来源）+ 技术栈徽章 +
  文档入口 + 上线前安全提醒；侧边栏 Config 分组内**排在 SMTP 之后**，默认授权给所有成员
- **前端通用件**：`PageContainer`、`FormGrid`/`FormField`、`NoteCallout`、`DescriptionList`、
  `useFormTouch`；约定写入 `docs/ui-conventions.md`（页面/表单骨架、宽度约定、宽表格为何顶宽整页、新增页面清单）
- **校验脚本**：`scripts/check-smtp.mjs`（规则断言 + 6 项 CDP 用例，含「保存后刷新：密码不落盘」）；
  `scripts/check-permissions.mjs`（目录静态自检 + 12 项用例）

### Changed（变更，第二批：非流程类框架改动一次性补齐）

- **工具链与本线统一**：依赖升级（React 19.3 / Vite 8.3 / ESLint 10.11 / typescript-eslint 8.70 /
  TanStack Router 1.170.38 / lucide-react 1.47 等），并按官方方案采用「**TS 6 API 并行**」别名结构 ——
  `typescript` → `npm:@typescript/typescript6@6.0.2`（供 lint 解析 JS API）、
  `@typescript/native` → `npm:typescript@7.1.0-dev…`（`tsc`/`typecheck` 仍用 TS 7 原生编译器，另有 `tsc6` 入口）。
  **`pnpm lint` 恢复可用并在 CI 中启用**（`.github/workflows/ci.yml` 里恢复 `- run: pnpm lint`，
  同时保留本线的「内部路径守卫」步骤）。
  注：本次推送走 SSH（`git push git@github.com:… main`）—— 当前 HTTPS 用的 classic PAT 没有
  `workflow` scope，推送 workflow 文件会被 GitHub 拒绝，而该限制不作用于 SSH 密钥
- **统一日志出口** `src/lib/logger.ts`（新）：仅开发构建输出（`import.meta.env.DEV`），生产静默；
  全仓库唯一允许调用 `console` 的位置（例外写在 eslint 配置里，而不是散落的 inline disable）；
  Tableau 配置与嵌入组件的诊断输出改走 logger
- **收藏状态订阅修复**：`view-store` 新增 `useFavorites()`（`useSyncExternalStore`），
  Views / Workbooks / Recents 三处订阅 —— 修掉「切换收藏后星标停留在旧状态」
- **缩略图 ObjectURL 生命周期**（`thumbnail-query`）：`useObjectUrl` 改为在提交后的 effect 中释放上一代 URL，
  既不误杀在用 URL 也不泄漏；**Tableau 认证错误单列 `TableauAuthError`**（signin 失败不重试，避免重试风暴）
- **弹窗表单改为渲染期派生**（`team-dialog` / `user-dialogs`）：消除 effect 内 setState 与级联渲染，
  同时满足 `react-hooks/set-state-in-effect`
- `useIsMobile` 改用 `useSyncExternalStore`（首屏即为真实值，不再 undefined→false 翻转）
- 侧边栏宽度 16rem → 11rem；`team-switcher` / `team-context` / `use-current-team` 注释同步为
  `/profile`、`/config/smtp` 的现状
- **未纳入本线**：flows / sql-icon-map 的图标字体与代码高亮变量（`index.html` 的 Material Symbols、
  `index.css` 的 `--code-*`）随该功能留在本地开发线

### Changed（变更，第一批：v0.7.0 主体）

- **页面宽度统一**：页面一律铺满内容区（`<PageContainer>`），窄栏下沉到内容块（表单 768px、
  摘要 768px、长段落 `max-w-prose`）；实测 7 个页面 × 6 档视口卡片宽度一致且无横向滚动
- **shell 级修复**：`SidebarInset` 与 `<main>` 补 `min-w-0` —— 它们是 flex 子项，默认 `min-width: auto`
  会让宽表格（`TableHead`/`TableCell` 默认 `whitespace-nowrap`）把整页顶得比视口还宽；现在过宽内容
  改为在卡片内部滚动
- **主操作禁用语义统一**：不再因为「存在校验错误」而置灰保存按钮（点不动也看不到哪里错），改为
  有改动即可点、点击后统一揭示所有错误；仅在无改动时禁用
- `src/components/app-sidebar.tsx` 改为目录派生 + 权限过滤；`Header` 段映射、`_root` 守卫、i18n 同步

### Notes（边界）

- **前端权限不是安全边界**：本版拒绝的是「渲染 + 直达 URL」，改内存即可绕过；接后端后必须由接口再校验
- **SMTP 密码只在内存**：纯前端下「加密后存 localStorage」的密钥必然随 bundle 发出，属安全剧场；
  接后端后改为服务端加密存储、接口只回 `hasPassword`
- **SMTP 预检 ≠ 真实连通性**：浏览器开不了 SMTP 套接字，EHLO → STARTTLS → AUTH 的真实握手必须服务端执行

### 验证

- ✅ `pnpm build`（tsc -b + vite build）；`pnpm typecheck`
- ✅ `pnpm check:i18n`（411 keys，en-US 单语言对齐）
- ✅ `pnpm check:permissions`：静态自检 + 12 项 CDP 用例
- ✅ `pnpm check:smtp`：规则断言 + 6 项页面用例
- ✅ `pnpm check:team-routes`：16 项
- ✅ 宽度实测：7 个页面 × 6 档视口（768/900/1024/1280/1440/1600）卡片宽度一致、无横向滚动条
- ✅ 依赖升级后复验：`pnpm install`（本线锁文件不含 @xyflow/react、html-to-image）→ `vite build` ✅ /
  `tsc -b` ✅（TS 7 原生编译器）/ `pnpm lint` ✅（0 error，15 条既有 react-refresh 警告）/
  `check:i18n` ✅ / `check:permissions` ✅ 14 项 / `check:smtp` ✅ / `check:team-routes` ✅ 16/16

## [0.5.0] - 2026-09-18

**团队身份进入 URL**：每个团队拥有独立的 URL 前缀 `/t/{slug}/...`，不同团队的工作区页面不再共用同一路由（对齐 pg-explorer 的 `/t/{slug}` + `/admin/*` 划分）。此前 slug 只存在 store 与 localStorage 里，URL 无法表达「当前是哪个团队」——分享链接丢失团队、同一浏览器多标签页无法并存两个团队、同一页面在不同团队间无从区分。本次把 URL 确立为团队身份的唯一事实来源。

> 与 v0.4.2 的衔接：上一版把 `slug` 收紧为「新建时手工输入、仅 ASCII、创建后不可改」的稳定标识，正好成为 URL 中可靠的团队键 —— 链接可读、可分享，且**改团队名不会让已发出的链接失效**（`/t/acme_hq/views` 永远指向同一个团队）。本版本因此不做 slug 的任何派生或规范化。

### Added（新增）

- **团队 URL 上下文解析层** `src/lib/team-context.ts`：`parseTeamSlugFromPath` / `findTeamBySlug` / `teamScopedPath` / `resolveCurrentTeam` / `stripTeamPrefix` / `isUserMemberOfTeam` / `userDefaultTeam` / `activeTeamSlug()`（命令式读取，供 beforeLoad 与重定向桩使用）——纯函数为主，URL 优先、store 回退，供导航、数据分区共用同一套判断
- **React 侧读取入口** `src/hooks/use-current-team.ts`：`useCurrentTeam()`（订阅 pathname + org store）、`useTeamSlug()`（侧边栏导航前缀的唯一来源）
- **团队作用域布局路由** `src/routes/t.$teamSlug.tsx`：用 URL slug 校验团队并同步 `activeTeamId`；两类兜底页（slug 不存在 → Team not found、非成员 → No access，均带可操作出口），不再渲染半截页面
- **团队作用域页面**：`t.$teamSlug.index.tsx`（Dashboard）、`.favorites`、`.recents`、`.workbooks`、`.views`（原扁平页面迁移，内容不变，仅路由与链接前缀）
- **旧路径兼容桩**：`/`、`/favorites`、`/recents`、`/workbooks`、`/views` 保留为 `beforeLoad` 重定向到团队作用域路径（`/views` 旧链接的 `?workbook=&view=` search 参数原样透传）；当前用户无任何团队时统一落到 `/teams`
- **团队路由浏览器校验** `scripts/check-team-routes.mjs`（`pnpm check:team-routes`）：Node 24 内置 WebSocket 直连 Chrome CDP，14 项断言——根路径与旧路径重定向、未知 slug / 非成员兜底页、管理页无 slug、侧边栏链接前缀、收藏按 URL 团队分区、真实点击 TeamSwitcher 与 UserMenu
- **i18n** `teamRoute.*` 7 个 key（Team not found / No access / 回退按钮文案）

### Changed（变更）

- **侧边栏导航按团队前缀生成** `src/components/app-sidebar.tsx`：拆成两层——`GENERAL_ITEMS` 用路由模式（`/t/$teamSlug/workbooks`）配合 `useTeamSlug()` 填充 params（不再拼接字符串）；`SETTINGS_ITEMS`（`/users`、`/teams`、`/settings`）保持无 slug 的跨团队管理面。无团队时团队条目渲染为禁用项，避免拼出 `/t//workbooks`
- **TeamSwitcher 切换团队 = 切换 URL 前缀** `src/components/org/team-switcher.tsx`：高亮团队改由 URL 决定（`useCurrentTeam()`），切换时 `setActiveTeam` + `navigate({ href })` 保留同级子路径——所有团队共用同一套页面，切团队相当于「换个站点看同一个页面」；管理页上则回到团队首页
- **收藏 / 最近浏览改为 URL 优先分区** `src/lib/view-store.ts`：`teamSuffix()` 先用 pathname 里的 `/t/{slug}` 解析团队，管理页回退 `activeTeamId`。修复两个隐患——①布局把 slug 同步到 activeTeamId 存在一帧延迟，以 URL 为准可保证首帧就落在正确分区；②多标签页可各自停在 `/t/A` 与 `/t/B`，单一 activeTeamId 无法表达
- **Header 标题解析支持 slug 前缀** `src/components/header.tsx`：`/t/{slug}/xxx` 跳过 `t` 与 slug 两段再取一级路由段，管理页仍取第一段
- **UserMenu 切换身份后落到合法团队** `src/components/org/user-menu.tsx`：新身份不属于当前 URL 的团队时跳到其默认团队，避免停在「无权限」兜底页；无任何团队时跳 `/teams`
- **ThumbnailCard** 新增 `linkParams` 属性（团队作用域路由需要 teamSlug），三处 `Link` 同步透传

### Verified（验证）

- `pnpm build`（tsc -b + vite build）✅；`pnpm typecheck` ✅；`pnpm check:i18n` ✅
- `pnpm check:team-routes` ✅ **14/14**：`/`→`/t/acme_hq`、`/workbooks`→`/t/acme_hq/workbooks`、`/views?view=abc` search 透传、`/t/acme_analytics/recents` 直达、未知 slug→Team not found、`/users` `/teams` `/settings` 无 slug 且侧边栏回退 activeTeamId、侧边栏链接全部带当前 slug、`team-1` 收藏在 acme_analytics 下不可见而在 acme_hq 下可见、点击 TeamSwitcher 后 URL 变 `/t/acme_analytics/workbooks`（保留同级子路径）、点击 UserMenu 切到 Dave Kim 后跳到其默认团队 `/t/acme_data_platform`、再访问 `/t/acme_hq` 显示 No access
- `bash scripts/check-public-paths.sh` ✅（确认本版本未引入任何内部内容路径）
- `pnpm lint` ⚠️ 无法运行：typescript-eslint 8.67 尚不支持 TS 7.0（模块加载期即报错，与本版本无关，属既有工具链问题）
- package.json `0.4.2` → `0.5.0`（四文件版本同步）

### 遗留（Known）

- `/teams`、`/users` 仍是跨团队管理页（无 slug）；若后续需要「团队内成员/设置」视图，按 pg-explorer 的做法应是 `/t/{slug}/users` 与管理面 `/admin/users` 并存

## [0.4.2] - 2026-09-18

Team `slug` 改为**新建时手工输入**的稳定标识（仅英文、数字、下划线），不再由团队名派生。

### Breaking（不兼容，合并本版本的下游应用需同步调整）

- `createTeam` 入参新增**必填** `slug`：`{ name, slug, description, logo }`（此前由名称自动生成）。
- 移除导出 `slugify()` / `uniqueSlug()` / `nextTeamSlug()`；新增 `TEAM_SLUG_PATTERN` / `isValidTeamSlug()` / `sanitizeTeamSlug()` / `teamSlugIssue()`。
- 种子团队 slug 改为下划线形式（`acme_hq` → `acme_hq`、`acme_analytics` → `acme_analytics`、`acme_data_platform` → `acme_data_platform`），仅影响全新环境；不做自动迁移，已有持久化数据里的旧 slug **保持原值不变**（避免静默改写下游的映射键）。

### Fixed（修复）

- **slug 不再允许中文**：字符集收紧为 `^[A-Za-z0-9_]+$`（英文、数字、下划线）。中文 slug 会出现在 URL / 路由参数 / 配置键里并被百分号转义（`试单` → `%E8%AF%95%E5%8D%95`），既不可读，又容易在复制粘贴、nginx 规则、日志排查时出错。
- **slug 不再随团队名变化**：此前 `updateTeam` 每改一次名就重算 slug，而 `slugify` 又把非 ASCII 全部抹成 `-`。凡以 slug 作「团队 → 应用形态 / 数据源 / 权限」映射键的下游模块，在团队页改一次名即**静默失配并回落到默认团队** —— 外部表现是「某个团队的内容和默认团队一模一样」，且没有任何报错。现在改名只改 `name`（名称可以是中文）。

### Added（新增）

- 新建团队对话框新增 **Team slug** 输入框：实时过滤非法字符（中文/空格/连字符打不进去）、与既有团队重复时即时标红、提交前统一校验。
- `sanitizeTeamSlug()`（输入过滤）与 `teamSlugIssue()`（空 / 非法字符 / 重复），表单与 store 共用同一口径。

### Changed（变更）

- 编辑态 slug 输入框置灰只读，提示「创建时固定，不可编辑」。
- `OrgTeam.slug` 注释明确：字符集、唯一、与 `name` 解耦，外部模块应以其为团队身份。
- i18n en-US 新增 `teams.slugLabel` / `slugPlaceholder` / `slugRequired` / `slugInvalid` / `slugTaken`；`slugHint` 改为规则说明、`slugLocked` 改为编辑态只读说明。

### Verified（验证）

- `pnpm typecheck` ✅ / `pnpm build` ✅ / `pnpm check:i18n` ✅（218 keys）
- 合法性实测：`dev_api` ✅ / `Dev_API2` ✅；`dev-api`、`dev api`、`dev.api`、`试单`、`JST_API_测试`、空 ❌
- 输入过滤实测：`JST API 测试（Dev API）` → `JSTAPIDevAPI`；`dev-api` → `devapi`；`Dev_HQ-01` → `Dev_HQ01`；`试单` → `''`
- 校验实测：`''` → `empty`；`dev-api` → `charset`；已占用 → `taken`；空闲 → `null`
- 端到端（真跑 store）：新建团队 slug 取输入值；把 team1 改名为英文名再改成中文名，slug 恒为原值；全部团队 slug 均为 ASCII ✅
- package.json `0.4.1` → `0.4.2`（四文件版本同步）

## [0.4.1] - 2026-09-04

多团队交互细节修正 + 操作按钮全局统一（users / teams 页面）。

### Changed（变更）

- **Team 次序稳定为创建次序**：`createTeam` 改为追加队尾；新增 `sortTeamsById`（id 升序，兜底兼容旧持久化数据乱序）；左上角 TeamSwitcher 下拉不再重排（移除原「当前团队置顶 + 名称排序」逻辑），切换只改选中项
- **Default team 清晰标记**：TeamSwitcher 头部（正在使用默认团队时名称旁星标）、下拉列表（默认团队行 `★ Default` 徽章，与当前项 ✓ 并存）、/teams 页行内 `★ Default` 徽章（与 Active 徽章并存）
- **公共操作按钮组件** `components/action-bar.tsx`（ActionBar / ActionButtons）：桌面右对齐、窄屏自动堆叠；新建/编辑/删除确认/关闭等按钮统一复用
- **修复按钮落左问题**：CardHeader 基类 `flex-col` 与追加 `flex-row` 在窄视口冲突 → users/teams 页头改为显式行布局（标题 `flex-1`、按钮 `shrink-0` 恒右）
- **新增成员/分配团队行右对齐**：成员管理对话框与用户↔团队对话框的 Add 行整体靠右（附小标题 Add a member / Assign to another team）
- i18n en-US 新增：`teams.defaultLabel` / `teams.addMemberHint` / `users.addMembershipHint`

### Verified（验证）

- `tsc -b` ✅ / `vite build` ✅ / `pnpm check:i18n` ✅（212 keys）
- CDP 几何实测（1440 / 820 / 400px × /users、/teams）：页头主按钮右缘 = 内容右缘 − padding；弹窗内主操作（Save changes / Create）恒为最右按钮
- package.json `0.4.0` → `0.4.1`（四文件版本同步）

## [0.4.0] - 2026-09-04

多团队 + 全局用户（参照 pg-explorer teams/users 模型）。0.3.x 版本号为内部流程功能线（仅存于本地 custom 分支、未公开），公开框架线版本号直接跳到 0.4.0。

### Added（新增）

- **组织数据层** `src/stores/org-store.ts`（新依赖 zustand 5，localStorage 持久化 `shadcn-admin-cn:org`）：User（全局，位于 Team 之上：name/email/isSystemAdmin/status）⇄ TeamMember（userId+teamId、岗位 team-admin|analyst|viewer、isDefault）⇄ Team（name/slug/description/logo）；默认团队互斥、移除/删除后自动提升或重算 activeTeamId；最后一个系统管理员与当前用户不可删除；种子 3 团队 + 6 用户 + 10 成员关系
- **左上角 Team 切换器** `components/org/team-switcher.tsx`：点击弹出当前用户所属团队并切换（团队作用域数据随之切换）；系统管理员另有 Create team / Manage teams 入口；无团队空态
- **底部用户菜单** `components/org/user-menu.tsx`：当前用户 + 全局身份（System administrator / Member）；演示「Switch user」切换身份（体现用户 > team）
- **新路由 `/teams`**：团队管理页——新建/编辑/删除、成员管理对话框（添加/移除成员、改岗位、设默认团队）；非系统管理员只读
- **`/users` 升级**：store 驱动全局用户表（状态 / 系统管理员 / 所属团队徽章）、增删改、用户↔多团队分配对话框
- **收藏/最近按团队隔离** `lib/view-store.ts`：key 带 activeTeamId（`…:favorites:team-<id>`）；旧无后缀数据首次读取自动迁入当前团队后清除；跨标签页同步保留
- 新组件 `components/org/*`（team-logo / team-dialog / team-members-dialog / user-dialogs）；i18n en-US 新增 teams.\*、users.\* 扩展、common 动作键（共 268 keys）

### Changed（变更）

- 侧边栏头部品牌块 → TeamSwitcher + 品牌注脚（版本单一来源 `src/config/app.ts`）
- 版本号 `0.2.1` → `0.4.0`（四文件版本同步）

### Verified（验证）

- `pnpm build`（tsc -b + vite build）✅；`pnpm check:i18n` ✅；公开路径守卫 `scripts/check-public-paths.sh` ✅（无内部内容混入）
- 无头 Chrome（/、/users、/teams、/favorites、/settings）渲染正常、零 console error

## [0.2.1] - 2026-08-16

Views 嵌入体验与链接体系重构（纯前端，无后端依赖）。

### Changed（变更）

- package.json `0.2.0` → `0.2.1`（四文件版本同步）

### Fixed（修复）

- **侧边栏 Logo 换成 Tableau 图标**：`app-sidebar.tsx` 顶部 Logo 由 Lucide Command 图标（深色圆角方块）改为直接使用 `public/favicon.ico`（与浏览器 favicon 同一张图，展开/折叠两种状态均生效）；移除未再使用的 `Command` 导入
- **点击工作簿直达视图**：/workbooks 卡片点击后进入 /views 并**自动打开默认视图直接嵌入**。`tableau-api.ts` 的 workbooks 查询新增 `defaultViewId` 字段；`views.tsx` 在已选工作簿且未指定视图时，自动选中默认视图（`defaultViewId` 匹配，兜底列表第一个）并回写 URL，嵌入随即加载（下拉选择工作簿同样生效）
- **/views 页面精简**：删除 "Select workbook" 选择面板（工作簿/视图改由 URL 驱动）；"Manual view URL (fallback)" 收进标题右侧 Info 图标弹层；收藏按钮移至标题右侧；加载/重试错误提示保留在标题下方
- **Header 重构**：删除面包屑（原 favorites/recents/workbooks/views 段缺失映射导致显示 "Page not found"），改为直接显示当前页面标题（新增 `language-toggle.tsx` 语言按钮置于右上角主题切换旁，当前仅 en-US；Settings 页原静态语言下拉同步移除）
- **/views 参数改用 UUID**：`/views?workbook=<wbId>&view=<viewId>`（点击 workbooks 卡片、favorites/recents 跳转均传 UUID；旧的名称为参数链接自动重写为 UUID，失效视图兜底到默认视图）。嵌入 iframe 仍用名称路径（实测 UUID / contentUrl `/sheets/` 路径 404），但名称由 API 按 UUID 解析而来，不再经过 URL 编码往返（修复含空格/特殊字符名称导致视图打不开的问题）。`view-store.ts` 的 favorites/recents 记录新增 `workbookId/viewId`（新旧数据兼容，去重按 UUID 优先）
- **嵌入层 UI 修正**：删除 `tableau-embed.tsx` 自定义加载遮罩（与 iframe 内 Tableau 原生 spinner 叠加成"双层 loading"）；错误提示由全屏遮罩改为顶部非遮挡横幅（视图区域保持可见）
- **/views 单参数打开（仅视图 UUID）**：workbooks 的 dashboard 卡片链接改为 `linkTo="/views" + linkSearch={{ view: d.id }}`，不再传 workbook id。`tableau-api.ts` 新增 `fetchViewDetail(viewId)`（GET /views/{id}，解析视图名称 + 所属工作簿 id/contentUrl/viewUrlName）；`views.tsx` 在仅含视图 UUID 参数时按详情解析并嵌入（工作簿优先命中受限项目列表取全名，兜底用 contentUrl slug），旧的双参数/名称链接自动重写为 `?view=<uuid>` 单一形态，加载失败纳入错误提示与重试
- **/views 头部重排**：恢复标题 + 描述（左侧），Info 与收藏按钮移至右侧；Info 弹层现显示**当前视图在 Tableau 服务器上的完整 URL**（只读 + 一键复制），下方保留手动 URL 兜底输入（新增 i18n key：`views.tableauUrl/copyUrl/copied/copyFailed`）
- **Workbooks 列表未受"访问级别:Samples"限制**：已连接应用的访问级别/域允许列表**仅作用于嵌入工作流**（[官方文档](https://help.tableau.com/current/online/zh-cn/connected_apps_direct.htm)：REST API 授权配置时可忽略），JWT 也没有项目级 claim（注册 claim 仅 kid/iss/alg/sub/aud/exp/iat/jti/scp），故 REST 列表仍返回全部 15 个工作簿。修复：`tableau.ts` 新增 `restrictedProjectName: 'Samples'`，`fetchWorkbooks` 追加 `filter=projectName:eq:Samples` 查询参数（实测 `/projects/{id}/workbooks` 端点在 Cloud 3.23 返回 404 不可用，`filter=projectId:eq:` 亦被拒，`projectName` filter 为可用方案）→ 列表仅返回 Samples 的 2 个工作簿（Superstore、World Indicators）

### Known Issues（遗留问题）

- Tableau Cloud REST API **不支持 CORS**（实测：响应无 ACAO 头、OPTIONS 预检 405）→ 已加 Vite dev 代理（`/tableau-proxy` → https://10ax.online.tableau.com）；**生产部署需在网关/nginx 配置同路径反代**，否则列表不可用；Views 页手动 URL 兜底嵌入不受影响

## [0.2.0] - 2026-08-16

从 pg_explorer 迁移 Tableau 相关页面（纯前端实现，无后端依赖）。

### Added（新增）

- **路由**：`/favorites`、`/recents`、`/workbooks`、`/views`（Views = Tableau 嵌入）
- **Tableau Connected App 配置**（测试环境，明文）：`src/config/tableau.ts` 硬编码 clientId / secretId / secretValue + 服务器 `https://10ax.online.tableau.com`（站点 xilejunchina，嵌入用户 wyp@vizwise.cn）
- **客户端 JWT**：`src/lib/tableau-jwt.ts`（jose 签发 HS256，claims 与旧后端 jsonwebtoken 实现一致），5 分钟有效期 + 4 分钟自动刷新
- **REST 客户端**：`src/lib/tableau-api.ts`（auth/signin → workbooks / views 列表；浏览器 CORS 可能受限，页面提供手动 URL 兜底）
- **本地持久化**：`src/lib/view-store.ts`（favorites / recents 基于 localStorage）
- **嵌入组件**：`src/components/tableau/tableau-embed.tsx`（官方 **Embedding API v3**：new TableauViz() + token 属性认证 + v3 事件；token 就绪后才创建组件避免认证竞态；4 分钟热刷新不重建）
- **侧边栏**：新增 Tableau 分组（Favorites / Recents / Workbooks / Views）
- **i18n**：en-US 新增 nav / views / workbooks / favorites / recents / common 等 key

### Changed（变更）

- package.json `0.1.0` → `0.2.0`（四文件版本同步）

### Fixed（修复）

- **Workbooks 列表 400 错误**：`fetchWorkbooks` 的 `fields` 参数含 `projectName`，Tableau 判定为非法字段名并以 400 / error 409004 拒绝整个请求（实测错误体：`Invalid field names '[..., ProjectName, ...]' for Workbook`）→ 改为 `fields=id,name,contentUrl,updatedAt,showTabs`，项目名改从响应 `location.name`（兜底 `project.name`）解析；顺带修复 `showTabs` 布尔解析（Tableau 以字符串 `"true"/"false"` 返回，原 `Boolean("false")` 恒为 true）
- **`/favicon.ico` 404**：项目无 favicon（无 `public/` 目录）→ 新增 `public/favicon.svg`（现代浏览器主图标）+ `public/favicon.ico`（32×32 传统兜底）+ `public/apple-touch-icon.png`（180×180 iOS）；`index.html` 补充三个 `<link>` 声明。图标改用 **Tableau 官方彩色 Logo**（来源 [SVG Repo](https://www.svgrepo.com/show/354428/tableau-icon.svg)，9 个 polygon 直接用作 SVG；ICO/PNG 由一次性脚本按 viewBox 光栅化生成，见 `CHANGELOG` 备注）

### Known Issues（遗留问题）

- Tableau Cloud REST API **不支持 CORS**（实测：响应无 ACAO 头、OPTIONS 预检 405）→ 已加 Vite dev 代理（`/tableau-proxy` → https://10ax.online.tableau.com）；**生产部署需在网关/nginx 配置同路径反代**，否则列表不可用；Views 页手动 URL 兜底嵌入不受影响

## [0.1.0] - 2026-08-16

首个可运行版本：管理后台模板骨架（含全部基础页面）。

### Added（新增）

- **技术栈**：Vite 8.2.1 + React 19.2.8 + TypeScript 7.1.0-dev + Tailwind CSS v4 + shadcn/ui（radix-nova 预设）+ TanStack Router / Query + i18next
- **shadcn/ui**：init + 24 个组件
- **页面**：Dashboard（统计卡片 + 最近活动）、Users（用户表格）、Tasks（任务表格）、Settings（表单 + 标签页 + toast）、404（catch-all）
- **布局**：可折叠侧边栏（图标模式 + 移动端抽屉）、头部面包屑、next-themes 深浅色切换、用户下拉菜单
- **i18n**：en-US 词典（59 key），`pnpm check:i18n` 自动校验 key 对齐
- **CI**（GitHub Actions）：`install → check:i18n → build`；lint 步骤暂缓（见 Known Issues）
- **git**：main 分支首次提交（`1ff5ebd` + `89c68f9`）

### Changed（变更）

- TypeScript `7.0.2` → `7.1.0-dev.20260815.1`（next 开发版，正式版发布后直接升级）
- i18n 范围：原计划四语（zh-CN 默认 + zh-TW / ja-JP）→ **仅 en-US**，多语言后期扩展
- `index.html`：`lang="zh-CN"` → `lang="en"`；标题/描述同步改为英文优先
- `tsconfig.app.json`：删除 TS7 已移除的 `baseUrl`（paths 改相对解析）
- `tsconfig.json`（根）：补充 `paths` 映射（shadcn CLI 依赖它解析 `@` 别名）
- `.gitignore`：新增 `.pnpm-store/`（沙箱将 pnpm 内容存储重定向进工作区，勿提交）
- CI：`pnpm lint` 步骤注释暂缓（附恢复说明）

### Fixed（修复）

- **shadcn 4.18 别名 Bug**：根 tsconfig 无 `paths` 时组件被写入字面 `@/` 目录 → 补 paths + 迁移 25 个文件到 `src/`
- 骨架期漏装 `@tanstack/eslint-plugin-query`（lint 报 ERR_MODULE_NOT_FOUND）
- `pnpm-workspace.yaml`：修复为 `allowBuilds: '@swc/core': true`（SWC postinstall）

### Known Issues（遗留问题）

- **npm 缓存损坏**（机器级）：`~/.npm` 含 root 属主文件 → EPERM，绕行目录 `/tmp/npmcache` 也已损坏；npm 查询改用 curl 直查 registry。永久修复：`sudo chown -R 502:20 ~/.npm`（需用户手动）
- **typescript-eslint 不兼容 TS 7**（上游 [typescript-eslint#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940)）：`pnpm lint` 暂不可用，CI 已暂缓该步骤
- 构建告警：主 chunk 578 kB > 500 kB，需代码分割优化
- dev 服务器仅监听 IPv6 `localhost`（`127.0.0.1` 直连不通）；浏览器访问 `http://localhost:5173` 即可

### TODO（待办）

- [ ] 推 GitHub（公开仓库，历史干净）
- [ ] typescript-eslint 支持 TS 7 后恢复 lint（升级依赖 + 取消 ci.yml 注释）
- [ ] 多语言扩展：zh-CN / zh-TW / ja-JP（新增 locale 目录 + i18n 配置）
- [ ] `@vitejs/plugin-react-swc` → `@vitejs/plugin-react`（Vite 性能建议）
- [ ] 代码分割优化（消除 >500 kB chunk 告警）
- [ ] 真实数据层（当前 mock 数据 → API / DB）

---

<!-- 后续版本追加格式（复制即可）：
## [0.3.0] - YYYY-MM-DD
### Added / Changed / Fixed / Known Issues / TODO
-->
