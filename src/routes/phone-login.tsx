import { createFileRoute } from '@tanstack/react-router'

import { PhoneLoginPage } from '@/features/auth-phone/phone-login-page'

/**
 * 手机号登录页 `/phone-login`（登录前页面，裸布局）。
 *
 * 与 `/login` 同为「没有身份时就要能用」的页面：
 *   - `staticData.layout = 'bare'` 让 root 不套 App shell；
 *   - 需要在 `src/routes/__root.tsx` 的 `beforeLoad` 里放行（那边目前只放行 `/login`）；
 *   - 需在 `scripts/check-route-catalog.mjs` 的白名单登记为「登录前页面」。
 *
 * 之所以用**独立顶层路径**而非 `/login/phone` 子路由：`routes/login.tsx` 是 **leaf 路由**
 * （用 createFileRoute 声明 `/login` 后直接挂 `component: LoginPage`，没有 `<Outlet/>`）。若新增
 * `login.phone.tsx`，TanStack 会把 login 当作父布局，从而要求它渲染 `<Outlet/>` —— 这会
 * 破坏现有 `/login` 的渲染方式。独立路径可零改动复用现有登录体系。
 */
export const Route = createFileRoute('/phone-login')({
  staticData: { layout: 'bare' },
  component: PhoneLoginPage,
})
