import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 短信验证码倒计时（发送后按钮置灰 `xx 秒`、到 0 恢复）。
 *
 * 纯 UI 计时器，与「是否真的发出去了」无关 —— 它只负责交互节奏。
 * 到点后自动清 interval，组件卸载也会清，避免定时器泄漏。
 */
export function useCountdown(seconds: number) {
  const [remaining, setRemaining] = useState(0)
  const timerRef = useRef<number | null>(null)

  const clear = useCallback(() => {
    if (timerRef.current != null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const start = useCallback(() => {
    clear()
    setRemaining(seconds)
    timerRef.current = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clear()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }, [clear, seconds])

  // 卸载清理
  useEffect(() => clear, [clear])

  return { remaining, active: remaining > 0, start, reset: () => { clear(); setRemaining(0) } }
}
