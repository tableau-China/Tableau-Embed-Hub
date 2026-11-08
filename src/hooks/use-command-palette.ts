import { useEffect } from 'react'
import { create } from 'zustand'

/**
 * 全局命令面板的开合状态（zustand store）。
 *
 * 拆成独立 store 的原因：触发按钮在 Header、面板本体挂在 RootComponent，
 * 两者是**兄弟组件**，中间隔着 SidebarProvider —— 用 context 要额外套一层 Provider，
 * 而 zustand 天然全局、无需 Provider，且这个状态是纯 UI 状态（不落盘、不跨标签页同步）。
 */
interface CommandPaletteState {
  open: boolean
  setOpen: (open: boolean) => void
  /** 切换开合（触发按钮与快捷键共用） */
  toggle: () => void
}

export const useCommandPaletteStore = create<CommandPaletteState>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
  toggle: () => set((s) => ({ open: !s.open })),
}))

/**
 * 是否为 Mac 平台 —— 只用于在触发按钮上显示 `⌘K` / `Ctrl K` 提示。
 * 读取在渲染期做（SSR 场景下 navigator 不存在，回退到非 Mac）。
 */
export function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)
}

/**
 * 全局快捷键：`Ctrl/Cmd + K` 切换命令面板；`Esc` 关闭。
 *
 * 用法：在挂载 `<CommandPalette/>` 的组件里调用一次 `useCommandPaletteHotkey()`（面板内部已调用）。
 * 监听挂在 window 上（capture 阶段），因此输入框聚焦时也能触发 —— 但**输入框内的 Cmd/Ctrl+K**
 * 仍照常触发打开（与常见编辑器一致），面板打开后焦点交给 cmdk 的搜索框。
 */
export function useCommandPaletteHotkey(): void {
  const toggle = useCommandPaletteStore((s) => s.toggle)
  const setOpen = useCommandPaletteStore((s) => s.setOpen)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      const isK = key === 'k'
      // Mac 用 metaKey(⌘)，Windows / Linux 用 ctrlKey
      if (isK && (event.metaKey || event.ctrlKey) && !event.altKey) {
        event.preventDefault()
        toggle()
        return
      }
      if (event.key === 'Escape') {
        // Esc 无条件关闭：面板没开时是一次无副作用的 set(false)
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toggle, setOpen])
}
