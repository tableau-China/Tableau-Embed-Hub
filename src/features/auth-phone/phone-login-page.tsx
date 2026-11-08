import { useState, type FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui/sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

import { AuthShell } from './auth-shell'
import {
  AREA_CODES,
  DEFAULT_AREA_CODE,
  SMS_COUNTDOWN_SECONDS,
  normalizePhone,
  requestSmsCode,
  validatePhone,
} from './phone-auth'
import { useCountdown } from './use-countdown'

/**
 * 手机号登录页 `/phone-login`（登录前页面，裸布局）。
 *
 * 流程：填「区号 + 手机号」→ 点「获取验证码」（起 60s 倒计时，演示占位）→ 带号码跳到
 * `/sms-login` 填 6 位验证码。真正的短信发送与校验都在服务端，这里只做 UX。
 *
 * 校验：手机号格式走 `phone-auth.ts` 的 zod（`validatePhone`），与④表单契约一致地
 * 用「碰过才报 / 点了才全报」的 `useFormTouch` 口径。
 */
export function PhoneLoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const countdown = useCountdown(SMS_COUNTDOWN_SECONDS)

  const [areaCode, setAreaCode] = useState<string>(DEFAULT_AREA_CODE)
  const [phone, setPhone] = useState('')
  const [touched, setTouched] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const phoneError = validatePhone(areaCode, phone)
  const showError = (touched || submitted) && phoneError != null

  const errorText = phoneError ? t(phoneError) : null

  const handleSendCode = () => {
    setTouched(true)
    const result = requestSmsCode(areaCode, phone)
    if (!result.ok) {
      setSubmitted(true)
      return
    }
    countdown.start()
    toast.success(t('phoneLogin.codeSent'))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (phoneError) return
    // 演示：不真发短信、不真校验，直接跳到验证码页；真流程应由后端下发 token / 维持一次会话。
    void navigate({
      to: '/sms-login',
      search: { phone: normalizePhone(areaCode, phone), purpose: 'login' },
    })
  }

  return (
    <AuthShell
      title={t('phoneLogin.title')}
      subtitle={t('phoneLogin.subtitle')}
      backLabel={t('phoneLogin.backToLogin')}
      footer={
        <a
          href="/login"
          className="text-muted-foreground hover:text-login-accent underline-offset-4 hover:underline"
        >
          {t('phoneLogin.usePassword')}
        </a>
      }
    >
      <form className="grid gap-5" onSubmit={handleSubmit} noValidate>
        <div className="grid gap-[7px]">
          <label
            htmlFor="phone-login-phone"
            className="text-muted-foreground font-mono text-[9.5px] tracking-[0.2em] uppercase"
          >
            {t('phoneLogin.phone')}
          </label>
          <div className="flex items-center gap-2">
            <Select value={areaCode} onValueChange={setAreaCode}>
              <SelectTrigger
                data-area-code
                aria-label={t('phoneLogin.areaCode')}
                className="border-login-line h-auto w-[92px] shrink-0 rounded-[2px] border-0 border-b bg-transparent px-0.5 py-[10px] font-mono text-[14px] shadow-none focus:ring-0"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AREA_CODES.map((code) => (
                  <SelectItem key={code} value={code} className="font-mono">
                    {code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative flex-1">
              <Input
                id="phone-login-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                value={phone}
                placeholder={t('phoneLogin.phonePlaceholder')}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => setTouched(true)}
                aria-invalid={showError || undefined}
                aria-describedby={showError ? 'phone-login-phone-error' : undefined}
                className={cn(
                  'h-auto rounded-none border-0 border-b border-login-line bg-transparent px-0.5 pt-[9px] pb-[10px]',
                  'text-[15px] shadow-none focus-visible:ring-0 dark:bg-transparent',
                )}
              />
              <span
                aria-hidden="true"
                className="bg-login-line-strong absolute right-0 bottom-[9px] size-[5px]"
              />
            </div>
          </div>
          {showError && errorText && (
            <p
              id="phone-login-phone-error"
              data-field-message="phone"
              data-field-level="error"
              className="text-login-warn font-mono text-[11px] tracking-[0.04em]"
            >
              {errorText}
            </p>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          data-send-code
          onClick={handleSendCode}
          disabled={countdown.active}
          className="border-login-line text-muted-foreground h-auto rounded-[2px] py-2.5 font-mono text-[10px] tracking-[0.14em] uppercase"
        >
          {countdown.active
            ? t('phoneLogin.resendIn', { seconds: countdown.remaining })
            : t('phoneLogin.sendCode')}
        </Button>

        <Button
          type="submit"
          className="border-login-accent bg-login-accent text-login-accent-foreground h-auto w-full rounded-[2px] py-3 font-mono text-[11px] tracking-[0.28em] uppercase hover:brightness-[1.08]"
        >
          {t('phoneLogin.continue')}
        </Button>
      </form>

      <p className="text-muted-foreground mt-5 text-center font-mono text-[10px] leading-relaxed tracking-[0.04em]">
        {t('phoneLogin.demoHint')}
      </p>
    </AuthShell>
  )
}
