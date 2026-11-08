import { useCallback, useEffect, useState } from 'react'

/**
 * 界面密度（紧凑 / 舒适）—— 纯前端偏好，存 localStorage。
 *
 * 为什么单独一个小 hook：密度只影响 `data-density` 一个属性，落点是 `<html>`，
 * 由 CSS 变量（见 index.css 的 `[data-density="compact"]`）统一缩放间距。
 * 组件层不需要知道密度，只要根部属性对了，全站就跟着变 —— 这样设置页里
 * 一个开关就能驱动全局，而不用逐个组件传 prop。
 *
 * 与 next-themes 的关系：主题由 `useTheme()` 管（class 挂 `<html>`），
 * 密度刻意**不塞进** next-themes（它不是主题），自己一个键、自己一个属性。
 */

export type Density = 'comfortable' | 'compact'

const STORAGE_KEY = 'tableau-embed-hub:density'
const ATTRIBUTE = 'data-density'

function readStored(): Density {
  if (typeof window === 'undefined') return 'comfortable'
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw === 'compact' ? 'compact' : 'comfortable'
  } catch {
    // localStorage 被禁用（隐私模式等）时退回默认，不影响页面可用
    return 'comfortable'
  }
}

function apply(density: Density) {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute(ATTRIBUTE, density)
}

/** 启动时把已保存的密度写到 `<html>`。设置页没打开时也要生效。 */
export function applyStoredDensity(): void {
  apply(readStored())
}

/**
 * 读写密度：返回当前值 + setter。首次挂载时把已保存的值写到 `<html data-density>`。
 */
export function useDensity(): {
  density: Density
  setDensity: (next: Density) => void
  /** 便捷切换：comfortable ⇄ compact */
  toggleDensity: () => void
} {
  const [density, setDensityState] = useState<Density>(readStored)

  // 首次挂载同步到 DOM（SSR 下 document 不存在，effect 只在浏览器跑）
  useEffect(() => {
    apply(density)
  }, [density])

  const setDensity = useCallback((next: Density) => {
    setDensityState(next)
    apply(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // 存不进去也不影响本次会话，忽略
    }
  }, [])

  const toggleDensity = useCallback(() => {
    setDensityState((prev) => {
      const next: Density = prev === 'compact' ? 'comfortable' : 'compact'
      apply(next)
      try {
        window.localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // 同上
      }
      return next
    })
  }, [])

  return { density, setDensity, toggleDensity }
}
