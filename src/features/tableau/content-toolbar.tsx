import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, Filter, LayoutGrid, List } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

export type DisplayMode = 'grid' | 'list'

export interface SortOption {
  value: string
  label: string
}

export interface ContentToolbarProps {
  /** 卡片最小宽度（px），对应 Tableau 的卡片大小滑块 */
  cardMinWidth: number
  onCardMinWidthChange: (value: number) => void
  displayMode: DisplayMode
  onDisplayModeChange: (mode: DisplayMode) => void
  sortOptions?: SortOption[]
  sortValue?: string
  onSortChange?: (value: string) => void
  /** 「内容类型: 全部」下拉（项目详情页的混排内容用） */
  contentTypeOptions?: SortOption[]
  contentTypeValue?: string
  onContentTypeChange?: (value: string) => void
  /** 筛选弹层内容；不传则不显示漏斗按钮 */
  filterContent?: ReactNode
  /** 左侧操作区（浏览页里放标题 + 「顶层项目」下拉 + 全选） */
  left?: ReactNode
}

/** 对齐 Tableau Online 内容页右侧工具条：卡大小 / 查看方式 / 排序依据 / 切换筛选器 */
export function ContentToolbar({
  cardMinWidth,
  onCardMinWidthChange,
  displayMode,
  onDisplayModeChange,
  sortOptions,
  sortValue,
  onSortChange,
  contentTypeOptions,
  contentTypeValue,
  onContentTypeChange,
  filterContent,
  left,
}: ContentToolbarProps) {
  const { t } = useTranslation()
  const activeSort = sortOptions?.find((o) => o.value === sortValue)
  const activeContentType = contentTypeOptions?.find((o) => o.value === contentTypeValue)

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {left}

      <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        {/* 卡大小（Tableau Online 文案：卡大小: [滑块]） */}
        <label className="flex items-center gap-2">
          <span>{t('workbooks.cardSizeLabel')}</span>
          <input
            type="range"
            min={180}
            max={420}
            step={20}
            value={cardMinWidth}
            onChange={(e) => onCardMinWidthChange(Number(e.target.value))}
            aria-label={t('workbooks.cardSize')}
            title={t('workbooks.cardSize')}
            className="h-1 w-24 cursor-pointer appearance-none rounded-full bg-muted-foreground/25 accent-primary outline-none [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-muted-foreground/40 [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow-sm"
          />
        </label>

        {/* 查看方式：网格视图 / 列表视图 */}
        <div className="flex items-center gap-1">
          <span className="hidden sm:inline">{t('workbooks.displayModeLabel')}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-1 px-1 text-muted-foreground hover:text-foreground"
                aria-label={t('workbooks.displayMode')}
              >
                {displayMode === 'grid' ? (
                  <LayoutGrid className="size-4" />
                ) : (
                  <List className="size-4" />
                )}
                <span className="hidden text-xs text-foreground sm:inline">
                  {displayMode === 'grid' ? t('workbooks.gridView') : t('workbooks.listView')}
                </span>
                <ChevronDown className="size-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onDisplayModeChange('grid')}>
                <LayoutGrid className="mr-2 size-4" />
                <span className="flex-1">{t('workbooks.gridView')}</span>
                {displayMode === 'grid' && <span aria-hidden="true">✓</span>}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDisplayModeChange('list')}>
                <List className="mr-2 size-4" />
                <span className="flex-1">{t('workbooks.listView')}</span>
                {displayMode === 'list' && <span aria-hidden="true">✓</span>}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* 排序依据（Tableau Online 样式：标签在左，选中值带下划线 + 箭头） */}
        {sortOptions && sortValue && onSortChange && (
          <div className="flex items-center gap-1">
            <span className="hidden sm:inline">{t('workbooks.sortLabel')}:</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1 rounded-none border-b border-muted-foreground/40 px-1 text-xs text-foreground hover:text-foreground"
                >
                  <span className="font-medium">{activeSort?.label}</span>
                  <ChevronDown className="size-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {sortOptions.map((option) => (
                  <DropdownMenuItem key={option.value} onClick={() => onSortChange(option.value)}>
                    <span className="flex-1">{option.label}</span>
                    {sortValue === option.value && <span aria-hidden="true">✓</span>}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        {/* 内容类型：全部 / 项目 / 工作簿 / 数据源 / 流程 */}
        {contentTypeOptions && contentTypeValue && onContentTypeChange && (
          <div className="flex items-center gap-1">
            <span className="hidden sm:inline">{t('workbooks.contentTypeLabel')}:</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1 rounded-none border-b border-muted-foreground/40 px-1 text-xs text-foreground hover:text-foreground"
                >
                  <span className="font-medium">{activeContentType?.label}</span>
                  <ChevronDown className="size-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {contentTypeOptions.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => onContentTypeChange(option.value)}
                  >
                    <span className="flex-1">{option.label}</span>
                    {contentTypeValue === option.value && <span aria-hidden="true">✓</span>}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        {/* 切换筛选器（漏斗） */}
        {filterContent && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground hover:text-foreground"
                aria-label={t('workbooks.filterToggle')}
                title={t('workbooks.filterToggle')}
              >
                <Filter className="size-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64">
              {filterContent}
            </PopoverContent>
          </Popover>
        )}
      </div>
    </div>
  )
}
