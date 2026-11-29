import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  Atom,
  Blocks,
  Info,
  Languages,
  MonitorPlay,
  Palette,
  PenTool,
  Route,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useCan } from '@/hooks/use-permissions'

/**
 * 首页可视化区右上角的 info 弹层：**说清这些图是怎么画出来的**。
 *
 * 为什么要放在页面上而不是只写进 README：接手模板的人第一眼看到指标卡/环图，
 * 最容易问的就是「这是哪个图表库」——这里直接回答「手写 SVG + CSS，零图表依赖」，
 * 并列出真正参与渲染的每一层工具；需要完整版本清单时再点进帮助页。
 *
 * 文案 key 集中在本文件的 `TOOLS` 里，品牌名不翻译、说明文字走 i18n。
 */

interface VizTool {
  id: string
  name: string
  /** 只标主版本 / 底层框架，精确版本看 package.json 与帮助页 */
  version?: string
  descKey: string
  Icon: LucideIcon
}

const TOOLS: readonly VizTool[] = [
  {
    id: 'react',
    name: 'React',
    version: '19',
    descKey: 'dashboard.vizInfo.tool.react',
    Icon: Atom,
  },
  {
    id: 'shadcn',
    name: 'shadcn/ui',
    descKey: 'dashboard.vizInfo.tool.shadcn',
    Icon: Blocks,
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    version: '4',
    descKey: 'dashboard.vizInfo.tool.tailwind',
    Icon: Palette,
  },
  {
    id: 'lucide',
    name: 'lucide-react',
    descKey: 'dashboard.vizInfo.tool.lucide',
    Icon: Sparkles,
  },
  {
    id: 'svg',
    name: 'SVG + CSS',
    descKey: 'dashboard.vizInfo.tool.svg',
    Icon: PenTool,
  },
  {
    id: 'i18next',
    name: 'i18next',
    version: '26',
    descKey: 'dashboard.vizInfo.tool.i18next',
    Icon: Languages,
  },
  {
    id: 'router',
    name: 'TanStack Router',
    version: '1',
    descKey: 'dashboard.vizInfo.tool.router',
    Icon: Route,
  },
  {
    id: 'tableau',
    name: 'Tableau Embedding API',
    version: '3',
    descKey: 'dashboard.vizInfo.tool.tableau',
    Icon: MonitorPlay,
  },
]

export function VisualizationInfo() {
  const { t } = useTranslation()
  const can = useCan()
  const triggerLabel = t('dashboard.vizInfo.trigger')

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          className="text-muted-foreground shrink-0"
          aria-label={triggerLabel}
          title={triggerLabel}
          data-dashboard-viz-info
        >
          <Info className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[22rem] max-w-[calc(100vw-2rem)] p-0">
        <div className="max-h-[min(85vh,44rem)] overflow-y-auto">
          <div className="flex flex-col gap-1 border-b px-4 py-3">
            <h3 className="text-sm font-semibold">{t('dashboard.vizInfo.title')}</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              {t('dashboard.vizInfo.desc')}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 px-4 py-3">
            <span className="text-muted-foreground text-[10px] font-medium tracking-wide uppercase">
              {t('dashboard.vizInfo.toolsHeading')}
            </span>
            <ul className="flex flex-col gap-3">
              {TOOLS.map((tool) => (
                <li key={tool.id} className="flex gap-2.5" data-dashboard-viz-tool={tool.id}>
                  <span className="bg-muted text-muted-foreground mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md">
                    <tool.Icon className="size-3.5" aria-hidden />
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <div className="flex flex-wrap items-baseline gap-x-1.5">
                      <span className="text-xs font-medium">{tool.name}</span>
                      {tool.version && (
                        <span className="text-muted-foreground text-[10px] tabular-nums">
                          {tool.version}
                        </span>
                      )}
                    </div>
                    <p className="text-muted-foreground text-xs leading-relaxed">
                      {t(tool.descKey)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {can('page.help') && (
            <div className="border-t px-4 py-2.5">
              <Button asChild variant="link" size="sm" className="h-auto justify-start p-0 text-xs">
                <Link to="/help">
                  {t('dashboard.vizInfo.helpLink')}
                  <ArrowRight className="size-3" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
