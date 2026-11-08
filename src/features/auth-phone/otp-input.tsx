import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

import { SMS_CODE_LENGTH } from './phone-auth'
import { cn } from '@/lib/utils'

/**
 * 6 位验证码输入（一格一位，自动跳格 / 退格回退 / 粘贴整串）。
 *
 * 为什么不用 6 个独立受控 input 各存一个字符：用户经常整段粘贴验证码，
 * 拆成 6 个状态做粘贴分发很啰嗦。这里维护一个**字符串值**，渲染成 N 个格子，
 * 每个格子取 `value[i]`；输入时把整串写回调用方 —— 单一数据源，粘贴天然可用。
 *
 * 无障碍：容器 `role="group"`，每个格子有 `aria-label`（第 n 位）。
 */
export function OtpInput({
  value,
  onChange,
  length = SMS_CODE_LENGTH,
  disabled = false,
  invalid = false,
  autoFocus = false,
}: {
  value: string
  onChange: (value: string) => void
  length?: number
  disabled?: boolean
  invalid?: boolean
  autoFocus?: boolean
}) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])
  // 只保留数字，最多 length 位
  const digits = value.replace(/\D/g, '').slice(0, length).split('')

  const focusAt = (index: number) => {
    const el = inputsRef.current[Math.max(0, Math.min(index, length - 1))]
    el?.focus()
    el?.select()
  }

  const writeAt = (index: number, chars: string) => {
    const next = digits.slice()
    // 从 index 起逐位填充（支持一次输入多位）
    for (let i = 0; i < chars.length && index + i < length; i++) {
      next[index + i] = chars[i]
    }
    const joined = next.join('').slice(0, length)
    onChange(joined)
    focusAt(index + chars.length)
  }

  const handleChange = (index: number, raw: string) => {
    const onlyDigits = raw.replace(/\D/g, '')
    if (onlyDigits === '') {
      // 删除本格
      const next = digits.slice()
      next[index] = ''
      onChange(next.join('').replace(/\s/g, '').slice(0, length))
      return
    }
    writeAt(index, onlyDigits)
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      if (digits[index]) {
        // 本格有值：交给 onChange 清空
        return
      }
      // 本格为空：回退并清掉前一格
      event.preventDefault()
      const next = digits.slice()
      next[index - 1] = ''
      onChange(next.join('').slice(0, length))
      focusAt(index - 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusAt(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusAt(index + 1)
    }
  }

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData('text').replace(/\D/g, '')
    if (text === '') return
    event.preventDefault()
    writeAt(index, text.slice(0, length - index))
  }

  return (
    <div role="group" aria-label="verification code" className="flex items-center gap-2">
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el
          }}
          data-otp-cell={index}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          aria-label={`digit ${index + 1}`}
          aria-invalid={invalid || undefined}
          value={digits[index] ?? ''}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={(e) => handlePaste(index, e)}
          onFocus={(e) => e.target.select()}
          className={cn(
            'border-login-line text-foreground h-12 w-10 rounded-[2px] border bg-transparent text-center',
            'font-mono text-[20px] tabular-nums shadow-none outline-none',
            'focus:border-login-accent focus:ring-0',
            'disabled:opacity-50',
            invalid && 'border-login-warn text-login-warn',
          )}
        />
      ))}
    </div>
  )
}
