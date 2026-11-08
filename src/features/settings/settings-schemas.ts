import { z } from 'zod'

import { defineFormSchema } from '@/components/form-schema'

/**
 * 设置页三块表单的 zod 契约。
 *
 * 放在一处便于「抄样板」时一眼看全：每块用什么 schema、字段取值域、错误文案的 key。
 * 三份 schema 都是**纯字段规则**，不含任何 UI 或 store 逻辑 —— 页面用 `useZodForm` 消费。
 *
 * 说明：外观 / 通知两块没有「用户可把值填错」的输入框，schema 更多是**取值域的守卫**
 * （如 theme 只能是三个枚举之一），以及把 boolean 开关的默认值收口。它们同样走
 * `useZodForm`，所以页面代码结构与「资料」表单一致 —— 这正是「抄一份结构」的价值。
 */

/* ============================== ① 资料 ============================== */

/**
 * 「资料」tab：显示名称 + 邮箱。
 *
 * - `name`：去空白后非空；
 * - `email`：去空白后非空 + 邮箱格式；唯一性（与他人不重名）依赖 store 数据，属于
 *   **跨字段业务规则**，不在本 schema 里 —— 由页面在提交前用 `users` 再查一次
 *   （见 profile-page.tsx 的 extraIssue）。schema 只负责「值本身合法」。
 */
export const profileFormSchema = defineFormSchema({
  name: z.string().trim().min(1, 'settingsForm.nameRequired'),
  email: z
    .string()
    .trim()
    .min(1, 'settingsForm.emailRequired')
    .email('settingsForm.emailInvalid'),
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>

/* ============================== ② 外观 ============================== */

/**
 * 「外观」tab：主题 + 密度。
 *
 * - `theme`：`light | dark | system`（与 next-themes 的 setTheme 取值对齐）；
 * - `density`：`comfortable | compact`（见 features/settings/density.ts）。
 *
 * 两块都没有可输入错值的地方，schema 保证「状态一定落在允许的枚举里」，
 * 比如 localStorage 里被塞了脏值（历史版本 / 手改）也能被 schema 兜住。
 */
export const appearanceFormSchema = defineFormSchema({
  theme: z.enum(['light', 'dark', 'system'], {
    message: 'settingsForm.themeInvalid',
  }),
  density: z.enum(['comfortable', 'compact'], {
    message: 'settingsForm.densityInvalid',
  }),
})

export type AppearanceFormValues = z.infer<typeof appearanceFormSchema>

/* ============================== ③ 通知 ============================== */

/**
 * 「通知」tab：几个开关（布尔）。
 *
 * 开关没有「填错」的语义，schema 只把字段集合、默认值收口，字段一旦增加
 * （比如加一个「周报邮件」），只改这份 shape 与页面的开关列表即可。
 * 布尔 schema 让 `useZodForm` 的 `values.xxx` 有精确类型，开关直接绑 `checked`。
 */
export const notificationsFormSchema = defineFormSchema({
  productUpdates: z.boolean(),
  securityAlerts: z.boolean(),
  weeklyDigest: z.boolean(),
})

export type NotificationsFormValues = z.infer<typeof notificationsFormSchema>
