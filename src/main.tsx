// ⚠️ 必须是第一个 import：存储前缀迁移（shadcn-admin-cn: → tableau-embed-hub:）要在任何 store
// 模块被求值之前跑完 —— zustand persist 在模块加载时就 hydrate，晚一步读到的就是空数据。
// 该模块自身带副作用，理由与取舍见 src/lib/storage-migration.ts。ESM 依赖按声明顺序求值。
import '@/lib/storage-migration'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { createRouter, RouterProvider } from '@tanstack/react-router'

import { AppErrorBoundary, RouteErrorFallback } from '@/components/error-boundary'
import { PwaUpdateNotifier } from '@/components/pwa-update-notifier'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import '@/i18n'
import { applyStoredDensity } from '@/features/settings/density'
import { installGlobalErrorReporting } from '@/lib/error-reporting'
import { queryClient } from '@/lib/query-client'
import { routeTree } from './routeTree.gen'
import './index.css'

const router = createRouter({
  routeTree,
  /**
   * 子路由未单独配置 errorComponent 时的兜底：TanStack 默认会渲染内置错误页
   * （无 errorId、不上报）。换成项目自己的错误页，任何页面异常都可定位。
   * 根布局自身异常由 routes/__root.tsx 的 errorComponent 兜底。
   */
  defaultErrorComponent: RouteErrorFallback,
})

/** 生产构建默认启用 SW；开发期调试 PWA 时设 VITE_PWA_DEV=1（见 vite.config.ts）。 */
const PWA_ENABLED = import.meta.env.PROD || import.meta.env.VITE_PWA_DEV === '1'

/** DevTools 仅在开发构建懒加载（生产 bundle 不包含） */
const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((m) => ({
        default: m.ReactQueryDevtools,
      })),
    )
  : null

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

async function bootstrap() {
  // 默认纯前端模式：登录/用户/团队/部门数据全部走浏览器内 Mock API。
  // 用动态 import，避免 Mock 实现进入首屏静态 chunk；接入真实后端时设置 VITE_API_MODE=http。
  if (import.meta.env.VITE_API_MODE !== 'http') {
    const { installMockApi } = await import('@/lib/mock-api')
    installMockApi()
  }

  // 兜住不在 React 渲染路径上的异常（事件回调 / 异步 promise / 第三方脚本）
  installGlobalErrorReporting()
  applyStoredDensity()

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delayDuration={0}>
            <AppErrorBoundary>
              <RouterProvider router={router} />
            </AppErrorBoundary>
            <Toaster />
            {PWA_ENABLED && <PwaUpdateNotifier />}
          </TooltipProvider>
          {ReactQueryDevtools ? (
            <Suspense fallback={null}>
              <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
            </Suspense>
          ) : null}
        </ThemeProvider>
      </QueryClientProvider>
    </StrictMode>,
  )
}

void bootstrap()
