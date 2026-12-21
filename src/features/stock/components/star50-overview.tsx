import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Landmark } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  formatStar50Price,
  formatStar50SignedPrice,
  formatStar50Wan,
  formatStar50Yi,
  type Star50Index,
  type Star50IndexBar,
  type Star50Mover,
  type Star50Summary,
} from '@/features/stock/lib/star50-api'
import { formatStockPercent, stockTrendClass } from '@/features/stock/lib/stock-api'
import { cn } from '@/lib/utils'

/**
 * 科创50 收盘页头部的三张摘要卡（纯展示，数据来自页面的一次性查询）：
 *
 *   1. 指数卡：最近交易日收盘、涨跌、昨收/今开/高/低 + 近 30 个交易日 SVG 走势
 *   2. 涨跌分布：上涨 / 平盘 / 下跌家数的比例条 + 权重加权涨跌
 *   3. 成交与焦点：合计成交额、成交量、领涨 / 领跌
 *
 * 不引入图表库：迷你走势图是原生 SVG polyline（与首页的 SVG 环图同一思路）。
 * 指数日线（`index`）可能为空 —— 接口失败时只影响指数卡，成份股表照常显示。
 */

export interface Star50OverviewProps {
  summary: Star50Summary
  index: Star50Index | null
}

export function Star50Overview({ summary, index }: Star50OverviewProps) {
  const { t } = useTranslation()

  const bars = index?.bars ?? []
  const first = bars[0]
  const last = bars[bars.length - 1]
  const periodChangePct =
    first && last && first.close > 0 ? ((last.close - first.close) / first.close) * 100 : null
  // 指数日线只给 OHLCV：涨跌额 / 涨跌幅 / 昨收都相对前一根日线收盘价
  const previous = bars[bars.length - 2]
  const indexChange = last && previous ? last.close - previous.close : null
  const indexChangePct =
    last && previous && previous.close > 0
      ? ((last.close - previous.close) / previous.close) * 100
      : null
  const prevClose = previous?.close ?? null

  return (
    <section
      aria-label={t('star50.overviewAria')}
      className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
      data-star50-overview
    >
      {/* ① 指数收盘 + 30 日走势 */}
      <Card className="md:col-span-2" data-star50-card="index">
        <CardContent className="flex flex-1 flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
              <Landmark className="size-3.5" aria-hidden />
              {t('star50.indexLabel')}
            </span>
          </div>

          <div className="flex flex-1 flex-wrap items-end justify-between gap-x-5 gap-y-2">
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="text-3xl leading-none font-semibold tracking-tight tabular-nums">
                {formatStar50Price(last?.close ?? null)}
              </span>
              {last && previous ? (
                <span
                  className={cn(
                    'flex items-baseline gap-2 text-sm font-medium tabular-nums',
                    stockTrendClass(indexChangePct),
                  )}
                >
                  <span>{formatStar50SignedPrice(indexChange)}</span>
                  <span>{formatStockPercent(indexChangePct)}</span>
                </span>
              ) : (
                <span className="text-muted-foreground text-xs">
                  {t('star50.indexUnavailable')}
                </span>
              )}
            </div>

            {bars.length > 1 && (
              <figure className="flex min-w-0 flex-col items-end gap-1">
                <Star50Sparkline
                  bars={bars}
                  ariaLabel={t('star50.sparklineAria', { days: bars.length })}
                />
                <figcaption className="text-muted-foreground text-[11px] tabular-nums">
                  {t('star50.sparklineCaption', {
                    days: bars.length,
                    change: formatStockPercent(periodChangePct),
                  })}
                </figcaption>
              </figure>
            )}
          </div>

          {last && previous && (
            <dl className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums">
              <IndexStat label={t('star50.prevClose')} value={formatStar50Price(prevClose)} />
              <IndexStat label={t('star50.open')} value={formatStar50Price(last.open)} />
              <IndexStat label={t('star50.high')} value={formatStar50Price(last.high)} />
              <IndexStat label={t('star50.low')} value={formatStar50Price(last.low)} />
            </dl>
          )}
        </CardContent>
      </Card>

      {/* ② 涨跌家数分布 */}
      <Card data-star50-card="breadth">
        <CardContent className="flex flex-1 flex-col gap-3">
          <span className="text-muted-foreground text-xs font-medium">
            {t('star50.breadthTitle')}
          </span>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-3xl leading-none font-semibold tracking-tight text-red-600 tabular-nums dark:text-red-400">
              {summary.up}
            </span>
            <span className="text-muted-foreground text-xs">{t('star50.breadthUp')}</span>
            <span className="text-muted-foreground/40 mx-1 text-lg leading-none">/</span>
            <span className="text-3xl leading-none font-semibold tracking-tight text-emerald-600 tabular-nums dark:text-emerald-400">
              {summary.down}
            </span>
            <span className="text-muted-foreground text-xs">{t('star50.breadthDown')}</span>
          </div>

          {/* 纯装饰：同一组数字在上下方都有文字（对读屏隐藏，避免重复朗读） */}
          <div aria-hidden className="bg-muted flex h-2 w-full gap-0.5 overflow-hidden rounded-full">
            {summary.up > 0 && (
              <span
                className="h-full basis-0 rounded-full bg-red-600/80 dark:bg-red-500/80"
                style={{ flexGrow: summary.up, minWidth: 4 }}
              />
            )}
            {summary.flat > 0 && (
              <span
                className="bg-muted-foreground/30 h-full basis-0 rounded-full"
                style={{ flexGrow: summary.flat, minWidth: 4 }}
              />
            )}
            {summary.down > 0 && (
              <span
                className="h-full basis-0 rounded-full bg-emerald-600/80 dark:bg-emerald-500/80"
                style={{ flexGrow: summary.down, minWidth: 4 }}
              />
            )}
          </div>

          <div className="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs">
            <span>{t('star50.flatCount', { count: summary.flat })}</span>
            {summary.unknown > 0 && (
              <span>{t('star50.unknownCount', { count: summary.unknown })}</span>
            )}
          </div>

          <p className="text-muted-foreground mt-auto text-xs tabular-nums">
            {t('star50.weightedChange', {
              value: formatStockPercent(summary.weightedChangePct),
            })}
          </p>
        </CardContent>
      </Card>

      {/* ③ 成交额 + 领涨 / 领跌 */}
      <Card data-star50-card="turnover">
        <CardContent className="flex flex-1 flex-col gap-3">
          <span className="text-muted-foreground text-xs font-medium">
            {t('star50.turnoverTitle')}
          </span>

          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl leading-none font-semibold tracking-tight tabular-nums">
              {formatStar50Yi(summary.totalAmount)}
            </span>
            <span className="text-muted-foreground text-xs">{t('star50.turnoverUnit')}</span>
          </div>

          <p className="text-muted-foreground text-xs tabular-nums">
            {t('star50.volumeHint', { value: formatStar50Wan(summary.totalVolume) })}
          </p>

          <div className="mt-auto flex flex-col gap-2 border-t pt-3">
            <MoverRow label={t('star50.topGainer')} mover={summary.topGainer} />
            <MoverRow label={t('star50.topLoser')} mover={summary.topLoser} />
          </div>
        </CardContent>
      </Card>
    </section>
  )
}

/** 摘要加载中的占位卡片（数量 / 高度与 Star50Overview 对齐，避免加载后跳动） */
export function Star50OverviewSkeleton() {
  return (
    <div aria-hidden className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Skeleton className="h-[174px] w-full rounded-xl md:col-span-2" />
      <Skeleton className="h-[174px] w-full rounded-xl" />
      <Skeleton className="h-[174px] w-full rounded-xl" />
    </div>
  )
}

/** 摘要里的一项指数指标：标签 + 值 */
function IndexStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-1">
      <dt>{label}</dt>
      <dd className="text-foreground">{value}</dd>
    </div>
  )
}

/** 领涨 / 领跌一行：标签 + 公司名 + 涨跌幅 */
function MoverRow({ label, mover }: { label: string; mover: Star50Mover | null }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-muted-foreground shrink-0">{label}</span>
      {mover ? (
        <>
          <span className="min-w-0 flex-1 truncate font-medium">{mover.name}</span>
          <span
            className={cn('shrink-0 font-medium tabular-nums', stockTrendClass(mover.changePct))}
          >
            {formatStockPercent(mover.changePct)}
          </span>
        </>
      ) : (
        <span className="text-muted-foreground ml-auto">—</span>
      )}
    </div>
  )
}

/** 近 N 个交易日指数收盘的迷你折线（红涨绿跌，跟随主题色） */
function Star50Sparkline({ bars, ariaLabel }: { bars: Star50IndexBar[]; ariaLabel: string }) {
  const gradientId = `star50-spark-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const width = 240
  const height = 64
  const padding = 4

  const closes = bars.map((bar) => bar.close)
  const min = Math.min(...closes)
  const max = Math.max(...closes)
  const span = max - min || 1
  const points = closes.map((close, index) => {
    const x = (index / (closes.length - 1)) * width
    const y = padding + (1 - (close - min) / span) * (height - padding * 2)
    return `${x.toFixed(2)},${y.toFixed(2)}`
  })
  const firstClose = closes[0]
  const lastClose = closes[closes.length - 1]
  const tone =
    lastClose === firstClose
      ? 'text-muted-foreground'
      : lastClose > firstClose
        ? 'text-red-500 dark:text-red-400'
        : 'text-emerald-500 dark:text-emerald-400'
  const lastPoint = points[points.length - 1].split(',')

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn('h-16 w-60 max-w-full shrink-0', tone)}
      role="img"
      aria-label={ariaLabel}
      data-star50-sparkline
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.24" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`M 0 ${height} L ${points.join(' L ')} L ${width} ${height} Z`}
        fill={`url(#${gradientId})`}
      />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastPoint[0]} cy={lastPoint[1]} r="2.5" fill="currentColor" />
    </svg>
  )
}
