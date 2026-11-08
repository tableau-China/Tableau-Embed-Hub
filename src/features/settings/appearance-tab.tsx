import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useTheme } from 'next-themes'
import { Monitor, Moon, Palette, Rows3, Sun } from 'lucide-react'

import { FormField } from '@/components/form-field'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useZodForm } from '@/components/form-schema'
import { useDensity } from '@/features/settings/density'
import {
  appearanceFormSchema,
  type AppearanceFormValues,
} from '@/features/settings/settings-schemas'

/**
 * 设置页 · 外观 tab：**只做主题 + 密度**（用户明确要求，不做社交/简介等样例字段）。
 *
 * - 主题：三态（浅色 / 深色 / 跟随系统），走 `next-themes` 的 `setTheme`；
 * - 密度：舒适 / 紧凑，走 `useDensity`（存 localStorage，写 `<html data-density>`）。
 *
 * 表单状态用 `useZodForm(appearanceFormSchema, ...)` 驱动：选中即 `setValue`，
 * 值变化再经一个 effect 同步到真正的主题 / 密度。虽然是「点选即生效」而非「填完保存」，
 * 但用同一套 hook 保证与「资料 / 通知」两块结构一致（抄样板时不用切换心智）。
 */
const THEME_OPTIONS: {
  value: AppearanceFormValues['theme']
  icon: typeof Sun
  labelKey: string
}[] = [
  { value: 'light', icon: Sun, labelKey: 'settingsForm.themeLight' },
  { value: 'dark', icon: Moon, labelKey: 'settingsForm.themeDark' },
  { value: 'system', icon: Monitor, labelKey: 'settingsForm.themeSystem' },
]

const DENSITY_CHOICES: {
  value: AppearanceFormValues['density']
  labelKey: string
  hintKey: string
}[] = [
  {
    value: 'comfortable',
    labelKey: 'settingsForm.densityComfortable',
    hintKey: 'settingsForm.densityComfortableHint',
  },
  {
    value: 'compact',
    labelKey: 'settingsForm.densityCompact',
    hintKey: 'settingsForm.densityCompactHint',
  },
]

export function AppearanceTab() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()
  const { density, setDensity } = useDensity()

  const form = useZodForm<AppearanceFormValues>(
    appearanceFormSchema,
    {
      // 主题以 next-themes 的当前值为准（可能是 system）；读不到时先给 system
      theme: (theme as AppearanceFormValues['theme']) ?? 'system',
      density,
    },
    { t },
  )

  // 把表单里的选择同步到真正的主题 / 密度
  useEffect(() => {
    setTheme(form.values.theme)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.values.theme])

  useEffect(() => {
    setDensity(form.values.density)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.values.density])

  return (
    <div className="flex max-w-3xl flex-col gap-6" data-settings-panel="appearance">
      {/* 主题：三个并排按钮，选中态高亮 */}
      <div className="flex flex-col gap-2">
        <Label className="flex items-center gap-2 text-sm font-medium">
          <Palette className="size-4" />
          {t('settingsForm.theme')}
        </Label>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('settingsForm.theme')}>
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon
            const active = form.values.theme === opt.value
            return (
              <Button
                key={opt.value}
                type="button"
                variant={active ? 'default' : 'outline'}
                aria-pressed={active}
                onClick={() => form.setValue('theme', opt.value)}
                data-theme-option={opt.value}
              >
                <Icon />
                {t(opt.labelKey)}
              </Button>
            )
          })}
        </div>
        <p className="text-muted-foreground text-xs">{t('settingsForm.themeHint')}</p>
      </div>

      {/* 密度：两个并排按钮 */}
      <div className="flex flex-col gap-2">
        <Label className="flex items-center gap-2 text-sm font-medium">
          <Rows3 className="size-4" />
          {t('settingsForm.density')}
        </Label>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('settingsForm.density')}>
          {DENSITY_CHOICES.map((opt) => {
            const active = form.values.density === opt.value
            return (
              <Button
                key={opt.value}
                type="button"
                variant={active ? 'default' : 'outline'}
                aria-pressed={active}
                onClick={() => form.setValue('density', opt.value)}
                data-density-option={opt.value}
              >
                {t(opt.labelKey)}
              </Button>
            )
          })}
        </div>
        <p className="text-muted-foreground text-xs">
          {t(
            DENSITY_CHOICES.find((o) => o.value === form.values.density)?.hintKey ??
              'settingsForm.densityHint',
          )}
        </p>
      </div>

      {/* 当前看起来是这样（实时反映密度/主题，仅示意） */}
      <FormField
        id="appearance-preview"
        layout="field"
        label={t('settingsForm.preview')}
        hint={t('settingsForm.previewHint')}
        injectProps={false}
      >
        <div
          className={cn(
            'rounded-lg border bg-muted/40 text-sm text-muted-foreground',
            form.values.density === 'compact' ? 'p-2' : 'p-4',
          )}
        >
          {t('settingsForm.previewSample')}
        </div>
      </FormField>
    </div>
  )
}
