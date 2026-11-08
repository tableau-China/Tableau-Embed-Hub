import { useState } from 'react'
import { getRouteApi, Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui/sonner'

import { Button } from '@/components/ui/button'
import { useOrgStore } from '@/stores/org-store'

import { AuthShell } from './auth-shell'
import { OtpInput } from './otp-input'
import {
  SMS_CODE_LENGTH,
  SMS_COUNTDOWN_SECONDS,
  verifySmsCode,
  validateSmsCode,
} from './phone-auth'
import { useCountdown } from './use-countdown'

const routeApi = getRouteApi('/sms-login')

/**
 * 短信验证码页 `/sms-login`（登录前页面，裸布局）。
 *
 * 从 `/phone-login` 带 `?phone=...&purpose=login` 跳来，展示脱敏号码、6 位验证码输入、
 * 60s 重发倒计时。**验证码不真校验**（任意 6 位通过，见 `phone-auth.ts` 的 `verifySmsCode`）：
 * 演示态下「登录成功」无法建立真实服务端会话，因此成功后统一提示并跳回 `/login`，
 * 让用户用演示口令进入 —— 这条边界在页面上明说。
 */
export function SmsLoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { phone, purpose } = routeApi.useSearch()
  const countdown = useCountdown(SMS_COUNTDOWN_SECONDS)

  const [code, setCode] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const codeError = validateSmsCode(code)
  const showError = submitted && codeError != null

  // 脱敏显示：保留前 3 位与后 2 位
  const maskedPhone = phone && phone.length > 5 ? `${phone.slice(0, 3)}****${phone.slice(-2)}` : phone || ''

  const handleResend = () => {
    countdown.start()
    toast.success(t('sms.resent'))
  }

  const handleSubmit = () => {
    setSubmitted(true)
    if (codeError) return
    if (!verifySmsCode(code)) {
      toast.error(t('sms.codeWrong'))
      return
    }
    if (purpose === 'reset') {
      // 忘记密码流：验证码通过后去设置新口令
      void navigate({ to: '/forgot-password', search: { phone, step: 'reset' } })
      return
    }
    // 登录流：演示态无法建立真实会话 —— 提示后用口令登录。
    const users = useOrgStore.getState().users
    const name = users.find((u) => u.id === useOrgStore.getState().currentUserId)?.name ?? ''
    toast.success(name ? t('sms.verifiedAs', { name }) : t('sms.verified'))
    void navigate({ to: '/login', search: { redirect: undefined } })
  }

  return (
    <AuthShell
      title={t('sms.title')}
      subtitle={phone ? t('sms.subtitle', { phone: maskedPhone }) : t('sms.subtitleNoPhone')}
      backTo="/phone-login"
      backLabel={t('sms.backToPhone')}
    >
      <div className="grid gap-5">
        <div className="grid gap-[7px]">
          <span className="text-muted-foreground font-mono text-[9.5px] tracking-[0.2em] uppercase">
            {t('sms.codeLabel')}
          </span>
          <OtpInput value={code} onChange={setCode} length={SMS_CODE_LENGTH} invalid={showError} autoFocus />
          {showError && codeError && (
            <p
              data-field-message="sms-code"
              data-field-level="error"
              className="text-login-warn font-mono text-[11px] tracking-[0.04em]"
            >
              {t(codeError)}
            </p>
          )}
        </div>

        <Button
          type="submit"
          data-sms-verify
          onClick={handleSubmit}
          className="border-login-accent bg-login-accent text-login-accent-foreground h-auto w-full rounded-[2px] py-3 font-mono text-[11px] tracking-[0.28em] uppercase hover:brightness-[1.08]"
        >
          {t('sms.verify')}
        </Button>

        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.06em]">
          <span className="text-muted-foreground">{t('sms.demoCodeHint')}</span>
          <Button
            type="button"
            variant="ghost"
            data-sms-resend
            onClick={handleResend}
            disabled={countdown.active}
            className="text-muted-foreground hover:text-login-accent h-auto rounded-[2px] px-0 py-0 font-mono text-[10px] tracking-[0.06em] hover:bg-transparent"
          >
            {countdown.active ? t('sms.resendIn', { seconds: countdown.remaining }) : t('sms.resend')}
          </Button>
        </div>
      </div>

      <p className="text-muted-foreground mt-5 text-center font-mono text-[10px] leading-relaxed tracking-[0.04em]">
        {t('sms.serverNote')}{' '}
        <Link to="/login" search={{ redirect: undefined }} className="hover:text-login-accent underline-offset-4 hover:underline">
          {t('sms.usePassword')}
        </Link>
      </p>
    </AuthShell>
  )
}
