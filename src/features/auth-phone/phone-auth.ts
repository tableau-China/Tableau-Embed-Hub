import { z } from 'zod'

/**
 * 国内账号流（手机号登录 / 短信验证码 / 忘记密码）的**纯逻辑层**。
 *
 * 与 `src/lib/auth.ts`、`src/lib/login.ts` 同一定位：不依赖 React / zustand / window，
 * 只导出 zod schema、常量与纯函数 —— 于是单测与 check 脚本都能直接 import。
 *
 * ## 边界（纯前端演示，两条都要说清楚）
 *
 * - **验证码不真校验**：短信通道在前端不可能安全实现（任何人能读打包后的代码），
 *   真校验只能发生在服务端。因此这里固定一个演示验证码 `123456`，或任意 6 位都放行
 *   （见 `verifySmsCode` 的注释）。接后端时把 `requestSmsCode` / `verifySmsCode`
 *   换成真实接口，页面无需知道细节。
 * - **手机号只做格式校验**：区号 + 号码的正则校验用于「按钮可不可点 / 提示格式错」，
 *   不代表号码真实存在。
 */

/* ============================== 常量 ============================== */

/** 演示短信验证码（任意 6 位也放行；真校验在服务端） */
export const DEMO_SMS_CODE = '123456'

/** 验证码位数 */
export const SMS_CODE_LENGTH = 6

/** 发送短信后的倒计时秒数（按钮置灰「xx 秒后重发」） */
export const SMS_COUNTDOWN_SECONDS = 60

/** 常见区号目录（够用即可；国际版可自行在下拉里补充） */
export const AREA_CODES = ['+86', '+852', '+853', '+886', '+1', '+44', '+65'] as const
export type AreaCode = (typeof AREA_CODES)[number]

/** 默认区号（中国大陆） */
export const DEFAULT_AREA_CODE: AreaCode = '+86'

/* ============================== zod schema ============================== */

/**
 * 手机号格式：**按区号分口味**。
 *
 * - `+86`（中国大陆）：11 位、以 1 开头、第二位 3-9 —— 大陆手机号规则；
 * - 其它区号：放宽到 6~15 位纯数字（够拦「明显不是号码」的输入，又不误伤各区号差异）。
 *
 * 这不是「号码存在性」校验，只保证「像个号码」，避免把空串 / 字母 / 明显位数不对的输入
 * 送到下一步。
 */
export const phoneSchema = z
  .object({
    areaCode: z.string().min(1, 'phoneLogin.areaCodeRequired'),
    phone: z.string(),
  })
  .superRefine((value, ctx) => {
    const digits = value.phone.replace(/[\s-]/g, '')
    if (digits === '') {
      ctx.addIssue({ code: 'custom', path: ['phone'], message: 'phoneLogin.phoneRequired' })
      return
    }
    if (!/^\d+$/.test(digits)) {
      ctx.addIssue({ code: 'custom', path: ['phone'], message: 'phoneLogin.phoneDigitsOnly' })
      return
    }
    if (value.areaCode === '+86') {
      if (!/^1[3-9]\d{9}$/.test(digits)) {
        ctx.addIssue({ code: 'custom', path: ['phone'], message: 'phoneLogin.phoneInvalidCN' })
      }
      return
    }
    if (digits.length < 6 || digits.length > 15) {
      ctx.addIssue({ code: 'custom', path: ['phone'], message: 'phoneLogin.phoneInvalid' })
    }
  })

export type PhoneInput = z.infer<typeof phoneSchema>

/** 6 位数字验证码 */
export const smsCodeSchema = z.object({
  code: z
    .string()
    .refine((v) => /^\d{6}$/.test(v), { message: 'sms.codeInvalid' }),
})

/**
 * 忘记密码：新口令（≥ 8 位）+ 确认一致。
 *
 * 复杂度口径与「口令」通用做法一致：至少 8 位。前端只做形状校验，真正的强度策略在后端。
 */
export const newPasswordSchema = z
  .object({
    password: z.string().min(8, 'forgotPassword.passwordTooShort'),
    confirm: z.string(),
  })
  .superRefine((value, ctx) => {
    if (value.confirm !== value.password) {
      ctx.addIssue({ code: 'custom', path: ['confirm'], message: 'forgotPassword.passwordMismatch' })
    }
  })

/* ============================== 纯函数 ============================== */

/** 规范化号码（去空格 / 连字符），返回 E.164 风格：区号 + 号码 */
export function normalizePhone(areaCode: string, phone: string): string {
  return `${areaCode}${phone.replace(/[\s-]/g, '')}`
}

/** 手机号 schema 校验：通过返回 null，否则返回第一条错误的 i18n key */
export function validatePhone(areaCode: string, phone: string): string | null {
  const result = phoneSchema.safeParse({ areaCode, phone })
  if (result.success) return null
  return result.error.issues[0]?.message ?? 'phoneLogin.phoneInvalid'
}

/** 验证码 schema 校验：通过返回 null，否则返回错误 i18n key */
export function validateSmsCode(code: string): string | null {
  const result = smsCodeSchema.safeParse({ code })
  if (result.success) return null
  return result.error.issues[0]?.message ?? 'sms.codeInvalid'
}

/** 新口令 schema 校验：通过返回 null，否则返回错误 i18n key */
export function validateNewPassword(password: string, confirm: string): string | null {
  const result = newPasswordSchema.safeParse({ password, confirm })
  if (result.success) return null
  return result.error.issues[0]?.message ?? 'forgotPassword.passwordInvalid'
}

/**
 * 演示用「发送验证码」：不真的发短信，只返回是否「已送出」。
 *
 * 接后端时替换为 `POST /auth/sms/send` 等接口；返回值 / 抛错口径由后端定。
 */
export function requestSmsCode(areaCode: string, phone: string): { ok: boolean } {
  const err = validatePhone(areaCode, phone)
  if (err) return { ok: false }
  return { ok: true }
}

/**
 * 演示用「校验验证码」：**任意 6 位数字都算通过**（固定演示码 `123456` 自然也在内）。
 *
 * ⚠️ 真校验在服务端 —— 前端校验永远只是 UX，不能作为安全边界。
 * 这里放宽成「任意 6 位数字」是为了让演示流程顺畅；若想演示「错码被拒」，
 * 改成 `return code === DEMO_SMS_CODE` 即可。
 */
export function verifySmsCode(code: string): boolean {
  return /^\d{6}$/.test(code)
}
