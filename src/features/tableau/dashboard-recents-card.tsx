import { useSyncExternalStore } from 'react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Clock, FileBarChart } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useTeamSlug } from '@/hooks/use-current-team'
import { recentsExternalStore } from '@/features/tableau/lib/view-store'
import { formatDate } from '@/lib/i18n-format'

/** 首页最多展示几条最近访问（完整列表在「最近访问」页） */
const LIMIT = 5

/**
 * 工作台「最近访问」卡片（**由 Tableau 功能提供**，不属于壳）。
 *
 * 通过 `registry-ui.tsx` 的 `FEATURE_DASHBOARD_SECTIONS` 挂到工作台：
 * 删掉 Tableau 功能时，把那个数组改成 `[]` 即可，壳的首页不需要认识任何 Tableau 概念。
 *
 * 数据来源与「最近访问」页同源（`recentsExternalStore`），所以两处顺序一致；
 * 这里只取前几条做紧凑列表，避免首页被缩略图堆满。
 */
export function DashboardRecentsCard() {
  const { t } = useTranslation()
  const teamSlug = useTeamSlug()
  const recents = useSyncExternalStore(
    recentsExternalStore.subscribe,
    recentsExternalStore.getSnapshot,
  )
  const recent = recents.slice(0, LIMIT)
  // 无当前团队时团队作用域链接拼不出来 —— 首页本身也只会在团队路由里渲染，这里兜底不渲染
  if (!teamSlug) return null

  return (
    <Card data-dashboard-recents>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="size-4" />
              {t('dashboard.recentsTitle')}
            </CardTitle>
            <CardDescription>{t('dashboard.recentsSubtitle')}</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/t/$teamSlug/recents" params={{ teamSlug: teamSlug ?? '' }}>
              {t('dashboard.viewAll')}
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {recent.length === 0 ? (
          <p className="text-muted-foreground py-4 text-sm">{t('dashboard.recentsEmpty')}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {recent.map((item) => (
              <li key={`${item.workbook}/${item.view}`}>
                <Link
                  to="/t/$teamSlug/views"
                  params={{ teamSlug: teamSlug ?? '' }}
                  search={{
                    workbook: item.workbookId ?? item.workbook,
                    view: item.viewId ?? item.view,
                  }}
                  className="hover:bg-muted/60 flex items-center gap-3 rounded-md px-2 py-2 transition-colors"
                >
                  <FileBarChart className="text-muted-foreground size-4 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.view}</span>
                    <span className="text-muted-foreground block truncate text-xs">
                      {item.workbook}
                    </span>
                  </span>
                  <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                    {formatDate(item.accessedAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
