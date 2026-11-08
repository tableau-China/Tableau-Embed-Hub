import type { ReactNode } from 'react'
import { type RowData } from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { AppTable } from './features'

type DataTableBulkActionsProps<TData extends RowData> = {
  table: AppTable<TData>
  children: ReactNode
  className?: string
}

/**
 * 行选择后的**底部悬浮批量操作条**。
 *
 * 未选中任何行时返回 null（不占位）。选中数来自 `table.getFilteredSelectedRowModel()`，
 * 因此也适用于服务端分页：清空选择用 `table.resetRowSelection()`。
 * 关闭按钮带 Tooltip 与无障碍名称；`children` 放具体的批量动作按钮。
 *
 * 与参考实现相比去掉了一个「键盘方向键遍历按钮」的高级交互与 sr-only live region 播报，
 * 只保留可用性必需的部分（role=toolbar + aria-label），保持本仓库组件轻量。
 */
export function DataTableBulkActions<TData extends RowData>({
  table,
  children,
  className,
}: DataTableBulkActionsProps<TData>) {
  const { t } = useTranslation()
  const selectedCount = table.getFilteredSelectedRowModel().rows.length

  if (selectedCount === 0) return null

  return (
    <div
      role="toolbar"
      aria-label={t('dataTable.bulkActionsLabel', { num: selectedCount })}
      className={cn(
        'fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border bg-background/95 p-2 shadow-xl backdrop-blur-lg supports-[backdrop-filter]:bg-background/60',
        className,
      )}
    >
      <div className="flex items-center gap-x-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="size-6 rounded-full"
              onClick={() => table.resetRowSelection()}
              aria-label={t('dataTable.clearSelection')}
            >
              <X className="size-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{t('dataTable.clearSelection')}</p>
          </TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="h-5" aria-hidden="true" />

        <div className="flex items-center gap-x-1 text-sm">
          <Badge
            variant="default"
            className="min-w-8 rounded-lg"
            aria-label={t('dataTable.selectedCount', { num: selectedCount })}
          >
            {selectedCount}
          </Badge>
          <span className="hidden sm:inline">{t('dataTable.selected')}</span>
        </div>

        <Separator orientation="vertical" className="h-5" aria-hidden="true" />

        {children}
      </div>
    </div>
  )
}
