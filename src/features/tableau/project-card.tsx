import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Folder, Info, MoreHorizontal } from 'lucide-react'

import { Checkbox } from '@/components/ui/checkbox'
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
import { useThumbnailUrl } from '@/components/thumbnail-card'
import { previewImageQueryOptions } from '@/features/tableau/lib/tableau-api'
import type { TableauProjectSummary } from '@/features/tableau/lib/project-group'
import { cn } from '@/lib/utils'

export interface ProjectCardProps {
  project: TableauProjectSummary
  /** 团队作用域路由参数（让卡片成为可分享、支持浏览器前进/后退的真实链接） */
  linkParams: { teamSlug: string }
  /** 网格检视 / 清单检视（对齐 Tableau 的显示方式切换） */
  variant?: 'grid' | 'list'
  selected?: boolean
  onToggleSelected?: (id: string, selected: boolean) => void
  className?: string
}

/** Tableau 官方风格的文件夹占位：浅灰柱形/圆点底纹 + 居中文件夹轮廓 */
function FolderCoverPlaceholder() {
  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden bg-muted/40">
      <div className="pointer-events-none absolute inset-x-4 bottom-0 flex h-2/3 items-end gap-2 opacity-60">
        <div className="h-1/3 w-1/5 rounded-t bg-muted-foreground/10" />
        <div className="h-2/3 w-1/5 rounded-t bg-muted-foreground/10" />
        <div className="h-1/2 w-1/5 rounded-t bg-muted-foreground/10" />
        <div className="h-4/5 w-1/5 rounded-t bg-muted-foreground/10" />
      </div>
      <div className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle_at_center,var(--color-muted-foreground)/0.08_1.5px,transparent_1.5px)] [background-size:14px_14px]" />
      <Folder className="relative size-12 text-muted-foreground/45" strokeWidth={1.25} />
    </div>
  )
}

/**
 * 工作簿页「按项目」卡片，对齐 Tableau Server `/#/explore` 的样式：
 * 上方大封面（自定义图片 URL → 首个 Tableau 工作簿预览图 → 文件夹占位），
 * 下方项目名 / 描述 / 信息 / 收藏 / 更多操作，顶部复选框用于多选。
 */
export function ProjectCard({
  project,
  linkParams,
  variant = 'grid',
  selected = false,
  onToggleSelected,
  className,
}: ProjectCardProps) {
  const { t } = useTranslation()
  const [infoOpen, setInfoOpen] = useState(false)
  const cardKey = project.id || project.name
  const thumbnailSource = project.coverImageUrl
    ? { url: project.coverImageUrl }
    : project.previewWorkbookId
      ? { query: previewImageQueryOptions('workbook', project.previewWorkbookId) }
      : undefined
  const [thumbRef, thumbnailUrl] = useThumbnailUrl(thumbnailSource)

  if (variant === 'list') {
    return (
      <div
        data-project-card={cardKey}
        aria-current={selected ? 'true' : undefined}
        className={cn(
          'group flex items-center gap-3 rounded-lg border bg-card px-3 py-2 transition-all hover:shadow-sm',
          selected && 'border-primary ring-2 ring-primary/30',
          className,
        )}
      >
        {onToggleSelected && (
          <Checkbox
            checked={selected}
            onCheckedChange={(checked) => onToggleSelected(cardKey, checked === true)}
            aria-label={t('workbooks.selectProject', { project: project.name || cardKey })}
          />
        )}
        <Link
          to="/t/$teamSlug/workbooks"
          params={linkParams}
          search={{ project: cardKey }}
          className="flex aspect-[16/10] w-14 shrink-0 items-center justify-center overflow-hidden rounded border bg-muted/40"
        >
          <div ref={thumbRef} className="size-full">
            {thumbnailUrl ? (
              <img
                src={thumbnailUrl}
                alt={project.name || t('workbooks.projectThumbnail')}
                className="size-full object-cover"
              />
            ) : (
              <FolderCoverPlaceholder />
            )}
          </div>
        </Link>
        <Link
          to="/t/$teamSlug/workbooks"
          params={linkParams}
          search={{ project: cardKey }}
          className="min-w-0 flex-1 truncate text-sm font-semibold hover:underline"
          title={project.name || undefined}
        >
          {project.name || '—'}
        </Link>
        {project.description && (
          <p className="hidden max-w-[40%] truncate text-xs text-muted-foreground md:block" title={project.description}>
            {project.description}
          </p>
        )}
        <span className="shrink-0 text-xs text-muted-foreground">
          {t('workbooks.projectWorkbooksCount', { count: project.workbookCount })}
        </span>
        <Popover open={infoOpen} onOpenChange={setInfoOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={t('workbooks.projectDetails')}
              title={t('workbooks.projectDetails')}
              className="rounded p-0.5 text-muted-foreground hover:text-foreground"
            >
              <Info className="size-3.5" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-64 text-xs" align="end">
            <p className="font-semibold">{project.name || cardKey}</p>
            <p className="mt-1 text-muted-foreground">
              {t('workbooks.projectWorkbooksCount', { count: project.workbookCount })}
            </p>
            {project.description && (
              <p className="mt-1 break-all text-muted-foreground">{project.description}</p>
            )}
          </PopoverContent>
        </Popover>
      </div>
    )
  }

  return (
    <div
      data-project-card={cardKey}
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-lg border bg-card transition-all',
        'hover:shadow-md focus-within:ring-2 focus-within:ring-ring',
        selected && 'border-primary ring-2 ring-primary/30',
        className,
      )}
    >
      {/* 上半部分：大封面预览（点击卡片进入项目） */}
      <Link
        to="/t/$teamSlug/workbooks"
        params={linkParams}
        search={{ project: cardKey }}
        className="relative block aspect-[16/10] overflow-hidden bg-muted/40"
      >
        <div ref={thumbRef} className="size-full">
          {thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              alt={project.name || t('workbooks.projectThumbnail')}
              className="size-full object-cover transition-transform group-hover:scale-[1.02]"
            />
          ) : (
            <FolderCoverPlaceholder />
          )}
        </div>
      </Link>

      {/* 左上角复选框（与卡片链接并列，避免触发导航） */}
      {onToggleSelected && (
        <div className="absolute left-2 top-2 z-10">
          <Checkbox
            checked={selected}
            onCheckedChange={(checked) => onToggleSelected(cardKey, checked === true)}
            aria-label={t('workbooks.selectProject', { project: project.name || cardKey })}
            className="bg-background/90"
          />
        </div>
      )}

      {/* 下半部分：标题 + 描述 + 元数据行（对齐 Tableau 卡片） */}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <Link
          to="/t/$teamSlug/workbooks"
          params={linkParams}
          search={{ project: cardKey }}
          className="truncate text-sm font-semibold hover:underline"
          title={project.name || undefined}
        >
          {project.name || '—'}
        </Link>
        {project.description && (
          <p
            className="line-clamp-2 text-xs text-muted-foreground"
            title={project.description}
          >
            {project.description}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-1.5 pt-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-xs text-muted-foreground">
              {t('workbooks.projectWorkbooksCount', { count: project.workbookCount })}
            </span>
            <Popover open={infoOpen} onOpenChange={setInfoOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label={t('workbooks.projectDetails')}
                  title={t('workbooks.projectDetails')}
                  className="rounded p-0.5 text-muted-foreground hover:text-foreground"
                >
                  <Info className="size-3.5" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-64 text-xs" align="start">
                <p className="font-semibold">{project.name || cardKey}</p>
                <p className="mt-1 text-muted-foreground">
                  {t('workbooks.projectWorkbooksCount', { count: project.workbookCount })}
                </p>
                {project.description && (
                  <p className="mt-1 break-all text-muted-foreground">{project.description}</p>
                )}
              </PopoverContent>
            </Popover>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={t('workbooks.projectMoreActions')}
                title={t('workbooks.projectMoreActions')}
                className="rounded p-0.5 text-muted-foreground hover:text-foreground"
              >
                <MoreHorizontal className="size-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link
                  to="/t/$teamSlug/workbooks"
                  params={linkParams}
                  search={{ project: cardKey }}
                >
                  {t('workbooks.openProject')}
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}
