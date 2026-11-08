import type { HTMLAttributes } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { type Column, type RowData, type CellData } from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { TableFeaturesType } from './features'

type DataTableColumnHeaderProps<
  TData extends RowData,
  TValue extends CellData = unknown,
> = HTMLAttributes<HTMLDivElement> & {
  column: Column<TableFeaturesType, TData, TValue>
  /** 已本地化的列标题（**必传**：本组件不做自己的词典，文案由页面按 i18n 传入） */
  title: string
}

/**
 * 可排序的表头单元。三态：未排 → 升序 → 降序，点击标题弹出升/降菜单。
 *
 * 不可排序列直接渲染纯文本（仍保留 `title`，不出现交互外壳）。
 * 图标一律用 lucide-react（本仓库未依赖 @radix-ui/react-icons）。
 *
 * 放在列定义里：`header: ({ column }) => <DataTableColumnHeader column={column} title={…} />`
 */
export function DataTableColumnHeader<
  TData extends RowData,
  TValue extends CellData = unknown,
>({
  column,
  title,
  className,
  ...rest
}: DataTableColumnHeaderProps<TData, TValue>) {
  const { t } = useTranslation()

  if (!column.getCanSort()) {
    return (
      <div className={cn(className)} {...rest}>
        {title}
      </div>
    )
  }

  const sorted = column.getIsSorted()

  return (
    <div className={cn('flex items-center', className)} {...rest}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 h-8 data-[state=open]:bg-accent"
            aria-label={title}
          >
            <span>{title}</span>
            {sorted === 'desc' ? (
              <ArrowDown className="ms-2 size-4" />
            ) : sorted === 'asc' ? (
              <ArrowUp className="ms-2 size-4" />
            ) : (
              <ChevronsUpDown className="ms-2 size-4 text-muted-foreground/70" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
            <ArrowUp className="size-3.5 text-muted-foreground/70" />
            {t('dataTable.sortAsc')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
            <ArrowDown className="size-3.5 text-muted-foreground/70" />
            {t('dataTable.sortDesc')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
