// Tableau feature route. Remove this file together with src/features/tableau — steps are in src/features/registry.ts.
import { createFileRoute, redirect } from '@tanstack/react-router'

import { activeTeamSlug, ensureOrgLoaded } from '@/lib/team-context'

/**
 * 旧路径兼容桩：/workbooks → /t/{slug}/workbooks
 */
export const Route = createFileRoute('/workbooks')({
  beforeLoad: async () => {
    await ensureOrgLoaded()
    const teamSlug = activeTeamSlug()
    if (!teamSlug) throw redirect({ to: '/teams', replace: true })
    throw redirect({ to: '/t/$teamSlug/workbooks', params: { teamSlug }, replace: true })
  },
})
