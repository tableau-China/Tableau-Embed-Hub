import { createRootRoute, Outlet, useLocation, useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'
import { Loader2, RefreshCw, ServerOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AppSidebar } from '@/components/app-sidebar'
import { CommandPalette } from '@/components/command-palette'
import { RouteErrorFallback } from '@/components/error-boundary'
import { Header } from '@/components/header'
import { GlobalRouteGate } from '@/components/route-guard'
import { Button } from '@/components/ui/button'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { useOrgStore } from '@/stores/org-store'

/**
 * 路由级版面开关：某条路由要**跳出 App shell** 时，在自己的路由选项里声明
 * `staticData: { layout: 'bare' }`（登录页 `/login` 是第一个使用者）。
 *
 * 为什么用 staticData 而不是在 root 里判路径：版面归属是**路由自己的元信息** ——
 * 新增一个登录前页面时，改动只发生在那个路由文件里，root 不需要认识任何一条具体路径。
 *
 * 裸布局 = 既没有侧边栏/头部，也**不经过 GlobalRouteGate 的权限门禁** ——
 * 登录页必须在「还没有身份」的状态下可用，这是它存在的意义。
 */
declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    layout?: 'shell' | 'bare'
    /** 默认显示 Header；沉浸页（如视图页）可隐藏，让页面自己的顶栏占满顶部 */
    header?: 'visible' | 'hidden'
  }
}

export const Route = createRootRoute({
  component: RootComponent,
  /** 根布局渲染异常兜底：展示带 errorId 的错误页而不是白屏（外层还有 AppErrorBoundary） */
  errorComponent: RouteErrorFallback,
})

function RootComponent() {
  const bare = useRouterState({
    select: (s) => s.matches.some((m) => m.staticData?.layout === 'bare'),
  })
  const headerHidden = useRouterState({
    select: (s) => s.matches.some((m) => m.staticData?.header === 'hidden'),
  })
  const authStatus = useOrgStore((s) => s.authStatus)
  const bootstrap = useOrgStore((s) => s.bootstrap)

  // 启动时只拉一次会话；StrictMode 的二次 effect 由 store 内部的 loading 守卫吸收
  useEffect(() => {
    void bootstrap()
  }, [bootstrap])

  if (bare) {
    return (
      <div className="min-h-svh">
        <Outlet />
      </div>
    )
  }

  if (authStatus === 'unknown' || authStatus === 'loading') {
    return <AuthLoadingScreen />
  }

  if (authStatus === 'guest') {
    return <RedirectToLogin />
  }

  if (authStatus === 'error') {
    return <AuthErrorScreen />
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      {/* SidebarInset 加 min-w-0：它是 flex 子项，默认 min-width:auto = 「内容的最小宽度」，
          于是一个宽表格（TableHead/TableCell 默认 whitespace-nowrap）就能把它顶得比可用空间还宽
          —— 表现为整页底部横向滚动条、且各页面宽度不一。加上它之后过宽内容被限制在**卡片内部**
          滚动（Table 自带 overflow-x-auto），页面宽度在所有页面上保持一致。
          页面级宽度约定见 components/page-container.tsx。 */}
      <SidebarInset className="min-w-0">
        {!headerHidden && <Header />}
        {/* min-w-0 是必须的：<main> 是 flex 子项，默认 min-width:auto 会取「内容的最小宽度」，
            于是一个宽表格（TableHead/TableCell 默认 whitespace-nowrap）就能把整页撑得比视口还宽
            —— 表现为底部横向滚动条、且各页面宽度不一。加上它以后，过宽的内容被限制在**卡片内部**
            滚动（Table 自带 overflow-x-auto），页面宽度在所有页面上保持一致。
            页面级宽度约定见 components/page-container.tsx。 */}
        <main className="flex min-w-0 flex-1 flex-col gap-4 p-2 md:gap-8 md:p-4">
          {/* 跨团队页面（/users、/teams、/permissions、/profile、/config/smtp、/help）的准入在此统一兜住；
              团队作用域页面（/t/{slug}/...）的准入在 routes/t.$teamSlug.tsx：
              那里必须先判「团队是否存在 / 是否成员」，否则会把「不是成员」显示成「无权限」 */}
          <GlobalRouteGate>
            <Outlet />
          </GlobalRouteGate>
        </main>
      </SidebarInset>
      <CommandPalette />
    </SidebarProvider>
  )
}


/** 会话检查期间的整页加载态（不渲染 shell，避免先闪一下空侧边栏）。 */
function AuthLoadingScreen() {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3 bg-background">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
      <p className="text-sm text-muted-foreground">{t('listState.loading')}</p>
    </div>
  )
}

/** 未登录：记住当前地址，跳到登录页。 */
function RedirectToLogin() {
  const location = useLocation()

  useEffect(() => {
    const next = `${location.pathname}${location.searchStr}`
    const redirect = next.startsWith('/login') ? '' : next
    // 用 location.replace 而不是 router.navigate：未登录时强制一次整页跳转，
    // 确保 redirect 查询参数一定进入登录页（HMR / 路由初始匹配期间也不会丢）。
    window.location.replace(
      redirect === '' ? '/login' : `/login?redirect=${encodeURIComponent(redirect)}`,
    )
  }, [location.pathname, location.searchStr])

  return <AuthLoadingScreen />
}

/** 后端不可达：不要伪装成“未登录”，否则用户会以为是自己口令错了。 */
function AuthErrorScreen() {
  const { t } = useTranslation()
  const error = useOrgStore((s) => s.error)
  const bootstrap = useOrgStore((s) => s.bootstrap)

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3 bg-background px-6 text-center">
      <ServerOff className="size-7 text-destructive" />
      <div className="space-y-1">
        <p className="font-medium">{t('listState.error')}</p>
        <p className="max-w-md text-sm text-muted-foreground">
          {error ?? '无法连接后端服务，请确认 server/ 已启动。'}
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={() => void bootstrap()}>
        <RefreshCw className="size-4" />
        {t('listState.retry')}
      </Button>
    </div>
  )
}
