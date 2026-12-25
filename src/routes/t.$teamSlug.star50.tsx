import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, CalendarDays, ChartColumn, RefreshCw, Search } from 'lucide-react'
import type { PaginationState, SortingState } from '@tanstack/react-table'

import { PageContainer } from '@/components/page-container'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  DataTable,
  DataTableColumnHeader,
  type AppColumnDef,
} from '@/components/data-table'
import {
  Star50Overview,
  Star50OverviewSkeleton,
} from '@/features/stock/components/star50-overview'
import {
  Star50ApiError,
  fetchStar50Board,
  formatStar50Decimal,
  formatStar50Percent,
  formatStar50Price,
  formatStar50QuoteTime,
  formatStar50SignedPrice,
  formatStar50Wan,
  formatStar50Yi,
  summarizeStar50,
  type Star50Constituent,
} from '@/features/stock/lib/star50-api'
import { formatStockPercent, stockTrendClass } from '@/features/stock/lib/stock-api'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/t/$teamSlug/star50')({
  component: Star50Page,
})

type DirectionFilter = 'all' | 'up' | 'flat' | 'down'

const EMPTY_ROWS: Star50Constituent[] = []
/** 窄屏也能先看到核心收盘字段；次要字段（振幅 / 市盈率 / 总市值）可在「视图选项」里打开 */
const STAR50_HIDDEN_BY_DEFAULT = {
  amplitudePct: false,
  pe: false,
  totalMarketCap: false,
} as const

/**
 * 科创50 成份股收盘一览。
 *
 * 一次查询拿齐「成份股报表 + 行情快照」（东方财富同一个接口，见 star50-api.ts），
 * 默认按指数权重从高到低展示 50 家企业最近的收盘快照：
 * 收盘价 / 涨跌幅 / 涨跌额、开高低、成交量额、换手率、权重（振幅 / 市盈率 / 总市值
 * 收在「视图选项」里，默认隐藏，打开后仍可按列排序）。
 *
 * 交互：
 *  - 表头三态排序；关键词搜索名称 / 代码 / 行业；上涨 / 平盘 / 下跌快捷筛选
 *  - 企业名称直达既有 /candles 页面看 K 线（带上 code，无需二次输入）
 *  - 默认每页 50 家（一页看全），仍可切换 10 / 20 / 25 / 30 / 40 逐页查看
 */
function Star50Page() {
  const { t } = useTranslation()
  const { teamSlug } = Route.useParams()

  const [search, setSearch] = useState('')
  const [direction, setDirection] = useState<DirectionFilter>('all')
  const [sorting, setSorting] = useState<SortingState>([{ id: 'weight', desc: true }])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 50 })

  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ['star50', 'board'],
    queryFn: fetchStar50Board,
    retry: 1,
    // 每次进入页面 / 切回标签页都重新拉：盘中快照会变，收盘后数据源也可能刷新
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  })

  const rows = data?.rows ?? EMPTY_ROWS
  const summary = useMemo(() => (data ? summarizeStar50(data.rows) : null), [data])

  // 搜索先于方向筛选：按钮上的计数随搜索结果一起变，不会出现「搜完半导体仍写 50 家」
  const searchedRows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return rows
    return rows.filter((row) =>
      [row.name, row.code, row.industry].some((field) =>
        field.toLowerCase().includes(keyword),
      ),
    )
  }, [rows, search])

  const directionCounts = useMemo(() => {
    let up = 0
    let flat = 0
    let down = 0
    for (const row of searchedRows) {
      if (row.changePct === null) continue
      if (row.changePct > 0) up += 1
      else if (row.changePct < 0) down += 1
      else flat += 1
    }
    return { all: searchedRows.length, up, flat, down }
  }, [searchedRows])

  const visibleRows = useMemo(() => {
    if (direction === 'all') return searchedRows
    return searchedRows.filter((row) => {
      if (row.changePct === null) return false
      if (direction === 'up') return row.changePct > 0
      if (direction === 'down') return row.changePct < 0
      return row.changePct === 0
    })
  }, [searchedRows, direction])

  const resetPage = () => setPagination((previous) => ({ ...previous, pageIndex: 0 }))

  const changeSearch = (value: string) => {
    setSearch(value)
    resetPage()
  }

  const changeDirection = (value: DirectionFilter) => {
    setDirection(value)
    resetPage()
  }

  const resetFilters = () => {
    setSearch('')
    setDirection('all')
    resetPage()
  }

  // 列定义：14 列全部可排序；数值列统一右对齐 + tabular-nums。
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- TanStack Table 官方签名惯例
  const columns = useMemo<AppColumnDef<Star50Constituent, any>[]>(() => {
    const numberColumn = ({
      id,
      accessor,
      title,
      render,
      className,
    }: {
      id: string
      accessor: (row: Star50Constituent) => number | null
      title: string
      render: (value: number | null) => ReactNode
      className?: string
    }): AppColumnDef<Star50Constituent, number | undefined> => ({
      id,
      accessorFn: (row) => accessor(row) ?? undefined,
      // 停牌 / 缺字段的 null 始终排在最后，不混进最小或最大的价位里
      sortUndefined: 'last',
      meta: { displayName: title, tdClassName: cn('text-right tabular-nums', className) },
      header: ({ column }) => <DataTableColumnHeader column={column} title={title} />,
      cell: ({ row }) => render(accessor(row.original)),
    })

    return [
      {
        id: 'name',
        accessorKey: 'name',
        meta: { displayName: t('star50.colCompany') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('star50.colCompany')} />
        ),
        cell: ({ row }) => {
          const stock = row.original
          return (
            <div className="flex min-w-0 flex-col">
              <Link
                to="/t/$teamSlug/candles"
                params={{ teamSlug }}
                search={{ code: stock.code, range: '1y' }}
                title={t('star50.viewCandles', { name: stock.name })}
                className="w-fit font-medium underline-offset-4 hover:underline"
              >
                {stock.name}
              </Link>
              <span className="text-muted-foreground font-mono text-[11px]">
                {stock.code}
                {stock.industry ? ` · ${stock.industry}` : ''}
              </span>
            </div>
          )
        },
      },
      numberColumn({
        id: 'close',
        accessor: (row) => row.close,
        title: t('star50.colClose'),
        render: (value) => <span className="font-medium">{formatStar50Price(value)}</span>,
      }),
      numberColumn({
        id: 'changePct',
        accessor: (row) => row.changePct,
        title: t('star50.colChangePct'),
        render: (value) => (
          <span className={cn('font-medium', stockTrendClass(value))}>
            {formatStockPercent(value)}
          </span>
        ),
      }),
      numberColumn({
        id: 'weight',
        accessor: (row) => row.weight,
        title: t('star50.colWeight'),
        render: (value) => (
          <span className="font-medium">{formatStar50Percent(value)}</span>
        ),
      }),
      numberColumn({
        id: 'change',
        accessor: (row) => row.change,
        title: t('star50.colChange'),
        render: (value) => (
          <span className={stockTrendClass(value)}>{formatStar50SignedPrice(value)}</span>
        ),
      }),
      numberColumn({
        id: 'open',
        accessor: (row) => row.open,
        title: t('star50.colOpen'),
        render: (value) => formatStar50Price(value),
      }),
      numberColumn({
        id: 'high',
        accessor: (row) => row.high,
        title: t('star50.colHigh'),
        render: (value) => formatStar50Price(value),
      }),
      numberColumn({
        id: 'low',
        accessor: (row) => row.low,
        title: t('star50.colLow'),
        render: (value) => formatStar50Price(value),
      }),
      numberColumn({
        id: 'amplitudePct',
        accessor: (row) => row.amplitudePct,
        title: t('star50.colAmplitude'),
        render: (value) => formatStar50Percent(value),
        className: 'text-muted-foreground',
      }),
      numberColumn({
        id: 'volume',
        accessor: (row) => row.volume,
        title: t('star50.colVolume'),
        render: (value) => formatStar50Wan(value),
      }),
      numberColumn({
        id: 'amount',
        accessor: (row) => row.amount,
        title: t('star50.colAmount'),
        render: (value) => formatStar50Yi(value),
      }),
      numberColumn({
        id: 'turnoverPct',
        accessor: (row) => row.turnoverPct,
        title: t('star50.colTurnover'),
        render: (value) => formatStar50Percent(value),
      }),
      numberColumn({
        id: 'pe',
        accessor: (row) => row.pe,
        title: t('star50.colPe'),
        render: (value) => formatStar50Decimal(value),
        className: 'text-muted-foreground',
      }),
      numberColumn({
        id: 'totalMarketCap',
        accessor: (row) => row.totalMarketCap,
        title: t('star50.colMarketCap'),
        render: (value) => formatStar50Yi(value),
      }),
    ]
  }, [t, teamSlug])

  const filters: { key: DirectionFilter; label: string; count: number }[] = [
    { key: 'all', label: t('star50.filterAll'), count: directionCounts.all },
    { key: 'up', label: t('star50.breadthUp'), count: directionCounts.up },
    { key: 'flat', label: t('star50.breadthFlat'), count: directionCounts.flat },
    { key: 'down', label: t('star50.breadthDown'), count: directionCounts.down },
  ]

  const errorKind = error ? (error instanceof Star50ApiError ? error.kind : 'network') : null
  const quoteTime = formatStar50QuoteTime(data?.quoteTime ?? null)
  const hasFilters = search.trim() !== '' || direction !== 'all'

  return (
    <PageContainer>
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <ChartColumn className="size-5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 truncate">{t('star50.title')}</span>
          </h1>
          <p className="text-muted-foreground text-sm">{t('star50.subtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {data && (
            <Badge variant="secondary" className="h-8 gap-1.5 px-3 font-normal">
              <CalendarDays className="size-3.5" aria-hidden />
              {t('star50.asOf', { date: data.asOfDate })}
            </Badge>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={cn('size-4', isFetching && 'animate-spin')} />
            {t('star50.refresh')}
          </Button>
        </div>
      </header>

      {errorKind ? (
        <div
          className="border-destructive/40 bg-destructive/5 flex items-start gap-2 rounded-lg border p-3 text-sm"
          role="alert"
        >
          <AlertCircle className="text-destructive mt-0.5 size-4 shrink-0" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-destructive font-medium">
              {errorKind === 'empty' ? t('star50.empty') : t('star50.loadFailed')}
            </p>
            <p className="text-muted-foreground">
              {errorKind === 'empty' ? t('star50.emptyHint') : t('star50.loadFailedHint')}
            </p>
            <Button
              variant="link"
              size="sm"
              className="h-auto justify-start p-0 text-xs"
              onClick={() => void refetch()}
            >
              {t('star50.retry')}
            </Button>
          </div>
        </div>
      ) : (
        <>
          {isPending || !summary ? (
            <Star50OverviewSkeleton />
          ) : (
            <Star50Overview summary={summary} index={data?.index ?? null} />
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('star50.tableTitle')}</CardTitle>
              <CardDescription>
                {data
                  ? t('star50.tableSubtitle', {
                      count: data.rows.length,
                      date: data.asOfDate,
                    })
                  : t('star50.tableLoading')}
              </CardDescription>
              {quoteTime && (
                <CardAction>
                  <span className="text-muted-foreground text-xs whitespace-nowrap tabular-nums">
                    {t('star50.quoteTime', { time: quoteTime })}
                  </span>
                </CardAction>
              )}
            </CardHeader>
            <CardContent className="px-6">
              <DataTable
                columns={columns}
                data={visibleRows}
                isLoading={isPending}
                skeletonRows={10}
                sorting={sorting}
                onSortingChange={(updater) => {
                  setSorting((previous) =>
                    typeof updater === 'function' ? updater(previous) : updater,
                  )
                  resetPage()
                }}
                pagination={pagination}
                onPaginationChange={setPagination}
                viewOptions={{ storageKey: 'star50-table' }}
                initialColumnVisibility={STAR50_HIDDEN_BY_DEFAULT}
                getRowAttributes={(row) => ({ 'data-star50-row': row.code })}
                emptyMessage={t('star50.noMatches')}
                showPagination
                toolbar={
                  <>
                    <div className="relative w-full sm:w-64">
                      <Search
                        className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2"
                        aria-hidden
                      />
                      <Input
                        value={search}
                        onChange={(event) => changeSearch(event.target.value)}
                        placeholder={t('star50.searchPlaceholder')}
                        aria-label={t('star50.searchPlaceholder')}
                        className="h-8 pl-8 text-sm"
                        autoComplete="off"
                        spellCheck={false}
                      />
                    </div>
                    <div
                      className="flex flex-wrap items-center gap-1.5"
                      role="group"
                      aria-label={t('star50.directionFilterLabel')}
                    >
                      {filters.map((filter) => (
                        <Button
                          key={filter.key}
                          type="button"
                          size="sm"
                          variant={direction === filter.key ? 'default' : 'outline'}
                          aria-pressed={direction === filter.key}
                          className="h-8 gap-1.5 px-2.5 tabular-nums"
                          onClick={() => changeDirection(filter.key)}
                        >
                          {filter.label}
                          <span className="text-[11px] opacity-70">{filter.count}</span>
                        </Button>
                      ))}
                    </div>
                    {hasFilters && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2"
                        onClick={resetFilters}
                      >
                        {t('star50.resetFilters')}
                      </Button>
                    )}
                  </>
                }
              />
            </CardContent>
          </Card>
        </>
      )}

      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-base">{t('star50.sourceTitle')}</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground flex flex-col gap-1.5 text-xs">
          <p>{t('star50.sourceConstituents')}</p>
          <p>{t('star50.sourceQuotes')}</p>
          <p>{t('star50.sourceIndex')}</p>
          <p>{t('star50.sourceNote')}</p>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
