import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { KeyRound, LogIn } from 'lucide-react'

import { RouteErrorFallback } from '@/components/error-boundary'
import { GuardCard } from '@/components/route-guard'
import { Button } from '@/components/ui/button'

/**
 * 错误页补齐（底座给的新页面示例）：
 *
 * - **401**（`UnauthorizedPage`）：会话失效 / 未授权 —— 唯一出口是「回到登录」。
 *   与 403（`RouteForbidden`，已登录但角色无权）刻意区分：403 是「你在这套系统里，但这页不给你」，
 *   401 是「我们不知道你是谁」。混用会让用户反复刷新而不是重新登录。
 * - **500**（`ServerErrorPage`）：**直接复用**现有带 errorId 的错误页（`RouteErrorFallback`），
 *   不另写一套视觉 —— 运维只认「错误号」这一个值，两套页面会让用户报错时不知道该抄哪个。
 *
 * 这两个页面都是**登录前可用**的（bare 布局 + __root 放行），因为 401 恰恰发生在「没有有效会话」时。
 */

/** 401：会话失效，回到登录 */
export function UnauthorizedPage() {
  const { t } = useTranslation()

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col p-4 md:p-8">
      <div className="flex flex-1 items-center justify-center" data-error-page="401">
        <GuardCard
          icon={<KeyRound className="size-6" />}
          title={t('errors.unauthorizedTitle')}
          description={t('errors.unauthorizedDescription')}
        >
          <Button asChild>
            <Link to="/login" search={{ redirect: undefined }}>
              <LogIn className="size-4" />
              {t('errors.signInAgain')}
            </Link>
          </Button>
        </GuardCard>
      </div>
    </div>
  )
}

/**
 * 500：服务端/渲染异常。复用现有错误页（含 errorId 上报、复制、重试、回首页）。
 *
 * 说明：正常使用时 500 由路由错误边界与全局边界自动呈现；本组件只负责让你能**直达**这一页
 *（`/500`），便于 fork 后对照样式，或在后端返回 5xx 时手动引导用户过来。
 */
export function ServerErrorPage() {
  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col p-4 md:p-8" data-error-page="500">
      <RouteErrorFallback
        error={new Error('500: internal server error (standalone page)')}
        reset={() => window.location.reload()}
      />
    </div>
  )
}
