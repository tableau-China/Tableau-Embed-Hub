import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, ChartLine, RefreshCw, Search } from 'lucide-react'
import type { SortingState } from '@tanstack/react-table'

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
import {
  DataTable,
  DataTableColumnHeader,
  type AppColumnDef,
} from '@/components/data-table'
import {
  DEFAULT_STOCK_CODE,
  STOCK_WINDOW_DAYS,
  StockApiError,
  buildStockWindow,
  fetchStockKline,
  formatStockNumber,
  formatStockPercent,
  formatStockPrice,
  normalizeStockCode,
  stockDigits,
  stockTrendClass,
  summarizeStockWindow,
  type StockDay,
} from '@/features/stock/lib/stock-api'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/t/$teamSlug/stock')({
  validateSearch: (search: Record<string, unknown>) => ({
    code: typeof search.code === 'string' ? search.code : undefined,
  }),
  component: StockPage,
})

/**
 * 股票行情明细页。
 *
 * 数据源是腾讯公开的 K 线接口（见 `features/stock/lib/stock-api.ts` 的说明）。
 * 主键是 URL 里的 `?code=`，所以刷新、分享链接、浏览器前进后退都会重新落到同一个标的；
 * 输入框是「草稿」，点查询才写回 URL —— 避免边打字边发请求。
 */
function StockPage() {
  const { t } = useTranslation()
  const { teamSlug } = Route.useParams()
  const navigate = useNavigate()
  const { code: searchCode } = useSearch({ from: '/t/$teamSlug/stock' })

  // URL 是权威来源；历史链接里的非法值回落到默认标的
  const code = normalizeStockCode(searchCode ?? DEFAULT_STOCK_CODE) ?? DEFAULT_STOCK_CODE

  const [draft, setDraft] = useState(searchCode ?? DEFAULT_STOCK_CODE)
  const [invalid, setInvalid] = useState(false)
  const [sorting, setSorting] = useState<SortingState>([{ id: 'date', desc: true }])

  // 外部改 URL（后退/前进、分享链接）时把草稿同步过来。
  // 用「渲染期校正」而不是 useEffect：effect 里同步 setState 会多一轮渲染，
  // React 官方推荐的 props→state 同步写法就是下面这种带哨兵的比较。
  const [syncedCode, setSyncedCode] = useState(searchCode)
  if (syncedCode !== searchCode) {
    setSyncedCode(searchCode)
    setDraft(searchCode ?? DEFAULT_STOCK_CODE)
  }

  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ['stock', 'kline', code],
    queryFn: () => fetchStockKline(code),
    retry: 1,
    // 行情按分钟级变化：窗口内不重复拉，切回标签页也不自动刷（避免看起来像"卡住重载"）
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  })

  const stockWindow = useMemo(() => (data ? buildStockWindow(data.bars) : null), [data])
  const summary = useMemo(
    () => (stockWindow ? summarizeStockWindow(stockWindow) : null),
    [stockWindow],
  )

  const rows = stockWindow?.rows ?? []

  // 每日交易明细的列定义：排序由公共 DataTable 内置（含底部分页条）。
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- TanStack Table 官方签名惯例
  const columns = useMemo<AppColumnDef<StockDay, any>[]>(() => [
    {
      id: 'date',
      accessorKey: 'date',
      enableSorting: true,
      meta: { displayName: t('stock.colDate') },
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('stock.colDate')} />
      ),
      cell: ({ row }) => (
        <span className="font-mono text-xs whitespace-nowrap">{row.original.date}</span>
      ),
    },
    {
      id: 'open',
      accessorKey: 'open',
      enableSorting: true,
      meta: { displayName: t('stock.colOpen'), tdClassName: 'text-right tabular-nums' },
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('stock.colOpen')} />
      ),
      cell: ({ row }) => formatStockPrice(row.original.open),
    },
    {
      id: 'high',
      accessorKey: 'high',
      enableSorting: true,
      meta: { displayName: t('stock.colHigh'), tdClassName: 'text-right tabular-nums' },
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('stock.colHigh')} />
      ),
      cell: ({ row }) => formatStockPrice(row.original.high),
    },
    {
      id: 'low',
      accessorKey: 'low',
      enableSorting: true,
      meta: { displayName: t('stock.colLow'), tdClassName: 'text-right tabular-nums' },
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('stock.colLow')} />
      ),
      cell: ({ row }) => formatStockPrice(row.original.low),
    },
    {
      id: 'close',
      accessorKey: 'close',
      enableSorting: true,
      meta: { displayName: t('stock.colClose'), tdClassName: 'text-right font-medium tabular-nums' },
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('stock.colClose')} />
      ),
      cell: ({ row }) => formatStockPrice(row.original.close),
    },
    {
      id: 'changePct',
      accessorFn: (row) => row.changePct ?? 0,
      enableSorting: true,
      meta: { displayName: t('stock.colChange'), tdClassName: 'text-right tabular-nums' },
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('stock.colChange')} />
      ),
      cell: ({ row }) => (
        <span className={stockTrendClass(row.original.changePct)}>
          {formatStockPercent(row.original.changePct)}
        </span>
      ),
    },
    {
      id: 'amplitudePct',
      accessorFn: (row) => row.amplitudePct ?? 0,
      enableSorting: true,
      meta: { displayName: t('stock.colAmplitude'), tdClassName: 'text-right tabular-nums text-muted-foreground' },
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('stock.colAmplitude')} />
      ),
      cell: ({ row }) => formatStockPercent(row.original.amplitudePct),
    },
    {
      id: 'volume',
      accessorKey: 'volume',
      enableSorting: true,
      meta: { displayName: t('stock.colVolume'), tdClassName: 'text-right tabular-nums' },
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('stock.colVolume')} />
      ),
      cell: ({ row }) => formatStockNumber(row.original.volume),
    },
  ], [t])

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
    void navigate({
      to: '/t/$teamSlug/stock',
      params: { teamSlug },
      search: { code: next },
      replace: true,
    })
  }

  const errorKind = error instanceof StockApiError ? error.kind : null
  const title = data?.name ?? t('stock.title')

  return (
    <PageContainer>
      <div className="flex flex-col gap-1">
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <ChartLine className="size-5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">{title}</span>
          {data && (
            <Badge variant="secondary" className="font-mono text-xs">
              {stockDigits(code)}
            </Badge>
          )}
        </h1>
        <p className="text-muted-foreground text-sm">{t('stock.subtitle')}</p>
      </div>

      {/* 查询条：代码是唯一输入，换代码即重新拉取 */}
      <Card>
        <CardContent>
          <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="stock-code">{t('stock.codeLabel')}</Label>
              <Input
                id="stock-code"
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

          <div className="mt-3 flex flex-col gap-1 text-xs">
            {invalid ? (
              <p className="text-destructive flex items-center gap-1">
                <AlertCircle className="size-3 shrink-0" />
                {t('stock.invalidCode')}
              </p>
            ) : (
              <p className="text-muted-foreground">{t('stock.codeHint')}</p>
            )}
            {data && stockWindow && (
              <p className="text-muted-foreground">
                {t('stock.windowNote', { days: STOCK_WINDOW_DAYS })}
                {' · '}
                {t('stock.dataThrough', { date: stockWindow.endDate })}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 错误态：区分「代码查不到」和「网络/接口失败」，分别给不同的下一步 */}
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

      {/* 统计摘要 */}
      {isPending ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : summary && stockWindow ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">{t('stock.summaryTitle')}</CardTitle>
              <CardDescription>
                {t('stock.daysCount', { count: summary.days })}
                {stockWindow.base && (
                  <>
                    {' · '}
                    {t('stock.baseNote', {
                      date: stockWindow.base.date,
                      close: formatStockPrice(stockWindow.base.close),
                    })}
                  </>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <Stat
                  label={t('stock.statClose')}
                  value={formatStockPrice(summary.last.close)}
                  className={stockTrendClass(summary.last.changePct)}
                  hint={formatStockPercent(summary.last.changePct)}
                />
                <Stat
                  label={t('stock.statRange')}
                  value={formatStockPercent(summary.changePct)}
                  className={stockTrendClass(summary.changePct)}
                />
                <Stat
                  label={t('stock.statHigh')}
                  value={formatStockPrice(summary.high)}
                  hint={summary.highDate}
                />
                <Stat
                  label={t('stock.statLow')}
                  value={formatStockPrice(summary.low)}
                  hint={summary.lowDate}
                />
                <Stat
                  label={t('stock.statVolume')}
                  value={`${formatStockNumber(summary.totalVolume)} ${t('stock.volumeUnit')}`}
                  hint={t('stock.statAvgVolume', {
                    value: formatStockNumber(summary.avgVolume),
                  })}
                />
                <Stat
                  label={t('stock.statUps')}
                  value={`${summary.upDays} / ${summary.downDays}`}
                  className="text-muted-foreground"
                  hint={
                    summary.best && summary.worst
                      ? t('stock.statBestWorst', {
                          best: formatStockPercent(summary.best.changePct),
                          bestDate: summary.best.date,
                          worst: formatStockPercent(summary.worst.changePct),
                          worstDate: summary.worst.date,
                        })
                      : undefined
                  }
                />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('stock.sourceTitle')}</CardTitle>
              <CardDescription>{t('stock.sourceSubtitle')}</CardDescription>
            </CardHeader>
            <CardContent className="text-muted-foreground flex flex-col gap-2 text-xs">
              <p>{t('stock.sourceEndpoint')}</p>
              <p>{t('stock.sourceFields')}</p>
              <p>{t('stock.sourceWindow', { days: STOCK_WINDOW_DAYS })}</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* 明细表 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('stock.detailTitle')}</CardTitle>
          <CardDescription>
            {summary
              ? t('stock.detailSubtitle', {
                  count: summary.days,
                  start: stockWindow?.startDate ?? '',
                  end: stockWindow?.endDate ?? '',
                })
              : t('stock.detailSubtitleEmpty')}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6">
          <DataTable
            columns={columns}
            data={rows}
            isLoading={isPending}
            skeletonRows={8}
            sorting={sorting}
            onSortingChange={setSorting}
            viewOptions={{ storageKey: 'stock-table' }}
            emptyMessage={t('stock.noRows')}
            showPagination
          />
        </CardContent>
      </Card>
    </PageContainer>
  )
}

/** 摘要里的一项：标签 + 主值 + 可选小字 */
function Stat({
  label,
  value,
  hint,
  className,
}: {
  label: string
  value: string
  hint?: string
  className?: string
}) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className={cn('truncate text-lg font-semibold tabular-nums', className)}>{value}</dd>
      {hint && <span className="text-muted-foreground truncate text-xs">{hint}</span>}
    </div>
  )
}
