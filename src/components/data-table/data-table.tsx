import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useTable,
  flexRender,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type OnChangeFn,
  type PaginationState,
  type Row,
  type RowData,
  type SortingState,
} from '@tanstack/react-table'
import { Settings2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DataTablePagination } from './pagination'
import { DataTableBulkActions } from './bulk-actions'
import {
  TABLE_FEATURES,
  type AppColumnDef,
  type TableFeaturesType,
} from './features'

/**
 * 列定义可选的展示元信息（通过 `columnDef.meta` 挂载）。
 * - displayName：列显隐菜单里的标签（缺省用 column.id）
 * - className：th / td 上共同的 class
 * - thClassName / tdClassName：分别覆盖
 */
export interface DataTableColumnMeta {
  displayName?: string
  className?: string
  thClassName?: string
  tdClassName?: string
}

// 让 columnDef.meta 有类型（TanStack Table v9 的 ColumnMeta 是泛型，全局收紧到本仓库约定）
declare module '@tanstack/react-table' {
  // v9 的 ColumnMeta 声明带三个泛型参数（TFeatures / TData / TValue），augment 时必须一致
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-object-type -- 给 meta 加具名类型，成员来自 DataTableColumnMeta
  interface ColumnMeta<TFeatures, TData extends RowData, TValue extends import('@tanstack/react-table').CellData> extends DataTableColumnMeta {}
}

export type TableDensity = 'compact' | 'normal'

export interface DataTableProps<TData extends RowData> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- TValue 协变位无法用 unknown 表达（TanStack 官方惯例）
  columns: AppColumnDef<TData, any>[]
  data: TData[]
  /**
   * 服务端总页数。**提供即启用服务端模式**（manual pagination/sorting/filtering）：
   * 表格不再自行分页/排序/筛选，分页/排序状态由外部受控（一般经 useTableUrlState → URL）。
   * 不提供 → 客户端模式，表格内部完成排序/筛选/分页。
   */
  pageCount?: number
  /** 数据加载中：渲染骨架行（仍展示表头，避免布局跳动） */
  isLoading?: boolean
  skeletonRows?: number

  /* ── 受控状态（客户端模式可全部省略；服务端模式由 useTableUrlState 提供） ── */
  sorting?: SortingState
  onSortingChange?: OnChangeFn<SortingState>
  pagination?: PaginationState
  onPaginationChange?: OnChangeFn<PaginationState>
  columnFilters?: ColumnFiltersState
  onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>
  globalFilter?: string
  onGlobalFilterChange?: OnChangeFn<string>

  /* ── 行为 ── */
  onRowClick?: (row: TData) => void
  /**
   * 给每个数据行补 `data-*` 属性（供端到端脚本按业务键定位，如 `data-user-row`）。
   * 返回的键值会展开到 `<tr>` 上；返回 undefined / 空则不补。
   */
  getRowAttributes?: (row: TData) => Record<string, string | undefined> | undefined
  /** 是否注入选择列并支持行选择（配合 bulkActions 出底部操作条）；函数形式按行判断可否选中 */
  enableRowSelection?: boolean | ((row: Row<TableFeaturesType, TData>) => boolean)
  /** 行选择后底部悬浮批量操作条内容 */
  bulkActions?: ReactNode

  /* ── 工具行（自行用 flex 布局，不依赖不存在的 PageToolbar） ── */
  /** 左侧筛选区（搜索框、筛选下拉等） */
  toolbar?: ReactNode
  /** 右侧动作区（新建按钮等） */
  actions?: ReactNode
  /** 视图选项下拉（列显隐 + 密度切换）。true=默认开启；对象可配置 storageKey 持久化与密度开关 */
  viewOptions?: boolean | { storageKey?: string; enableDensity?: boolean }
  /**
   * 初次显示时的列显隐（没有 localStorage 记录时生效）。
   * 用户一旦在视图选项里手动勾选，就以本地记录为准；列多的宽表可用它把次要字段先收起来。
   */
  initialColumnVisibility?: ColumnVisibilityState

  /** 空态内容（默认 i18n `dataTable.noResults`） */
  emptyMessage?: ReactNode
  /** 空态行的 `data-*` 属性（供端到端脚本区分不同空态，如 `data-user-empty`） */
  emptyRowAttributes?: Record<string, string | undefined>
  /** 覆盖整表最小高度等 */
  className?: string
  /** 显式覆盖「是否显示分页条」（默认：存在分页状态时显示） */
  showPagination?: boolean
}

const DENSITY_CELL_CLASS: Record<TableDensity, string> = {
  compact: '[&_td]:py-1 [&_th]:py-1.5',
  normal: '',
}

function readStoredJson<T>(key: string): T | undefined {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : undefined
  } catch {
    return undefined
  }
}

function writeStoredJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 隐私模式 / 配额满：静默降级为会话内记忆
  }
}

/**
 * 全站通用数据表格（基于 @tanstack/react-table 9.x 的原生特性组合 API）。
 *
 * **服务端模式（推荐）**：页面用 `useTableUrlState` 把分页/排序/筛选挂到 URL 上，
 * DataTable 只负责渲染 —— 状态天然可分享、可刷新恢复。
 *
 * **客户端模式**：不传 pageCount 与受控状态，表格内部排序/筛选/分页。
 *
 * 内置：加载骨架、空态、行点击、行选择 + 批量操作条、
 * 列显隐与密度切换（可选 localStorage 持久化，storageKey）。
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  pageCount,
  isLoading = false,
  skeletonRows = 8,
  sorting: sortingProp,
  onSortingChange,
  pagination: paginationProp,
  onPaginationChange,
  columnFilters: columnFiltersProp,
  onColumnFiltersChange,
  globalFilter: globalFilterProp,
  onGlobalFilterChange,
  onRowClick,
  getRowAttributes,
  enableRowSelection = false,
  bulkActions,
  toolbar,
  actions,
  viewOptions = true,
  initialColumnVisibility,
  emptyMessage,
  emptyRowAttributes,
  className,
  showPagination,
}: DataTableProps<TData>) {
  const { t } = useTranslation()

  const viewOptionsObj = typeof viewOptions === 'object' ? viewOptions : {}
  const storageKey = viewOptionsObj.storageKey
  const enableDensity = viewOptionsObj.enableDensity !== false

  // 客户端模式的内部受控状态（服务端模式下会被外部 props 覆盖）
  const [internalSorting, setInternalSorting] = useState<SortingState>([])
  const [internalPagination, setInternalPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })
  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(() =>
    storageKey
      ? (readStoredJson<ColumnVisibilityState>(`${storageKey}:cols`) ??
        initialColumnVisibility ??
        {})
      : (initialColumnVisibility ?? {}),
  )
  const [density, setDensity] = useState<TableDensity>(
    () => (storageKey ? readStoredJson<TableDensity>(`${storageKey}:density`) : undefined) ?? 'normal',
  )

  const manual = pageCount !== undefined
  const rowSelectionEnabled = enableRowSelection !== false && enableRowSelection !== undefined

  const onColumnVisibilityChange: OnChangeFn<ColumnVisibilityState> | undefined = storageKey
    ? (updater) => {
        setColumnVisibility((prev) => {
          const next = typeof updater === 'function' ? updater(prev) : updater
          writeStoredJson(`${storageKey}:cols`, next)
          return next
        })
      }
    : undefined

  const changeDensity = (next: TableDensity) => {
    if (storageKey) writeStoredJson(`${storageKey}:density`, next)
    setDensity(next)
  }

  // 注入选择列（放在最前）：列定义由调用方完全掌控，这里只在需要时补一列
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 同 columns，选择列用 any 承载 TValue
  const effectiveColumns = useMemo<AppColumnDef<TData, any>[]>(() => {
    if (!rowSelectionEnabled) return columns
    const selectColumn: AppColumnDef<TData, unknown> = {
      id: '__select',
      enableSorting: false,
      enableHiding: false,
      size: 32,
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() ? 'indeterminate' : false)
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label={t('dataTable.selectAll')}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label={t('dataTable.selectRow')}
          // 阻止冒泡到行点击
          onClick={(event) => event.stopPropagation()}
        />
      ),
    }
    return [selectColumn, ...columns]
  }, [columns, rowSelectionEnabled, t])

  const table = useTable<TableFeaturesType, TData>({
    data,
    columns: effectiveColumns,
    features: TABLE_FEATURES,
    state: {
      sorting: sortingProp ?? internalSorting,
      pagination: paginationProp ?? internalPagination,
      rowSelection,
      columnFilters: columnFiltersProp,
      columnVisibility,
      globalFilter: globalFilterProp,
    },
    enableRowSelection,
    manualPagination: manual,
    manualSorting: manual,
    manualFiltering: manual,
    pageCount,
    onSortingChange: onSortingChange ?? setInternalSorting,
    onPaginationChange: onPaginationChange ?? setInternalPagination,
    onColumnFiltersChange,
    onGlobalFilterChange,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: onColumnVisibilityChange ?? setColumnVisibility,
  })

  // 数据/列数变化后，若当前页超出范围则回退到最后一页（服务端分页时 pageCount 会随之更新）
  useEffect(() => {
    if (manual) return
    const lastIndex = Math.max(0, table.getPageCount() - 1)
    if (table.atoms.pagination.get().pageIndex > lastIndex) {
      table.setPageIndex(lastIndex)
    }
  }, [table, manual])

  const visibleColumnCount = table.getVisibleLeafColumns().length
  const hideableColumns = useMemo(
    () => table.getAllLeafColumns().filter((col) => col.getCanHide()),
    // table 实例在列定义变化时重建，随它重算
    [table],
  )
  const showViewDropdown =
    viewOptions !== false && (enableDensity || hideableColumns.length > 0)
  const showToolbar = Boolean(toolbar || actions || showViewDropdown)

  const shouldShowPagination =
    showPagination ?? (manual || table.getPageCount() > 1)

  const densityClass = DENSITY_CELL_CLASS[density]

  return (
    <div className={cn('flex flex-1 flex-col gap-2', className)}>
      {showToolbar && (
        <div className="flex flex-wrap items-center gap-2">
          {toolbar && <div className="flex flex-1 flex-wrap items-center gap-2">{toolbar}</div>}
          <div className="ml-auto flex items-center gap-2">
            {showViewDropdown && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 border-dashed"
                    aria-label={t('dataTable.viewOptions')}
                  >
                    <Settings2 className="size-4" />
                    <span className="hidden lg:inline">{t('dataTable.viewOptions')}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  {enableDensity && (
                    <>
                      <DropdownMenuLabel>{t('dataTable.density')}</DropdownMenuLabel>
                      {(['normal', 'compact'] as const).map((d) => (
                        <DropdownMenuCheckboxItem
                          key={d}
                          checked={density === d}
                          onCheckedChange={() => changeDensity(d)}
                          onSelect={(e) => e.preventDefault()}
                        >
                          {t(d === 'compact' ? 'dataTable.densityCompact' : 'dataTable.densityNormal')}
                        </DropdownMenuCheckboxItem>
                      ))}
                      {hideableColumns.length > 0 && <DropdownMenuSeparator />}
                    </>
                  )}
                  {hideableColumns.length > 0 && (
                    <>
                      <DropdownMenuLabel>{t('dataTable.showHideColumns')}</DropdownMenuLabel>
                      {hideableColumns.map((col) => (
                        <DropdownMenuCheckboxItem
                          key={col.id}
                          checked={col.getIsVisible()}
                          onCheckedChange={(value) => col.toggleVisibility(!!value)}
                          onSelect={(e) => e.preventDefault()}
                        >
                          {col.columnDef.meta?.displayName ?? col.id}
                        </DropdownMenuCheckboxItem>
                      ))}
                    </>
                  )}
                  {!enableDensity && hideableColumns.length === 0 && (
                    <DropdownMenuItem disabled>—</DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {actions}
          </div>
        </div>
      )}

      <div className={cn('overflow-x-auto rounded-md border', densityClass)}>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="group/row hover:bg-muted/50">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                      header.column.columnDef.meta?.className,
                      header.column.columnDef.meta?.thClassName,
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: skeletonRows }).map((_, i) => (
                <TableRow key={`skeleton-${i}`}>
                  {Array.from({ length: visibleColumnCount }).map((_, j) => (
                    <TableCell key={j}>
                      <div className="h-4 w-full animate-pulse rounded bg-muted" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? 'selected' : undefined}
                  className={cn('group/row', onRowClick && 'cursor-pointer')}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  {...(getRowAttributes?.(row.original) ?? {})}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        'bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                        cell.column.columnDef.meta?.className,
                        cell.column.columnDef.meta?.tdClassName,
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow {...(emptyRowAttributes ?? {})}>
                <TableCell
                  colSpan={visibleColumnCount}
                  className="h-24 px-3 text-center text-muted-foreground"
                >
                  {emptyMessage ?? t('dataTable.noResults')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {shouldShowPagination && <DataTablePagination table={table} className="mt-auto" />}
      {rowSelectionEnabled && bulkActions && (
        <DataTableBulkActions table={table}>{bulkActions}</DataTableBulkActions>
      )}
    </div>
  )
}

export { DataTableColumnHeader } from './column-header'
