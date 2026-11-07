import { TABLEAU_ROUTES } from './tableau/catalog.ts'

/**
 * 可选功能的唯一数据接线点（不要在这里 import React）。
 *
 * 权限目录、路由校验脚本都从这里拿「功能贡献的页面」。
 * 壳自己的页面（仪表盘、用户、团队、权限、配置、帮助）不经过这里。
 *
 * ## 去掉 Tableau
 *
 * 1. 删掉目录 `src/features/tableau/`。
 * 2. 删掉这些路由文件（文件路由必须和目录一起走，否则会去 import 已经不存在的页面）：
 *    - `src/routes/t.$teamSlug.favorites.tsx`
 *    - `src/routes/t.$teamSlug.recents.tsx`
 *    - `src/routes/t.$teamSlug.workbooks.tsx`
 *    - `src/routes/t.$teamSlug.views.tsx`
 *    - `src/routes/t.$teamSlug.tableau.users.tsx`
 *    - `src/routes/t.$teamSlug.tableau.schedules.tsx`
 *    - `src/routes/favorites.tsx`、`recents.tsx`、`workbooks.tsx`、`views.tsx`（旧路径重定向）
 * 3. 把下面的 `FEATURE_ROUTES` 改成 `[] as const`，并删掉本文件顶部的 import。
 * 4. 打开 `src/features/registry-ui.tsx`，让 `FeatureExtras` 返回 `null`，删掉 Tableau 图标的展开。
 * 5. 打开 `vite.config.ts`，去掉 `tableauDevProxy`。
 * 6. 从 `scripts/check-route-catalog.mjs` 的白名单里去掉那四条旧路径重定向。
 */
export const FEATURE_ROUTES = TABLEAU_ROUTES
