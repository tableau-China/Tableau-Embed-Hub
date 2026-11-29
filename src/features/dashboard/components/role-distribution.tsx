import { cn } from '@/lib/utils'
import type { TeamRole } from '@/stores/org-store'

import { ROLE_VISUAL } from './role-visuals'

/**
 * 岗位分布环图（首页「团队概览」卡内使用）。
 *
 * 为什么手写 SVG：这里只有 3 个互斥分类、总量是团队人数，用图表库不划算 ——
 * 环图 = 3 个 `circle` + `stroke-dasharray`，配色走主题变量（`stroke-primary/…`），
 * 深色模式自动跟随，不需要像 canvas 图表那样重建。
 *
 * 可访问性：环图本身 `aria-hidden`，右侧图例已经用文字给出「岗位 / 人数 / 占比」。
 */

export interface RoleSlice {
  role: TeamRole
  label: string
  count: number
}

export interface RoleDistributionProps {
  counts: readonly RoleSlice[]
  /** 团队总人数（环心数字） */
  total: number
  /** 环心数字下方的单位文案，如「成员」 */
  centerLabel: string
}

const SIZE = 128
const STROKE = 12
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function RoleDistribution({ counts, total, centerLabel }: RoleDistributionProps) {
  const nonZero = counts.filter((slice) => slice.count > 0)
  // 多段之间留一点缝，看出是三个分类而不是一个圆环；只有一段时不留缝
  const gap = nonZero.length > 1 ? 4 : 0

  // 每段的起点 = 前面所有段的长度之和；用 map + slice/reduce 而不是累加游标，
  // 避免渲染期出现可变变量（react-hooks/immutability 会拦）。
  const arcs = nonZero.map((slice, index) => {
    const lengthOf = (count: number) =>
      total > 0 ? (count / total) * CIRCUMFERENCE : 0
    const offset = nonZero
      .slice(0, index)
      .reduce((sum, previous) => sum + lengthOf(previous.count), 0)
    return {
      ...slice,
      dash: Math.max(lengthOf(slice.count) - gap, 1),
      offset,
    }
  })

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="relative size-32 shrink-0 self-center sm:self-auto">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="size-full -rotate-90"
          aria-hidden
          focusable="false"
        >
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            className="stroke-muted"
          />
          {arcs.map((arc) => (
            <circle
              key={arc.role}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              strokeWidth={STROKE}
              strokeDasharray={`${arc.dash} ${CIRCUMFERENCE}`}
              strokeDashoffset={-arc.offset}
              className={ROLE_VISUAL[arc.role].stroke}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl leading-none font-semibold tabular-nums">{total}</span>
          <span className="text-muted-foreground mt-1 text-[10px]">{centerLabel}</span>
        </div>
      </div>

      <ul className="flex min-w-0 flex-1 flex-col gap-2.5">
        {counts.map((slice) => {
          const pct = total > 0 ? Math.round((slice.count / total) * 100) : 0
          return (
            <li
              key={slice.role}
              data-dashboard-role={slice.role}
              className="flex items-center gap-2"
            >
              <span
                aria-hidden
                className={cn('size-2 shrink-0 rounded-full', ROLE_VISUAL[slice.role].dot)}
              />
              <span className="min-w-0 flex-1 truncate text-sm">{slice.label}</span>
              <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                {slice.count} · {pct}%
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
