import { createFileRoute } from '@tanstack/react-router'

import { ForgotPasswordPage } from '@/features/auth-phone/forgot-password-page'

/**
 * 忘记密码页 `/forgot-password`（登录前页面，裸布局，独立顶层路径）。
 *
 * search 契约：`?phone=<号码>&step=phone|code|reset`。用于从 `/sms-login?purpose=reset`
 * 深链进来时直接落到「设置新口令」那一步；不带 search 时从第一步「手机号」开始。
 */
interface ForgotPasswordSearch {
  phone?: string
  step?: 'phone' | 'code' | 'reset'
}

const STEPS = ['phone', 'code', 'reset'] as const

export const Route = createFileRoute('/forgot-password')({
  staticData: { layout: 'bare' },
  validateSearch: (search: Record<string, unknown>): ForgotPasswordSearch => {
    const phone = typeof search.phone === 'string' ? search.phone.slice(0, 20) : undefined
    const step = STEPS.find((s) => s === search.step)
    return { phone, step }
  },
  component: ForgotPasswordPage,
})
