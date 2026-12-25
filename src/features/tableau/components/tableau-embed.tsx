import { useEffect, useRef, useState } from 'react'
import { TableauViz } from '@tableau/embedding-api'
import { useTranslation } from 'react-i18next'
import { AlertCircle } from 'lucide-react'

import { TABLEAU_CONFIG } from '@/features/tableau/config'
import { logger } from '@/lib/logger'
import { cn } from '@/lib/utils'
import { createTableauJwt } from '@/features/tableau/lib/tableau-jwt'
import { useTableauSubject } from '@/features/tableau/lib/tableau-subject'

type EmbedStatus = 'idle' | 'loading' | 'ready' | 'error'

/**
 * Tableau 视图嵌入容器 —— 官方 Embedding API v3。
 *
 * v3 规范要点：
 * - <tableau-viz> web component（new TableauViz()）
 * - 认证：Connected App JWT 经 token 属性传入（v3 官方认证方式）
 * - src + token 同时就位后才创建组件（避免认证竞态）
 * - token 每 4 分钟刷新（JWT 有效期 5 分钟）：仅热更新属性，不重建 viz（避免闪烁）
 * - v3 事件：tableauvizload / firstinteractive / vizloaderror
 */
export function TableauEmbed({ src, className }: { src?: string; className?: string }) {
  const { t } = useTranslation()
  const subject = useTableauSubject()
  const embedRef = useRef<HTMLDivElement>(null)
  const vizRef = useRef<TableauViz | null>(null)
  const tokenRef = useRef<string | null>(null)
  const [token, setToken] = useState<{ sub: string; value: string } | null>(null)
  const [status, setStatus] = useState<EmbedStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  // 令牌生成 + 定时刷新；切换登录人 / Tableau 绑定时立刻用新 sub 重签
  useEffect(() => {
    let alive = true
    const refresh = async () => {
      try {
        const tkn = await createTableauJwt(
          ['tableau:views:embed', 'tableau:content:read'],
          undefined,
          subject,
        )
        if (alive) setToken({ sub: subject.sub, value: tkn })
      } catch (err) {
        logger.error('[Tableau] token refresh failed:', err)
      }
    }
    void refresh()
    const id = window.setInterval(refresh, TABLEAU_CONFIG.refreshIntervalSeconds * 1000)
    return () => {
      alive = false
      window.clearInterval(id)
    }
  }, [subject])

  // token 变化：记录到 ref；若 viz 已存在则仅热更新属性，不重建（避免闪烁）
  useEffect(() => {
    tokenRef.current = token?.value ?? null
    if (vizRef.current && token && token.sub === subject.sub) {
      vizRef.current.setAttribute('token', token.value)
    }
  }, [token, subject.sub])

  // 只有「令牌对应的 sub == 当前登录人」时才允许创建 viz；
  // 身份切换时 hasToken 瞬间为 false → 旧 iframe 先卸载，绝不显示上一个人的内容。
  const hasToken = token !== null && token.sub === subject.sub

  // src/token 就绪：创建 v3 组件（hasToken 翻转只发生一次，token 刷新不会重建 viz）
  useEffect(() => {
    const host = embedRef.current
    if (!src || !hasToken || !host) {
      setStatus('idle')
      return
    }
    let cancelled = false
    setStatus('loading')
    setError(null)

    const viz = new TableauViz()
    viz.setAttribute('src', src)
    if (tokenRef.current) viz.setAttribute('token', tokenRef.current)
    // 对齐 Tableau Online 的视图页：保留顶部工具栏与工作表标签（仅查看，不提供编辑入口）
    viz.setAttribute('toolbar', 'top')
    // 与 pg-explorer 一致：width/height 属性必须显式设置，否则 v3 组件尺寸塌缩
    viz.setAttribute('width', '100%')
    viz.setAttribute('height', '100%')
    Object.assign(viz.style, { width: '100%', height: '100%', display: 'block' })

    viz.addEventListener('tableauvizload', () => {
      if (!cancelled) {
        setStatus('ready')
        setError(null)
      }
    })
    viz.addEventListener('firstinteractive', () => {
      if (!cancelled) {
        setStatus('ready')
        setError(null)
      }
    })
    viz.addEventListener('vizloaderror', ((event: Event) => {
      if (cancelled) return
      const detail = (event as CustomEvent<{ message?: string }>).detail
      setStatus('error')
      setError(detail?.message ?? t('views.embedError'))
    }) as EventListener)

    host.appendChild(viz)
    vizRef.current = viz

    return () => {
      cancelled = true
      viz.remove()
      vizRef.current = null
    }
    // token 刷新不重建（hasToken 稳定），token 值经上方独立 effect 热更新；
    // subject.sub 变化会先卸载旧 viz，再用新 sub 的令牌重建
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, hasToken, subject.sub])

  return (
    <div
      className={cn(
        'relative h-[70vh] w-full overflow-hidden rounded-lg border bg-muted/10',
        className,
      )}
    >
      {/*
        没有 src 时**不再显示任何文案**（原来那句"Select a workbook and view above…"已删除）：
        /views 页面会先解析出目标视图再来嵌入 —— 上次打开的视图，解析不到就是固定兜底视图
        （见 routes/t.$teamSlug.views.tsx 的两个 effect）。真正的失败会由上面的错误条呈现，
        这里再摆一句"请选择视图"只会在兜底也打不开时留下一条死文案。
      */}
      {/* 加载中不再叠加自定义遮罩层：iframe 内 Tableau 自带加载指示，
          叠加层会造成"双层 loading"（遮罩 + 原生 spinner 同时可见） */}
      {status === 'error' && (
        <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-2 border-b bg-destructive/10 px-4 py-2 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span className="min-w-0 truncate">{error}</span>
        </div>
      )}
      <div ref={embedRef} className="h-full w-full" />
    </div>
  )
}
