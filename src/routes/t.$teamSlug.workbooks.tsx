// Tableau feature route. Remove this file together with src/features/tableau — steps are in src/features/registry.ts.
import { createFileRoute, Link, useSearch } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Fragment, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, ArrowLeft, ChevronDown, ChevronRight, Folder, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ThumbnailCard, useThumbnailUrl } from '@/components/thumbnail-card'
import {
  ContentToolbar,
  type DisplayMode,
  type SortOption,
} from '@/features/tableau/content-toolbar'
import { ProjectCard } from '@/features/tableau/project-card'
import { WorkbookDetail } from '@/features/tableau/workbook-detail'
import { ContentCard } from '@/features/tableau/content-cards'
import {
  groupWorkbooksByProject,
  workbookInProject,
  type TableauProjectSummary,
} from '@/features/tableau/lib/project-group'
import {
  datasourcesQueryOptions,
  flowsQueryOptions,
  previewImageQueryOptions,
  projectsQueryOptions,
  workbooksQueryOptions,
  type TableauDatasource,
  type TableauFlow,
  type TableauWorkbook,
} from '@/features/tableau/lib/tableau-api'
import { formatDate } from '@/lib/i18n-format'

export const Route = createFileRoute('/t/$teamSlug/workbooks')({
  /** 项目下钻与浏览方式都进 URL：顶部面包屑、返回上一层、浏览器前进/后退全部生效 */
  validateSearch: (
    search: Record<string, unknown>,
  ): { project?: string; workbook?: string; view?: 'workbook' } => ({
    ...(typeof search.project === 'string' && search.project ? { project: search.project } : {}),
    ...(typeof search.workbook === 'string' && search.workbook
      ? { workbook: search.workbook }
      : {}),
    ...(search.view === 'workbook' ? { view: 'workbook' as const } : {}),
  }),
  component: WorkbooksPage,
})

type BrowseScope = 'top' | 'projects' | 'workbooks'
type ProjectSort = 'name' | 'count'
type ContentKind = 'project' | 'workbook' | 'datasource' | 'flow'
type ContentSort = 'type' | 'name' | 'updated'

interface MixedContentItem {
  id: string
  kind: ContentKind
  name: string
  updatedAt?: string
  project?: TableauProjectSummary
  workbook?: TableauWorkbook
  datasource?: TableauDatasource
  flow?: TableauFlow
}

/** 按 Tableau 的卡片大小滑块动态计算列宽 */
function gridStyle(cardMinWidth: number): React.CSSProperties {
  return { gridTemplateColumns: `repeat(auto-fill, minmax(${cardMinWidth}px, 1fr))` }
}

function WorkbooksPage() {
  const { t } = useTranslation()
  const projectSortOptions: SortOption[] = useMemo(
    () => [
      { value: 'name', label: t('workbooks.sortNameAsc') },
      { value: 'count', label: t('workbooks.sortCountDesc') },
    ],
    [t],
  )
  const { teamSlug } = Route.useParams()
  const { project: projectParam, workbook: workbookParam, view: viewParam } = useSearch({
    from: '/t/$teamSlug/workbooks',
  })
  // 「顶层项目 / 所有项目 / 所有工作簿」——对齐 Tableau Online「浏览」页的顶层范围下拉
  const [scope, setScope] = useState<BrowseScope>(
    viewParam === 'workbook' ? 'workbooks' : 'top',
  )
  const [sort, setSort] = useState<ProjectSort>('name')
  const [cardMinWidth, setCardMinWidth] = useState(280)
  const [displayMode, setDisplayMode] = useState<DisplayMode>('grid')
  const [filterText, setFilterText] = useState('')
  const [onlyWithWorkbooks, setOnlyWithWorkbooks] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())
  const [contentType, setContentType] = useState<'all' | ContentKind>('all')
  const [contentSort, setContentSort] = useState<ContentSort>('type')
  const [selectedContentIds, setSelectedContentIds] = useState<Set<string>>(() => new Set())
  // 查询选项与"内容名解析"（定时计划页）共用：同一 queryKey = 同一份缓存
  const {
    data: workbooks,
    isLoading: loadingWorkbooks,
    error: workbooksError,
    refetch: refetchWorkbooks,
  } = useQuery(workbooksQueryOptions())
  const {
    data: projects,
    isLoading: loadingProjects,
    error: projectsError,
    refetch: refetchProjects,
  } = useQuery(projectsQueryOptions())
  const { data: datasources } = useQuery(datasourcesQueryOptions())
  const { data: flows } = useQuery(flowsQueryOptions())

  /** 项目卡片数据：保留空项目，工作簿按 location.id / projectName 归位 */
  const projectSummaries = useMemo(
    () => groupWorkbooksByProject(projects ?? [], workbooks ?? []),
    [projects, workbooks],
  )

  /** 首页只显示顶层项目（与 Tableau「探索」一致），嵌套项目在父项目详情页展示 */
  const visibleProjects = useMemo(() => {
    const keyword = filterText.trim().toLowerCase()
    const filtered = projectSummaries.filter((p) => {
      if (scope === 'top' && p.parentProjectId) return false
      if (onlyWithWorkbooks && p.workbookCount === 0) return false
      if (
        keyword &&
        !p.name.toLowerCase().includes(keyword) &&
        !(p.description ?? '').toLowerCase().includes(keyword)
      ) {
        return false
      }
      return true
    })
    return [...filtered].sort((a, b) =>
      sort === 'count'
        ? b.workbookCount - a.workbookCount || a.name.localeCompare(b.name, 'zh-CN')
        : a.name.localeCompare(b.name, 'zh-CN'),
    )
  }, [projectSummaries, filterText, onlyWithWorkbooks, sort, scope])

  const allVisibleSelected =
    visibleProjects.length > 0 &&
    visibleProjects.every((p) => selectedIds.has(p.id || p.name))

  const toggleSelected = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    setSelectedIds((prev) => {
      if (allVisibleSelected) {
        const next = new Set(prev)
        for (const p of visibleProjects) next.delete(p.id || p.name)
        return next
      }
      return new Set([...prev, ...visibleProjects.map((p) => p.id || p.name)])
    })
  }

  const selectedProject = useMemo(() => {
    if (!projectParam) return null
    return (
      projectSummaries.find(
        (p) =>
          p.id === projectParam || p.name === projectParam || `name:${p.name}` === projectParam,
      ) ?? null
    )
  }, [projectParam, projectSummaries])

  /** Tableau Server 项目页同样把子项目与工作簿放在同一个内容网格里 */
  const childProjects = useMemo(() => {
    if (!selectedProject?.id) return []
    return projectSummaries.filter((p) => p.parentProjectId === selectedProject.id)
  }, [projectSummaries, selectedProject])

  /** 按 parentProjectId 回溯完整项目层级，供面包屑与「返回上一层」使用 */
  const ancestors = useMemo(() => {
    const chain: typeof projectSummaries = []
    if (!selectedProject) return chain
    let current = selectedProject
    const seen = new Set<string>()
    while (current.parentProjectId && !seen.has(current.id)) {
      seen.add(current.id)
      const parent = projectSummaries.find((p) => p.id === current.parentProjectId)
      if (!parent) break
      chain.unshift(parent)
      current = parent
    }
    return chain
  }, [projectSummaries, selectedProject])

  const parentProject = ancestors[ancestors.length - 1]
  const backSearch = parentProject ? { project: parentProject.id || parentProject.name } : {}

  const visibleWorkbooks = useMemo(() => {
    if (!workbooks) return []
    if (!projectParam && !workbookParam) return scope === 'workbooks' ? workbooks : []
    if (!selectedProject) return []
    return workbooks.filter((wb) => workbookInProject(wb, selectedProject))
  }, [workbooks, projectParam, workbookParam, selectedProject, scope])

  /** 项目详情页的混排内容（Tableau Online：子项目 / 工作簿 / 数据源 / 流程 同一网格，不分区） */
  const projectDatasources = useMemo(
    () => (datasources ?? []).filter((d) => d.projectId === selectedProject?.id),
    [datasources, selectedProject],
  )
  const projectFlows = useMemo(
    () => (flows ?? []).filter((f) => f.projectId === selectedProject?.id),
    [flows, selectedProject],
  )
  const mixedContent = useMemo<MixedContentItem[]>(() => {
    if (!selectedProject) return []
    return [
      ...childProjects.map((project) => ({
        id: project.id || project.name,
        kind: 'project' as const,
        name: project.name,
        project,
      })),
      ...visibleWorkbooks.map((workbook) => ({
        id: workbook.id,
        kind: 'workbook' as const,
        name: workbook.name,
        updatedAt: workbook.updatedAt,
        workbook,
      })),
      ...projectDatasources.map((datasource) => ({
        id: datasource.id,
        kind: 'datasource' as const,
        name: datasource.name,
        updatedAt: datasource.updatedAt,
        datasource,
      })),
      ...projectFlows.map((flow) => ({
        id: flow.id,
        kind: 'flow' as const,
        name: flow.name,
        updatedAt: flow.updatedAt,
        flow,
      })),
    ]
  }, [childProjects, visibleWorkbooks, projectDatasources, projectFlows, selectedProject])

  const visibleMixedContent = useMemo(() => {
    const kindOrder: Record<ContentKind, number> = {
      project: 0,
      workbook: 1,
      datasource: 2,
      flow: 3,
    }
    const list = mixedContent.filter((i) => contentType === 'all' || i.kind === contentType)
    return [...list].sort((a, b) => {
      if (contentSort === 'name') return a.name.localeCompare(b.name, 'zh-CN')
      if (contentSort === 'updated') return (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '')
      return (
        kindOrder[a.kind] - kindOrder[b.kind] || a.name.localeCompare(b.name, 'zh-CN')
      )
    })
  }, [mixedContent, contentType, contentSort])

  const allContentSelected =
    visibleMixedContent.length > 0 &&
    visibleMixedContent.every((i) => selectedContentIds.has(i.id))

  const toggleContentSelected = (id: string, checked: boolean) => {
    setSelectedContentIds((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const toggleSelectAllContent = () => {
    setSelectedContentIds((prev) => {
      if (allContentSelected) {
        const next = new Set(prev)
        for (const i of visibleMixedContent) next.delete(i.id)
        return next
      }
      return new Set([...prev, ...visibleMixedContent.map((i) => i.id)])
    })
  }

  const selectedWorkbook = useMemo(
    () =>
      workbookParam
        ? workbooks?.find((w) => w.id === workbookParam || w.name === workbookParam)
        : undefined,
    [workbooks, workbookParam],
  )

  const workbookProject = useMemo(() => {
    if (!selectedWorkbook) return undefined
    return projectSummaries.find(
      (p) =>
        (selectedWorkbook.projectId && p.id === selectedWorkbook.projectId) ||
        (selectedWorkbook.projectName && p.name === selectedWorkbook.projectName),
    )
  }, [projectSummaries, selectedWorkbook])

  // 项目列表失败但工作簿已拿到时，仍能从工作簿合成项目卡片，不必整页报错
  const hasBlockingError = Boolean(workbooksError ?? (projectsError && !workbooks))
  const isInitialLoading =
    (loadingWorkbooks || (!projectParam && scope !== 'workbooks' && loadingProjects)) &&
    !workbooks &&
    !projects

  const handleRetry = () => {
    void refetchWorkbooks()
    void refetchProjects()
  }

  const projectFilterContent = (
    <div className="flex flex-col gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="workbook-project-filter">{t('workbooks.filterByName')}</Label>
        <Input
          id="workbook-project-filter"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder={t('workbooks.filterByNamePlaceholder')}
        />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="workbook-only-with-workbooks"
          checked={onlyWithWorkbooks}
          onCheckedChange={(checked) => setOnlyWithWorkbooks(checked === true)}
        />
        <Label htmlFor="workbook-only-with-workbooks" className="text-xs font-normal">
          {t('workbooks.onlyWithWorkbooks')}
        </Label>
      </div>
      {(filterText || onlyWithWorkbooks) && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setFilterText('')
            setOnlyWithWorkbooks(false)
          }}
        >
          {t('common.clear')}
        </Button>
      )}
    </div>
  )

  return (
    <div className="flex flex-col gap-6">
      {/* 项目下钻时顶部导航同步变化：返回上一层 + 面包屑 + 项目名作为 H1 */}
      {workbookParam && !projectParam ? (
        selectedWorkbook ? (
          <WorkbookDetail
            workbookId={selectedWorkbook.id}
            workbookName={selectedWorkbook.name}
            teamSlug={teamSlug}
            updatedAt={selectedWorkbook.updatedAt}
            ownerName={selectedWorkbook.ownerName}
            description={selectedWorkbook.description}
            hasExtracts={selectedWorkbook.hasExtracts}
            cardMinWidth={cardMinWidth}
            displayMode={displayMode}
            onCardMinWidthChange={setCardMinWidth}
            onDisplayModeChange={setDisplayMode}
            project={
              workbookProject
                ? { id: workbookProject.id, name: workbookProject.name }
                : selectedWorkbook.projectName
                  ? { id: selectedWorkbook.projectName, name: selectedWorkbook.projectName }
                  : undefined
            }
          />
        ) : (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              {t('workbooks.empty')}
            </CardContent>
          </Card>
        )
      ) : projectParam ? (
        <>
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
            {ancestors.map((ancestor) => (
              <Fragment key={ancestor.id || ancestor.name}>
                <ChevronRight className="size-3.5" aria-hidden="true" />
                <Link
                  to="/t/$teamSlug/workbooks"
                  params={{ teamSlug }}
                  search={{ project: ancestor.id || ancestor.name }}
                  className="hover:text-foreground"
                >
                  {ancestor.name}
                </Link>
              </Fragment>
            ))}
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <span className="font-medium text-foreground">
              {selectedProject?.name || projectParam}
            </span>
          </div>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                {selectedProject?.name || projectParam}
              </h1>
              <p className="text-muted-foreground text-sm">
                {selectedProject
                  ? (selectedProject.description ??
                    t('workbooks.projectWorkbooksCount', { count: selectedProject.workbookCount }))
                  : t('workbooks.projectNotFound')}
              </p>
            </div>
            {selectedProject?.coverImageUrl && (
              <img
                src={selectedProject.coverImageUrl}
                alt={selectedProject.name}
                className="h-16 w-24 rounded-md border object-cover"
              />
            )}
          </div>
          <ContentToolbar
            cardMinWidth={cardMinWidth}
            onCardMinWidthChange={setCardMinWidth}
            displayMode={displayMode}
            onDisplayModeChange={setDisplayMode}
            sortOptions={[
              { value: 'type', label: t('workbooks.sortType') },
              { value: 'name', label: t('workbooks.sortNameAsc') },
              { value: 'updated', label: t('workbooks.sortUpdated') },
            ]}
            sortValue={contentSort}
            onSortChange={(value) => setContentSort(value as ContentSort)}
            contentTypeOptions={[
              { value: 'all', label: t('workbooks.contentTypeAll') },
              { value: 'project', label: t('workbooks.contentTypeProject') },
              { value: 'workbook', label: t('workbooks.contentTypeWorkbook') },
              { value: 'datasource', label: t('workbooks.contentTypeDatasource') },
              { value: 'flow', label: t('workbooks.contentTypeFlow') },
            ]}
            contentTypeValue={contentType}
            onContentTypeChange={(value) => setContentType(value as 'all' | ContentKind)}
            left={
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="ghost" size="sm" onClick={toggleSelectAllContent}>
                  {allContentSelected ? t('workbooks.clearSelection') : t('workbooks.selectAll')}
                </Button>
                {selectedContentIds.size > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {t('workbooks.selectedCount', { count: selectedContentIds.size })}
                  </span>
                )}
              </div>
            }
          />
        </>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{t('workbooks.browseTitle')}</h1>
          {/* Tableau Online「浏览」的范围下拉：顶层项目 / 所有项目 / 所有工作簿 */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-1 rounded-none border-b border-muted-foreground/40 px-1 text-sm text-muted-foreground hover:text-foreground"
              >
                {scope === 'top'
                  ? `${t('workbooks.scopeTop')} ${projectSummaries.filter((p) => !p.parentProjectId).length}`
                  : scope === 'projects'
                    ? `${t('workbooks.scopeAllProjects')} ${projectSummaries.length}`
                    : `${t('workbooks.scopeAllWorkbooks')} ${workbooks?.length ?? 0}`}
                <ChevronDown className="size-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => setScope('top')}>
                {t('workbooks.scopeTop')} {projectSummaries.filter((p) => !p.parentProjectId).length}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setScope('projects')}>
                {t('workbooks.scopeAllProjects')} {projectSummaries.length}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setScope('workbooks')}>
                {t('workbooks.scopeAllWorkbooks')} {workbooks?.length ?? 0}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="sm" onClick={toggleSelectAll}>
            {allVisibleSelected ? t('workbooks.clearSelection') : t('workbooks.selectAll')}
          </Button>
          {selectedIds.size > 0 && (
            <span className="text-xs text-muted-foreground">
              {t('workbooks.selectedCount', { count: selectedIds.size })}
            </span>
          )}
          {Boolean(workbooksError || projectsError) && (
            <Button variant="outline" size="sm" onClick={handleRetry}>
              {t('views.retry')}
            </Button>
          )}
          <div className="ml-auto">
            <ContentToolbar
              cardMinWidth={cardMinWidth}
              onCardMinWidthChange={setCardMinWidth}
              displayMode={displayMode}
              onDisplayModeChange={setDisplayMode}
              sortOptions={projectSortOptions}
              sortValue={sort}
              onSortChange={(value) => setSort(value as ProjectSort)}
              filterContent={projectFilterContent}
            />
          </div>
        </div>
      )}

      {isInitialLoading && (
        <div className="flex h-[40vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {hasBlockingError && (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <AlertCircle className="size-8 text-destructive" />
            <p className="font-medium text-destructive">{t('workbooks.error')}</p>
            <p className="max-w-md text-sm text-muted-foreground">{t('workbooks.errorHint')}</p>
          </CardContent>
        </Card>
      )}

      {/* 浏览：顶层项目（默认）/ 所有项目 / 所有工作簿 —— 对齐 Tableau Online explore */}
      {!projectParam &&
        !workbookParam &&
        !hasBlockingError &&
        !isInitialLoading && (
          <>
            {scope === 'workbooks' ? (
              <WorkbookGrid
                workbooks={visibleWorkbooks}
                teamSlug={teamSlug}
                cardMinWidth={cardMinWidth}
                displayMode={displayMode}
              />
            ) : visibleProjects.length > 0 ? (
              <div
                className={
                  displayMode === 'grid'
                    ? 'grid gap-4'
                    : 'flex flex-col gap-2'
                }
                style={displayMode === 'grid' ? gridStyle(cardMinWidth) : undefined}
              >
                {visibleProjects.map((project) => (
                  <ProjectCard
                    key={project.id || project.name}
                    project={project}
                    linkParams={{ teamSlug }}
                    variant={displayMode}
                    selected={selectedIds.has(project.id || project.name)}
                    onToggleSelected={toggleSelected}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  {t('workbooks.projectsEmpty')}
                </CardContent>
              </Card>
            )}
          </>
        )}

      {/* 项目详情：对齐 Tableau Online 的项目页 —— 子项目 / 工作簿 / 数据源 / 流程同一混排网格，不分区 */}
      {projectParam && !hasBlockingError && !isInitialLoading && (
        <>
          {visibleMixedContent.length > 0 ? (
            <div
              className={displayMode === 'grid' ? 'grid gap-4' : 'flex flex-col gap-2'}
              style={displayMode === 'grid' ? gridStyle(cardMinWidth) : undefined}
            >
              {visibleMixedContent.map((item) => {
                if (item.kind === 'project' && item.project) {
                  return (
                    <ProjectCard
                      key={`project:${item.id}`}
                      project={item.project}
                      linkParams={{ teamSlug }}
                      variant={displayMode}
                      selected={selectedContentIds.has(item.id)}
                      onToggleSelected={toggleContentSelected}
                    />
                  )
                }
                if (item.kind === 'workbook' && item.workbook) {
                  const wb = item.workbook
                  if (displayMode === 'list') {
                    return <WorkbookListRow key={`workbook:${wb.id}`} workbook={wb} teamSlug={teamSlug} />
                  }
                  return (
                    <ThumbnailCard
                      key={`workbook:${wb.id}`}
                      id={wb.id}
                      name={wb.name}
                      subtitle={wb.description ?? wb.projectName}
                      hideSubtitle={!wb.description && !wb.projectName}
                      linkTo="/t/$teamSlug/workbooks"
                      linkParams={{ teamSlug }}
                      linkSearch={{ workbook: wb.id }}
                      thumbnailQuery={previewImageQueryOptions('workbook', wb.id)}
                      aspectRatio="16 / 10"
                      updatedAt={wb.updatedAt}
                      showSelection
                      isSelected={selectedContentIds.has(wb.id)}
                      onToggleSelected={toggleContentSelected}
                      showInfo
                      infoMetaRows={[
                        { label: t('thumbnailCard.id'), value: wb.id },
                        ...(wb.projectName
                          ? [{ label: t('thumbnailCard.project'), value: wb.projectName }]
                          : []),
                      ]}
                      menuPreset="favorites"
                    />
                  )
                }
                if (item.kind === 'datasource' && item.datasource) {
                  return (
                    <ContentCard
                      key={`datasource:${item.id}`}
                      id={item.id}
                      name={item.name}
                      kind="datasource"
                      caption={
                        item.datasource.hasExtracts
                          ? t('workbooks.datasourceExtract')
                          : t('workbooks.datasourceLive')
                      }
                      selected={selectedContentIds.has(item.id)}
                      onToggleSelected={toggleContentSelected}
                      variant={displayMode}
                    />
                  )
                }
                if (item.kind === 'flow' && item.flow) {
                  return (
                    <ContentCard
                      key={`flow:${item.id}`}
                      id={item.id}
                      name={item.name}
                      kind="flow"
                      selected={selectedContentIds.has(item.id)}
                      onToggleSelected={toggleContentSelected}
                      variant={displayMode}
                    />
                  )
                }
                return null
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                {t('workbooks.empty')}
              </CardContent>
            </Card>
          )}
        </>
      )}

    </div>
  )
}

/** 统一的 Tableau 风格工作簿内容卡片：封面预览在上、名称与日期在下，点击进入工作簿详情 */
function WorkbookGrid({
  workbooks,
  teamSlug,
  cardMinWidth,
  displayMode,
}: {
  workbooks: readonly TableauWorkbook[]
  teamSlug: string
  cardMinWidth: number
  displayMode: DisplayMode
}) {
  const { t } = useTranslation()
  if (workbooks.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          {t('workbooks.empty')}
        </CardContent>
      </Card>
    )
  }
  if (displayMode === 'list') {
    return (
      <div className="flex flex-col gap-2">
        {workbooks.map((wb) => (
          <WorkbookListRow key={wb.id} workbook={wb} teamSlug={teamSlug} />
        ))}
      </div>
    )
  }
  return (
    <div className="grid gap-4" style={gridStyle(cardMinWidth)}>
      {workbooks.map((wb) => (
        <ThumbnailCard
          key={wb.id}
          id={wb.id}
          name={wb.name}
          subtitle={wb.description ?? wb.projectName}
          hideSubtitle={!wb.description && !wb.projectName}
          linkTo="/t/$teamSlug/workbooks"
          linkParams={{ teamSlug }}
          linkSearch={{ workbook: wb.id }}
          thumbnailQuery={previewImageQueryOptions('workbook', wb.id)}
          aspectRatio="16 / 10"
          updatedAt={wb.updatedAt}
          showInfo
          infoMetaRows={[
            { label: t('thumbnailCard.id'), value: wb.id },
            ...(wb.projectName
              ? [{ label: t('thumbnailCard.project'), value: wb.projectName }]
              : []),
          ]}
          menuPreset="favorites"
        />
      ))}
    </div>
  )
}

/** 清单检视下的工作簿行 */
export function WorkbookListRow({
  workbook,
  teamSlug,
}: {
  workbook: TableauWorkbook
  teamSlug: string
}) {
  const { t } = useTranslation()
  const [thumbRef, thumbnailUrl] = useThumbnailUrl({
    query: previewImageQueryOptions('workbook', workbook.id),
  })
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2 transition-shadow hover:shadow-sm">
      <Link
        to="/t/$teamSlug/workbooks"
        params={{ teamSlug }}
        search={{ workbook: workbook.id }}
        className="flex aspect-[16/10] w-14 shrink-0 items-center justify-center overflow-hidden rounded border bg-muted/40"
      >
        <div ref={thumbRef} className="size-full">
          {thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              alt={workbook.name}
              className="size-full object-cover"
            />
          ) : (
            <Folder className="size-5 text-muted-foreground/45" />
          )}
        </div>
      </Link>
      <Link
        to="/t/$teamSlug/workbooks"
        params={{ teamSlug }}
        search={{ workbook: workbook.id }}
        className="min-w-0 flex-1 truncate text-sm font-semibold hover:underline"
        title={workbook.name}
      >
        {workbook.name}
      </Link>
      {workbook.projectName && (
        <span className="hidden max-w-[25%] truncate text-xs text-muted-foreground md:block">
          {workbook.projectName}
        </span>
      )}
      {workbook.updatedAt && (
        <span className="shrink-0 text-xs text-muted-foreground">
          {formatDate(workbook.updatedAt)}
        </span>
      )}
      <span className="sr-only">{t('thumbnailCard.workbook')}</span>
    </div>
  )
}
