// Tableau feature route. Remove this file together with src/features/tableau — steps are in src/features/registry.ts.
import { createFileRoute, redirect } from '@tanstack/react-router'

import { activeTeamSlug, ensureOrgLoaded } from '@/lib/team-context'

/**
 * 旧路径兼容桩：/workbooks?project=&workbook=&view= → /t/{slug}/workbooks?...
 *
 * search 参数原样带到目标路由 —— 项目下钻与视图切换都写进 URL，丢掉参数等于丢掉层级与返回链。
 */
export const Route = createFileRoute('/workbooks')({
  validateSearch: (
    search: Record<string, unknown>,
  ): { project?: string; workbook?: string; view?: 'workbook' } => ({
    ...(typeof search.project === 'string' && search.project ? { project: search.project } : {}),
    ...(typeof search.workbook === 'string' && search.workbook
      ? { workbook: search.workbook }
      : {}),
    ...(search.view === 'workbook' ? { view: 'workbook' as const } : {}),
  }),
  beforeLoad: async ({ search }) => {
    await ensureOrgLoaded()
    const teamSlug = activeTeamSlug()
    if (!teamSlug) throw redirect({ to: '/teams', replace: true })
    throw redirect({
      to: '/t/$teamSlug/workbooks',
      params: { teamSlug },
      search,
      replace: true,
    })
  },
})
