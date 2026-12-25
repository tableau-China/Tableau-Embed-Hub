import { useTranslation } from 'react-i18next'
import { Database, Workflow } from 'lucide-react'

import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

export interface ContentCardProps {
  id: string
  name: string
  /** 数据来源卡 / 流程卡 */
  kind: 'datasource' | 'flow'
  /** 数据来源的「实时连接 / 数据提取」副标题 */
  caption?: string
  selected?: boolean
  onToggleSelected?: (id: string, selected: boolean) => void
  variant?: 'grid' | 'list'
  className?: string
}

/** Tableau Online 项目页混排网格里「数据来源」「流程」两类内容的卡片占位 */
export function ContentCard({
  id,
  name,
  kind,
  caption,
  selected = false,
  onToggleSelected,
  variant = 'grid',
  className,
}: ContentCardProps) {
  const { t } = useTranslation()
  const Icon = kind === 'datasource' ? Database : Workflow
  const placeholderLabel =
    kind === 'datasource'
      ? caption || t('workbooks.datasourceLive')
      : t('workbooks.flowLabel')

  if (variant === 'list') {
    return (
      <div
        data-content-card={`${kind}:${id}`}
        className={cn(
          'flex items-center gap-3 rounded-lg border bg-card px-3 py-2 transition-shadow hover:shadow-sm',
          selected && 'border-primary ring-2 ring-primary/30',
          className,
        )}
      >
        {onToggleSelected && (
          <Checkbox
            checked={selected}
            onCheckedChange={(checked) => onToggleSelected(id, checked === true)}
            aria-label={t('workbooks.selectContent', { name })}
          />
        )}
        <div className="flex aspect-[16/10] w-14 shrink-0 items-center justify-center overflow-hidden rounded border bg-muted/40">
          <Icon className="size-5 text-muted-foreground/45" strokeWidth={1.25} />
        </div>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{name}</span>
        <span className="shrink-0 text-xs text-muted-foreground">{placeholderLabel}</span>
      </div>
    )
  }

  return (
    <div
      data-content-card={`${kind}:${id}`}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-lg border bg-card transition-all hover:shadow-md',
        selected && 'border-primary ring-2 ring-primary/30',
        className,
      )}
    >
      <div className="flex aspect-[16/10] items-center justify-center overflow-hidden bg-muted/40">
        <div className="flex flex-col items-center gap-1.5 text-muted-foreground/70">
          <Icon className="size-14" strokeWidth={1.1} />
          <span className="text-xs">{placeholderLabel}</span>
        </div>
      </div>
      {onToggleSelected && (
        <div className="absolute left-2 top-2 z-10">
          <Checkbox
            checked={selected}
            onCheckedChange={(checked) => onToggleSelected(id, checked === true)}
            aria-label={t('workbooks.selectContent', { name })}
            className="bg-background/90"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <span className="truncate text-sm font-semibold" title={name}>
          {name}
        </span>
      </div>
    </div>
  )
}
