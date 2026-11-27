import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, CandlestickChart as CandlestickIcon, RefreshCw, Search } from 'lucide-react'

import { PageContainer } from '@/components/page-container'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { CandlestickChart } from '@/features/stock/components/candlestick-chart'
import {
  DEFAULT_STOCK_CODE,
  StockApiError,
  fetchStockHistory,
  formatStockNumber,
  formatStockPercent,
  formatStockPrice,
  normalizeStockCode,
  stockDigits,
  stockTrendClass,
  withDailyMetrics,
  type StockDay,
} from '@/features/stock/lib/stock-api'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/t/$teamSlug/candles')({
  validateSearch: (search: Record<string, unknown>) => ({
    code: typeof search.code === 'string' ? search.code : undefined,
    range: isRangeKey(search.range) ? search.range : undefined,
  }),
  component: CandlesPage,
})

/** 可选区间（自然日跨度，不是交易日根数） */
const RANGES = ['90d', '1y', '3y', '5y'] as const
type RangeKey = (typeof RANGES)[number]

const RANGE_DAYS: Record<RangeKey, number> = {
  '90d': 90,
  '1y': 365,
  '3y': 365 * 3,
  '5y': 365 * 5,
}

const RANGE_LABEL_KEYS: Record<RangeKey, string> = {
  '90d': 'candles.range90d',
  '1y': 'candles.range1y',
  '3y': 'candles.range3y',
  '5y': 'candles.range5y',
}

const DEFAULT_RANGE: RangeKey = '1y'

function isRangeKey(value: unknown): value is RangeKey {
  return typeof value === 'string' && (RANGES as readonly string[]).includes(value)
}

/** 区间起点（YYYY-MM-DD，按 UTC 计算，避免时区把日期挪一天） */
function rangeStartDate(range: RangeKey): string {
  const now = new Date()
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  start.setUTCDate(start.getUTCDate() - RANGE_DAYS[range])
  return start.toISOString().slice(0, 10)
}

/**
 * 股票 K 线图（蜡烛图）页。
 *
 * 与 `/stock` 表格页共用数据层：表格页看「最近 90 天的逐日数字」，这里看「能读走势的形状」。
 * 区间支持 90 天到 5 年 —— 5 年约 1200 根，数据层会按自然年分段拉取（单次上限 640 根），
 * 渲染交给 canvas，缩放/平移是图表自带的。
 *
 * URL 里带 `code` 与 `range`，刷新和分享都能还原到同一张图。
 */
function CandlesPage() {
  const { t } = useTranslation()
  const { teamSlug } = Route.useParams()
  const navigate = useNavigate()
  const { code: searchCode, range: searchRange } = useSearch({ from: '/t/$teamSlug/candles' })

  const code = normalizeStockCode(searchCode ?? DEFAULT_STOCK_CODE) ?? DEFAULT_STOCK_CODE
  const range: RangeKey = searchRange ?? DEFAULT_RANGE
  const fromDate = rangeStartDate(range)

  const [draft, setDraft] = useState(searchCode ?? DEFAULT_STOCK_CODE)
  const [invalid, setInvalid] = useState(false)

  // 外部改 URL 时同步草稿（渲染期校正，不用 effect —— 见 /stock 页的同一处理）
  const [syncedCode, setSyncedCode] = useState(searchCode)
  if (syncedCode !== searchCode) {
    setSyncedCode(searchCode)
    setDraft(searchCode ?? DEFAULT_STOCK_CODE)
  }

  // 十字光标所在日期；null = 鼠标不在图上
  const [hoverDate, setHoverDate] = useState<string | null>(null)

  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ['stock', 'history', code, range, fromDate],
    queryFn: () => fetchStockHistory(code, fromDate),
    retry: 1,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  })

  const rows = useMemo(() => (data ? withDailyMetrics(data.bars) : []), [data])
  const byDate = useMemo(() => new Map(rows.map((row) => [row.date, row])), [rows])

  const hovered = hoverDate ? byDate.get(hoverDate) : undefined
  const current: StockDay | undefined = hovered ?? rows[rows.length - 1]

  const go = (nextCode: string, nextRange: RangeKey) => {
    void navigate({
      to: '/t/$teamSlug/candles',
      params: { teamSlug },
      search: { code: nextCode, range: nextRange },
      replace: true,
    })
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = normalizeStockCode(draft)
    if (!next) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    if (next === code) {
      void refetch()
      return
    }
    go(next, range)
  }

  const errorKind = error instanceof StockApiError ? error.kind : null

  return (
    <PageContainer>
      <div className="flex flex-col gap-1">
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <CandlestickIcon className="size-5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">{data?.name ?? t('candles.title')}</span>
          {data && (
            <Badge variant="secondary" className="font-mono text-xs">
              {stockDigits(code)}
            </Badge>
          )}
        </h1>
        <p className="text-muted-foreground text-sm">{t('candles.subtitle')}</p>
      </div>

      {/* 工具条：代码 + 区间 */}
      <Card>
        <CardContent className="flex flex-col gap-3">
          <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="candles-code">{t('stock.codeLabel')}</Label>
              <Input
                id="candles-code"
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value)
                  if (invalid) setInvalid(false)
                }}
                placeholder={t('stock.codePlaceholder')}
                aria-invalid={invalid}
                className="w-52 font-mono"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <Button type="submit" disabled={isFetching}>
              <Search className="size-4" />
              {t('stock.search')}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={cn('size-4', isFetching && 'animate-spin')} />
              {t('stock.refresh')}
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground text-xs">{t('candles.rangeLabel')}</span>
            {RANGES.map((item) => (
              <Button
                key={item}
                type="button"
                size="sm"
                variant={item === range ? 'default' : 'outline'}
                onClick={() => go(code, item)}
                disabled={item === range}
              >
                {t(RANGE_LABEL_KEYS[item])}
              </Button>
            ))}
            {rows.length > 0 && (
              <span className="text-muted-foreground ml-auto text-xs">
                {t('candles.barsCount', { count: rows.length })}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1 text-xs">
            {invalid ? (
              <p className="text-destructive flex items-center gap-1">
                <AlertCircle className="size-3 shrink-0" />
                {t('stock.invalidCode')}
              </p>
            ) : (
              <p className="text-muted-foreground">{t('stock.codeHint')}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {errorKind && (
        <div
          className="border-destructive/40 bg-destructive/5 flex items-start gap-2 rounded-lg border p-3 text-sm"
          role="alert"
        >
          <AlertCircle className="text-destructive mt-0.5 size-4 shrink-0" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-destructive font-medium">
              {errorKind === 'empty' ? t('stock.empty') : t('stock.loadFailed')}
            </p>
            <p className="text-muted-foreground">
              {errorKind === 'empty' ? t('stock.emptyHint') : t('stock.loadFailedHint')}
            </p>
            <Button
              variant="link"
              size="sm"
              className="h-auto justify-start p-0 text-xs"
              onClick={() => void refetch()}
            >
              {t('stock.retry')}
            </Button>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div className="flex min-w-0 flex-col gap-1">
              <CardTitle className="text-base">{t('candles.chartTitle')}</CardTitle>
              <CardDescription>{t('candles.hoverHint')}</CardDescription>
            </div>
            {/* 图例：跟随十字光标，鼠标移出时回落到最后一根 */}
            {current && (
              <div
                className="flex flex-wrap items-baseline gap-x-4 gap-y-1"
                data-candle-legend
              >
                <span className="text-muted-foreground font-mono text-xs">{current.date}</span>
                <LegendItem label={t('candles.legendOpen')} value={formatStockPrice(current.open)} />
                <LegendItem label={t('candles.legendHigh')} value={formatStockPrice(current.high)} />
                <LegendItem label={t('candles.legendLow')} value={formatStockPrice(current.low)} />
                <LegendItem
                  label={t('candles.legendClose')}
                  value={formatStockPrice(current.close)}
                  className={stockTrendClass(current.changePct)}
                />
                <LegendItem
                  label={t('candles.legendChange')}
                  value={formatStockPercent(current.changePct)}
                  className={stockTrendClass(current.changePct)}
                />
                <LegendItem
                  label={t('candles.legendVolume')}
                  value={formatStockNumber(current.volume)}
                />
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <Skeleton className="h-[520px] w-full" />
          ) : rows.length === 0 ? (
            <div className="text-muted-foreground flex h-[320px] items-center justify-center text-sm">
              {t('candles.noData')}
            </div>
          ) : (
            <CandlestickChart
              bars={data?.bars ?? []}
              onHoverDate={setHoverDate}
              ariaLabel={t('candles.chartAria', {
                name: data?.name ?? code,
                count: rows.length,
              })}
            />
          )}
          <p className="text-muted-foreground mt-3 text-xs">{t('candles.sourceNote')}</p>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

/** 图例中的一项：小号标签 + 主值 */
function LegendItem({
  label,
  value,
  className,
}: {
  label: string
  value: string
  className?: string
}) {
  return (
    <span className="inline-flex items-baseline gap-1">
      <span className="text-muted-foreground text-xs">{label}</span>
      <span className={cn('text-sm font-medium tabular-nums', className)}>{value}</span>
    </span>
  )
}
