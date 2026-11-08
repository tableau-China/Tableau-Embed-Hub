import { useTranslation } from 'react-i18next'
import { Bell } from 'lucide-react'

import { toast } from '@/components/ui/sonner'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { useZodForm } from '@/components/form-schema'
import {
  notificationsFormSchema,
  type NotificationsFormValues,
} from '@/features/settings/settings-schemas'

/**
 * 设置页 · 通知 tab：**只做开关**（用户明确要求，不做样例字段）。
 *
 * 三个开关都用同一份 `notificationsFormSchema` 驱动：`values[field]` 绑 `checked`，
 * 切换即 `setValue`，并顺手落 localStorage（演示态：真实实现换成 `PATCH /api/me/notifications`，
 * 把 `onToggle` 里的持久化换成请求即可，表单形状不用改）。
 *
 * 开关列表用数据驱动（`NOTI_ITEMS`）：加一个通知项只改 schema 的 shape 与这里加一条，
 * 页面不会因为复制粘贴开关而漏接 `setValue`。
 */
const NOTI_ITEMS: {
  field: keyof NotificationsFormValues
  labelKey: string
  hintKey: string
}[] = [
  {
    field: 'productUpdates',
    labelKey: 'settingsForm.notiProductUpdates',
    hintKey: 'settingsForm.notiProductUpdatesHint',
  },
  {
    field: 'securityAlerts',
    labelKey: 'settingsForm.notiSecurityAlerts',
    hintKey: 'settingsForm.notiSecurityAlertsHint',
  },
  {
    field: 'weeklyDigest',
    labelKey: 'settingsForm.notiWeeklyDigest',
    hintKey: 'settingsForm.notiWeeklyDigestHint',
  },
]

const STORAGE_KEY = 'tableau-embed-hub:notifications'

/** 读已保存的通知偏好（缺字段时回落到 schema 的默认值） */
function readStoredNotifications(): NotificationsFormValues {
  const fallback: NotificationsFormValues = {
    productUpdates: true,
    securityAlerts: true,
    weeklyDigest: false,
  }
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<NotificationsFormValues>
    return {
      productUpdates: parsed.productUpdates ?? fallback.productUpdates,
      securityAlerts: parsed.securityAlerts ?? fallback.securityAlerts,
      weeklyDigest: parsed.weeklyDigest ?? fallback.weeklyDigest,
    }
  } catch {
    return fallback
  }
}

export function NotificationsTab() {
  const { t } = useTranslation()

  const form = useZodForm<NotificationsFormValues>(
    notificationsFormSchema,
    readStoredNotifications(),
    { t },
  )

  const handleToggle = (field: keyof NotificationsFormValues, checked: boolean) => {
    form.setValue(field, checked)
    // 演示态：立即持久化。真实实现换成 PATCH /api/me/notifications。
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...form.values, [field]: checked }),
      )
    } catch {
      // 存不进去不影响本次会话
      return
    }
    toast.success(t('settingsForm.notiSaved'))
  }

  return (
    <div className="flex max-w-3xl flex-col gap-2" data-settings-panel="notifications">
      <div className="flex items-center gap-2 pb-1 text-sm font-medium">
        <Bell className="size-4" />
        {t('settingsForm.notificationsTitle')}
      </div>
      <ul className="flex flex-col divide-y rounded-lg border">
        {NOTI_ITEMS.map((item) => {
          const checked = form.values[item.field]
          return (
            <li
              key={item.field}
              className={cn('flex items-start justify-between gap-4 p-4')}
              data-noti-item={item.field}
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-sm font-medium">{t(item.labelKey)}</span>
                <span className="text-muted-foreground text-xs">{t(item.hintKey)}</span>
              </div>
              <Switch
                checked={checked}
                onCheckedChange={(next) => handleToggle(item.field, next)}
                aria-label={t(item.labelKey)}
                data-noti-switch={item.field}
              />
            </li>
          )
        })}
      </ul>
      <p className="text-muted-foreground text-xs">{t('settingsForm.notificationsHint')}</p>
    </div>
  )
}
