# Tableau Embed Hub 项目进度（PROGRESS）

> 更新于 2026-12-25 ｜ **本文档一切命令与路径均以「仓库根目录」为基准**（本仓库在多台 Mac 上各有一份工作副本，
> 各自绝对路径不同，一律不入库、不写进文档 —— 换机器时照抄这里的命令不会失效）。

## 项目概况

- **目标**：从零构建管理后台模板（React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4 + shadcn/ui(Radix) + TanStack Router），包含 shadcn-admin 的全部基础功能，**含 Tableau 页面**（favorites / recents / workbooks / views —— 浏览器内签发 Connected App JWT 嵌入真实视图，凭据见 README「凭据配置」），**不含 AI 功能**；也不含内部流程页（flows / amro / clean-layer / sql-icon-map，那些只存在于本地开发线），v0.4.0 起含**多团队 + 全局用户**（参照 pg-explorer，无部门管理），v0.5.0 起**团队身份进入 URL**（`/t/{slug}/...`，对齐 pg-explorer 的 `/t/{slug}` + `/admin/*` 划分），v0.6.0 起**页面级权限**（角色 × 路由，权限页勾选；按钮级权限仅预留命名空间），v0.7.0 起**个人资料归位**（`/settings` → `/profile`，入口在左下角用户菜单）+ **Config 分组与 SMTP 配置页** + **帮助页** + **前端通用件**，v0.9.0 起**团队冻结 + 用户冻结 + 用户必须归属团队**，v0.10.0 起**列表筛选栏公共件**（`/users` 先行），v0.11.1 起**组件总览页**（`/components`：公共件清单 + 实时预览），v0.12.0 起**登录页模板**（`/login`：三种样式 + 第三方联合登录入口；`/config/login` 配置样式与 provider 公开参数），v0.13.0 起**更名为 tableau-embed-hub**（显示名 Tableau Embed Hub）+ **Tableau 站点用户与角色 / 定时计划运行情况**两页 + **Help 页第三方版权与商标说明**（Help 同时挪到 Config 分组最末），v0.13.4 起**Toast 支持一键复制**，v0.14.0 起**左下角「个人信息」**（摘要 + 自助改登录名 / 改口令），v0.14.2 起**账号信息收敛到 /profile**（左下角只留 Profile 入口），v0.14.3 起四项资料合并为一张 **Your details** 卡（显示名称 → 登录名 → 邮箱 → 口令，后两项折叠）并移除 Manage users，v0.14.4 起**精简 config 页提示词**、删除空泛说明，并把 **Help 入口移到用户菜单（Profile 下面）**，v0.14.5 起**显示名称/邮箱改为行内排布**、**改口令改为输入框 + 按钮直接改**，v0.14.6 起显示名称 / 邮箱改为 **GitHub Settings 式表单行**（标签在上、说明 + 控件在下）并调整字段顺序，v0.14.7 起标签与输入框同行、说明挂在下方，username 前置且只读，v0.14.8 起 /profile 视觉收尾（横幅去重、四行表单统一节奏），**v0.15.0 起中文成为默认界面**（zh-CN / zh-TW / en-US 三语，右上角可切；一周从周一开始）+ **标准数据表公共件**（URL 承载分页/排序/筛选，`/users` 先行）+ **全局命令面板**（`Ctrl/Cmd+K`）+ **zod 表单契约**（设置页收成 资料/外观/通知）+ **国内账号流**（手机号登录 / 验证码 / 忘记密码；第三方扩到 飞书 / 钉钉 / 企业微信）+ **第三方登录配置独立成页** + **401/500 错误页** + **按钮级权限落地**（`ACTION_CATALOG` 两条示范）+ **工作台换成真实数据**（快捷入口 / 待处理 / 团队概览 / 最近访问）。
- **关键决策**：跳过 shadcn-admin 模板（无 Sat Naing 署名义务）、TypeScript 7.1.2（**7.1 正式版**，2026-12-25 从 7.1.1-rc 升上来；**现锁 7.1.2**；**两阶段路线**：先换 7.1 stable，再等上游支持 TS 7 后替换 TS 6 线，见 README「TypeScript 为什么装了两份」）、Vite 8 最新稳定、i18n 三语（**zh-CN 默认** / zh-TW / en-US）、列表统一用 `@tanstack/react-table` **9.x 原生特性组合 API**（`TABLE_FEATURES`）、表单校验用 zod（`form-schema.ts`）。
- **工具链锁定**：pnpm **12.9.1**（`package.json` 的 `packageManager` 字段，CI 同版本）、Node **24**（本地与 CI 一致，`package.json` 的 `engines.node` 锁 `>=24 <25`，`@types/node` 对齐 **24 线**——类型线高于运行时会写出跑不起来的代码）。⚠️ 2026-10-05 pnpm 由 11.28.2 升级到 12.9.1：pnpm 12 要求 lock 头部带 `packageManagerDependencies` 文档（+158 行，含 pnpm 自身各平台 `@pnpm/exe.*`），**不提交这份 lock，CI 的 `--frozen-lockfile` 会直接失败**；迁移后已实测 12.6.0 / 12.9.1 的 `--frozen-lockfile` 通过。
- **多机副本**：本仓库在**多台 Mac 上各有一份工作副本**（同一远端 `origin/main`，内容一致），各自的绝对路径不同。
  文档一律不写机器绝对路径：命令都在**仓库根目录**下执行即可；「上次是在哪台机器改的」这类信息对复现没有价值，
  写进文档只会让另一台机器上的人误以为目录失效（本节曾踩过这个坑，2026-10-11 订正）。
- **版本记录**：每个版本的变更/问题/待办记入 **CHANGELOG.md**（含版本对照表）；版本号需与 package.json、侧边栏显示、PROGRESS.md 交叉核对（当前 **0.19.0**）。
- **项目更名**（2026-10-09）：`shadcn-admin-cn` → 仓库/包名 **`tableau-embed-hub`**、显示名 **`Tableau Embed Hub`**（主打「Tableau 嵌入可视化」，品牌唯一来源仍是 `src/config/app.ts`）。localStorage 前缀同步改为 `tableau-embed-hub`，旧 key 保留并由 `src/lib/storage-migration.ts` 一次性迁移；细节见 CHANGELOG.md 的 `0.13.0` / `0.13.1` 节。

---

## ✅ v0.19.0 — 工作簿浏览对齐 Tableau Online（2026-12-25）

- **需求**：工作簿页新增「按项目」视图，项目卡片按 **Tableau Server `/#/explore` 官方样式**（上方大封面 + 下方标题/描述/信息/更多，文件夹占位带柱形底纹）展示；点击项目进入项目详情时顶部导航同步变化并给出返回上一层入口。
- **数据**：`fetchProjects()` 接入 Tableau REST `/projects`（自动翻页，含 0 工作簿项目）；`fetchWorkbooks()` 补解析 `location.id`；`groupWorkbooksByProject()` 纯函数归组（优先按 ID、回退名称，保留空项目，缺项目记录时补合成项目）。
- **缩略图来源**：项目 `description` 为完整 http(s) URL 时直接作为封面；否则取项目下首个 Tableau 工作簿的 `previewImage`（复用 `useThumbnailUrl` 懒加载 + Query 缓存 + ObjectURL 回收）；都没有则显示文件夹占位。Tableau REST 无项目级缩略图端点，这是长期正确的取法。
- **导航与布局（对照 Tableau Server `/#/explore` 与 `/#/projects/<id>`）**：项目下钻写进 URL `?project=...`，项目卡片改为真实 `<Link>`；按 `parentProjectId` 回溯完整祖先链，面包屑显示「← 返回上一层 › 工作簿 › 父项目 › 当前项目」且「返回上一层」指向真正的上一级（三级 → 二级 → 一级），根级「按工作簿」同样有面包屑与返回入口；旧路径 `/workbooks` 重定向桩同步透传 `project`/`view` search 参数。项目详情与根级「按工作簿」统一复用 `CONTENT_GRID`（`xl:grid-cols-4`，宽屏一行 4 张）+ `ThumbnailCard`（16:10 封面），与 Tableau 内容卡片网格一致。根目录工具条提供「全部项目 / 顶层项目 / 仅子项目」筛选、全选、按名称/工作簿数排序。
- **首页默认范围**：对齐 Tableau「探索」的「顶层专案」，首页只显示 `parentProjectId` 为空的顶层项目（8 个），嵌套项目（如 `二级 project` / `三级 project`）在父项目详情页的子项目区展示；**已删除「全部项目 / 顶层项目 / 仅子项目」范围切换**（Tableau 没有）。
- **右侧工具条（新增 `content-toolbar.tsx`）**：卡片大小滑块（180–420px，默认 280 → 4 列；180 → 6 列）、显示方式下拉（网格检视 / 清单检视，清单有独立行样式 `ProjectCard variant="list"`）、排序依据（名称 a-z / 工作簿数）、筛选漏斗（按名称 + 仅显示有工作簿的项目）；「全选」留在左侧。项目页、工作簿详情页（视图卡片）、根级按工作簿共用同一工具条。
- **验证**：`pnpm typecheck` / `lint`（0 error）/ `test`（15 文件 158 用例）/ `check:i18n` / `check:i18n:keys` / `build` / `check:routes` / `check:team-routes` 全过；无头 Chrome 实测 1440 宽下首页 8 张顶层项目卡（4 列、滑块 280）→ 滑块 180 变 6 列 → 显示方式切「清单检视」得 53px 行 → 无范围切换按钮、筛选/排序按钮存在，并实测「二级 project → 三级 project → 返回上一层 → 二级 project」层级链。

### 工作簿展示页与视图打开页对齐 Tableau（2026-12-25 补记）

- 对照 Tableau Server `/#/workbooks/<id>/views` 与 `/#/views/...`：新增 `src/features/tableau/workbook-detail.tsx`（面包屑 + 工作簿图标/名称/修改时间 + `视图 N` 选项卡 + 4 列视图卡片），由 `/t/$teamSlug/workbooks?workbook=<id>` 承载；根级与项目内的工作簿卡片统一先进入该页，再点视图卡片进入全屏视图。
- `views` 页通过路由 `staticData: { header: 'hidden' }` 隐藏全局 Header（标题/搜索/工具），收敛为**唯一一条 56px 顶部路径栏**（左侧返回 + `工作簿 › 项目 › 工作簿 › 视图` 面包屑 + 收藏，右侧外链/信息弹层）与全高嵌入画布（画布高度 = 视口 − 56px，抵消 `main` padding）；原 Tableau URL 复制与手动 URL 兜底收进信息弹层，不丢功能。
- 验证：无头 Chrome 实测 `Superstore` 工作簿详情页（`视图 9`、4 列卡片）→ 点 `Overview` 进入视图页（全局 Header 隐藏、无 H1、无搜索框、顶栏 y=0 高 56px、面包屑 `工作簿 / Samples / Superstore / Overview`、画布 701px 填满剩余视口）。

### 对齐 Tableau Online（10ax.online / xilejunchina）浏览链路（2026-12-25 补记）

- 参照用户登录的 Tableau Online 站点逐层核对：`浏览`（顶层项目 8 / 所有项目 10 / 所有工作簿 16）→ 项目（`HBI-XILEJUN` 4 工作簿）→ 工作簿（`HBI Analysis访问日志分析 V1.2-2`，视图 2）→ 视图。
- **浏览页**：h1 改为「浏览」并去掉副标题；原「按项目 / 按工作簿」自造切换删除，换成 Tableau 的范围下拉（顶层项目 / 所有项目 / 所有工作簿，带数量）；`卡大小:` 滑块、`查看方式:` 下拉（网格视图 / 列表视图）、`排序依据:`（名称(a–z) / 名称(z–a) / 工作簿数）、`切换筛选器` 漏斗全部带可见文字标签。
- **Workbook 元数据**：`fetchWorkbooks` 的 fields 增补 `owner,description,hasExtracts,sheetCount` 并解析 `ownerName/description/hasExtracts/sheetCount`；工作簿详情头显示 `所有者 · 修改时间 · 数据提取` + 描述；卡片副标题优先用 description。工作簿详情页也补上工具栏与「工作表(最先 - 最后)」排序。
- **面包屑**：全链路统一以「浏览」开头（`浏览 › 项目 › 工作簿` / `浏览 › 项目 › 工作簿 › 视图`）；返回按钮改为图标箭头，不再出现「返回上一层」文字（Tableau Online 样式）。
- **视图页**：`TableauEmbed` 的 `toolbar` 从 hidden 改回 top、去掉 `hide-tabs`，让内嵌视图保留 Tableau 顶部工具栏与工作表标签（只读，无编辑入口）。
- 验证：无头 Chrome 实测 `/t/acme_hq/workbooks` h1=浏览、无副标题、范围菜单 `顶层项目 8 / 所有项目 10 / 所有工作簿 16`（选所有项目 10 张卡）、标签 `卡大小: 查看方式: 排序依据:` 齐全；`HBI-XILEJUN` 项目页带工具条；工作簿详情显示 所有者/已修改/数据提取 + 视图 2；视图页 tableau-viz toolbar=top。
- **项目详情混排网格（对齐 Tableau Online `default` 项目页）**：删除「子项目」「工作簿」两段分区标题，把 子项目 + 工作簿 + 数据源 + 流程 放进**同一个**网格（默认 `排序依据: 类型`：项目 → 工作簿 → 数据源 → 流程）；新增 `fetchDatasources()`（`/datasources`，content scope）与 `fetchFlows()`（`/flows`，新增 `site-flows` 能力域 `tableau:content:read` + `tableau:flows:read`，content 令牌会 401002）；新增 `content-cards.tsx`（数据源 Database 圆柱 + 「实时连接/数据提取」、流程 Workflow 占位卡）；新增「内容类型: 全部 / 项目 / 工作簿 / 数据源 / 流程」下拉与「全选」；项目头显示 description；`examples/server` 的 ALLOWED_SCOPES 同步加 `tableau:flows:read`。实测 default 页：二级 project + 不同尺寸的儀錶板測試 + 权限测试-销售额排行 + 输出(实时连接) + New Flow计划 = 5 张混排卡，无 h2 分段。

## ✅ v0.18.0 — 用户 ↔ Tableau 用户绑定（2026-12-25）

- **需求**：为「用户」绑定 Tableau Server / Cloud 站点用户，使每个人登录后只能看到对应权限的内容。
- **身份解析**：`src/features/tableau/lib/tableau-subject.ts` 统一提供 `resolveTableauSubject` /
  `getTableauSubject` / `useTableauSubject` / `tableauQueryKey`；绑定值优先，未绑定回退 `VITE_TABLEAU_EMBED_USER`。
- **签发与隔离**：`createTableauJwt` 的 `sub` 改为当前身份；`VITE_API_MODE=http` 时改调服务端
  `POST /api/tableau/token`（`sub` 从会话推导，前端无法伪造），本地 mock 模式仍在浏览器签发
  （文档明确这只是身份切换、不是密码学安全边界）。所有 Tableau Query 键、认证键、预览图 Cache API 键带 `sub`；
  `TableauEmbed` 仅在令牌 sub 与当前身份一致时挂载 viz，身份变化先卸载旧 iframe。
- **持久化**：迁移 `003_tableau_user_binding.sql` + 后端 `POST/PATCH /api/users` 支持 `tableauUsername`
  （大小写不敏感唯一，一个 Tableau 用户只能绑一个应用用户）+ Mock API 同步实现 + `org-store` 在身份变更时清 Query 缓存。
- **界面与文档**：`/users` 新增列与绑定弹窗（从站点用户选择 / 手动输入 / 解除绑定）；`/help` 环境卡显示当前 Tableau 身份；
  新增 `docs/tableau-user-binding.md`，并同步 `docs/tableau-setup.md`、`docs/backend-postgres.md`、`.env.example`、`examples/server/.env.example`、README 中英文。
- **验证**：`typecheck` / `lint`（0 error）/ `test`（15 文件 158 用例，新增 `tableau-subject.test.ts`）/
  `build` / `check:i18n` / `check:i18n:keys` / `check:routes` / `check:versions` 通过；
  后端 `examples/server` typecheck 通过；新增 `check:tableau-binding`（`pnpm check:tableau-binding`）
  用本地假 Tableau REST 站点实测：绑定落库 → 切身份后 signin JWT `sub` 与工作簿列表同步切换 →
  重复绑定被拒 → 解绑后回退默认身份，全部通过。

## ✅ v0.17.3 — TypeScript 7.1.2 正式版（2026-12-25）

- **TS 7 编译器离开 RC 通道**：`@typescript/native` 由 `npm:typescript@7.1.1-rc` 升到 **`npm:typescript@7.1.2`**
  （7.1 正式版 2026-12-17 发布，`latest` 标签已指向它）。这是 0.17.2 里预告的那一步。
- `typescript`（`@typescript/typescript6@6.0.2`，供 typescript-eslint 解析）**保持不动** ——
  typescript-eslint 8.75.0 的 peer 仍为 `>=4.8.4 <6.1.0`，「阶段 2」判据未变。
- 文档：README 中英文的 TS 行与「两阶段」第 1 条（标为已完成）、版本徽章 0.17.3、CHANGELOG 0.17.3 条目。
- **验证**：`tsc --version` = `7.1.2`、`tsc6 --version` = `6.0.3`；`tsc -b --force` 0 error；
  `lint` 0 error（38 个既有 warning）；`pnpm test` 13 文件 / 144 用例全过；`build` 成功；
  `check:i18n` / `check:i18n:keys` / `check:routes` 通过。

### 依赖巡检升级 + 解除精确锁定（2026-12-25 补记，并入 0.17.3）

- ✅ **19 项待升级全清**，其中首次跨 i18n 两个 major：`i18next` 26.7.2 → **27.2.17**、
  `react-i18next` 17.1.13 → **18.0.5**（必须联动，后者 peer `i18next >= 27.0.1`）。
  i18next 27 的 `strictInterpolationChecks` 默认 `true` 抓出 4 处 `t(key, params | undefined)`
  类型错（全在 `src/features/config/login-config-page.tsx`），统一改为 `check.params ?? {}`；
  `<Trans>` 使用 0 处、空字符串资源 0 个、`fallbackLng` 已显式声明，其余破坏性变更均不触及。
- ✅ **解除 6 项精确锁定**（改 `^`，与项目其余依赖一致）：`lucide-react`、`@types/react`、
  `@types/node`、`shadcn`、`typescript-eslint`、`vitest`。其中 `@types/node` 改 `^24.19.5`
  仍然安全 —— `checkVersions.hold` **只挡跨 major**，24 线补丁照常升，26 线被挡。
- ⚠️ **必须保留精确锁定的 2 项**：`typescript`（`npm:@typescript/typescript6@6.0.2`，
  typescript-eslint 8.77.0 的 peer 仍为 `>=4.8.4 <6.1.0`）、`@typescript/native`
  （`npm:typescript@7.1.2`，编译器大版本升级必须显式决策，不能随 `pnpm update` 静默跟随）。
- ✅ **验证**：`pnpm check:versions` 45 个依赖、**待升级 0**（暂缓 1）；`typecheck` / `lint`（0 error，
  38 既有 warning）/ `test`（144/144）/ `build` 全绿；`check:i18n` / `check:i18n:keys` /
  `check:routes` / `check:team-routes` / `check:bundle` / `check:versions` 6 项静态 + 5 套浏览器用例
  （`check:login` / `check:permissions` / `check:filters` / `check:smtp` / `check:account`）全部通过。
## 🔧 2026-12-19 — 新增「科创50」成份股收盘一览页

团队作用域新页面 `/t/{slug}/star50`，归入「可视化 Demo」子菜单（权限键 `page.star50`，三个团队岗位默认可见）。

- **数据**：东方财富数据中心 `RPT_INDEX_TS_COMPONENT`（`filter=(TYPE="4")` + `quoteColumns`）一次返回
  50 家成份股、权重、行业与最近交易日收盘快照（`MAXTRADEDATE`）；指数日线复用腾讯
  `fetchStockKline('sh000688', 30)` 只做头部摘要，失败时降级为 null，不影响个股表。
- **页面**：指数摘要（点位、涨跌、30 日 SVG 走势）、涨跌分布、合计成交额与领涨/领跌；
  14 列可排序的成份股表，支持搜索名称/代码/行业、涨跌方向筛选与列显隐
  （振幅 / 市盈率 / 总市值默认收在「视图选项」）；企业名称直达既有 K 线页。
- **刷新**：`staleTime: 0` + `refetchOnMount: 'always'` + `refetchOnWindowFocus: true`，
  每次进入页面或切回标签页都会重新拉取；成份股请求另加 `cache: 'no-store'` 绕开浏览器 HTTP 缓存。
- **验证**：`star50-api.test.ts` 12 例；真实 Chrome 验证 50 行渲染、搜索/筛选/排序/视图选项/三语/390px 窄屏；
  `check:permissions` 15/15、`check:bundle` PASS。

## ✅ v0.17.2 — TypeScript 7.1.1-rc 与依赖巡检升级（2026-12-08）

- **TS 7 编译器切 RC 通道**：`@typescript/native` 由 `typescript@7.1.0-beta` 升到 `7.1.1-rc`（7.1 RC 于 2026-12-04 发布，功能已冻结，官方称两周内出正式版 `7.1.2`）。`typescript`（`@typescript/typescript6@6.0.2`，供 typescript-eslint 解析）保持不动。
- **依赖巡检**：15 个包升到最新 —— TanStack 三件套 5.108.7、react-router 1.171.0 / router-plugin 1.170.1、eslint 10.16.0、vite 8.4.2、typescript-eslint 8.75.0、jose 6.3.1、radix-ui 1.8.4、globals 17.15.0、tailwind-merge 3.7.3、geist 5.3.1、lucide-react 1.89.0、shadcn 4.24.1；`@types/node` 维持 24 线；i18next / react-i18next 两个 major 暂缓。
- **两份 TypeScript 的边界写实**：README 中英文补「阶段 2」三条判据现状与 2026-12-08 实测（parser 加载即 `require("typescript")`、TS 7 根导出只有版本桩），结论是 TS 6 线暂不能删。
- **验证**：`tsc -b --force` / `tsc6 -b --force` 双线 0 error；`lint` 0 error（32 个既有 warning）；144 用例全过；`build` 成功；`pnpm install --frozen-lockfile` 通过。

## ✅ v0.17.1 — 导航重组、首页视觉与模板体验收口（2026-11-29）

- **导航**：设置分组按「团队 → 用户 → 部门 → 权限」排序；Tableau 折叠菜单纳入工作簿、视图、站点用户、定时任务；股票行情 / K 线图放入「可视化 Demo」折叠菜单。
- **首页**：默认标题「仪表板」统一改为「首页」；新增指标总览、岗位分布环图与可视化说明弹层，README 截图同步更新。
- **Tableau 体验**：收藏 / 最近访问首次进入默认展示三个演示视图；每日交易明细改用公共 DataTable 分页。
- **部门页**：成员分页、批量冻结/解冻/换部门、增加用户、部门管理员只读态等收口；修复 `set-state-in-effect` 与 `existingIds` 等问题。
- **预算**：总 JS gzip 603 → 610 KB（部门成员 UI + 股票明细 DataTable 分页 + 首页指标视觉；首屏预算保持 262 KB）。

### 验证

`pnpm typecheck`、`pnpm test`（144 passed）、`pnpm build`、`pnpm lint`（0 errors）通过；
`check:bundle` / `check:i18n` / `check:i18n:keys` / `check:permissions` 15/15 / `check:filters` 7/7 / `check:team-routes` 16/16 / `check:account` 8/8 通过。

---

## ✅ v0.17.0 — 开源纯前端结构：Mock API 默认 + PG 后端可选（2026-11-28）

把项目调整为「克隆即跑」的开源前端模板：

- **默认零后端**：新增 [src/lib/mock-api.ts](./src/lib/mock-api.ts)，在浏览器内模拟 `/api` 的登录、用户、团队、部门接口，数据存 localStorage；`pnpm dev` 不需要 PostgreSQL。
- **可选后端**：原 `server/` 整体移动到 [examples/server](./examples/server)，不再属于根 pnpm workspace；需要真实数据库时按 [docs/backend-postgres.md](./docs/backend-postgres.md) 启动。
- **文档**：README / README.en / `.env.example` 增加 `VITE_API_MODE=mock|http` 说明；PG schema、API 契约与迁移步骤集中到 [docs/backend-postgres.md](./docs/backend-postgres.md)。
- **预算**：总 JS gzip 600 → 603 KB（Mock API 懒加载 chunk 约 4 KB；首屏预算 262 KB 不变，Mock 不进首屏）。
- **验证**：Mock 模式下 `check:filters` 7/7、`check:permissions` 15/15、`check:team-routes` 16/16、`check:account` 8/8 全通过。

---

## ✅ v0.16.0 — 部门（Department）功能同步（2026-11-27）

把 order-center 今日落地的部门组织树同步进本仓库（原实现见 `order-center/docs/部门-设计方案.md`），
并按本仓库技术栈重写后端（order-center 是 Spring Boot，本仓库是 Fastify + PostgreSQL）：

- **数据**：`core.departments` + `core.department_closure`（闭包表，树结构唯一事实源；不存 parent_id）；
  `core.users.department_id` 非空，默认「未分配(NA)」，迁移会建 `总部(ROOT)` / `未分配(NA)` 并回填老用户。
- **接口**：`/api/departments` 树 CRUD / 移动 / 停用 / 分配用户；读权限为登录用户（系统管理员全部、
  部门管理员只看自己管理的子树、其他人空树），写权限仅系统管理员；`/api/users` 创建/编辑接收 `departmentId`，
  `/api/org` 返回 `departmentId` / `departmentName` / `isDepartmentAdmin`。
- **前端**：新增 `/departments`（左树右成员、建/改/移/停/删/分配、部门管理员只读视图），
  用户页加「部门」列，用户表单加「所属部门」下拉；权限目录登记 `page.departments`（默认 fail-closed，
  部门管理员由 `actorCan` 隐式放行只读入口）；三语文案同步补齐。
- **预算**：`check:bundle` 首屏静态 JS 260 → 262 KB（仅补 2 KB 余量：部门页三语文案 + 侧栏图标 +
  路由目录登记实测 260.9 KB；部门页本身为懒加载 chunk，不进首屏）。理由同步写在脚本注释里。

---

## 🔧 2026-11-14 — 新增「股票行情」「K 线图」两页（含总 JS 预算调整）

两个只读页，团队作用域：`/t/{slug}/stock`（近 90 天日线明细表）与 `/t/{slug}/candles`（蜡烛图）。
数据来自腾讯公开 K 线接口，**浏览器直连**（该端点带 `Access-Control-Allow-Origin: *`，不需要反代）。

- 数据层 `src/features/stock/lib/stock-api.ts`：字段顺序是 `date, open, close, high, low, volume`
  —— **开收高低，不是 OHLC**，按 OHLC 解析会得到「最高价低于开盘价」的脏数据；
  `qfq` 请求在 A 股返回 `qfqday`、个别标的只给 `day`。单次请求上限约 640 根，
  看更长历史必须带日期区间：`fetchStockHistory()` 按自然年分段并发拉取后按日期去重合并（5 年 ≈ 1200 根）。
- 图表选 **lightweight-charts 5.x**（canvas）：几千根 K 线仍可流畅缩放平移，candlestick 是原生图元
  （影线 = link、实体 = ranged rect）。recharts / @tanstack/charts 是 SVG / React 组件树渲染，
  数据量一大就掉帧，且前者的蜡烛图要用 `Bar + ErrorBar` 模拟出来。主题切换时重建图表（canvas 颜色取不到 CSS 变量）。
- **总 JS gzip 预算 550 → 600 KB**：图表库懒加载 chunk 约 56 KB gzip；首屏预算 260 KB 未动，
  首屏实测仍是 257.8 KB。预算调整理由同步写进了 `scripts/check-bundle.mjs` 的注释。
- 新增页面的接线按 `docs/route-permissions.md` 的步骤走，并补上了那份文档漏掉的第 5 步：
  表头标题映射 `components/header.tsx` 的 `SEGMENT_TITLE_KEYS`（漏了不报错，表头会静默显示「页面未找到」）。

## ✅ v0.15.0 — 底座五件套 + 权限/错误页补齐 + 工作台重做（2026-11-08）

主题：把底座补齐到「别的项目可以直接接走」—— 语言、列表、导航、表单、账号流各有一套公共件。

### 落点

| 模块 | 文件 | 要点 |
| --- | --- | --- |
| ① 中文默认 | `src/i18n/index.ts`、`locales/{zh-CN,zh-TW}`、`components/language-toggle.tsx`、`lib/i18n-format.ts` | 默认 zh-CN；其余语言懒加载；**初始语言显式读 localStorage**（设 `lng` 会让 detector 失效）；日期/数字统一格式化，一周从周一开始 |
| ② 标准数据表 | `components/data-table/*`、`hooks/use-table-url-state.ts`、`routes/users.tsx` | TanStack Table **v9**（`useTable` + `TABLE_FEATURES`）；分页/排序/筛选/列显隐挂 URL；用户页首个使用者 |
| ③ 命令面板 | `components/command-palette.tsx`、`hooks/use-command-palette.ts`、`components/header.tsx` | `Ctrl/Cmd+K`；条目来自 `ROUTE_CATALOG` + 团队，权限过滤 |
| ④ 表单契约 | `components/form-schema.ts`、`features/settings/*` | zod schema + `useZodForm` → 复用 `FormField`/`FieldIssue`；设置页 资料/外观/通知 |
| ⑤ 国内账号流 | `features/auth-phone/*`、`routes/{phone-login,sms-login,forgot-password}.tsx`、`lib/login.ts` | 三页 + 第三方扩到 5 家（飞书/钉钉/企业微信与 Google 同配置项） |
| 配置拆页 | `routes/config.third-party.tsx`、`features/config/login-config-page.tsx` | 第三方 provider 独立成页；侧栏顺序 第三方登录 → SMTP → 登录页 → 组件 |
| 错误页 | `features/errors/error-pages.tsx`、`routes/{401,500}.tsx` | 401 会话失效回登录；500 复用带 errorId 的错误页 |
| 按钮级权限 | `config/permissions.ts`、`features/permissions/permissions-page.tsx`、`routes/users.tsx` | `ACTION_CATALOG` 两条示范；动作行嵌在页面行下；按钮由 `useCan()` 守卫 |
| 工作台 | `routes/t.$teamSlug.index.tsx`、`features/tableau/dashboard-recents-card.tsx`、`features/registry-ui.tsx` | 快捷入口 / 待处理 / 团队概览 / 可选功能区块；**删除全部假数据** |
| 缩略图 | `components/thumbnail-card.tsx` + 三个 Tableau 列表页 | 标题独占一行、info/更多下移元数据行；网格 `auto-fill minmax(200px,1fr)` |

### 关键教训

- **拆页要连带改"描述旧界面"的校验脚本**：`/config/login` 一拆，`check:login` 的三个用例 `before`
  步骤与 `check:team-routes` 的 `/config` 落点断言都失效了 —— 这已是本仓库第二次踩（0.14.x 那条教训同源）。
- **升级大版本前先确认 API 形态**：`@tanstack/react-table` v9 与 v8 是两套 API，先写一个最小 typecheck 探针
  确认（`useTable` + `features` 里挂 `create*RowModel()`、`table.getState()` 已移除改 `table.atoms.*.get()`），
  再动 400 多行的表格组件，比直接改完再看 35 个类型错误快得多。
- **i18next 的 `lng` 会关掉 detector**：想要「默认中文 + 记住用户选择」必须自己读 localStorage。

### 本地验证

`pnpm typecheck` / `pnpm build` / `pnpm test`（135）全通过；`eslint` 0 error（20 既有 warning）；
`check:i18n`（1131 key 三语对齐）/ `check:i18n:keys` / `check:routes` 全绿；
浏览器：filters 7/7、login **8/8**、account 8/8、permissions 15/15（17 路由 × 5 角色）、smtp 6/6、team-routes 16/16。

---

## 🔧 2026-10-29 — `@types/node` 暂缓改成「只挡跨 major」+ 补 `engines`

背景：巡检把 `@types/node` 整条登记暂缓后，连 **24.19.0 → 24.19.2** 这种同 major 补丁也
永久不可见（脚本只查 `/latest`，而它的 latest 永远是下一个 major）。

### 评估结论（实测，非推断）

把 26.6.6 真装上去跑了一遍：`tsc -b`(TS7) / `tsc6 -b`(TS6) / eslint / build / vitest 130 全通过
——**对当前代码零影响**。风险在别处，且已实证：

| 证据 | 内容 |
| --- | --- |
| 类型面差异 | 26 独有 `node:ffi` / `node:quic` / `node:vfs` 三个模块声明，24 完全没有；`zlib.d.ts` +602 行、`process.d.ts` +168 行 |
| 传递依赖 | `undici-types` 7.24.6 → ~8.9.0（fetch 类型面 major 跃迁） |
| 端到端 | `import * as quic from 'node:quic'`：26 类型下**编译通过**，24 类型下报 `TS2591`，而 Node 24.22.1 运行时抛 `ERR_UNKNOWN_BUILTIN_MODULE` |

即：类型给了虚假保证 —— 编译过、上线崩。

### 落点

| 文件 | 改动 |
| --- | --- |
| `scripts/check-versions.mjs` | 暂缓**只挡跨 major**；为暂缓包额外拉一次版本清单，算出「声明范围内最高版本」并在暂缓清单里标注「同 major 可升到 X」 |
| `package.json` | 新增 `engines: { "node": ">=24 <25" }`（把「类型线 = 运行时 major」从注释变成机器可校验）；hold 理由改写为完整原理；`@types/node` `^24.19.0` → `^24.19.2` |
| `README.md` / `README.en.md` | 运行时一行补上 `engines.node` |

### 本地验证

`--frozen-lockfile` 通过（lock 仅 `@types/node` 及其 peer 后缀传播）；
`check:routes` / `check:i18n` / `check:i18n:keys` / `check:filters` / `check:smtp` / `check:login` /
`check:account` 8/8 / `check:permissions` 15/15 / `check:team-routes` 16/16 全通过；
`tsc -b`、`tsc6 -b`、eslint（0 error）、build、vitest 130/130 全通过。

> 判断规则：`@types/node` 的 major 就是目标 Node 版本。升 Node 运行时（如换 26）时，
> `engines.node` 与 `@types/node` 一起改，两处保持一致即可。

---

## 🔧 2026-10-27 — 修两条自检脚本的失效断言（不涉应用代码）

背景：`check:account` 5/8、`check:permissions` 12/14 长期红着。查下来**不是应用回归**，
而是 v0.14.2–v0.14.8 改版后脚本断言/harness 没跟着改（脚本最后修改停在 `5fce6c7`）。

| 文件 | 问题 | 修法 |
| --- | --- | --- |
| `scripts/check-permissions.mjs` | 仍断言 `/help` 在侧边栏 Config 分组里 | `/help` 自 v0.14.4 起 `navHidden`（入口在左下角用户菜单）：去掉 `linkPresent: '/help'`，Config 顺序期望改为 `SMTP → 登录页 → Components`，并断言 `/help` **不应**出现在该分组 |
| `scripts/check-account.mjs` | ① `order` 先 map 成 `el.id` 字符串，外层又对字符串调 `.getAttribute()` → `TypeError`；② `clickProfileSave` 用「含 input 的行」当展开区判据，把范围错误锁到口令行，卡片底部的 Save 永远找不到；③ 用 `textContent` 读只读 `<input>` 的登录名，恒为空串 | ① 按选择器 + 文档顺序取 id；② 优先折叠区内按钮、兜底全页找 Save；③ 改读 `.value` |

### 本地验证

`check:account` **8/8**、`check:permissions` **15/15**、`check:team-routes` 16/16、
`check:versions` 正常、`check:shadcn-drift` 26 组件 0 实质漂移；
`tsc -b`、`eslint`（0 error / 17 既有 warning）、`vitest` 130/130 全通过。

> 教训：改「侧边栏 / 表单结构」这类 UI 时，同一提交里就把对应 `check:*` 断言一起改掉，
> 否则脚本会静默变成"描述旧界面"的文档，红着也没人分清是应用坏了还是脚本旧了。

---

## ✅ v0.14.8 — /profile 视觉收尾（2026-10-23）

背景：功能已通，但还有三处「像没做完」：横幅重复 username/email；口令区是唯一不走的 `field` 块，
与上面几列不对齐；改登录名表单靠手工 `pl-24` 缩进。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/features/profile/profile-page.tsx` | 横幅瘦身（只答「这是不是我」）；username → display name → email → password 四行统一 `field` 节奏；口令区与标签列对齐；去掉手工缩进与空 fragment；宽度统一 `max-w-3xl` |
| `src/i18n/locales/en-US/common.json` | 恢复 `profile.avatarHint`（`check:i18n:keys` 抓出的漏网 key） |
| 版本 | 0.14.7 → **0.14.8** |

### 设计要点

- 同一页不出现两处同名信息（横幅 vs 表单），避免「以哪个为准」的疑问。
- 五块内容对齐一条垂直基线，不再有一块凸出。
- 宽度与其它设置页一致。

### 本地验证

`tsc -b`、`eslint`、`check:i18n`、`check:i18n:keys`、`check:route-catalog` 全通过；
jsdom 渲染断言 16 条全过（横幅去重 / 顺序与布局 / 口令区对齐 / 3 张卡 / 保存与展开回归）。

## ✅ 依赖线升级 — TS 7 切到 beta 通道 + i18next 新 patch（2026-10-24）

背景：`@typescript/native` 上一轮停在 nightly `7.1.0-dev.20261023.1`。registry 上 TS 7.1 的 `beta`
tag 已发布（10-20），通道比 nightly 更正式一档；同时巡检又报出 i18next 系两个新 patch。一次处理完。
**应用版本仍为 0.14.8**（纯依赖线改动）。

### 落点

| 文件 | 改动 |
| --- | --- |
| `package.json` | `@typescript/native` → `npm:typescript@7.1.0-beta`（**nightly → beta 通道切换**）；i18next 26.5.7→26.5.10、react-i18next 17.1.5→17.1.8 |
| `scripts/check-versions.mjs` | 订正预发布线的提示文案：本地是 beta 而 `next` 指向 nightly 时，原来会输出「next=… 已是最新」——那是**不同通道**，不是"已是最新"。改为「next=…（不同通道，不作比较）」 |
| `README.md` / `README.en.md` / `PROGRESS.md` | TS 版本号与通道描述同步为 beta；两阶段路线里「不再跟 next 通道」改为「不再跟预发布通道」 |
| `pnpm-workspace.yaml` | **无需再为 TS 7 加 release-age 豁免**：beta 已发布 4 天，越过 pnpm 12 默认 1440 分钟门槛；nightly 是当日构建才需要豁免 |

### 设计要点

- **切 beta 而不是追 nightly**：beta 的平台覆盖 21 个（nightly 只有 7 个主流平台），多出 aix-ppc64 / sunos-x64 /
  loong64 / riscv64 / mips64el 等 14 个原生二进制，是临近发布的补全信号；代价是比 nightly 少 4 天修复。
- **beta 的 semver 前缀与 nightly 不同**（`beta` vs `dev`），巡检脚本的 sameLine 判断会把两者视为不同线，
  因此不会出现「 nightly 比 beta 新 → 天天误报升级」的循环。
- **`typescript`（TS 6 线）依旧不动**：它是 typescript-eslint 的 peer（`<6.1.0`），一动 lint 就挂。

### 本地验证

`tsc --version` = `7.1.0-beta`；`tsc -b`（beta）与 `tsc6 -b`（TS 6）双线 0 error；`eslint` 0 error
（17 个既有 warning）；`vite build` 通过；`vitest` 130 passed；`check:i18n` / `check:i18n:keys` /
`check:routes` / `check:team-routes`(16/16) / `check:filters`(7/7) / `check:smtp`(6/6) / `check:bundle` 全绿；
`check:versions` 40 个依赖**待升级 0**。

## ✅ 依赖线升级 — 21 项依赖全量升级 + 修 nightly 巡检盲区（2026-10-23）

背景：`pnpm check:versions` 巡检报出 20 项待升级，另有 1 项 nightly 被脚本盲区漏报。逐项核对上游
changelog 确认无破坏性变更后一次升完，并补上两处巡检能力缺口。**应用版本仍为 0.14.8**（纯依赖线改动）。

### 落点

| 文件 | 改动 |
| --- | --- |
| `package.json` | 21 项升级：radix-ui 1.6.7→1.8.1、lucide-react 1.49.0→**1.61.0**、react/react-dom 19.3.1、react-i18next 17.1.5、i18next 26.5.7、shadcn 4.22.1、eslint 10.13.0、vite 8.3.5、globals 17.13.0、@tanstack 六件套、zustand 5.0.16、jose 6.2.13、i18next-browser-languagedetector 8.2.2；跨范围 2 项（typescript-eslint 8.72.0 / vitest 5.0.5）改精确锁定；`@typescript/native` → `7.1.0-dev.20261023.1`。`@types/node` 保持 24 线 |
| `scripts/check-versions.mjs` | **修 nightly 盲区**：预发布版改为额外查 `next` dist-tag，且仅在同一条预发布线时比对（原来只比 `latest`，而 `latest` 指向稳定线，预发布号必然更大 → nightly 永远误判「本地更高」） |
| `scripts/shadcn-drift.mjs` | **新增** `pnpm check:shadcn-drift`：26 个 ui 原语逐个比对上游 registry，自动过滤本地约定（`cn` 导入路径、无 `"use client"`），只报实质漂移 |
| `src/components/org/team-switcher.tsx`、`src/routes/t.$teamSlug.tsx`、`src/routes/teams.tsx` | 冻结徽章 `PauseCircle` → `Snowflake`（lucide 1.x 改名，与 1.61.0 配套） |

### 设计要点

- **不用 `pnpm update -r --latest`**：它会连带把 `@types/node` 升到 26.6.5，违背登记暂缓的理由；改用精确包清单，暂缓项与跨范围项分别可控。
- **nightly 只动 `@typescript/native`**：`typescript`（TS 6 线）是 typescript-eslint 的 peer（`<6.1.0`），越界即破坏 lint；README 的两阶段替换路线不变。
- **升级前核对上游 changelog**：radix-ui 1.8.0 的 breaking 仅限 `unstable` 内部 API（本项目无使用）；lucide 1.50→1.61 全是新增图标；i18next / react-i18next 的破坏性变更都在 major，26.x / 17.x 线内无破坏。
- **组件漂移必须过滤本地约定**：不过滤时 26 个组件全部报差异，`cn` 导入噪音会淹没真正的信号。

### 本地验证

`tsc -b`（TS 7 nightly）+ `tsc6 -b`（TS 6）双线 0 error；`eslint` 0 error；`vite build` 通过；
`vitest` 130 passed；`check:i18n` / `check:i18n:keys` / `check:routes` / `check:team-routes`(16/16) /
`check:filters`(7/7) / `check:smtp`(6/6) / `check:bundle` 全绿；`check:versions` 40 个依赖**待升级 0**；
组件漂移复查 26 个零差异。`check:permissions`(12/14) 与 `check:account`(5/8) 的失败项已用 stash
退回升级前依赖复跑，**确认为既有问题**，与本次升级无关。

## ✅ v0.14.7 — 标签与输入框同行 + username 前置只读（2026-10-23）

背景：v0.14.6 把说明放在标签与输入框之间的左栏，长说明会挤压输入框；username 夹在可编辑字段
中间，也分不清哪个能改。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/components/form-field.tsx` | `field` 布局改为「标签与控件同一行 + 说明/错误挂控件下方」；空 `label` 不渲染标签节点 |
| `src/features/profile/profile-page.tsx` | username 提前至第一位并 `disabled`，右侧「更改登录名」按钮点开才渲染 `UsernameForm`；显示名称 / 邮箱随后；删除 `ProfileRow` |
| `src/components/org/account-dialogs.tsx` | 行内改密去掉「New password」标签与占位文案，改用紧凑占位符 + `aria-label` |
| `src/i18n/locales/en-US/common.json` | 新增 `usernameHint` / `passwordPlaceholder` / `confirmPasswordPlaceholder`，删 `newPasswordPlaceholder` |
| `scripts/check-account.mjs` | 顺序断言 + username 只读断言 |
| 版本 | 0.14.6 → **0.14.7** |

### 设计要点

- 说明放下方：整行铺开，不与输入框抢宽度，与输入框左边缘对齐。
- username 前置只读：先交代「改的是哪个账号」，能改不能改一眼可辨。
- 口令行无标签：一个动作一行，标签是噪音。

### 本地验证

`tsc -b`、`eslint`、`check:i18n`、`check:i18n:keys` 全通过；
jsdom 渲染断言 17 条全过：username 居首且 readonly、标签与输入框同行、说明位于控件下方并对齐、
无 "New password" 文案、口令框无标签、点开按钮出现改登录名表单。

## ✅ v0.14.6 — 显示名称 / 邮箱改为 GitHub 式表单行（2026-10-23）

背景：v0.14.5 的 `layout="inline"` 把标签固定在左（`w-32`）、输入框挤在右侧剩余空间；
两个字段之间还夹着「登录名」只读行 —— 三种形状混排，版式很乱。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/components/form-field.tsx` | 新增 `layout="field"`：标签独占一行加粗 → 下一行「说明（左，`leading-9` 与输入框基线对齐）+ 控件（右，`sm:w-80`）」→ 错误单独一行 |
| `src/features/profile/profile-page.tsx` | 显示名称 / 邮箱用 `field` 布局、宽度统一 `max-w-2xl`；登录名挪到邮箱之后；保存条同宽 |
| `src/i18n/locales/en-US/common.json` | 恢复 `displayNameHint` / `emailHint`（作左栏说明用） |
| `scripts/check-account.mjs` | 顺序断言改为 显示名称 → 邮箱 → 登录名 → 口令 |
| 版本 | 0.14.5 → **0.14.6** |

### 设计要点

- 参考 GitHub Settings：标签在上、说明与控件同行左右对齐 —— 标签不被挤压，说明不额外占垂直空间。
- 两个常编辑字段（显示名称 / 邮箱）连续，中间不插只读行。
- 加粗标签，与说明文字拉开层级。

### 本地验证

`tsc -b`、`eslint`、`check:i18n`、`check:i18n:keys` 全通过；
jsdom 渲染断言 9 条全过：标签独占一行、容器纵向、标签加粗、两个字段都有说明、输入框宽度容器一致、顺序正确。

## ✅ v0.14.5 — 显示名称行内排布 + 改口令改为输入框 + 按钮（2026-10-23）

背景：每个字段都是「标签在上、输入框在下」占两行；改口令还要点「修改」展开三段式表单
（当前口令 + 新口令 + 确认），对「顺手换把钥匙」来说太重。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/components/form-field.tsx` | `FormField` 新增 `layout="inline"`（标签在左固定宽、控件占剩余宽度；说明/错误仍占整行并对齐） |
| `src/features/profile/profile-page.tsx` | 显示名称、邮箱改为行内；口令区改为常驻 `InlinePasswordForm` |
| `src/components/org/account-dialogs.tsx` | 新增 `InlinePasswordForm`：输入新口令 → 出现确认框 → 点「Change password」；支持 Enter；校验失败揭示错误而不置灰按钮。弹窗 `PasswordForm` 保持不变（仍要求当前口令） |
| `src/i18n/locales/en-US/common.json` | 新增 `profile.newPasswordPlaceholder` |
| `scripts/check-account.mjs` | 口令用例改行内流程；顺序断言末项改为口令输入框 |
| 版本 | 0.14.4 → **0.14.5** |

### 设计要点

- **行内只用于单标签 + 单输入框**：带 hint 的复杂字段仍用上下堆叠。
- **两条改密路径语义不同**：页面内联不验旧口令（已登录会话内），弹窗仍验；都只写时间戳。
- **确认框延迟出现**：空表单只一个框，输入后立刻要求二次确认防打错。

### 本地验证

`tsc -b`、`eslint`、`check:i18n`、`check:i18n:keys`、`check:route-catalog` 全通过；
jsdom 渲染断言 **15 条全过**：label 与 input 同行、口令区无展开按钮且有输入框 + 按钮、
空状态单框、输入后出现确认框、过短/不一致被拦且不落库、一致后写时间戳、无明文、状态行刷新、显示名称保存落库。

## ✅ v0.14.4 — 精简 config 提示词 + Help 入口移到用户菜单（2026-10-23）

背景：config 各页的提示文案偏「教学」，一句能说完的事写成两三句；/profile 上又留着
「其他用户看到的名字和邮箱，改动立即生效」这类不提供决策信息的提示。
Help 也不该占侧边栏的 Config 分组 —— 它是给人看的说明书，不是系统配置。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/i18n/locales/en-US/common.json` | config 两页文案整体精简（SMTP 14 处 + 12 条校验文案、登录页 8 处 + 6 条校验文案）；删除 6 个空泛的 `profile.*` 提示；两条口令/登录名说明各压成一句。key 总数 977 → 971 |
| `src/features/profile/profile-page.tsx` | 移除空泛提示渲染；`ProfileRow` 去掉 `description`，折叠行只留「图标 + 标题 + 当前值 + 修改」 |
| `src/config/permissions.ts` | `page.help` 加 `navHidden: true`（不进侧边栏，仍在权限目录内） |
| `src/components/org/user-menu.tsx` | 新增 Help 入口（Profile 下面），受 `page.help` 控制 |
| `src/routes/help.tsx` | 注释同步 |
| `scripts/check-account.mjs` | 用例 1 增加 Help 存在 / 指向 / 顺序三条断言 |
| 版本 | 0.14.3 → **0.14.4** |

### 设计要点

- **只压缩、不删除安全类说明**：`secretNote`（口令只存内存）、`secretBody`（OAuth secret 不进浏览器）、
  `pageNote`（/login 不建立会话）讲的是真实约束，删了会误导；改成一句话保留。
- **删除废话型提示**：「其他人看到的名字」「缩写来自显示名」没有决策价值。
- **Help 归入个人层**：与 Profile 同属「我」的东西，侧边栏留给工作区与管理面。

### 本地验证

`tsc -b`、`eslint`、`check:i18n`、`check:i18n:keys`、`check:route-catalog` 全通过；
jsdom 渲染断言 14 条全过：空泛提示已消失、Your details 卡结构正常、菜单源码中 Help 在 Profile 之后、
Help 指向 `/help` 且受 `page.help` 控制、`page.help` 已 `navHidden` 且仍默认授权 member。

## ✅ v0.14.3 — /profile 资料合并单卡 + 移除 Manage users（2026-10-23）

背景：v0.14.2 的版面把「我的账号资料」切成了三张卡（显示名称+邮箱 / 登录名 / 口令），
排在一起出现大片空白，也让人误以为是三个独立功能。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/features/profile/profile-page.tsx` | 三卡合一为 **Your details**，顺序 **显示名称 → 登录名 → 邮箱 → 口令**；登录名 / 口令为折叠行 `ProfileRow`，用 `Separator` 分隔；邮箱独占一整行；保存工具条紧跟两个常驻字段；删除 `EditableSection` / `FormGrid` |
| `src/features/profile/profile-page.tsx` | **移除 Manage users 链接**（及 `ArrowUpRight` / `Link` 导入） |
| `src/i18n/locales/en-US/common.json` | 删除死键 `profile.manageUsers`（key 总数 978 → 977） |
| `scripts/check-account.mjs` | `clickProfileSave` 改按 `[data-profile-row]` 定位（否则会点到详情卡的 Save）；新增三项断言：只有两张卡、字段顺序正确、无 Manage users |
| 版本 | 0.14.2 → **0.14.3**（package.json / app.ts / README 徽标 / deployment.md / 本文档 / CHANGELOG） |

### 设计要点

- **单卡 + 分隔线**：合并后靠 `Separator` 与字重组织层次，比三层 `Card` 嵌套更清楚。
- **邮箱独占一行**：最长字段，并排会被撑成半宽反而易折行。
- **保存按钮贴合作用域**：只保存显示名称与邮箱，放在两者紧邻处、同宽度上限（`max-w-xl`）。
- 改登录名 / 改口令仍折叠，展开才渲染表单；口令仍只写 `passwordUpdatedAt`。

### 本地验证

`tsc -b`、`eslint`、`check:i18n`、`check:i18n:keys`、`check:route-catalog` 全通过；
jsdom 渲染真实组件 **18 条断言全过**：单卡结构 / 字段顺序 / 邮箱独占行 / 无 Manage users /
两项折叠 / 展开改登录名被拦与落库 / 改密写时间戳且无明文 / 改显示名称落库。

## ✅ v0.14.2 — 账号信息收敛到 /profile：左下角只留 Profile 入口（2026-10-23）

背景：v0.14.0 把账号摘要（登录名 / 显示名 / 角色 / 口令状态）与「修改登录名」「修改口令」两个入口
塞进了左下角用户下拉。下拉本质是「切换身份」的容器 —— 叠上两个敏感表单入口后菜单变长、
切换用户被挤到下面，改密码的触发点也藏在了浮层里。用户诉求：点左下角用户应该**打开个人资料页**，
在页面里看用户详情、改密码、改显示名称。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/components/org/user-menu.tsx` | **删除**菜单内摘要与两个自助入口，只留 `Profile`（`data-user-menu="profile"` → `/profile`）+ 切换身份区 |
| `src/features/profile/profile-page.tsx` | 版面重构：身份横幅（头像 / 显示名称 / 登录名 / 邮箱 / 角色 + 状态徽标）→「Your details」（显示名称 + 邮箱，可编辑）→ 改登录名 / 改口令（**默认折叠**，展开才渲染表单）→ 团队归属 |
| `src/components/org/account-dialogs.tsx` | 拆出可复用 `UsernameForm` / `PasswordForm`（校验 + 落库在表单内，按钮位由 `footer` 渲染函数决定）；`ChangeUsernameDialog` / `ChangePasswordDialog` 变薄壳。两个入口共用同一份校验 |
| `src/i18n/locales/en-US/common.json` | `profile` 新增 `displayNameHint` / `detailsTitle` / `detailsSubtitle` / `passwordUpdatedAt`，`subtitle` 改口径 |
| `scripts/check-account.mjs` | 用例按新 IA 重写（菜单只有 Profile → 页内详情 → 改显示名称 → 折叠区展开改登录名 / 改口令 + 口令不落盘查盘） |
| 版本 | 0.14.1 → **0.14.2**（`package.json` / `src/config/app.ts` / README 徽标 / `docs/deployment.md` / 本文档） |

### 设计要点

- **默认折叠**：改登录名 / 改口令是低频敏感动作，常驻展开会让一页同时立着 5 个输入框（含 2 个密码框），
  淹没真正常改的「显示名称」。折叠后每块一行「当前值 + 修改」，收起即卸载、重开是干净表单。
- **表单与弹窗分离**：`footer?: (submit) => ReactNode` 让按钮落在弹窗底部通栏或页面卡片工具条里，
  校验与落库只有一份实现 —— 不会出现「弹窗拦得住、页面拦不住」。
- **口令仍不回显**：页面只显示 `Last changed {time}` / Not set，`setOwnPassword()` 只写时间戳。
- 改登录名需校验**当前口令**（主键口径）；改显示名称不需要（只是展示名）。

### 本地验证

`tsc -b`、`eslint`、`check:i18n`、`check:i18n:keys`、`check:route-catalog` 全通过；
另用 jsdom + TypeScript transpileModule 渲染真实组件，跑了 22 条断言（详情渲染 / 折叠行为 /
拦截与落库 / 菜单只含 Profile 入口），全通过。

> ⚠️ 本机 `pnpm build` / `pnpm dev` / `vitest` 无法启动：Vite 8 的 rolldown 原生 binding
> （`rolldown-binding.darwin-arm64.node`）签名与运行时 Node 的 Team ID 不一致，macOS 拒绝 dlopen。
> 属机器级问题，与本次改动无关；换系统 Node 或对本机该 `.node` 重新 ad-hoc 签名可解。
> 因此 `check:account` / `check:permissions` 等需要 Chrome + 构建产物的脚本在本机未能执行。

## ✅ v0.14.1 — 缩略图卡片图标按钮的可访问性修复（2026-10-23）

背景：`src/components/thumbnail-card.tsx` 的收藏 / 置顶 / Info / ⋯菜单 6 个控件都是
`<span role='button' tabIndex={0}>` 手写实现。这类写法只响应 Enter、**不响应空格**，且没有可访问名 ——
星标与图钉是纯图标控件，读屏只能报出「按钮」两个字；切换型控件也没有 `aria-pressed`。
另有个 4 overlay 变体渲染在 `<Link>` 内部，属交互元素嵌套进链接，靠 `preventDefault` 打补丁掩盖结构问题。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/components/thumbnail-card.tsx` | 6 个 `span role='button'` → 原生 `<button>`；删掉 6 段手写 `onKeyDown`（Space 交给浏览器）；星标 / 图钉补 `aria-pressed` + `aria-label` + `title`（复用既有 `thumbnailCard.favorite`/`unfavorite`/`pin`/`unpin`）；`InfoPopover` / `MoreMenu` 改用 `PopoverTrigger asChild` / `DropdownMenuTrigger asChild` + `<Button>`，Radix 自动挂 `aria-expanded`/`aria-controls`/`aria-haspopup`；overlay 尺寸映射到既有 `icon-xs`/`icon-sm`，视觉不变 |
| `src/components/thumbnail-card.tsx` | `SelectionCheckbox` 的 `aria-label` 由硬编码中文 `'选择卡片'` 改为 i18n key（界面语言仅 en-US，中文串会漏到英文界面） |
| `src/i18n/locales/en-US/common.json` | 新增 `thumbnailCard.selectCard` / `viewDetails` / `moreActions` |
| `README.md` / `README.en.md` | `pnpm test` 用例数 113 → 130（0.14.0 加了 6 个 org-store 用例后漏更新） |
| `docs/deployment.md` | 错误上报负载示例的 `"version"` 0.13.4 → 0.14.1 |
| 版本 | 0.14.0 → **0.14.1** |

### 踩坑记录（2026-10-23）

| 现象 | 原因 | 修法 |
| --- | --- | --- |
| `git stash pop` 后 7 个文件冲突 | 本机改动基于 0.13.4，上游已发 0.14.0；冲突全是我那版**作废的 0.13.5 版本号**与上游 0.14.0 打架 | 版本号一律取上游；`package.json` 一度被 `checkout --theirs` 取成 stash 基线（d5ed101），**弄丢了上游新增的 `check:account` script** —— 改用 `git checkout 424c45f -- <file>` 精确取上游 blob |
| README 用例数改成 124 后又不对 | 先在 0.13.4 基线上实测是 124，rebase 到 0.14.0（+6 用例）后变成 130 | **版本号/计数类文档必须在 rebase 后重跑一次再定稿**，不能沿用 rebase 前的实测值 |

### ✅ 验证（2026-10-23 实测）

| 验证 | 命令 | 结果 |
| --- | --- | --- |
| 单测 | `pnpm test` | 130 passed（12 文件） |
| 类型检查 | `pnpm typecheck` | 通过 |
| Lint | `pnpm lint` | 0 error / 17 warning（全部既有 `react-refresh/only-export-components`） |
| 静态校验 | `check:i18n` / `check:i18n:keys` / `check:routes` | 全绿（974 key） |
| 生产构建 | `pnpm build` | 通过 |
| 体积门禁 | `pnpm check:bundle` | PASS（预算内） |
| 产物核对 | dev server 返回的 `thumbnail-card.tsx` | `role='button'` 6 → 0，`aria-pressed`/`aria-label` 各 +3/+5 |

> ⚠️ 待办（不在本版范围）：① `scripts/check-account.mjs` **未在 `package.json` 注册 script**（上游 0.14.0 说注册了，实测没有），CI 的 ui-checks 也没跑它；② 上游 0.14.0 的 CHANGELOG 记 lint「23 warning」，本机实测 17。

---

## ✅ v0.14.0 — 左下角「个人信息」：摘要 + 自助改登录名 / 改口令（2026-10-23）

背景：左下角用户菜单此前只有「Profile」（跳页）与「切换用户」，看不到「我是谁」的关键信息；本人想改登录名或口令时
没有任何入口 —— `/users` 是管理员视角，只能改别人的姓名/邮箱/状态（登录名与口令刻意不在那里改）。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/components/org/user-menu.tsx` | 「个人信息」区块：登录名（等宽）/ 显示名 / 全局角色 / 口令状态四行只读摘要 + 「修改登录名」「修改口令」两个入口；两个 `*Dialog` 挂在菜单外层（独立 portal，下拉关闭不影响） |
| `src/components/org/account-dialogs.tsx` | **新增**。`ChangeUsernameDialog`（新登录名 + 当前口令；空口令 / 撞名 / 非法字符分别拦）；`ChangePasswordDialog`（当前口令 + 新口令两次输入；最短 8 位、与旧口令相同给 warning、两次不一致给 error；新口令框带眼睛按钮） |
| `src/stores/org-store.ts` | `updateUser()` 的 patch 增加 `username` 通道，store 内按 `usernameIssue(..., excludeUserId)` 兜底（重复/非法**抛错**，与 `addUser` 同口径）；新增 `setOwnPassword()`（与 `setUserPassword()` 同形状，只记时间戳） |
| `src/i18n/locales/en-US/common.json` | `profile` 段 +16 key |
| `src/stores/org-store.test.ts` | +6 单测（撞名大小写不敏感 / 保留自己不算占用 / 非法字符 / 缩写不随登录名变 / 时间戳唯一副作用 / 只改指定账号） |
| `scripts/check-account.mjs` | **新增** `pnpm check:account`：6 条 CDP 行为用例，含「localStorage 无口令文本」这条直接查盘的断言 |
| `package.json` / `.github/workflows/ci.yml` | 注册 `check:account` 并进 CI ui-checks job |
| `docs/org-rules.md` / `docs/ui-conventions.md` | 增补「登录名的修改边界」与「复合控件 + 眼睛按钮」范例 |
| 版本 | 0.13.4 → **0.14.0**（8 个文件同步） |

### 三个刻意的设计决定

1. **改登录名必须填当前口令**。登录名是账号主键口径（登录、日志、按录入人隔离的业务归属都认它），
   改一次已发出的会话与历史归属全漂；只靠「浏览器里还开着这个页面」就放行，等于把高危操作的门槛降到零。
2. **口令只报状态、永不回显**。与 v0.8.0 管理员重置同一口径：`passwordUpdatedAt` 时间戳或「未设置」，
   明文口令不进 React 状态、不进 localStorage。`check:account` 有一条用例**直接读 localStorage** 断言这一点 ——
   页面上的承诺必须能用脚本证明，不能只靠注释。
3. **与 `/users` 的管理员弹窗刻意分开**。管理员重置不需要旧口令（「这个人进不来了，给他换把钥匙」），
   本人自助必须校验旧口令 —— 两种鉴权语义合到一个对话框里，「谁能改什么」就说不清了。

### 踩坑记录（2026-10-23）

| 现象 | 原因 | 修法 |
| --- | --- | --- |
| `check-account` 前两条用例「等待超时：/t/acme_hq 满足期望」 | 我把整个 case 对象当成 `expectPath` 字符串传进 `navigate()`，字符串比较恒 false | `navigate(cdp, path, expectPath)` 的第三参改传 `c.expectPath ?? c.path` |
| 「未找到输入框 #account-current-password」 | 两个对话框里同名字段的 id 不同（`account-current-password` vs `account-password-current`），SEL 写串了 | SEL 拆成 `currentPasswordForUsername` / `currentPasswordInput` 两个键 |
| `TypeError: Illegal invocation` | `InputGroupInput` 渲染出的 input 与包装节点的 id 挂法不同，`HTMLInputElement.prototype.value` setter 用错对象 | `fillInput` 先判断 `el.tagName === 'INPUT'`，否则取 `querySelector('input')` |
| 填值偶发失败 | Radix 下拉关闭与对话框打开都带过渡动画，立刻填会打在尚未挂载的节点上 | `fillInput` 里先 `waitFor` 目标节点出现（8s 超时） |

### ✅ 验证（2026-10-23 实测）

| 验证 | 命令 | 结果 |
| --- | --- | --- |
| 单测 | `pnpm test` | 130 passed（12 文件，+6） |
| 类型检查 | `pnpm typecheck` | 通过 |
| Lint | `pnpm lint` | 0 error / 23 warning（与改动前基线一致，无新增） |
| 静态校验 | `check:i18n` / `check:i18n:keys` / `check:routes` | 全绿；`--unused` 无新增死 key |
| 生产构建 | `pnpm build` | 通过 |
| 体积门禁 | `pnpm check:bundle` | 首屏 229.8 KB gzip（预算 260 KB） |
| 新功能 | `pnpm check:account` | 6/6（连跑 3 次稳定） |
| 回归 | `pnpm check:permissions` | 15/15 |

---

## ✅ v0.13.4 — Toast 一键复制（2026-10-20）

背景：新增用户、保存配置等操作的反馈是右下角 toast；排查 / 反馈问题时需要把文案复制出来，此前只能手动选中，而 toast 4 秒后就会消失。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/components/ui/sonner.tsx` | 新增复制感知的 `toast` 包装：默认 / success / info / warning / error / message 自动在消息右侧挂复制按钮；点击 → 对勾（1.6s 复原），失败 → 叉，且**不会关闭 toast**；支持 `copyText` / `copyText: false` 选项 |
| `src/lib/clipboard.ts` | 统一剪贴板降级：安全上下文用 Clipboard API，内网 http 回退 `execCommand`；错误页的「复制 Error ID」改为复用 |
| `src/lib/toast-copy.ts` | toast 文本解析：字符串 / 数字标题，有描述时按换行拼接；ReactNode 标题不瞎复制 |
| `src/lib/clipboard.test.ts` / `src/lib/toast-copy.test.ts` | 新增 11 个单测 |
| 17 个调用点 | `toast` 统一改从 `@/components/ui/sonner` 导入（不再直接 `import 'sonner'`） |
| `src/i18n/locales/en-US/common.json` | 新增 `toast.copy` / `toast.copied` / `toast.copyFailed` |
| `docs/ui-conventions.md` | 新增 §6「Toast（右下角消息）」；原章节 6 → 7 |
| `package.json` / `src/config/app.ts` / `README*.md` / `Dockerfile` / `docs/deployment.md` | 版本 0.13.3 → 0.13.4 |

### ✅ 验证（2026-10-20 实测）

| 验证 | 命令 | 结果 |
| --- | --- | --- |
| 单测 | `vitest run` | 124 passed（12 文件） |
| 类型检查 | `tsc -b` | 通过 |
| Lint | `eslint src scripts` | 0 error / 17 warning（既有） |
| 静态校验 | `check:i18n` / `check:i18n:keys` / `check:routes` | 全绿 |
| 生产构建 | `vite build` | 通过 |
| 体积门禁 | `check:bundle` | 首屏 226.9 KB gzip（预算 260 KB） |
| 浏览器冒烟 | 临时 Chrome CDP（跑完即删） | 点击示例 toast → 复制图标出现 → 剪贴板为 “Saved”、图标变 Copied、toast 不关闭、1.6s 后复原 |

## ✅ v0.13.3 — README 架构图 + 截图脚本 + 英文版同步（2026-10-12）

背景：README 纯文字描述难以让读者快速理解架构与权限模型，需要一组可视化图表 + 配套说明；同时英文版需与中文版结构保持一致。

### 落点

| 文件 | 改动 |
| --- | --- |
| `docs/diagrams/*.html` | 新增 4 张 SVG 架构图：应用架构、多租户组织模型、权限矩阵、Tableau 嵌入流程 |
| `docs/images/*.png` | 4 张图的高清 PNG 截图（1800×N @2x） |
| `scripts/capture-diagram-shots.mjs` | 可重复生成架构图截图的 Chrome CDP 脚本 |
| `README.md` / `README.en.md` | 增加「核心设计一览 / Core design overview」板块，删除冗余段落，同步结构；版本号 0.13.2 → 0.13.3 |
| `package.json` / `src/config/app.ts` | 版本 0.13.2 → 0.13.3 |
| `CHANGELOG.md` / `PROGRESS.md` | 增加 v0.13.3 记录 |

### ✅ 验证（2026-10-12 实测）

| 验证 | 命令 | 结果 |
| --- | --- | --- |
| 单测 | `vitest run` | 113 passed（10 文件） |
| Lint | `eslint .` | 0 error / 17 warning（既有） |
| 类型检查 | `tsc -b` | 通过 |
| 静态校验 | `check:i18n` / `check:i18n:keys` / `check:routes` | 全绿 |
| 路径守卫 | `bash scripts/check-public-paths.sh` | ✅ |
| 生产构建 | `vite build` | 通过 |
| 图表截图 | `node scripts/capture-diagram-shots.mjs` | 4/4 成功 |

## ✅ v0.13.2 — 行为准则 + README 快速上手重写 + 徽章 / 贡献者墙（2026-10-12）

背景：仓库要对外推广，「克隆下来先看什么、下一步做什么」必须一眼可见；同时补齐开源仓库的社区基建。

### 落点

| 文件 | 改动 |
| --- | --- |
| `CODE_OF_CONDUCT.md` | **新增**：Contributor Covenant 2.1 官方正文（举报渠道 → `src/config/app.ts` 的维护者信息 + fork 提示）；与上游逐行比对，只差被替换的那一行 |
| `README.md` / `README.en.md` | 「快速开始」→「**5 分钟快速上手**」；头部 +3 徽章（Stars / PRs Welcome / Node.js 24）；底部 +贡献者墙 +Star 趋势 |
| `CONTRIBUTING.md` | 补行为准则入口；已知 warning 数订正 16 → 17 |
| `package.json` / `src/config/app.ts` | 版本 **0.13.1 → 0.13.2**（本版本无依赖变化，lock 未动，`--frozen-lockfile` 不受影响） |

### ✅ 验证（2026-10-12 实测）

| 验证 | 命令 | 结果 |
| --- | --- | --- |
| 单测 | `vitest run` | **113 passed**（10 文件） |
| Lint | `eslint .` | 0 error / 17 warning（全在既有 `src/` 文件） |
| 类型检查 | `tsc -b` | 通过 |
| 静态校验 | `check:i18n` / `check:i18n:keys` / `check:routes` | 全绿 |
| 路径守卫 | `bash scripts/check-public-paths.sh` | ✅ |
| 生产构建 | `vite build` | 通过 |
| README 结构 | 临时脚本（跑完即删） | 相对链接 70/70 可达、表格列数一致、站内锚点 0 缺失 |

### ⚠️ 环境坑：开发沙箱下 `pnpm` 自举失败

本轮开发沙箱里 `pnpm` 报 `create the temporary package manager install directory: Operation not permitted`
（建不了临时安装目录）。**绕法**：改用 `./node_modules/.bin/{vitest,eslint,tsc,vite}` 直跑 —— 与 `pnpm run` 等价，
且不依赖 pnpm 自举。**CI 不受影响**（CI 有完整网络与权限，`pnpm install --frozen-lockfile` 照常）。

---
## ✅ v0.13.1 — README 宣传向重构 + 截图脚本 + `@/` 别名修复（2026-10-11）

背景：GitHub 仓库已改名为 **`tableau-China/Tableau-Embed-Hub`**（旧名 `tableau-China/shadcn-admin-cn` 现在 301 跳转，
旧链接不失效）；README 要作为对外推广与公众号文章的模板，故整篇重做结构。

### 落点

| 文件 | 改动 |
| --- | --- |
| `README.md` / `README.en.md` | **宣传向重构**：徽章 + 仓库链接 + `git clone` 步骤 + 「能力速览」表 + 「十秒判断它适不适合你」+「核心能力」叙述 + 「文档地图」；技术事实逐条保留 |
| `docs/images/{dashboard,users,permissions,login}.png` | **新增** 4 张真实页面截图（1440×900 视口 @2x，浅色主题，截的是 `dist/` 构建产物） |
| `scripts/capture-readme-shots.mjs` | **新增**：一条命令重出这 4 张图（CDP 与其它 check 脚本同构，端口 4336 / 9349 错开） |
| `scripts/lib/alias-loader.mjs` | **新增**：`registerHooks` 解析 `@/` 别名，修掉 `check:filters` 自 v0.13.0 起的假失败 |
| `CHANGELOG.md` | 未发布内容并入 `0.13.1` 节（含仓库更名、截图脚本、别名修复与本节） |

### ✅ 验证（2026-10-11 实测）

| 验证 | 命令 | 结果 |
| --- | --- | --- |
| 截图 | `node scripts/capture-readme-shots.mjs` | **4/4 通过**；退出后 `pgrep -fl "port 4336"` 无残留 |
| 相对链接 | 对中英 README 逐条 `existsSync` | **30/30 可达**（含 `docs/images/*.png`） |
| **筛选栏用例** | `node scripts/check-filters.mjs` | **静态自检 + 7/7 页面用例通过**（修复前：`ERR_MODULE_NOT_FOUND`） |
| 单测 | `pnpm test` | 113 通过（10 个文件） |
| Lint | `pnpm lint` | 0 error（17 个 warning 全在 `src/` 既有文件，新增脚本 0 告警） |
| 路径守卫 | `bash scripts/check-public-paths.sh` | ✅ 新增路径未命中任何内部前缀 |
| 版本核对 | `package.json` / `APP_VERSION` / CHANGELOG 对照表 | 均为 **0.13.1** |

### 🔧 修复：`@/` 别名在纯 node 脚本里不解析（`check:filters` 的假失败）

`src/stores/org-store.ts` 里有运行时的 `import … from '@/lib/storage-migration'`，而 `node scripts/*.mjs`
直接导入源模块时**没有别名解析** —— v0.13.0 改名引入 `storage-migration` 后，`check:filters` 就以
`ERR_MODULE_NOT_FOUND: Cannot find package '@/lib'` 红了一版（应用本身没事，所以最容易被忽略）。

- **修法**：新增 `scripts/lib/alias-loader.mjs`，用 node 的 `registerHooks()` 把 `@/x` 解析到 `src/x`
  （按 node ESM 的规矩补全候选扩展名，与 `vite.config.ts` 的 `resolve.alias` 同一套规则）；
  脚本里**先副作用导入**它、再**动态 `import()`** 源模块。
- **为什么必须动态导入**：ESM 的静态 import 全部先于模块体求值，写在模块体里的 `registerHooks` 拦不住同一文件
  顶部的静态 import —— 这一点写在 loader 的注释里，避免后人"顺手改回静态导入"又踩一遍。
- 同类风险自查：其它 check 脚本导入的模块（`lib/login` / `config/permissions` / `lib/smtp`）要么无 `@/` 运行时导入，
  要么只用了 `import type`（类型导入被 node 类型剥离整句删除），因此当前只有 `check-filters` 会中招。

### 🧹 文档订正：仓库内不再出现机器绝对路径（2026-10-11）

本文件此前把「项目根目录」写成**另一台 Mac** 上的绝对路径，并据此把当前机器的目录标为「已失效」，
在另一台机器上读会直接误判（实测：该路径在本机不存在，而本机这份才是与 `origin/main` 一致的副本）。
现已统一：**文档只出现「仓库根目录」这一相对基准**，日常命令照抄即可；`cd` 示例不再写机器路径。

- **加了守卫防复发**：`scripts/check-public-paths.sh` 第二条规则 —— 变更文件里出现 `/Users/<用户名>/` 形式的
  机器绝对路径即失败（`/usr/bin`、`/Applications` 这类系统路径不受影响）。实测三态：全量自检 ✅ →
  故意塞一个路径 ❌（打印文件与行号）→ 清理后 ✅。
- **踩坑记录**：该脚本开着 `set -e` + `pipefail`，`hit="$(grep …)"` 在无匹配时退出码为 1，会被当成脚本失败
  并在第一个干净文件处静默退出 —— 第一次跑出的「负例通过」其实是假通过。修法是命令替换末尾加 `|| true`，
  注释里已写明不可省。**教训：给 `set -e` 脚本加规则时，必须同时验「干净应当通过」和「脏应当失败」两侧。**

### ⚠️ 环境坑：undici `setTypeOfService EINVAL` 会留下孤儿 `vite preview`

本机跑截图脚本时 undici 偶发 `setTypeOfService EINVAL`（Node 24 / macOS）。该异常**绕过 `main().catch`** 直接结束进程，
脚本 spawn 的 `vite preview` 于是变成孤儿占住端口 4336，下一次运行报出「端口已被占用」——
**与真实原因无关的假故障**（排查上很容易误判成上一轮没清理干净）。

- 绕法：脚本加 `uncaughtException` / `unhandledRejection` 兜底清理（已进代码）；
- 手工排查：`pgrep -fl "port 4336"` 找到残留后 `kill`。**注意提示文案原先写的 `port=4336` 搜不到任何进程**
  （vite 的参数是 `--port 4336`），已订正。

---

## ✅ v0.13.1 — 登录框「纸上语言」换装（2026-10-11）

一句话：`/login` 三套样式共用的登录内容，按设计稿 `sandbox/design/order-center-login-breakthrough.html`
换成**纸上语言** —— 无卡片盒子、下划线输入（聚焦长薄荷线）、薄荷方角主按钮、两根发丝夹的第三方行。

### 落点

| 文件 | 改动 |
| --- | --- |
| `src/index.css` | 新增登录页令牌 `--login-accent(-foreground)` / `--login-line(-strong)` / `--login-warn`（浅深两套）+ `@theme inline` 映射 |
| `src/features/login/paper-field.tsx` | **新增**：下划线字段件（mono 标签 / 下划线输入 / 生长线 / 端部方块 / 字段级错误行；验证码图形走 `suffix`） |
| `src/features/login/login-form.tsx` | 换用纸上语言 + 新增 `surface: 'bare' \| 'panel'`；文案/字段顺序/`data-*` 钩子/行为未变 |
| `templates/{centered-card,split-hero,fullscreen-card}.tsx` | 宽度收进 `LoginForm`；`split-hero` 宽屏贴右栏左缘；`fullscreen-card` 传 `surface="panel"` |
| `docs/login-setup.md` | 第 3 节补 §3.1「纸上语言」与两个坑（禁 `<header>`、保留 `data-captcha-placeholder`） |

### ✅ 验证（2026-10-11 实测）

| 验证 | 命令 | 结果 |
| --- | --- | --- |
| 类型 | `./node_modules/.bin/tsc -b` | EXIT=0 |
| 生产构建 | `./node_modules/.bin/vite build` | ✓ built in 2.21s |
| **登录页用例** | `node scripts/check-login.mjs` | **7/7 通过**（裸布局 0 header、验证码占位 1 个、provider 开关、恢复默认…） |
| i18n | `check-i18n.mjs` / `check-i18n-keys.mjs` | 全绿（本次未新增 key） |
| 其它静态自检 | `check-route-catalog` / `check-team-routes` / `check-smtp` / `check-permissions` | 全绿 |
| 视觉 | 无头 Chrome（dist + localStorage 写配置）截图 1440×900 / 390×844、浅色 / 深色、聚焦 / 空提交 | 实测：主按钮 `rgb(11,122,94)` + 圆角 2px + 字距 3.08px、输入框上边框 0px / 下边框 1px、聚焦生长线 `scale:1`、聚焦无 ring |

### ⚠️ 环境坑 / 既有问题（都不是本次改出来的）

- ~~**`pnpm check:filters` 自 v0.13.0 起失败**（`ERR_MODULE_NOT_FOUND: Cannot find package '@/lib'`）~~ ——
  **已于 v0.13.1 修复**：`src/stores/org-store.ts:4` 的 `@/` 运行时导入在纯 node 下没有解析器；
  现由 `scripts/lib/alias-loader.mjs`（`module.registerHooks()`）补齐，脚本先副作用导入它再动态 `import()` 源模块。
  修复后 `node scripts/check-filters.mjs` = 静态自检 + **7/7 页面用例通过**（详见本文件 v0.13.1 的「修复」小节）。
- `split-hero` **深色主题**下左下角站点名用 `text-primary-foreground`（深色主题=深色字）压在黑色遮罩上，几乎不可见；左栏本次未动。
- 上游同步：本地 `main` 从 `d41303f`(v0.11.0) **快进到** `075e301`(v0.13.0 + TS 7 刷新)，`pnpm install` 已跑
  （99 文件 / +9482 行），登录页与 `/config/login` 来自这次同步。
- 项目根的改动**已提交**：本目录下 `src/features/login/*` 五个文件 + `src/index.css` 为本次换装，
  落在 `916a661`；随后并入 **v0.13.1** 发布（CHANGELOG 的 `0.13.1` 节）。

---

## ✅ v0.13.1（并入）— TS 7 dev 刷新 + README（中英）排版重做（2026-10-09）

- ✅ **TS 7 原生编译器刷新**：`@typescript/native` → `npm:typescript@7.1.0-dev.20261009.1`（原 `7.1.0-dev.20260930.4`，next 通道当日构建）。
  验证：`tsc -v` 正确；typecheck / lint(0 error) / vitest(113) / check:i18n / check:i18n:keys / check:routes / build 全绿，
  且 **`dist` 产物哈希与升级前完全一致**（换编译器没有改变输出）。
- ✅ **README（中英）排版重做**：
  ① 开头三段提示原属同一个引用块（渲染时挤成一段）→ 拆为「状态段 + 两个独立告示块」（`[!WARNING]` 非官方项目 / `[!CAUTION]` 凭据边界，**凭据边界独立成块换行**）；
  ② 「页面与入口」表格被中间插入的引用块断成两截（表头丢失、后续行另起一表）→ 引用块移到表下、表格合并为一张，
     并补齐漏登记的行：中文补 `/components`，英文补 `/login`、`/config/login`、`/components` 与 Views 落点说明；
  ③ 订正技术栈表的 shadcn/ui 预设（`new-york` → `radix-nova`，与 `components.json` 对齐）、脚本表补 `check:i18n:keys` 与 `check:versions`。
- ✅ **TS 升级路线进 README**：新增「TypeScript 为什么装了两份」小节（两条线各自指向什么、谁在用），并写明**两阶段计划** ——
  ① TS **7.1 正式版**发布后把第一份换成 `npm:typescript@7.1.x` stable（此时仍是两份）；② 等上游 typescript-eslint 支持 TS 7 后**逐步替换 TS 6 线**，
  最终只留一份；判据三条（peer 上限 ≥ 7 / #10940 合入 stable / 实测 `typecheck`+`lint` 同源全绿）与上游 issue 链接一并写明。
- 🔎 **记录一个盲区**：`pnpm check:versions` 只跟 registry 的 `latest` 比对，而当前 pin 是 next 通道的 prerelease（高于 `latest` 7.0.2），
  因此**巡检永远不会提示 TS dev 有新构建** —— 要盯 dev 通道得另看 `next` dist-tag。

## ✅ v0.13.0 — 项目更名 tableau-embed-hub + Help 页第三方版权说明（2026-10-09）

- ✅ **改名落地**：`shadcn-admin-cn` → 仓库/包名 `tableau-embed-hub`、显示名 **Tableau Embed Hub**（`src/config/app.ts` 仍是唯一品牌来源）。
  同步：`package.json` name/description、`index.html` `<title>` + `<meta name="description">`、README ×2、LICENSE 署名、侧边栏注脚、
  AI 默认提示词、i18n 关于正文与 SMTP 发件人占位、nginx 样例。顺手修掉侧边栏**写死** `shadcn-admin`（与 `APP_NAME` 不一致）的历史问题 —— 以后改名只动一个常量。
- ✅ **持久化前缀迁移**：`shadcn-admin-cn:` → `tableau-embed-hub:`（favorites / recents / org / permissions / config 五处 + 两个自定义事件名）。
  `src/lib/storage-migration.ts` 启动时一次性复制、**旧 key 保留不删**（可回滚、已有数据不丢）；四个读写持久化的 store 都 import 它，
  结构上保证「先迁移、后 hydrate」。另有 6 项单测（幂等 / 不覆盖新数据 / 非匹配前缀不动）。
- ✅ **Help 页**：① 侧边栏位置由「紧跟 SMTP」挪到 **Config 分组最末（Components 之后）**；② 新增**「第三方版权与商标」**卡片 ——
  21 项直接依赖的「组件 / 许可 / 版权所有者」表（数据源 `src/config/third-party.ts`，版权字段逐个核对 node_modules 里的 LICENSE）、
  非开源 `@tableau/embedding-api` 的高亮警示、Salesforce 商标归属声明。**说明随发行物走**：使用者拿到的是构建产物，看不到仓库里的 THIRD-PARTY.md。
- ✅ **合规文档**：新增 `THIRD-PARTY.md`（含 embedding API 许可限制与「改为运行时从使用者自己站点加载」的迁移计划）；
  README ×2 首屏加「非官方 / 无担保 / 凭据自负」声明与商标归属。
- ✅ 验证：tsc / eslint（0 error）/ vitest / check:i18n / check:i18n:keys / check:routes / build 全绿；
  `check:permissions` 真实 Chrome **15/15**（含新增三条断言：侧边栏顺序、版权表行数、商标归属文案）。
- ✅ 版本同步 **0.13.0**（package.json / `src/config/app.ts` / README / README.en / PROGRESS / CHANGELOG）；
  0.12.0 内容线与本版合并在同一次提交发布，见 CHANGELOG 版本对照表下方的说明。

## ✅ v0.13.0 — /views 落点：上次打开的视图 → 固定兜底视图（2026-10-09）

- ✅ **点侧边栏 Views（或直接打开 `/t/{slug}/views` 不带参数）**：先落到**上次打开的视图**（recents 第一条，团队作用域），
  找不到就落到固定兜底视图 `VITE_TABLEAU_FALLBACK_VIEW`（新增站点绑定项；缺省 = 演示站点 `Superstore/Overview` = `5959968c-c18b-4ada-bff1-99ac36af1dc1`）。
- ✅ **规则只接管两种入口**：完全没参数、只给了视图 UUID。带 `?workbook=` 或旧式名称参数的链接保持原有解析
  （否则 `check:team-routes` 的「`/views?view=abc` 保留 search 参数」用例会被兜底抢走）。
- ✅ 规则放在**页面**而不是侧边栏链接上：直接输 URL、书签、旧路径 `/views` 重定向、浏览器前进后退都走同一条规则。
- ✅ **删除**空态提示 "Select a workbook and view above, or paste a view URL to embed."（连带词典里的死键 `views.embedEmpty`）——
  页面现在总会先解析出目标视图再嵌入，那句话在兜底也打不开时只会变成误导性死文案。
- ✅ 落点解析抽成纯函数 `src/lib/view-entry.ts`（5 项单测：UUID 优先、取第一条、旧数据退名称、无最近记录用兜底、都没配则不跳）。
- 🎯 决策：兜底视图是**站点内容**，因此与站点绑定同源（`.env.example` / `docs/tableau-setup.md` 都写清"换自己的站点必须改成自己站点上的视图 UUID"）；
  团队前缀用**当前团队**而不是写死 `acme_hq`（在别的团队下也能正常打开，不会跳到别的团队去）。
- ✅ **版面收紧与交互补齐（同日追加）**：① 视图名 + 工作簿名**同一行**（`min-w-0 truncate` 各自截断，标题区从两行变一行）；
  ② 收藏星标从右上角按钮组**移到工作簿名右侧**（改为 ghost 图标按钮，不参与压缩）；
  ③ info 弹层里的 Tableau URL **换行显示**（去掉 `truncate`，改 `break-all`，长 URL 不再顶出下边框）且**可点击跳转**
  （`target="_blank" rel="noreferrer"` + 外链图标，复制按钮保留）；用无头 Chrome 截图逐项目视核对。
- ✅ 验证：tsc / eslint（0 error）/ vitest / check:i18n / check:i18n:keys / check:routes / build 全绿；
  另用无头 Chrome 对四种入口做了**真实站点**核对 —— ①无参数且无最近记录 → `Overview`（兜底，嵌入 src = `…/views/Superstore/Overview`）；
  ②同一浏览器先打开 Product 再进无参数 → `Product`（上次打开）；③不存在的 UUID → `Overview`（兜底）；④`?view=abc` → **不跳转**（旧链接兼容）；且页面上不再出现那句提示。

## ✅ v0.13.0 — Tableau 站点用户与角色 / 定时计划运行情况（2026-10-09）

- ✅ **`/t/{slug}/tableau/users`（站点用户与角色）**：读 `GET /sites/{id}/users`（自动翻页、pageSize=100），
  关键词（登录名/展示名/邮箱）与站点角色筛选、三种空态；对每个用户可用**二次确认弹窗**改站点角色
  （`PUT /sites/{id}/users/{user-id}`，只带 `siteRole` 一个字段）。7 个可分配角色收在一处常量表
  （`lib/tableau-site-roles.ts`，刻意不含 Server 专有的 `ServerAdministrator`；保留旧站点仍在用的 `ExplorerCanPublish`），
  失败按 Tableau 错误码（409014 席位不足 / 400012 组内最低角色 / 400013 无效角色 / 403009 改自己或 Guest / 401002 未授权）给专属文案。
- ✅ **`/t/{slug}/tableau/schedules`（定时计划运行情况，只读）**：三块数据 —— 提取刷新任务（频率人话化 + 下次运行 + 连续失败次数徽章）、
  后台作业（状态/类型/耗时，**对象名按需展开才取** `GET /jobs/{id}`，避免逐行 N+1）、订阅计划（空态正常显示）。
  筛选栏：任务按 id 搜；作业按状态/类型筛（选项由数据里出现过的取值生成，不预置 Tableau 没说过的词汇表）。
- 🎯 **关键决策（都留了理由在代码注释里）**：
  1. **Tableau 是唯一数据源**：站点用户**不镜像**进本地 `org-store`（那是模板的演示账号），「同步」= 重新取一次 REST；
  2. **按能力域申请 JWT scope**（content / site-users / site-tasks），而不是一张全权限令牌 —— 减少无谓暴露，且各域 401/限流互不拖累；
     但**这不是安全边界**：纯前端把密钥内联进 bundle，能拿到产物的人本就能自签任意 scope；
  3. **写入不做乐观更新**：站点角色是许可证属性，服务端可能因席位拒绝，"先显示成功再回滚"会让管理员误以为已改好；
  4. **不自加时间窗、不截断条数**：作业保留期由 Tableau 决定（官方 REST 引用页未承诺任何保留期）；
  5. **固定阈值只有分页 pageSize=100**（Tableau 默认值，已与用户确认）；不轮询，只有手动「同步」+ 5 分钟 staleTime。
- 🔬 **对线上实测（只读 + 一次不改变数据的探测）**：演示站点用户 2 个（`wyp@vizwise.cn` = SiteAdministratorCreator、`dong@vizwise.cn` = Viewer）；
  `/tasks/extractRefreshes` 1 条（每日 23:30、连续失败 5 次）；`/jobs` 4 条 run_flow；`/subscriptions` 0 条；
  **`/schedules` 在 Tableau Cloud 不可用**（403 "此站点不支持管理员计划"），故计划信息一律从任务内联的 schedule 读。
  写通路只做过**授权探测**（以非法 `siteRole` 提交，回 400013 = 鉴权已过、校验失败、数据未变），**未做任何真实写入**（用户明确要求不动线上数据）。
- ✅ **验证**：tsc / eslint（0 error，未新增告警）/ build / vitest（108 项）/ check:i18n / check:i18n:keys / check:routes 全绿；
  另用无头 Chrome（`--dump-dom --virtual-time-budget`）对两页做了**真实数据**核对：用户页 2 行 + 角色原文 + 「You」行禁用改角色 + 筛选/重置；
  计划页 1 条任务（内容名解析为真实工作簿名、`Daily at 23:30`、`5 failures in a row`）、4 条作业（`Flow run`）、订阅空态、
  表头标题取自权限目录、两页均无未翻译 key；改角色弹窗（默认角色、角色说明、Apply role、自身警告）与作业详情（对象名 / 进度 / 完成码）已渲染核对。
- ⚠️ **已知边界**：改角色入口只管"站点角色"，不改姓名/邮箱/口令（站点管理员通过 REST 本就改不了这些）；
  `page.tableau.users` 默认 fail-closed，团队岗位需要时在 `/permissions` 勾选。

## ✅ v0.12.0（2026-10-09）— 登录页模板（3 种样式）+ 联合登录配置（/login、/config/login）

- ✅ **登录页 `/login`（裸布局：不套 App shell、不走权限门禁）**，三种样式可在配置页切换：
  `centered-card`（默认：品牌标识 + 用户名/密码/验证码 + 第三方入口）/ `split-hero`（左 2/3 宣传图 + 右 1/3 面板，
  窄屏收起宣传图）/ `fullscreen-card`（全屏背景图 + 居中卡片 + 遮罩）
- ✅ **登录内容只有一份**（`features/login/login-form.tsx`），模板只负责摆版面；注册表 `templates/registry.tsx` +
  `LOGIN_TEMPLATES` 目录，**新增样式 = 一个文件 + 两行登记**（漏登记 tsc 报错）
- ✅ **路由级版面开关**：`__root.tsx` 扩展 TanStack Router 的 `StaticDataRouteOption`，路由用
  `staticData: { layout: 'bare' }` 声明跳出 shell —— 版面归属是路由元信息，root 不认识具体路径
- ✅ **`/config/login`（`page.config.login`，fail-closed 仅系统管理员）**：样式选择（线框缩略图）、宣传图 URL + 实时缩略图、
  GitHub / Google 公开参数（开关 / Client ID / 授权端点 / 回调 / scope）、实时预检、恢复默认二次确认、新标签页预览
- ✅ **领域层 `src/lib/login.ts`**（纯函数，不依赖 React）：模板目录、provider 目录、脏数据归一化、预检规则
  （error 拦保存 / warning 放行）、状态推导、宣传图解析；`src/lib/login.test.ts` 22 项（含「配置里不含 secret」的安全不变量）
- ✅ **内置宣传图 `public/login-hero.svg`**（离线可用）+ 远程图**加载失败自动退回内置图**
- ✅ **`pnpm check:login`**（`scripts/check-login.mjs`）：规则断言 + **7 项真实 Chrome 用例**（保存→整页刷新→登录页换版面、
  provider 开关与宣传图传到模板、校验不通过不写盘、点第三方入口只提示不跳转、恢复默认回出厂值、`/login` 无侧栏/头部、
  localStorage 无 secret 字段），已接入 CI 的 ui-checks
- ✅ **边界（有意为之）**：不做鉴权（纯前端伪造登录态是安全剧场）、不拦截任何页面、验证码只占位不校验、
  **不收集 Client Secret**（前端存 Secret 等于公开）、本轮不拼 OAuth 跳转链接；接后端契约见 `docs/login-setup.md`
- ✅ 同时并入：`/config` 落点链改为 SMTP → 登录页 → 团队首页；`check-route-catalog` 白名单新增
  「登录前页面」判定与 `/login` 的豁免留痕
- ✅ 验证：tsc / lint（0 error）/ build / vitest（75 项）/ check:i18n / check:i18n:keys / check:routes /
  **check:login（规则断言 + 7/7 页面用例）** 全绿；三种样式与配置页用无头 Chrome 截图逐张核对（含 390px 窄屏）
- ✅ 版本同步 0.12.0（package.json / `src/config/app.ts` / README / PROGRESS / CHANGELOG）

## ✅ v0.11.1（2026-10-08）— 组件总览页（/components）+ 窄屏侧栏宽度修复 + 内容 padding 收紧

- ✅ **组件总览页 `/components`**（`page.components`，跨团队、默认授权给 member；侧边栏 Config → Components）：
  公共件清单 + 实时预览，10 章 / 36 条 —— App shell 规格与主题 token 两章讲"每个页面都要遵守的数值与颜色"，
  其余八章（布局 / 操作 / 表单 / 数据 / 筛选 / 浮层 / 反馈 / 配套 hook）逐条给出 import 路径、一句话用途与
  **可交互预览**（筛选栏含计数与重置、表单失焦才报错、弹窗/抽屉/toast 可点开），关键件附用法片段
- ✅ **`src/config/component-catalog.ts`（唯一数据源）**：纯数据模块、node 脚本可直接 import；
  加一个公共件 = 加一行 +（可选）一个预览组件，章节与顺序由目录驱动
- ✅ **`src/config/component-catalog.test.ts`**：目录不变量进 `pnpm test`（CI 第一段）—— id 唯一、
  每个 `descKey` 都在词典里、`importPath` 指向真实模块、`src/components/ui/*` 原语全部已登记（外壳件白名单写明理由）
- ✅ **规格数值单一来源**：`SIDEBAR_WIDTH` / `SIDEBAR_WIDTH_ICON` / `MOBILE_BREAKPOINT` 改为导出，组件页直接 import
- ✅ **修：窄屏抽屉比桌面侧栏还宽** —— 移动端 `w-(--sidebar-width)` 被 `SheetContent` 自带的
  `data-[side=left]:w-3/4`（特异度 0,2,0 > 0,1,0）盖掉，实际宽度变成 75vw（≥640px 再被 `sm:max-w-sm` 截到 384px），
  而桌面端只有 11rem。修法：宽度类加 `!` + 移动端与桌面共用同一常量（删掉 `SIDEBAR_WIDTH_MOBILE`）；
  无头 Chrome 实测 767px 视口 **384px → 176px**
- ✅ **修：`/teams` 描述列把页面顶宽** —— 补 `whitespace-normal` + `break-words`（1152px 视口实测溢出 35px）
- ✅ **改：主体内容 padding 减半** `p-4 md:p-8` → `p-2 md:p-4`（顶栏同步 `px-2 md:px-4`，窄屏左边缘不再错开 8px）
- ✅ 同时并入：pnpm 11.28.2 → **12.9.1**（CI 同版本，lock 头部新增 `packageManagerDependencies`）、
  **默认团队不可冻结**（铁律 4 扩展）、移除 `My default` / `Current` 徽章、
  只读提示文案统一为 "Only System Admin can …"、开发地址统一 `127.0.0.1:5174`
- ✅ 验证：tsc / lint（0 error）/ build / vitest（53 项）/ check:i18n / check:i18n:keys / check:routes /
  check:filters / check:permissions（真实 Chrome 15/15）全绿；`/components` 用无头 Chrome 实测渲染 10 章 / 36 条
- ✅ 版本同步 0.11.1（package.json / `src/config/app.ts` / README / PROGRESS / CHANGELOG）

## ✅ v0.11.0（2026-10-07）— 依赖版本巡检 + 每周定时检查

- ✅ **`scripts/check-versions.mjs`（`pnpm check:versions`）**：把 `package.json` 里全部依赖逐个跟 registry 的 `latest` 比对，
  并判断 latest 是否**仍在声明范围内** —— 以此区分「`pnpm update` 即可」（范围内）与「要改 `package.json`、可能有破坏性变更」（跨范围）。
  `npm:` 别名依赖按**别名真实目标包**查 registry、按**别名声**读 `node_modules`（两者不同名，混用会读错版本）。
  零第三方依赖（自带最小 semver 实现）；registry 依次取 `--registry` → `npm_config_registry` → 项目/用户 `.npmrc` → npmjs.org；
  40 个依赖约 1 秒跑完；`--md` / `--json` 供文档与周报，`--strict` 在有跨范围升级时退出码 1（0 正常 / 2 脚本自身出错）。
- ✅ **已知暂缓登记**：`package.json` → `checkVersions.hold`（包名 → 理由）。`@types/node` 的 `24 → 26` major 是**故意的**
  （类型线不高于 Node 24 运行时），登记后不再计入「待升级」，改为单独列出 —— 否则每周都会重复误报同一个假警报。
- ✅ **首次巡检（2026-10-04）**：40 个依赖，待升级 **8**，全部在声明范围内（eslint / globals / lucide-react、
  @tanstack/react-query 三件套、shadcn、vite，均为 minor 或 patch），**跨范围 0、major 0**。
- ⏭️ **组件本体漂移另算**：`node_modules/.bin/shadcn add <组件> --diff` 可看 `src/components/ui/*` 与上游 registry 的差异
  （**实测只读**，不会改文件）。当前它对 `button.tsx` 建议把 `import { cn } from "@/lib/utils"` 改成 `from "cn"` ——
  这是**本项目故意的本地约定**，所以该命令只能作参考，不作升级依据。
- ✅ **定时检查**：DSH 会话内每周六 21:00（Asia/Shanghai）触发一次巡检提醒，产出简报并**等确认后再动手**（不自动升级）。
- ✅ 验证：`pnpm check:versions` 实跑（40 依赖 / registry 可达 / 报告可读）✅；本轮随版本一起跑 tsc / lint / build / check:i18n / check:i18n:keys / check:routes / test 全绿
- ✅ 版本同步 0.11.0（package.json / `src/config/app.ts` / README / PROGRESS / CHANGELOG）

## ✅ v0.10.1（2026-10-04）— 默认团队不可删除 + 冻结开关进编辑弹窗 + 修漏键

- ✅ **默认团队（第一个团队）不可删除**：`defaultTeamId()`/`isDefaultTeam()` + `deleteTeam()` 护栏；
  `/teams` 行内删除按钮 disabled + 原因提示；系统级 `Default` 徽章与「我的默认团队」`My default` 徽章区分开
- ✅ **团队编辑对话框新增 `Suspended` 开关**（走 `setTeamSuspended`，顺带重算 activeTeamId）
- ✅ **反向漏键检查** `scripts/check-i18n-keys.mjs`（已接入 CI）：扫 `t('literal')` 是否都在词典里（`check:i18n` 抓不到这类）
- ✅ **修 12 个漏键**：`teams.slug*` 6 个（含过时的 `slugHint` 文案）、`views.tableauUrl/copyUrl/copied/copyFailed`、
  `settings.language`（改用 `profile.language`）
- ✅ 验证：tsc / lint / build / check:i18n(516) / check-i18n-keys(381) ✅ + store 单测 ✅ + 无头 Chrome 端到端 ✅
- ✅ 版本同步 0.10.1（package.json / `src/config/app.ts` / README / PROGRESS / CHANGELOG）

## ✅ v0.10.0（2026-09-23）— 列表筛选栏公共件 + Users 页筛选

- ✅ **公共筛选件** `src/components/filter-bar.tsx`：`FilterBar`（容器：结果计数 + 「有筛选才出现」的重置按钮）、
  `FilterSearch`（带一键清空的搜索框）、`FilterSelect`（字段名 + 当前值的下拉，首项恒为 All）——
  与 `action-bar.tsx` / `form-field.tsx` 同级，**其它列表页直接复用**
- ✅ **筛选状态 hook** `src/hooks/use-list-filters.ts`：`values / set / reset / activeCount / isFiltered / isDirty`
  （默认值只取一次快照；「重置」的目标值与「未筛选」的定义收在一处）
- ✅ **/users 筛选**：登录名搜索（包含匹配、大小写不敏感）+ 状态（Active / Frozen）+ 团队（**按成员关系命中**，不分岗位）；
  三者可叠加，右侧显示 `Showing X of Y` 与「重置筛选」
- ✅ **第三种空态**：有账号但被筛掉 →「No users match the current filters.」+ 一键重置（与「还没有账号」「无权限」严格区分）
- ✅ **i18n**：新增 `filters.*` 命名空间（all / search / clearSearch / clearAll / clearAllHint / showing）+ `users.searchPlaceholder|filterTeam|noMatch`
- ✅ **校验脚本** `scripts/check-filters.mjs`（`pnpm check:filters`）：静态自检（公共件 i18n key、状态选项与文案一一对应）
  + 7 项页面用例（搜索口径 / 组合筛选 / 计数 / 重置 / 三种空态 / 非管理员视角 / 宽窄屏几何断言）
- ✅ 验证：`tsc -b` / `pnpm lint`（0 error）/ `vite build` / `pnpm check:i18n`（461 keys）/ `pnpm check:filters`（7/7）全绿
- ✅ 版本五处同步 0.10.0（package.json / `src/config/app.ts` / README / PROGRESS / CHANGELOG）

### 工具链与依赖同步（2026-10-01 补记，并入未发布的 0.10.0）

- ✅ **TS 7 原生编译器刷新**：`@typescript/native` → `npm:typescript@7.1.0-dev.20260930.4`（原 `7.1.0-dev.20260918.1`）；
  `tsc6` 线（`typescript` → `npm:@typescript/typescript6@6.0.2`）**不动** —— typescript-eslint 的 peer 仍是
  `>=4.8.4 <6.1.0`，**不支持 TS 7，别名结构必须保留**，升级 TS 7 只能动 `@typescript/native`
- ✅ **依赖小版本升级（9 项，全部在 range 内）**：@tanstack/react-router 1.170.38→1.170.41、
  @tanstack/router-plugin 1.168.40→1.168.42、@tanstack/react-query / -devtools / eslint-plugin-query
  5.103.1→5.104.0、vite 8.3.0→8.3.1、lucide-react 1.47.0→1.49.0、react-i18next 17.0.14→17.0.15、
  typescript-eslint 8.70.0→8.71.0（**保持精确锁定**，不改成 `^`）
- ✅ **`@types/node` 26 → 24 线**（`^24.19.0`）：与运行时和 CI 的 Node 24 对齐。原先装 26 的类型却跑在 Node 24 上，
  等于允许写出「类型检查通过、运行时炸」的代码；类型线**不应高于**最低支持的运行时
- ✅ **pnpm 版本收敛**：`package.json` 新增 `"packageManager": "pnpm@11.28.2"`，`ci.yml` 的 `version: 11`
  → `11.28.2`（原先本地 corepack 是 11.10.0、CI 浮动到 11 线最新，两边不一致）
- ✅ **依赖面全量核对（39 项）**：**没有任何包存在更高的大版本**（react 19 / vite 8 / tailwind 4 / eslint 10 /
  i18next 26 / TanStack 1.x·5.x 均已是当前大版本）；`radix-ui` 的 `next` 是 `1.7.0-rc` 预发布，跳过
- ✅ 验证：`tsc -b --force` ✅ / `pnpm lint` ✅（0 error，16 条既有 fast-refresh warning）/ `pnpm build` ✅
  （vite 8.3.1，2491 modules）；另**实测** TS `7.0.2` 稳定版对本项目同样零诊断（保留「7.1 正式版未发布时可回落稳定版」的退路，本次未采用）

### 通用起点：站点绑定 env 化 + 接入文档（2026-10-01 补记，并入未发布的 0.10.0）

- ✅ **品牌可 fork**：Help 用例改为**从 `src/config/app.ts` 读期望值**（原先写死 `xilejun` / `xilejun.com`，
  任何改品牌的 fork 跑 `check:permissions` 必然红）；`APP_WEBSITE_LABEL` 改为由 `APP_WEBSITE` 派生。
  **实测**：改品牌 + 换站点后重新构建，Help 用例仍 ✅。
- ✅ **站点绑定 7 项全部 env 化**：`VITE_TABLEAU_SERVER_URL` / `_SITE_NAME` / `_SITE_CONTENT_URL` /
  `_EMBED_USER` / `_PROJECT` / `_API_VERSION` / `_API_BASE`（原先只有 3 个凭据变量，其余六项硬编码在
  `src/config/tableau.ts` 与 `vite.config.ts` —— 同一个 serverUrl 两份拷贝，改一处忘一处）。
  `vite.config.ts` 改用 `loadEnv`，与运行时**同源读取同一份 `.env`**。
- ✅ **项目过滤缺省规则修正**：演示站点默认 `Samples`；**配了自己的站点则默认不过滤** ——
  原先新人接上自己的站点只会看到 2 个工作簿，且界面上无从归因。
- ✅ **`/help` 新增「Environment check」卡**：显示实际生效的站点、凭据来源（演示 / `.env`）、项目过滤与代理路径；
  `check:permissions` 的 Help 用例已覆盖，并支持 `EXPECT_TABLEAU_SITE_SOURCE` / `EXPECT_TABLEAU_PROJECT`
  两个可选严格断言（用来证明 `.env` 覆盖改变的是**运行时行为**）。
- ✅ 新增 **`docs/tableau-setup.md`**（Connected App 创建 / 域名白名单 / 访问级别 vs REST / 排查表 / 安全边界）
  与 **`deploy/nginx.conf.example`**（REST 反代：`proxy_ssl_server_name`、`Host` 覆盖、SSE 段预留）；
  README 新增「配置自己的 Tableau 站点」「部署」两节，修掉重复的 `## 路线图` 标题并刷新路线图。
- ✅ **公开线移除内部功能宣传**：Help 页原有一条 *Processing flow atlas*（文案点名 FOC / AMRO / clean-layer）
  和一条指向 `docs/flow-page-conventions.md` 的文档入口 —— 两者在公开线都不存在（只在 custom 分支）。
  路径守卫只管路径、管不住文案，这条靠人守；已在 `FEATURES` / `DOCS` 与 i18n 中移除并加注释说明。
- ⏭️ **custom 分支需要对应动作**：Help 页的 flows 卡片与 `docs/flow-page-conventions.md` 入口要在 custom 侧自己维护
  （否则同步 main 后 custom 的 Help 页会少这两项）。

### AI 应用起点（2026-10-01 补记，并入未发布的 0.10.0）

- ✅ **抽象层 `src/lib/ai/`**：`types`（`AiProvider` + `AiError` 错误分类与 `retryable` 语义）、
  `config`（留空 `VITE_AI_PROXY_URL` 即演示模式）、`demo`（零配置演示 provider，输出确定便于断言）、
  `deepseek`（OpenAI 兼容 SSE 流式客户端，**只认同源代理、不带 Key**）、`index`（`resolveAiProvider()`）。
- ✅ **`src/lib/env.ts`**（新）：抽出 `configured / envValue / envOptional`，`tableau.ts` 复用（去掉重复实现）。
  注释写明**为什么不做通用的按名取值** —— Vite 只内联静态引用。
- ✅ **`/ai` 页面 + `use-ai-chat`**：流式渲染、Stop、Retry、Clear、错误分级；失败移除空占位、取消保留内容。
- ✅ **一行接入权限体系**：`page.ai`（global / 新分组 `ai` / 默认授权 member）；
  侧边栏与权限页的分组文案由 `Record<NavGroup, string>` 强制补齐（tsc 报错即提醒，无需靠记忆）。
- ✅ **配置与文档**：`vite-env.d.ts` 3 个变量、`.env.example` 新增「③ AI 能力」段、
  `/help` 自检卡新增 AI 行、`docs/ai-integration.md`（契约 / nginx / 20 行 Node 网关 / 验收清单 / 排查表）、
  Help 文档入口 3 → 4 条。
- ✅ **用例**：新增「AI 页默认授权给成员 + 演示 provider 流式回复」（真实浏览器断言）；
  并修掉「补齐默认授权」把**缺口数写死为 4** 的问题（新增页面后立刻误报）→ 改为从 `ROUTE_CATALOG` 动态计算。
- ⚠️ **Key 边界的落实方式**：前端只发同源代理请求；`docs/ai-integration.md` 与 `.env.example` 都写明
  "Key 只能放网关，`.env` 的值会内联进 bundle"。**没有**任何默认 Key、也没有可用的兜底凭据。

### 起点信誉：静态断言进 CI + 用例跨平台 + 路由级分割 + 单测（2026-10-01 补记，并入未发布的 0.10.0）

- ✅ **`scripts/check-route-catalog.mjs`（`pnpm check:routes`）**：路由文件 ↔ `ROUTE_CATALOG` 一致性。
  路由守卫是 fail-open 的，漏登记 = 静默权限盲区；脚本同时抓「未登记路由」「目录死条目」「白名单腐烂」。
  纯静态、**已进 CI 阻塞步骤**；反向验证过（改坏路径 → 两条都报出来）。
- ✅ **路由级代码分割**：`tanstackRouter({ autoCodeSplitting: true })`，路由文件零改动，
  入口 chunk **1.14MB → 419KB（gzip 133KB）**，Tableau SDK 隔离到按需加载的 views chunk（337KB）。
- ✅ **CDP 用例跨平台**：4 个脚本的 Chrome 路径从硬编码 macOS 改为 `resolveChrome()`
  （`CHROME_PATH` → macOS / Debian-Ubuntu / chromium 常见路径），找不到时给出候选清单。
- ✅ **CI**：主 job 新增 `check:routes` 与 `pnpm test`（静态、阻塞）；
  新增 `ui-checks` job（advisory / `continue-on-error`）跑**全部四套**浏览器用例。
- ⚠️ **`ui-checks` 为什么仍是 advisory**：① 首次在 Linux 上跑，`check:filters` 的几何断言依赖字体渲染；
  ② `check:permissions` 的假通过用例**已于 v0.11.0 修好**（改用 acme_hq 里活跃的 viewer + `switchUser` 断言身份，
  本地 15/15 全绿）—— 只剩字体渲染一条待观察，跑绿几次后即可去掉 `continue-on-error`。
- ✅ **单元测试**：vitest + `pnpm test`（45 用例，0.9s）：环境变量口径、权限通配与作用域语义、
  目录不变量（含**每条 labelKey 是否有文案**）、SMTP 规则与归一化。
- ✅ **社区文件**：CONTRIBUTING / SECURITY / ISSUE_TEMPLATE ×2 / PR 模板。
- ✅ **README 双语**：新增 `README.en.md`，中英互链；同步页面表、脚本表、路线图。
- ✅ **已闭环（v0.11.0）**：`check:permissions` 那条「切到冻结用户 Carol White」的用例已修 ——
  三处改用 acme_hq 里**活跃**的 viewer（Bob Martin），并让 `switchUser` 在切换后**核实身份真的变了**
  （被冻结账号菜单项是 disabled，不核实就会拿上一个身份继续断言）。本地 15/15 全绿。

**刻意的边界**（接后端/后续页面时按需改）：

- **只搜登录名**，不搜展示名与邮箱（登录名是账号主键口径，见 [docs/org-rules.md](./docs/org-rules.md)）；
  要扩到展示名，改 `users.tsx` 里 `visibleUsers` 的那一行判断即可，控件不用动；
- **筛选是视图态**：默认不进 URL（刷新回默认）。要「可分享 / 刷新不丢」时把同一组受控组件接到
  `useSearch` + `navigate({ search })`，公共件本身不用改（已写进 [docs/ui-conventions.md](./docs/ui-conventions.md) §5）；
- 目前只有 `/users` 接入（本版就是为后续列表页立的公共件），未顺带给 `/teams`、Tableau 列表页加筛选。

  并判断 latest 是否**仍在声明范围内** —— 以此区分「`pnpm update` 即可」（范围内）与「要改 `package.json`、可能有破坏性变更」（跨范围）。
  `npm:` 别名依赖按**别名真实目标包**查 registry、按**别名声**读 `node_modules`（两者不同名，混用会读错版本）。
  零第三方依赖（自带最小 semver 实现）；registry 依次取 `--registry` → `npm_config_registry` → 项目/用户 `.npmrc` → npmjs.org；
  40 个依赖约 1 秒跑完；`--md` / `--json` 供文档与周报，`--strict` 在有跨范围升级时退出码 1。
- ✅ **已知暂缓登记**：`package.json` → `checkVersions.hold`（包名 → 理由）。`@types/node` 的 `24 → 26` major 是**故意的**
  （类型线不高于 Node 24 运行时），登记后不再计入「待升级」，改为单独列出 —— 否则每周都会重复误报同一个假警报。
- ✅ **首次巡检（2026-10-04）**：40 个依赖，待升级 **8**，全部在声明范围内（eslint / globals / lucide-react、
  @tanstack/react-query 三件套、shadcn、vite，均为 minor 或 patch），**跨范围 0、major 0**。
- ⏭️ **组件本体漂移另算**：`node_modules/.bin/shadcn add <组件> --diff` 可看 `src/components/ui/*` 与上游 registry 的差异
  （**实测只读**，不会改文件）。当前它对 `button.tsx` 建议把 `import { cn } from "@/lib/utils"` 改成 `from "cn"` ——
  这是**本项目故意的本地约定**，所以该命令只能作参考，不作升级依据。
- ✅ **定时检查**：DSH 会话内每周六 21:00（Asia/Shanghai）触发一次巡检提醒，产出简报并**等确认后再动手**（不自动升级）。

---

## ✅ v0.9.0（2026-09-21）— 团队冻结 + 用户冻结 + 用户必须归属团队

- ✅ **团队冻结**（`OrgTeam.suspended`）：仅系统管理员可进入——切换器对非管理员隐藏、`setActiveTeam` 拒绝、
  `/t/$teamSlug` 守卫给 `TeamSuspended` 兜底页；`/teams` 行内 `PauseCircle`/`Play` 一键冻结/解冻 + `Suspended` 徽章；
  冻结后自动重算 `activeTeamId`（不会停在进不去的团队）
- ✅ **用户冻结**（`freezeUser`，即 `status: disabled`）：无法登录（`setCurrentUser` 拒绝 + 用户菜单禁用并标 `Frozen`）；
  `/users` 行内 `Ban`/`CircleCheck` 一键冻结/解冻；护栏：不能冻结自己、不能冻结最后一名可用管理员
- ✅ **归属不变量**（每个用户至少一个团队）：新建用户默认入**当前团队**(viewer)；无团队可拒绝创建；
  唯一团队不可移除；含「唯一团队成员」的团队不可删除（确认框列出人数）；`persist.migrate` v2→v3 给老数据补归属
- ✅ 新增 `docs/org-rules.md`（三条铁律 + 拦截点 + 接后端映射 + 自查清单）
- ✅ 验证：tsc / lint(0 error) / build / check:i18n(452 keys) ✅；store 单测 20 项 ✅；无头 Chrome 端到端 7 组场景 ✅
- ✅ 版本五处同步 0.9.0（package.json / `src/config/app.ts` / 侧边栏 / README / PROGRESS / CHANGELOG）

## ✅ v0.8.1（2026-09-21）— 侧栏团队切换器只保留团队名称

- ✅ 去掉左上角 team 名称旁的 **default 星标**（窄侧栏挤压标题）；下拉列表内的 `★ Default` 徽章保留
- ✅ 去掉左上角的 **team 说明文字**（原第二行 description）；名称单行 `truncate`
- ✅ 验证：`tsc -b` / `pnpm lint` / `vite build` / `check:i18n` + 无头 Chrome 断言侧栏仅剩名称（说明文字不再出现在 DOM）
- ✅ 版本五处同步 0.8.1（package.json / `src/config/app.ts` / 侧边栏 / PROGRESS.md / CHANGELOG.md）

## ✅ v0.8.0（2026-09-21）— Users 页补齐登录名与重置口令，状态口径收敛

来自 order-center 那条线的回灌（只回灌与后端无关的部分，模板保持纯前端开箱即跑）：

- ✅ **账号新增「登录名」**（`OrgUser.username`）：列表新增一列、新建表单必填、
  唯一性校验（`usernameIssue`，大小写不敏感，与后端 `USERNAME_PATTERN` 同口径）
- ✅ **「重置口令」独立入口 + `ResetPasswordDialog`**：管理员重置不需要旧口令、
  两次输入 + 最短 8 位；**口令不进前端状态**（演示态只记 `passwordUpdatedAt` 时间戳）
- ✅ **状态口径收敛为 `active` / `disabled`**（去掉 `invited` / `inactive`）：
  接后端时类型不用改；旧 localStorage 数据由 `persist.migrate` v1→v2 自动迁移
- ✅ 空态区分「无权限」与「真的没有账号」（原先两者都显示「No users yet」）
- ✅ 版本五处同步 0.8.0（package.json / `src/config/app.ts` / 侧边栏 / PROGRESS.md / CHANGELOG.md）

**未搬**（刻意）：api 层 / session-store / team-store / AuthContext（要后端才有意义）、
`RefreshBar` / `PageToolbar`（模板里没有这两个通用件）。详见 CHANGELOG 的 0.8.0 一节。

## ✅ v0.7.1（2026-09-19）— 文档订正

无功能改动，只订正本文件一处与实际不符的目标描述：

- ✅ **「不含 Tableau 功能」是错误的**：本线**含** favorites / recents / workbooks / views 四个 Tableau 页面
  （浏览器内签发 Connected App JWT 嵌入真实视图）。已改为「含 Tableau 页面；不含 AI 功能」，
  并写明**不含**内部流程页（flows / amro / clean-layer / sql-icon-map —— 它们只存在于本地开发线）
- ✅ 版本四处同步 0.7.1（package.json / `src/config/app.ts` / PROGRESS.md / CHANGELOG.md）
- 说明：`GIT_SYNC.md`（远端仓库名订正）只存在于本地开发线，不在本线

## ✅ v0.7.0（2026-09-19）— 页面权限 + 个人资料 / Config-SMTP / 帮助页 + 前端通用件

框架线一次落三个版本的内容（v0.6.0 的页面权限此前只在本地开发线完成，本版一并入库）：

- ✅ **页面级权限（v0.6.0）**：`ROUTE_CATALOG` 作为侧边栏 / 路由守卫 / 权限页的唯一数据源（新增页面只登记一行）；
  5 个角色 × 11 条路由的勾选矩阵 `/permissions`（勾选即时生效、无保存按钮；底座页面与系统管理员列锁定；
  新页面 fail-closed，可用「补齐默认授权」一键补齐）
- ✅ **个人资料 `/profile`（v0.7.0）**：由 `/settings` 改名，入口移到左下角用户菜单（`navHidden` 但仍受权限约束）；
  表单绑定 org-store 当前登录用户，保存后侧边栏头像/缩写同步
- ✅ **Config 分组 + SMTP 配置页 `/config/smtp`**：服务商预设一键回填、三态加密方式、7 项实时预检、
  密码留空即保持、Reset 二次确认；`src/lib/smtp.ts` 为纯函数领域层，`stores/config-store.ts` 持久化且**密码不落盘**
- ✅ **帮助页 `/help`**：核心功能 8 条 + 开发者与版本（`src/config/app.ts` 为元信息唯一来源）+ 技术栈 +
  文档入口 + 上线前安全提醒；排在 Config 分组内 SMTP 之后，默认授权给所有成员
- ✅ **前端通用件**：`PageContainer` / `FormGrid` + `FormField` / `NoteCallout` / `DescriptionList` / `useFormTouch`；
  约定与宽度规则写入 `docs/ui-conventions.md`
- ✅ **版面与 shell 修复**：页面一律铺满内容区（窄栏下沉到内容块）；`SidebarInset`/`main` 补 `min-w-0`，
  修掉「宽表格顶宽整页」导致的横向滚动条
- ✅ **校验脚本**：新增 `scripts/check-smtp.mjs`；`check-permissions.mjs` 静态自检 + 12 项 CDP 用例；
  `check-team-routes.mjs` 16 项；三个脚本都会在调试端口被占用时快速失败（避免连到残留 Chrome 产生假失败）
- ✅ 版本四处同步 0.7.0（package.json / `src/config/app.ts` / PROGRESS.md / CHANGELOG.md）

## ✅ 已完成（Done）

| # | 事项 | 说明 |
| --- | --- | --- |
| 1 | 方案评估 | 确定从 shadcn/ui + Tailwind + Radix 从零重建，避开老仓库（pg-explorer）的密钥历史与版权污染 |
| 2 | 骨架文件 | 写入 14 个基础文件：package.json、tsconfig×3、vite.config.ts、index.html、.gitignore、README.md、LICENSE（MIT）、eslint.config.js、.github/workflows/ci.yml、scripts/check-i18n.mjs、src/index.css、src/vite-env.d.ts |
| 3 | 依赖安装 | `pnpm install` 成功，关键版本：**typescript 7.1.0-dev.20260815.1（next 标签，自 7.0.2 升级）**、vite 8.2.1、react 19.2.8、tailwindcss 4.3.3、@tanstack/react-router 1.170.29、@tanstack/router-plugin 1.168.32、i18next 26.3.6（**骨架期快照**；各依赖此后已多次升级，TS 现锁 7.1.0-dev.20260930.4，见 v0.10.0 的「工具链与依赖同步」） |
| 4 | 环境问题修复 | ① npm 缓存目录 root 权限损坏 → 用 `npm_config_cache=/tmp/npmcache` 绕过（后该目录也损坏，npm 查询改用 curl 直查 registry）；② pnpm dlx 缓存被沙箱拦截 → 改为本地安装 shadcn CLI（4.18.0）；③ `pnpm-workspace.yaml` 占位文件修复为 `allowBuilds: '@swc/core': true`，SWC postinstall 正常 |
| 5 | 定位 shadcn 4.18 变更 | 新版 CLI 的 `-b` 参数从"基础色（slate）"改为"组件库选择"：`radix | base | aria`——需用 `-b radix`；init 另需 `-p nova` 预设（默认交互式弹菜单） |
| 6 | 版本/范围调整 | TypeScript 切到 **7.1.0-beta**（beta 标签，**现锁 7.1.0-beta**；升级开发版**只能动 `@typescript/native`**，命令见「日常开发命令」——写 `pnpm add -D typescript@next` 会把 lint 用的 TS 6 API 别名线顶掉）；i18n 范围收敛为**仅 en-US**（zh-CN / zh-TW / ja-JP 后期扩展），index.html lang=en |
| 7 | TS7 工具链适配 | ① tsconfig.app.json 删除 TS7 已移除的 `baseUrl`（paths 改相对解析）；② 修复骨架期漏装的 `@tanstack/eslint-plugin-query`；③ 实测 typescript-eslint 8.67.0 与 canary 均硬性拒绝 TS 7（上游 #10940），`pnpm lint` 暂不可用，**CI 已暂缓 lint 步骤**（ci.yml 注释含恢复说明） |
| 8 | shadcn init + add | `shadcn init -y -b radix -p nova`（radix-nova 预设，neutral 基色）✅；add 21+1 个组件（sidebar/breadcrumb/collapsible/separator/sheet/tooltip/input/label/button/card/dropdown-menu/select/table/dialog/avatar/badge/skeleton/tabs/switch/sonner/command/toggle）✅ |
| 9 | shadcn 别名 Bug 修复 | shadcn CLI 从**根 tsconfig.json** 解析 `@` 别名；根文件原无 paths → 组件被写入字面 `@/` 目录。修复：根 tsconfig.json 补 `paths` + 迁移 25 个文件到 src/；此后 add 已验证写盘正确 |
| 10 | 应用代码 | TanStack Router 文件路由（dashboard / users / tasks / settings / 404 catch-all）+ 布局（可折叠侧边栏、头部面包屑、主题切换 next-themes、用户菜单）+ i18n 框架（en-US 59 key，i18next）+ sonner toast + mock 数据表 |
| 11 | 工具链验证 | `pnpm build`（tsc -b + vite build）✅ 2089 模块；`pnpm check:i18n` ✅ 1 语言 59 key；dev 服务器冒烟测试 ✅（/、/users、404 均 200） |
| 12 | git 首次提交 | `git init -b main` + 首次提交 `1ff5ebd`（59 文件）；`.pnpm-store/`（沙箱重定向的 pnpm 内容存储）与 dist/node_modules 均已 gitignore |

## ✅ v0.2.0（2026-08-16）— Tableau 迁移

从 pg_explorer 迁移 Tableau 相关页面（纯前端实现，无后端依赖）：

- ✅ 新增路由：`/favorites`、`/recents`、`/workbooks`、`/views`（Views = Tableau 嵌入）
- ✅ `src/config/tableau.ts`：Connected App 测试凭据明文配置（10ax.online.tableau.com / xilejunchina / wyp@vizwise.cn）
- ✅ `src/lib/tableau-jwt.ts`：客户端 JWT（jose HS256，5 分钟有效 + 4 分钟刷新）
- ✅ `src/lib/tableau-api.ts`：REST 客户端（workbooks/views 列表；CORS 受限时手动 URL 兜底）
- ✅ `src/lib/view-store.ts`：favorites/recents localStorage 持久化
- ✅ `src/components/tableau/tableau-embed.tsx`：@tableau/embedding-api v3 嵌入组件
- ✅ 侧边栏 Tableau 分组 + en-US i18n 扩展；版本同步 0.2.0（四文件）
- ✅ CORS 实测：Tableau Cloud 不支持（无 ACAO 头 / 预检 405）→ dev 代理 `/tableau-proxy` 落地（生产需 nginx 同路径反代）
- ✅ 浏览器验证列表与嵌入；git 提交（`70d127f` 已推 GitHub）

## ✅ v0.2.1（2026-08-16）— Views 嵌入体验与链接体系重构

- ✅ **/views 链接体系改为 UUID 驱动**：workbooks 卡片直传视图 UUID（`?view=<uuid>` 单参数）；旧双参数/名称链接自动重写；`tableau-api.ts` 新增 `fetchViewDetail`（按 UUID 解析视图名 + 所属工作簿）；`view-store.ts` favorites/recents 记录新增 `workbookId/viewId`（新旧数据兼容）
- ✅ **嵌入层修正**：删除自定义加载遮罩（消除双层 loading）；错误改为顶部非遮挡横幅；Info 弹层显示视图完整 URL（一键复制）+ 手动 URL 兜底
- ✅ **Header 重构**：面包屑改为当前页面标题（修复 "Page not found"）；新增 `language-toggle.tsx`（当前仅 en-US）；Settings 静态语言下拉移除
- ✅ **Samples 项目限制**：`fetchWorkbooks` 追加 `filter=projectName:eq:Samples` → 列表仅返回 2 个工作簿
- ✅ 版本同步 0.2.1（四文件）

## ✅ v0.5.0（2026-09-18）— 团队身份进入 URL（`/t/{slug}/...`）

参照 pg-explorer 的团队 slug 路由：工作区页面全部挂到 `/t/{slug}` 下，跨团队管理页保持无 slug（对标对方的 `/admin/*`）。此前 slug 只在 store/localStorage 里，URL 无法表达团队，导致多团队共用同一路由、分享与多标签页失效。

- ✅ **解析层** `src/lib/team-context.ts`：`parseTeamSlugFromPath` / `resolveCurrentTeam` / `teamScopedPath` / `stripTeamPrefix` / `userDefaultTeam` / `activeTeamSlug()`（命令式）；纯函数为主，URL 优先、store 回退
- ✅ **React 读取入口** `src/hooks/use-current-team.ts`：`useCurrentTeam()` / `useTeamSlug()`（订阅 pathname + org store）
- ✅ **布局路由** `src/routes/t.$teamSlug.tsx`：slug 校验 + `activeTeamId` 单向同步（仅值变化时写盘）+ Team not found / No access 两类兜底页
- ✅ **页面迁移**：`t.$teamSlug.{index,favorites,recents,workbooks,views}`（内容不变，仅路由与链接前缀）
- ✅ **旧路径兼容桩**：`/`、`/favorites`、`/recents`、`/workbooks`、`/views`（search 透传）→ 重定向到团队作用域路径
- ✅ **侧边栏**（`app-sidebar.tsx`）：团队条目用路由模式 + `params` 填充（不再拼字符串）；管理条目无 slug；无团队时禁用
- ✅ **TeamSwitcher**：切团队 = 切 URL 前缀并保留同级子路径（`navigate({ href })`）；高亮由 URL 决定
- ✅ **view-store**：分区后缀改为 URL 优先 —— 修掉「slug→activeTeamId 有一帧延迟」与「多标签页无法并存两个团队」两个隐患
- ✅ **Header / UserMenu / ThumbnailCard**：标题解析跳过 `t/{slug}` 两段；切身份后落到合法团队；`linkParams` 透传 teamSlug
- ✅ **校验脚本** `scripts/check-team-routes.mjs`（`pnpm check:team-routes`）：Chrome CDP 直驱（含真实点击 TeamSwitcher / UserMenu），14/14 通过
- ✅ 验证：`pnpm build` ✅ / `pnpm typecheck` ✅ / `pnpm check:i18n` ✅ / `pnpm check:team-routes` ✅ 14/14 / `scripts/check-public-paths.sh` ✅
- ✅ 版本同步 0.5.0（package.json / APP_VERSION / PROGRESS.md / CHANGELOG.md）

## ✅ v0.4.2（2026-09-18）— Team slug 改为新建时手工输入（仅英文/数字/下划线）

- ✅ **slug 改为用户输入**：新建团队对话框新增 **Team slug** 输入框（必填）；`createTeam` 入参新增必填 `slug`，不再由团队名派生
- ✅ **字符集收紧为 `^[A-Za-z0-9_]+$`**：不允许中文/空格/连字符 —— slug 会进 URL、路由、配置键，非 ASCII 会被百分号转义成乱码（`试单` → `%E8%AF%95%E5%8D%95`）
- ✅ **新增校验/过滤工具**：`TEAM_SLUG_PATTERN`、`isValidTeamSlug()`、`sanitizeTeamSlug()`（输入实时过滤非法字符）、`teamSlugIssue()`（`empty` / `charset` / `taken`），表单与 store 共用同一口径
- ✅ **slug 创建后不可改**：`updateTeam` 不再重算 slug；编辑态输入框置灰只读并提示
- ✅ **种子 slug 改下划线形式**：`acme_hq` / `acme_analytics` / `acme_data_platform`；**不做自动迁移**（不改写存量 slug，避免静默改掉下游映射键）
- ✅ **移除** `slugify()` / `uniqueSlug()` / `nextTeamSlug()`（含下游合并注意项，已在 CHANGELOG 标为 Breaking）
- ✅ 验证：typecheck ✅ / build ✅ / check:i18n ✅（218 keys）；合法性 + 过滤 + 校验 + 端到端改名回归实测

### 背景（事故复盘）

下游应用把 `slug` 当作「团队 → 应用形态」的映射键，而模板里 `slug` 是**按名称派生、且改名会重算**的值，`slugify` 又把非 ASCII 全部抹成 `-`。结果：在团队页给团队改一次名，slug 就变成映射表里不存在的值，下游静默回落到默认团队 —— 表现为「某个团队的内容和默认团队一模一样」，无任何报错。修复方式：slug 与名称彻底解耦，改为创建时手工输入的 ASCII 标识（见上）。

## ✅ v0.4.1（2026-09-04）— 多团队次序/Default 标记 + 操作按钮全局统一

- ✅ **Team 次序 = 创建次序**：createTeam 追加队尾；新增 `sortTeamsById`（id 升序兜底旧数据）；TeamSwitcher 下拉不再重排、切换只改选中项
- ✅ **Default team 标记**：切换器头部星标 / 下拉 `★ Default` 徽章 / /teams 页行内徽章（与 Active 并存）
- ✅ **公共操作按钮** `components/action-bar.tsx`（ActionBar / ActionButtons，右对齐+窄屏堆叠）：users/teams 页头、新建/编辑/删除/成员管理全部复用
- ✅ 修复 CardHeader flex-col/flex-row 冲突导致按钮落左（窄视口）——显式行布局替代
- ✅ 验证：tsc ✅ / build ✅ / check:i18n ✅（212 keys）/ CDP 三档宽度几何断言 ✅；版本同步 0.4.1

## ✅ v0.4.0（2026-09-04）— 多团队 + 全局用户（公开框架线）

- ✅ **数据层** `src/stores/org-store.ts`（zustand 5 + persist）：User(全局) ⇄ TeamMember(岗位 team-admin/analyst/viewer + isDefault) ⇄ Team；默认团队自动维护、最后一名系统管理员/当前用户不可删除；种子 3 团队 + 6 用户 + 10 成员关系
- ✅ **左上角 Team 切换器**：切换当前用户所属团队；系统管理员可 Create team / Manage teams（新 `/teams` 管理页：团队增删改 + 成员对话框）
- ✅ **用户 > Team**：`/users` store 化升级（系统管理员/状态/所属团队徽章、增删改、用户↔多团队分配）；底部用户菜单支持演示性 Switch user
- ✅ **收藏/最近按团队隔离** `lib/view-store.ts`：key 带 activeTeamId + 旧数据自动迁移
- ✅ 版本同步 0.4.0（package.json / `config/app.ts` APP_VERSION / PROGRESS / CHANGELOG）
- ✅ 验证：`pnpm build` ✅ / `pnpm check:i18n` ✅ / 公开路径守卫 ✅ / 无头 Chrome 多页面渲染零 console error ✅

## ⏭️ 下一步（Next）

1. 等 typescript-eslint 支持 TS 7（上游 [#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940) 关闭）后**去掉 TS 6 别名线**：
   把 `typescript` 换回 `typescript@^7`，`tsc6` 与 `@typescript/native` 两套合一；在此之前别名结构不能删；
2. 多语言扩展（zh-CN / zh-TW / ja-JP）：新增 `src/i18n/locales/<lang>/common.json` + i18n 配置加资源；
3. 组件补充（如 data-table、form 等）、真实数据层（mock → API/DB）；
4. 其它列表页接入筛选栏公共件（`/teams`、Tableau 的 workbooks / views / favorites / recents）——
   控件与状态 hook 已就绪，页面只需写「筛什么、怎么匹配 + 第三种空态」。

## 🚧 阻塞点（Blockers）

- **npm 缓存损坏**（机器级，2026-10-01 复查仍存在）：`~/.npm` 含 root 属主文件导致 `EPERM ... _cacache`，绕行目录 `/tmp/npmcache` 也已损坏；
  **npm 命令（`npm view` / `npm audit` 等）一律不可用**。绕法：查版本用 `node` 直连 registry（`fetch("https://registry.npmmirror.com/<pkg>")`），
  pnpm 有独立 store（`.pnpm-store/` 在项目内）不受影响。永久修复：`sudo chown -R 502:20 ~/.npm`（需用户自己操作）。
- **`pnpm audit` 在 npmmirror 上不可用**：`ERR_PNPM_AUDIT_ENDPOINT_NOT_EXISTS`（镜像不实现 `/-/npm/v1/security/advisories/bulk`）。
  要做安全审计需临时指定官方源：`pnpm audit --registry=https://registry.npmjs.org`。**本项目的依赖漏洞状态因此尚未核验过**。
- **`pnpm dlx` 被沙箱拦截**：`EPERM mkdir ~/Library/Caches/pnpm/dlx`（缓存目录在工作区外）。
  需要试跑某个包的 CLI 时，改用「下 tarball 到工作区内临时目录 + 直接执行」（本次验证 TS 7.0.2 稳定版即用此法）。
- **corepack 装 packageManager 指定的版本要绕官方源**：`packageManager: pnpm@11.28.2` 加好后，
  corepack 默认去 `registry.npmjs.org` 下载，本机被 TLS 代理拦截（`ERR_TLS_CERT_ALTNAME_INVALID`，证书是 IP 自签）。
  绕法：`COREPACK_NPM_REGISTRY=https://registry.npmmirror.com pnpm --version`（装一次即入 `~/.cache/node/corepack`，之后正常使用）。
- **`pnpm check:permissions` 的「切到冻结用户」假通过（2026-10-01 记录 → v0.11.0 已修）**：失败的用例是
  「整列「Clear」→ viewer 只剩底座页面」，根因**不在应用**而在用例 —— 它 `switchUser('Carol White')`，
  而 Carol 的种子状态是 `status: 'disabled'`（**刻意保留，用于演示冻结用户**），
  `setCurrentUser` 按设计拒绝切换（`org-store.ts:524`），用例未察觉切换失败就继续断言，
  于是断言落在 Admin 身份上。**连带影响**：另两处同样切到 Carol 的用例
  （`check-permissions.mjs:491`「重置全部授权」、`:532`「补齐默认授权」）因此变成**假通过**。
  **修法（已实施）**：把这三处换成 acme_hq 里**活跃的** viewer（Bob Martin，`userId=3`），并让 `switchUser`
  在切换后核实身份真的变了（失败即抛错，不再静默用旧身份跑断言）。另有两点曾加剧它长期没被发现：**CI 不跑这套用例**，
  且 4 个 CDP 脚本硬编码 `/Applications/Google Chrome.app/...`（ubuntu runner 起不来）—— 这两点已在 2026-10-01 修掉
  （`resolveChrome()` + `ui-checks` job 已跑起来，才暴露出本条）。
- **typescript-eslint 不支持 TS 7**（上游 [#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940)，8.71.0 的 peer 仍是 `>=4.8.4 <6.1.0`）：
  **`pnpm lint` 已可用**（靠「TS 6 API 并行」别名结构，见 package.json），代价是**必须保留两条 TS 线**；
  在上游支持前，不要试图合并成单一 `typescript` 依赖。
- ~~沙箱权限~~（已解决）：当前会话工作区即项目目录，workspace-write 模式已覆盖全部写入。

## 日常开发命令

```bash
cd <仓库根目录>    # 也就是本文件所在目录（多台机器路径不同，故不写死）

pnpm dev          # 开发服务器（http://127.0.0.1:5174）
pnpm build        # 类型检查（tsc -b）+ 生产构建
pnpm check:i18n   # 校验语言词典 key 对齐（当前 en-US）
pnpm check:filters # 列表筛选栏（静态自检 + 7 项页面用例；需先 pnpm build）
pnpm typecheck    # 仅类型检查
pnpm lint         # ESLint（走 TS 6 API 别名线 `tsc6`，不是 `tsc`）

# 添加新组件（radix 库 + nova 预设；根 tsconfig.json 已有 @ 别名映射）
pnpm exec shadcn add -y <component-name>

# 升级 TS 7 原生编译器（开发版）：必须动 @typescript/native 这个别名，
# 不能写 pnpm add -D typescript@next —— 那会把 lint 用的 TS 6 API 别名线顶掉
pnpm add -D --save-exact "@typescript/native@npm:typescript@next"
./node_modules/.bin/tsc --version   # 确认版本，然后 pnpm typecheck
```

**工具链版本核对**（改动任一版本号时四处对齐）：`package.json` 的 `packageManager` ↔ `.github/workflows/ci.yml` 的 `version`；
`@types/node` 大版本 ↔ 本地/CI 的 Node 大版本（`.github/workflows/ci.yml` 的 `node-version`）。
