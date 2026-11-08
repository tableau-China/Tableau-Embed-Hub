import { createFileRoute } from '@tanstack/react-router'

import { SmsLoginPage } from '@/features/auth-phone/sms-login-page'

/**
 * 短信验证码页 `/sms-login`（登录前页面，裸布局，独立顶层路径）。
 *
 * search 契约：`?phone=<号码>&purpose=login|reset`。
 *   - `phone`：`/phone-login` 规范化后的 E.164 风格号码（仅用于展示 / 传给后续步骤）；
 *   - `purpose`：`login`（手机号登录流，默认）或 `reset`（忘记密码流，验证后转去改口令）。
 *
 * 同 `/phone-login`：bare 布局 + root beforeLoad 放行 + 路由目录白名单登记。
 */
interface SmsLoginSearch {
  phone?: string
  purpose?: 'login' | 'reset'
}

export const Route = createFileRoute('/sms-login')({
  staticData: { layout: 'bare' },
  validateSearch: (search: Record<string, unknown>): SmsLoginSearch => {
    const phone = typeof search.phone === 'string' ? search.phone.slice(0, 20) : undefined
    const purpose = search.purpose === 'reset' ? 'reset' : search.purpose === 'login' ? 'login' : undefined
    return { phone, purpose }
  },
  component: SmsLoginPage,
})
