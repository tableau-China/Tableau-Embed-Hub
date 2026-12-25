import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, BarChart3, ChevronRight, Folder, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ThumbnailCard, useThumbnailUrl } from '@/components/thumbnail-card'
import { ContentToolbar, type DisplayMode } from '@/features/tableau/content-toolbar'
import {
  fetchWorkbookViews,
  previewImageQueryOptions,
  type TableauView,
} from '@/features/tableau/lib/tableau-api'
import { tableauQueryKey } from '@/features/tableau/lib/tableau-subject'
import { formatDate } from '@/lib/i18n-format'

export interface WorkbookDetailProps {
  workbookId: string
  workbookName: string
  teamSlug: string
  updatedAt?: string
  ownerName?: string
  description?: string
  hasExtracts?: boolean
  project?: { id: string; name: string }
  cardMinWidth: number
  displayMode: DisplayMode
  onCardMinWidthChange: (value: number) => void
  onDisplayModeChange: (mode: DisplayMode) => void
}

/**
 * 对齐 Tableau Server `/#/workbooks/<id>/views` 的工作簿展示页：
 * 面包屑 + 工作簿标题/元信息 + 「视图 N」选项卡 + 4 列视图卡片网格。
 * 点击视图卡片进入全屏 view 页面（`/t/$teamSlug/views`）。
 */
export function WorkbookDetail({
  workbookId,
  workbookName,
  teamSlug,
  updatedAt,
  ownerName,
  description,
  hasExtracts,
  project,
  cardMinWidth,
  displayMode,
  onCardMinWidthChange,
  onDisplayModeChange,
}: WorkbookDetailProps) {
  const { t } = useTranslation()
  const [viewSort, setViewSort] = useState<'asc' | 'desc'>('asc')
  const { data: views, isLoading, error, refetch } = useQuery({
    queryKey: tableauQueryKey('views', workbookId),
    queryFn: () => fetchWorkbookViews(workbookId),
    retry: 1,
    staleTime: 10 * 60 * 1000,
  })

  const backSearch = project ? { project: project.id } : {}
  const sortedViews = views ? (viewSort === 'asc' ? views : [...views].reverse()) : undefined

  return (
    <div className="flex flex-col gap-4">
      {/* 面包屑：浏览 › 所属项目 › 工作簿名（对齐 Tableau Online 的层级路径） */}
      <div className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        <Button asChild variant="ghost" size="icon" className="size-8 shrink-0 text-muted-foreground">
          <Link
            to="/t/$teamSlug/workbooks"
            params={{ teamSlug }}
            search={backSearch}
            aria-label={t('workbooks.backToProjects')}
            title={t('workbooks.backToProjects')}
          >
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <Link
          to="/t/$teamSlug/workbooks"
          params={{ teamSlug }}
          search={{}}
          className="hover:text-foreground"
        >
          {t('workbooks.browseTitle')}
        </Link>
        {project && (
          <>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <Link
              to="/t/$teamSlug/workbooks"
              params={{ teamSlug }}
              search={{ project: project.id }}
              className="hover:text-foreground"
            >
              {project.name}
            </Link>
          </>
        )}
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span className="font-medium text-foreground">{workbookName}</span>
      </div>

      {/* 工作簿标题区（对齐 Tableau Online：图标 + 名称 + 所有者 / 修改时间 / 数据提取） */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded border bg-muted/40">
          <BarChart3 className="size-6 text-muted-foreground" strokeWidth={1.5} />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{workbookName}</h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            {ownerName && (
              <span>
                {t('workbooks.ownerLabel')}{' '}
                <span className="text-foreground">{ownerName}</span>
              </span>
            )}
            {updatedAt && (
              <span>
                {t('workbooks.updatedAt')} {formatDate(updatedAt)}
              </span>
            )}
            {hasExtracts && <span>{t('workbooks.extractLabel')}</span>}
          </div>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      </div>

      {/* 选项卡栏：目前仅「视图」有真实内容，不摆空壳 Tab */}
      <div className="flex items-center gap-6 border-b text-sm">
        <span className="border-b-2 border-primary pb-2 font-medium">
          {t('workbooks.viewsTab', { count: views?.length ?? 0 })}
        </span>
      </div>

      <ContentToolbar
        cardMinWidth={cardMinWidth}
        onCardMinWidthChange={onCardMinWidthChange}
        displayMode={displayMode}
        onDisplayModeChange={onDisplayModeChange}
        sortOptions={[
          { value: 'asc', label: t('workbooks.viewSortAsc') },
          { value: 'desc', label: t('workbooks.viewSortDesc') },
        ]}
        sortValue={viewSort}
        onSortChange={(value) => setViewSort(value as 'asc' | 'desc')}
      />

      {isLoading && (
        <div className="flex h-[30vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {error && (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <p className="text-sm text-destructive">{t('views.loadError')}</p>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              {t('views.retry')}
            </Button>
          </CardContent>
        </Card>
      )}

      {sortedViews && (
        <div
          className={displayMode === 'grid' ? 'grid gap-4' : 'flex flex-col gap-2'}
          style={
            displayMode === 'grid'
              ? { gridTemplateColumns: `repeat(auto-fill, minmax(${cardMinWidth}px, 1fr))` }
              : undefined
          }
        >
          {sortedViews.map((view) =>
            displayMode === 'grid' ? (
              <ThumbnailCard
                key={view.id}
                id={view.id}
                name={view.name}
                subtitle={workbookName}
                hideSubtitle
                linkTo="/t/$teamSlug/views"
                linkParams={{ teamSlug }}
                linkSearch={{ workbook: workbookId, view: view.id }}
                thumbnailQuery={previewImageQueryOptions('view', view.id)}
                aspectRatio="16 / 10"
                showInfo
                infoMetaRows={[
                  { label: t('thumbnailCard.workbook'), value: workbookName },
                  { label: t('thumbnailCard.id'), value: view.id },
                ]}
                menuPreset="favorites"
              />
            ) : (
              <ViewListRow
                key={view.id}
                view={view}
                workbookName={workbookName}
                workbookId={workbookId}
                teamSlug={teamSlug}
              />
            ),
          )}
        </div>
      )}
    </div>
  )
}

/** 清单检视下的视图行 */
function ViewListRow({
  view,
  workbookName,
  workbookId,
  teamSlug,
}: {
  view: TableauView
  workbookName: string
  workbookId: string
  teamSlug: string
}) {
  const [thumbRef, thumbnailUrl] = useThumbnailUrl({
    query: previewImageQueryOptions('view', view.id),
  })
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2 transition-shadow hover:shadow-sm">
      <Link
        to="/t/$teamSlug/views"
        params={{ teamSlug }}
        search={{ workbook: workbookId, view: view.id }}
        className="flex aspect-[16/10] w-14 shrink-0 items-center justify-center overflow-hidden rounded border bg-muted/40"
      >
        <div ref={thumbRef} className="size-full">
          {thumbnailUrl ? (
            <img src={thumbnailUrl} alt={view.name} className="size-full object-cover" />
          ) : (
            <Folder className="size-5 text-muted-foreground/45" />
          )}
        </div>
      </Link>
      <Link
        to="/t/$teamSlug/views"
        params={{ teamSlug }}
        search={{ workbook: workbookId, view: view.id }}
        className="min-w-0 flex-1 truncate text-sm font-semibold hover:underline"
        title={view.name}
      >
        {view.name}
      </Link>
      <span className="hidden max-w-[30%] truncate text-xs text-muted-foreground md:block">
        {workbookName}
      </span>
    </div>
  )
}
