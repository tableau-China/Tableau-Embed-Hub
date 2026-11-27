import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useRegisterSW } from 'virtual:pwa-register/react'

import { toast } from '@/components/ui/sonner'

/**
 * 主动查询更新的间隔。
 *
 * 页面可能连续开很久；只靠下次刷新才检查 sw.js 会让用户一直停在旧版本。
 * 30 分钟一次 + 回到前台检查，足够及时且几乎无网络开销。
 */
const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000

/**
 * PWA 更新提示：新 Service Worker 就绪后弹右下角 toast，用户确认后才刷新。
 *
 * 更新策略是 prompt（见 vite.config.ts）：不自动接管，避免用户正在填写的表单
 * 突然换一套代码。组件只在生产构建（或有 SW 的调试构建）挂载。
 */
export function PwaUpdateNotifier() {
  const { t } = useTranslation()
  const {
    needRefresh: [needRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW()

  // 页面长期打开时，浏览器不一定会主动发现 sw.js 变化；这里补一次主动检查。
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
    let disposed = false

    const check = async () => {
      try {
        const registration = await navigator.serviceWorker.getRegistration()
        if (!disposed && registration) await registration.update()
      } catch {
        // 网络抖动/离线不打扰用户，等下一轮或下次回到前台
        return
      }
    }

    const timer = window.setInterval(() => void check(), UPDATE_CHECK_INTERVAL_MS)
    const onFocus = () => void check()
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void check()
    }
    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      disposed = true
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  useEffect(() => {
    if (!needRefresh) return
    toast.info(t('pwa.updateAvailable'), {
      id: 'pwa-update',
      duration: Infinity,
      action: {
        label: t('pwa.reload'),
        onClick: () => {
          void updateServiceWorker(true)
        },
      },
    })
  }, [needRefresh, t, updateServiceWorker])

  useEffect(() => {
    if (!offlineReady) return
    toast.success(t('pwa.offlineReady'), {
      id: 'pwa-offline-ready',
      onDismiss: () => setOfflineReady(false),
      onAutoClose: () => setOfflineReady(false),
    })
  }, [offlineReady, setOfflineReady, t])

  return null
}
