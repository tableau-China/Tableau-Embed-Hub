# 用户 ↔ Tableau Server 用户绑定（按登录人隔离权限）

> 目标：把「本应用的用户」与「Tableau Server / Cloud 站点的用户」一一绑定，
> 让每个人登录后看到的 Tableau 工作簿、视图与嵌入内容，由 **Tableau 自己按该用户的站点权限**决定。

## 铁律（先读这三条）

1. **权限判定在 Tableau，不在本应用**：绑定只是把 JWT 的 `sub` 换成该用户的 Tableau 登录名；
   工作簿/视图的可见性、行级安全（RLS）、项目权限全部由 Tableau Server / Cloud 按这个 `sub` 执行。
   本应用侧的 `VITE_TABLEAU_PROJECT` 只是浏览过滤，**不是安全边界**。
2. **纯前端模式（默认 `VITE_API_MODE=mock`）不是密码学安全边界**：Connected App 的 `secretValue`
   随 JS bundle 发出，懂行的人可以自行签发任意 `sub` 的 JWT。要真正防止越权扮演，
   **必须启用可选后端 `VITE_API_MODE=http`** —— 由服务端 `POST /api/tableau/token` 从 HttpOnly 会话
   与 `core.users.tableau_username` 推导 `sub`，前端只能申请 scope，不能指定扮演谁。
3. **一个 Tableau 用户只能绑定一个应用用户**：数据库与 Mock API 都做大小写不敏感唯一约束；
   未绑定的用户回退到 `VITE_TABLEAU_EMBED_USER`（服务端模式下回退 `TABLEAU_EMBED_USER`），
   所以老配置与开箱演示的行为完全不变。

## 端到端链路

```
用户点击「绑定 Tableau 用户」（/users，仅系统管理员）
  → PATCH /api/users/:id { tableauUsername: "alice@example.com" }
  → core.users.tableau_username（或 Mock API 的 localStorage）
  ↓
该用户登录 / 切换身份
  → org-store 加载快照，currentUserId + tableauUsername 进入内存
  → 当前 Tableau 身份 = tableauUsername || VITE_TABLEAU_EMBED_USER
  ↓
签发 JWT（sub = 当前身份）→ POST /auth/signin 换 REST access token → 工作簿 / 视图 / 预览图
嵌入 iframe（TableauViz token 属性）同样用这张 JWT
  ↓
Tableau Server 按 sub 对应的站点角色 / 权限返回内容
```

| 环节 | 文件 | 说明 |
| --- | --- | --- |
| 数据模型 | `examples/server/db/migrations/003_tableau_user_binding.sql` | `core.users.tableau_username`，大小写不敏感部分唯一索引 |
| 身份解析 | `src/features/tableau/lib/tableau-subject.ts` | `resolveTableauSubject` / `getTableauSubject` / `useTableauSubject` / `tableauQueryKey` |
| 签发 | `src/features/tableau/lib/tableau-jwt.ts` | mock 模式本地签发；http 模式调用 `POST /api/tableau/token` |
| 服务端签发 | `examples/server/src/routes/tableau-token.ts` | 会话推导 `sub`，凭据只从 `TABLEAU_*` 环境变量读 |
| REST 认证 | `src/features/tableau/lib/tableau-rest.ts` | 认证 Query 键带 `sub`；401 失效只清该身份的令牌 |
| 缓存隔离 | 各 `queryOptions` + `TableauEmbed` | 所有 Tableau Query 键带 `sub`；身份切换时卸载旧 iframe、清空 Query 缓存 |
| 管理界面 | `src/components/org/tableau-binding-dialog.tsx` | 从站点用户下拉选择或手动输入；可解除绑定 |
| 自检 | `/help` 环境检查卡 | 显示「当前 Tableau 身份」及来源（已绑定 / 默认） |

## 管理操作

1. 用系统管理员登录 → `/users` → 新增「Tableau 用户」列，行末「绑定 Tableau 用户」按钮（Link2 图标）。
2. 弹窗两种录入方式：
   - **从站点用户选择**：调用 `GET /sites/{id}/users`，带登录名、展示名与站点角色，需要操作者是 Tableau 站点管理员；
   - **手动输入登录名**：站点用户列表不可用、或要绑定未在列表里的账号时使用（支持邮箱、纯用户名、`DOMAIN\user`）。
3. 点「解除绑定」或选「解除绑定」后保存，`tableau_username` 置 NULL → 回退默认嵌入用户。
4. 若改的是**当前登录人自己**的绑定，保存后立刻清空 Query 缓存，`TableauEmbed` 用新 `sub` 重签并重建 iframe。

## 服务端模式配置（推荐生产使用）

`VITE_API_MODE=http` 时，前端不再持有 Tableau Connected App 密钥，也不再决定 `sub`：

```bash
# 前端 .env
VITE_API_MODE=http
VITE_TABLEAU_SERVER_URL=https://your.tableau.server
VITE_TABLEAU_SITE_CONTENT_URL=your_site_content_url

# examples/server/.env（只存于后端，不进 bundle）
TABLEAU_CLIENT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
TABLEAU_SECRET_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
TABLEAU_SECRET_VALUE=base64-encoded-secret-value
# 未绑定用户的兜底身份；留空则未绑定用户在 /help 自检里显示失败
TABLEAU_EMBED_USER=embed-user@example.com
```

`POST /api/tableau/token` 的请求体只允许 `scopes`（白名单）与 `ttlSeconds`（60–600 秒）；
`sub` 一律由服务端从会话推导，请求体里传 `sub` 会被 zod 丢弃（不会生效）。

## 与站点用户/计划页的关系

`/t/{slug}/tableau/users`（改站点角色）与 `/t/{slug}/tableau/schedules` 同样使用当前登录人的
Tableau 身份申请对应能力域令牌：

- 绑定的是 Tableau 站点管理员 → 两页正常可用；
- 绑定的是 Creator / Explorer / Viewer → 相关 REST 请求会被 Tableau 拒绝，页面显示明确错误，
  这正是「按对应权限查看」的预期表现；
- 需要给应用用户绑定 Tableau 账号时，操作者本人须是 Tableau 站点管理员（否则站点用户列表读不到，
  但仍可用「手动输入登录名」）。

## 排查表

| 现象 | 原因与处理 |
| --- | --- |
| 绑定后工作簿列表变少 / 空白 | 该 Tableau 用户权限不足，或不在 `VITE_TABLEAU_PROJECT` 过滤的项目内；先去 Tableau 后台核对站点角色与项目权限 |
| 嵌入视图报权限错误 | JWT `sub` 对应的 Tableau 用户无该视图权限；检查 `/help` 的「当前 Tableau 身份」 |
| 弹窗里站点用户列表加载失败 | 当前操作者不是 Tableau 站点管理员，或 REST 代理未配；切到「手动输入登录名」 |
| 保存时提示「已绑定到其它账号」 | 一个 Tableau 用户只能绑一个应用用户；先解绑原账号 |
| 切换身份后还看到上一个人的数据 | 刷新页面；若仍复现，检查是否同时在多个标签页持有旧会话 |
| 服务端模式报 `tableau_not_configured` | `examples/server/.env` 缺 `TABLEAU_CLIENT_ID` / `TABLEAU_SECRET_ID` / `TABLEAU_SECRET_VALUE` |
