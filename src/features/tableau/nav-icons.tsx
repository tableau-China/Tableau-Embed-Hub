import {
  BookOpen,
  CalendarClock,
  Clock,
  MonitorPlay,
  Star,
  UserCog,
  type LucideIcon,
} from 'lucide-react'

import type { TABLEAU_ROUTES } from './catalog'

type TableauRouteKey = (typeof TABLEAU_ROUTES)[number]['key']

/** 侧边栏图标。壳的图标表会把这份展开进去；漏一个键，tsc 会在合并处报错。 */
export const TABLEAU_NAV_ICONS: Record<TableauRouteKey, LucideIcon> = {
  'page.favorites': Star,
  'page.recents': Clock,
  'page.workbooks': BookOpen,
  'page.views': MonitorPlay,
  'page.tableau.users': UserCog,
  'page.tableau.schedules': CalendarClock,
}
