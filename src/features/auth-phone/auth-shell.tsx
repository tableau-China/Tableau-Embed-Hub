import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'

import { BrandMark } from '@/features/login/brand-mark'
import { cn } from '@/lib/utils'

/**
 * 国内账号流三页（手机号登录 / 短信验证码 / 忘记密码）共用的**裸布局外壳**。
 *
 * 与 `features/login/templates/centered-card.tsx` 同一套「纸上语言」：米色纸面、
 * 居中窄栏、品牌标识 + 标题 + 一条向右渐隐的发丝线。差异只是这里多一个「返回」链，
 * 因为三页是登录前的分支流程，用户要能一键退回 `/login`。
 *
 * 注意：**不用 `<header>` 语义标签** —— 与登录页同一约束（check:login 靠「/login 无 header」
 * 判断裸布局），保持全站登录前页面口径一致。
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  backTo = '/login',
  backLabel,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  backTo?: string
  backLabel?: string
}) {
  return (
    <div className="bg-muted/30 flex min-h-svh items-center justify-center p-4 sm:p-6">
      <div data-auth-phone-shell className={cn('w-full max-w-[380px]')}>
        <div className="mb-6 grid gap-2">
          <BrandMark className="mb-1" />
          <h1 className="flex items-center gap-3">
            <span className="text-[19px] leading-none tracking-[0.14em] sm:text-[21px]">{title}</span>
            <span aria-hidden="true" className="from-login-line-strong h-px flex-1 bg-gradient-to-r to-transparent" />
          </h1>
          {subtitle && (
            <p className="text-muted-foreground font-mono text-[10.5px] leading-relaxed tracking-[0.04em]">
              {subtitle}
            </p>
          )}
        </div>

        {children}

        <div className="mt-6 flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.06em]">
          <Link
            to={backTo}
            data-auth-phone-back
            className="text-muted-foreground hover:text-login-accent underline-offset-4 hover:underline"
          >
            ← {backLabel}
          </Link>
          {footer}
        </div>
      </div>
    </div>
  )
}
