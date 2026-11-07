import { useConfigStore } from '@/stores/config-store'
import { resolveHeroImageUrl } from '@/lib/login'

import { LOGIN_TEMPLATE_COMPONENTS } from './templates/registry'

/**
 * 登录页 `/login`（跨出 App shell 的**裸布局**页面，见 routes/__login 的 staticData）。
 *
 * 职责只有三件：读登录配置 → 取对应样式模板 → 把本地化好的输入交给模板。
 * 布局全在 `templates/` 里，这里不写版面。
 *
 * `/login` 可直达、可预览。其它页面要先有本标签页的会话（见 routes/__root.tsx）。
 */
export function LoginPage() {
  const config = useConfigStore((s) => s.login)
  const Template = LOGIN_TEMPLATE_COMPONENTS[config.template]

  return (
    <div data-login-page data-login-template={config.template}>
      <Template config={config} heroImageUrl={resolveHeroImageUrl(config)} />
    </div>
  )
}
