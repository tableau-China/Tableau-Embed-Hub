import type { TableauProject, TableauWorkbook } from '@/features/tableau/lib/tableau-api'

/**
 * 工作簿页「按项目」视图的纯聚合层。
 *
 * Tableau REST 没有项目级缩略图端点，因此封面按下面顺序取值：
 *   1. 项目 description 是完整图片 URL（定制站点常把封面图地址写在这里）；
 *   2. 项目下第一个工作簿的 previewImage（复用既有认证预览图查询）；
 *   3. 都没有 → 卡片显示文件夹占位图标。
 */
export interface TableauProjectSummary extends TableauProject {
  /** 归到该项目下的工作簿数量（含 0） */
  workbookCount: number
  /** 项目描述若为图片 URL，直接作为封面 */
  coverImageUrl?: string
  /** 用于兜底预览图的工作簿 ID */
  previewWorkbookId?: string
}

/** 整个 description 就是一个 http(s) 图片地址时当作封面 URL */
export function normalizeProjectCoverUrl(description?: string): string | null {
  const trimmed = description?.trim()
  if (!trimmed) return null
  if (!/^https?:\/\/\S+$/i.test(trimmed)) return null
  return trimmed
}

interface ProjectBucket {
  id: string
  name: string
  description?: string
  parentProjectId?: string
  workbooks: TableauWorkbook[]
}

/**
 * 把 REST 项目列表与工作簿列表聚合成项目卡片数据。
 *
 * - 优先按 `location.id` 匹配（避免同名项目串台），回退按项目名匹配；
 * - 保留 0 个工作簿的项目（与按项目浏览的预期一致）；
 * - 工作簿所属项目不在 `/projects` 结果里时补一个「合成项目」，不丢内容；
 * - 排序：工作簿多的在前，同数按名称排序（封面丰富的项目自然靠前）。
 */
export function groupWorkbooksByProject(
  projects: readonly TableauProject[],
  workbooks: readonly TableauWorkbook[],
): TableauProjectSummary[] {
  const buckets: ProjectBucket[] = projects
    .filter((p) => p.id || p.name)
    .map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      parentProjectId: p.parentProjectId,
      workbooks: [],
    }))

  const byId = new Map<string, ProjectBucket>()
  const byName = new Map<string, ProjectBucket>()
  for (const bucket of buckets) {
    if (bucket.id) byId.set(bucket.id, bucket)
    if (bucket.name && !byName.has(bucket.name)) byName.set(bucket.name, bucket)
  }

  for (const wb of workbooks) {
    const bucket =
      (wb.projectId ? byId.get(wb.projectId) : undefined) ??
      (wb.projectName ? byName.get(wb.projectName) : undefined)
    const target =
      bucket ??
      (() => {
        const synthetic: ProjectBucket = {
          id: wb.projectId || `name:${wb.projectName || ''}`,
          name: wb.projectName || '',
          workbooks: [],
        }
        buckets.push(synthetic)
        if (synthetic.id) byId.set(synthetic.id, synthetic)
        if (synthetic.name && !byName.has(synthetic.name)) byName.set(synthetic.name, synthetic)
        return synthetic
      })()
    target.workbooks.push(wb)
  }

  return buckets
    .map((bucket) => ({
      id: bucket.id,
      name: bucket.name,
      description: bucket.description,
      parentProjectId: bucket.parentProjectId,
      workbookCount: bucket.workbooks.length,
      coverImageUrl: normalizeProjectCoverUrl(bucket.description) ?? undefined,
      previewWorkbookId: bucket.workbooks.find((w) => w.id)?.id,
    }))
    .sort((a, b) => {
      if (b.workbookCount !== a.workbookCount) return b.workbookCount - a.workbookCount
      return a.name.localeCompare(b.name, 'zh-CN')
    })
}

/** 工作簿是否属于指定项目（供「按工作簿」视图的项目筛选使用） */
export function workbookInProject(
  wb: TableauWorkbook,
  project: Pick<TableauProjectSummary, 'id' | 'name'>,
): boolean {
  if (project.id && wb.projectId && !project.id.startsWith('name:')) {
    return wb.projectId === project.id
  }
  return Boolean(wb.projectName && wb.projectName === project.name)
}
