import { useState } from 'react'
import { Link, getRouteApi, useNavigate } from '@tanstack/react-router'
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
import { OtpInput } from './otp-input'
import {
  AREA_CODES,
  DEFAULT_AREA_CODE,
  SMS_CODE_LENGTH,
  SMS_COUNTDOWN_SECONDS,
  requestSmsCode,
  validateNewPassword,
  validatePhone,
  validateSmsCode,
  verifySmsCode,
} from './phone-auth'
import { useCountdown } from './use-countdown'

type Step = 'phone' | 'code' | 'reset'

const routeApi = getRouteApi('/forgot-password')

/**
 * 忘记密码页 `/forgot-password`（登录前页面，裸布局）。
 *
 * 单页三步（手机号 → 验证码 → 新口令），步进条在页面上可见：
 *   1. 填手机号，点「获取验证码」→ 进入第 2 步；
 *   2. 填 6 位验证码 → 通过后进入第 3 步；
 *   3. 设置新口令（≥ 8 位 + 确认一致）→ 提交。
 *
 * **全部是占位**：不真发短信、不真改口令 —— 提交成功后提示「演示态」并跳回 `/login`。
 * 真流程由后端处理（验证码校验、口令落库、风险控制），前端只负责表单契约与节奏。
 *
 * 也接受从 `/sms-login?purpose=reset` 跳来时带 `phone` / `step=reset` 直接进入第 3 步。
 */
export function ForgotPasswordPage({
  initialPhone,
  initialStep,
}: {
  initialPhone?: string
  initialStep?: Step
} = {}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const countdown = useCountdown(SMS_COUNTDOWN_SECONDS)

  // 路由直接挂载本组件时（无 props），从 search 里取深链参数
  const search = routeApi.useSearch()
  const startPhone = initialPhone ?? search.phone
  const startStep = initialStep ?? search.step

  const [step, setStep] = useState<Step>(startStep ?? 'phone')
  const [areaCode, setAreaCode] = useState<string>(DEFAULT_AREA_CODE)
  const [phone, setPhone] = useState(startPhone ?? '')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const phoneError = validatePhone(areaCode, phone)
  const codeError = validateSmsCode(code)
  const passwordError = validateNewPassword(password, confirm)

  const stepLabels: Record<Step, string> = {
    phone: t('forgotPassword.stepPhone'),
    code: t('forgotPassword.stepCode'),
    reset: t('forgotPassword.stepReset'),
  }

  const goStep = (next: Step) => {
    setSubmitted(false)
    setStep(next)
  }

  const handlePhoneNext = () => {
    setSubmitted(true)
    if (phoneError) return
    if (!requestSmsCode(areaCode, phone).ok) return
    countdown.start()
    toast.success(t('forgotPassword.codeSent'))
    goStep('code')
  }

  const handleCodeNext = () => {
    setSubmitted(true)
    if (codeError) return
    if (!verifySmsCode(code)) {
      toast.error(t('forgotPassword.codeWrong'))
      return
    }
    goStep('reset')
  }

  const handleReset = () => {
    setSubmitted(true)
    if (passwordError) return
    toast.success(t('forgotPassword.resetDone'))
    void navigate({ to: '/login', search: { redirect: undefined } })
  }

  return (
    <AuthShell
      title={t('forgotPassword.title')}
      subtitle={t('forgotPassword.subtitle')}
      backLabel={t('forgotPassword.backToLogin')}
    >
      {/* 步进条 */}
      <ol className="mb-5 flex items-center gap-2 font-mono text-[10px] tracking-[0.08em] uppercase">
        {(['phone', 'code', 'reset'] as const).map((s, i) => {
          const active = s === step
          const done = ['phone', 'code', 'reset'].indexOf(step) > i
          return (
            <li key={s} className="flex flex-1 items-center gap-2">
              <span
                className={cn(
                  'flex size-5 items-center justify-center rounded-full border text-[9px]',
                  active && 'border-login-accent text-login-accent',
                  done && 'border-login-accent bg-login-accent text-login-accent-foreground',
                  !active && !done && 'border-login-line text-muted-foreground',
                )}
              >
                {i + 1}
              </span>
              <span className={cn('truncate', active ? 'text-foreground' : 'text-muted-foreground')}>
                {stepLabels[s]}
              </span>
              {i < 2 && <span aria-hidden="true" className="bg-login-line h-px flex-1" />}
            </li>
          )
        })}
      </ol>

      <div className="grid gap-5">
        {step === 'phone' && (
          <>
            <div className="grid gap-[7px]">
              <label
                htmlFor="forgot-phone"
                className="text-muted-foreground font-mono text-[9.5px] tracking-[0.2em] uppercase"
              >
                {t('forgotPassword.phone')}
              </label>
              <div className="flex items-center gap-2">
                <Select value={areaCode} onValueChange={setAreaCode}>
                  <SelectTrigger
                    aria-label={t('forgotPassword.areaCode')}
                    className="border-login-line h-auto w-[92px] shrink-0 rounded-[2px] border-0 border-b bg-transparent px-0.5 py-[10px] font-mono text-[14px] shadow-none focus:ring-0"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AREA_CODES.map((c) => (
                      <SelectItem key={c} value={c} className="font-mono">
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  id="forgot-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={phone}
                  placeholder={t('forgotPassword.phonePlaceholder')}
                  onChange={(e) => setPhone(e.target.value)}
                  aria-invalid={(submitted && phoneError != null) || undefined}
                  className={cn(
                    'h-auto rounded-none border-0 border-b border-login-line bg-transparent px-0.5 pt-[9px] pb-[10px]',
                    'text-[15px] shadow-none focus-visible:ring-0 dark:bg-transparent',
                  )}
                />
              </div>
              {submitted && phoneError && (
                <p
                  data-field-message="forgot-phone"
                  data-field-level="error"
                  className="text-login-warn font-mono text-[11px] tracking-[0.04em]"
                >
                  {t(phoneError)}
                </p>
              )}
            </div>
            <Button
              type="button"
              onClick={handlePhoneNext}
              className="border-login-accent bg-login-accent text-login-accent-foreground h-auto w-full rounded-[2px] py-3 font-mono text-[11px] tracking-[0.28em] uppercase hover:brightness-[1.08]"
            >
              {t('forgotPassword.sendCode')}
            </Button>
          </>
        )}

        {step === 'code' && (
          <>
            <div className="grid gap-[7px]">
              <span className="text-muted-foreground font-mono text-[9.5px] tracking-[0.2em] uppercase">
                {t('forgotPassword.codeLabel')}
              </span>
              <OtpInput
                value={code}
                onChange={setCode}
                length={SMS_CODE_LENGTH}
                invalid={submitted && codeError != null}
                autoFocus
              />
              {submitted && codeError && (
                <p
                  data-field-message="forgot-code"
                  data-field-level="error"
                  className="text-login-warn font-mono text-[11px] tracking-[0.04em]"
                >
                  {t(codeError)}
                </p>
              )}
            </div>
            <Button
              type="button"
              onClick={handleCodeNext}
              className="border-login-accent bg-login-accent text-login-accent-foreground h-auto w-full rounded-[2px] py-3 font-mono text-[11px] tracking-[0.28em] uppercase hover:brightness-[1.08]"
            >
              {t('forgotPassword.next')}
            </Button>
            <div className="flex items-center justify-between font-mono text-[10px]">
              <Button
                type="button"
                variant="ghost"
                onClick={() => goStep('phone')}
                className="text-muted-foreground hover:text-login-accent h-auto px-0 py-0 font-mono text-[10px] hover:bg-transparent"
              >
                ← {t('forgotPassword.changePhone')}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  countdown.start()
                  toast.success(t('forgotPassword.codeSent'))
                }}
                disabled={countdown.active}
                className="text-muted-foreground hover:text-login-accent h-auto px-0 py-0 font-mono text-[10px] hover:bg-transparent"
              >
                {countdown.active
                  ? t('forgotPassword.resendIn', { seconds: countdown.remaining })
                  : t('forgotPassword.resend')}
              </Button>
            </div>
          </>
        )}

        {step === 'reset' && (
          <>
            <div className="grid gap-[7px]">
              <label
                htmlFor="forgot-password"
                className="text-muted-foreground font-mono text-[9.5px] tracking-[0.2em] uppercase"
              >
                {t('forgotPassword.newPassword')}
              </label>
              <Input
                id="forgot-password"
                type="password"
                autoComplete="new-password"
                value={password}
                placeholder={t('forgotPassword.newPasswordPlaceholder')}
                onChange={(e) => setPassword(e.target.value)}
                className={cn(
                  'h-auto rounded-none border-0 border-b border-login-line bg-transparent px-0.5 pt-[9px] pb-[10px]',
                  'text-[15px] shadow-none focus-visible:ring-0 dark:bg-transparent',
                )}
              />
            </div>
            <div className="grid gap-[7px]">
              <label
                htmlFor="forgot-confirm"
                className="text-muted-foreground font-mono text-[9.5px] tracking-[0.2em] uppercase"
              >
                {t('forgotPassword.confirmPassword')}
              </label>
              <Input
                id="forgot-confirm"
                type="password"
                autoComplete="new-password"
                value={confirm}
                placeholder={t('forgotPassword.confirmPasswordPlaceholder')}
                onChange={(e) => setConfirm(e.target.value)}
                aria-invalid={(submitted && passwordError != null) || undefined}
                className={cn(
                  'h-auto rounded-none border-0 border-b border-login-line bg-transparent px-0.5 pt-[9px] pb-[10px]',
                  'text-[15px] shadow-none focus-visible:ring-0 dark:bg-transparent',
                )}
              />
              {submitted && passwordError && (
                <p
                  data-field-message="forgot-password"
                  data-field-level="error"
                  className="text-login-warn font-mono text-[11px] tracking-[0.04em]"
                >
                  {t(passwordError)}
                </p>
              )}
            </div>
            <Button
              type="button"
              onClick={handleReset}
              className="border-login-accent bg-login-accent text-login-accent-foreground h-auto w-full rounded-[2px] py-3 font-mono text-[11px] tracking-[0.28em] uppercase hover:brightness-[1.08]"
            >
              {t('forgotPassword.submit')}
            </Button>
          </>
        )}
      </div>

      <p className="text-muted-foreground mt-5 text-center font-mono text-[10px] leading-relaxed tracking-[0.04em]">
        {t('forgotPassword.note')}{' '}
        <Link to="/login" search={{ redirect: undefined }} className="hover:text-login-accent underline-offset-4 hover:underline">
          {t('forgotPassword.backToLogin')}
        </Link>
      </p>
    </AuthShell>
  )
}
