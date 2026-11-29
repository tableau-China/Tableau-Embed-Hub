import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

/**
 * 首页指标卡（dashboard-private，不登记为公共件）。
 *
 * 定位：**一个数字 + 一句解释 + 一条微型可视化**。
 *   - 数字来自页面已有的真实数据（org-store / 权限目录），组件本身不取数，
 *     这样首页可以按角色/团队收窄指标而不改组件；
 *   - `children` 是可选的「可视化槽」——首页塞占比条，别的页面也可以塞 sparkline；
 *   - 不引图表库：占位的 `MetricBar` 只用 div + 宽度百分比，浅色/深色自动跟随主题。
 */

/** 指标卡语义色：中性 / 正常 / 需要处理（只影响图标底色，数字始终用前景色） */
export type MetricTone = 'neutral' | 'success' | 'warning'

const ICON_TONE: Record<MetricTone, string> = {
  neutral: 'bg-muted text-muted-foreground',
  success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
}

export interface MetricCardProps {
  /** 稳定 id，落成 `data-dashboard-metric`，方便按指标写检查/截图 */
  id: string
  icon: LucideIcon
  label: string
  value: number | string
  /** 单位（人 / 个 / 项 …）；纯数字指标可不传 */
  unit?: string
  /** 第二行解释：通常写「分子 / 分母」或分布摘要 */
  hint: string
  tone?: MetricTone
  /** 可视化槽（如占比条） */
  children?: ReactNode
}

export function MetricCard({
  id,
  icon: Icon,
  label,
  value,
  unit,
  hint,
  tone = 'neutral',
  children,
}: MetricCardProps) {
  return (
    <Card data-dashboard-metric={id}>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <span className="text-muted-foreground text-xs font-medium">{label}</span>
          <span
            className={cn(
              'flex size-7 shrink-0 items-center justify-center rounded-md',
              ICON_TONE[tone],
            )}
          >
            <Icon className="size-3.5" aria-hidden />
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl leading-none font-semibold tracking-tight tabular-nums">
              {value}
            </span>
            {unit && <span className="text-muted-foreground text-xs">{unit}</span>}
          </div>

          {children}

          {/* 两行截断 + title：指标卡高度一致，长摘要不把卡片撑开 */}
          <p className="text-muted-foreground line-clamp-2 text-xs" title={hint}>
            {hint}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

export interface MetricBarSegment {
  key: string
  count: number
  /** 背景色 class（如 `bg-primary/55`） */
  className: string
}

/**
 * 占比条：把若干分段按 count 分配宽度（flex-grow），没有分段时只留灰色轨道。
 *
 * 纯装饰：同一份数字已经在卡片的 hint 与图例里用文字说明了，所以对读屏隐藏，
 * 避免「数字被念两遍」。
 */
export function MetricBar({
  total,
  segments,
}: {
  /** 分母；为 0 时只画灰色轨道 */
  total: number
  segments: readonly MetricBarSegment[]
}) {
  const visible = total > 0 ? segments.filter((s) => s.count > 0) : []

  return (
    <div
      aria-hidden
      className="bg-muted flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full"
    >
      {visible.map((segment) => (
        <span
          key={segment.key}
          className={cn('h-full basis-0 rounded-full', segment.className)}
          style={{ flexGrow: segment.count, minWidth: 3 }}
        />
      ))}
    </div>
  )
}
