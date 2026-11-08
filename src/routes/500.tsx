import { createFileRoute } from '@tanstack/react-router'

import { ServerErrorPage } from '@/features/errors/error-pages'

/**
 * 500 错误页：沿用现有「带 errorId 的错误页」（见 src/components/error-boundary.tsx）。
 *
 * bare 布局：后端 5xx / 渲染异常时不保证侧边栏与顶栏本身是好的，
 * 错误页必须能独立成页（与全局错误边界同一种「整页兜底」形态）。
 */
export const Route = createFileRoute('/500')({
  staticData: { layout: 'bare' },
  component: ServerErrorPage,
})
