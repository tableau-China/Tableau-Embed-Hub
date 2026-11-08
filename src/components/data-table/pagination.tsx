import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { type RowData } from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PAGE_SIZE_OPTIONS } from '@/hooks/use-table-url-state'
import type { AppTable } from './features'

type DataTablePaginationProps<TData extends RowData> = {
  table: AppTable<TData>
  className?: string
}

/**
 * 生成带省略号的页码序列（最多展示约 7 个数字槽）。
 * 首页、末页、当前页 ±1 一定有；缺口用 '...' 占位。totalPages <= 0 时返回空数组。
 */
export function getPageNumbers(current: number, total: number): (number | '...')[] {
  if (total <= 0) return []
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages = new Set<number>([1, total, current, current - 1, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)

  const out: (number | '...')[] = []
  let prev = 0
  for (const page of sorted) {
    if (prev !== 0 && page - prev > 1) out.push('...')
    out.push(page)
    prev = page
  }
  return out
}

/**
 * 数据表底部分页条：每页条数选择 + 首页 / 上页 / 页码 / 下页 / 末页。
 *
 * 无内部状态，全部读 `table.getState().pagination` 并经 `table.setPageSize / setPageIndex`
 * 变更 —— 在服务端模式（manual pagination）下这两者会回调到外部的
 * `onPaginationChange`（一般是 useTableUrlState，落到 URL）。
 */
export function DataTablePagination<TData extends RowData>({
  table,
  className,
}: DataTablePaginationProps<TData>) {
  const { t } = useTranslation()
  const { pageIndex, pageSize } = table.atoms.pagination.get()
  const currentPage = pageIndex + 1
  const totalPages = table.getPageCount()
  const pageNumbers = getPageNumbers(currentPage, totalPages)

  return (
    <div
      className={cn(
        'flex flex-col-reverse items-center gap-3 px-1 pt-3 sm:flex-row sm:justify-between sm:gap-2',
        className,
      )}
    >
      {/* 每页条数 */}
      <div className="flex items-center gap-2">
        <Select
          value={`${pageSize}`}
          onValueChange={(value) => table.setPageSize(Number(value))}
        >
          <SelectTrigger className="h-8 w-[70px]" aria-label={t('dataTable.rowsPerPage')}>
            <SelectValue placeholder={pageSize} />
          </SelectTrigger>
          <SelectContent side="top">
            {PAGE_SIZE_OPTIONS.map((size) => (
              <SelectItem key={size} value={`${size}`}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">{t('dataTable.rowsPerPage')}</p>
      </div>

      {/* 页码导航 */}
      <div className="flex items-center gap-1.5">
        <div className="mr-1 text-sm font-medium tabular-nums text-muted-foreground">
          {t('dataTable.pageOf', { page: currentPage, total: totalPages })}
        </div>
        <Button
          variant="outline"
          className="size-8 p-0"
          onClick={() => table.setPageIndex(0)}
          disabled={!table.getCanPreviousPage()}
        >
          <span className="sr-only">{t('dataTable.goToFirstPage')}</span>
          <ChevronsLeft className="size-4" />
        </Button>
        <Button
          variant="outline"
          className="size-8 p-0"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          <span className="sr-only">{t('dataTable.goToPreviousPage')}</span>
          <ChevronLeft className="size-4" />
        </Button>

        {pageNumbers.map((pageNumber, index) =>
          pageNumber === '...' ? (
            <span
              key={`ellipsis-${index}`}
              className="px-1 text-sm text-muted-foreground"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <Button
              key={`page-${pageNumber}`}
              variant={currentPage === pageNumber ? 'default' : 'outline'}
              className="h-8 min-w-8 px-2"
              onClick={() => table.setPageIndex(pageNumber - 1)}
              aria-current={currentPage === pageNumber ? 'page' : undefined}
            >
              <span className="sr-only">{t('dataTable.goToPage', { page: pageNumber })}</span>
              {pageNumber}
            </Button>
          ),
        )}

        <Button
          variant="outline"
          className="size-8 p-0"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          <span className="sr-only">{t('dataTable.goToNextPage')}</span>
          <ChevronRight className="size-4" />
        </Button>
        <Button
          variant="outline"
          className="size-8 p-0"
          onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          disabled={!table.getCanNextPage()}
        >
          <span className="sr-only">{t('dataTable.goToLastPage')}</span>
          <ChevronsRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
