import { useCallback, useMemo, useState } from 'react'
import { z } from 'zod'

import type { FieldIssue } from '@/components/form-field'
import { useFormTouch, type FormTouch } from '@/hooks/use-form-touch'

/**
 * 表单契约层（zod schema → 校验结果 → FieldIssue）。
 *
 * ## 为什么要这层
 *
 * 现有表单都是「每个页面各自手写一堆 `xxxIssue` 三元表达式」。字段一多就会：
 *   - 校验规则散落、每个页面各写一遍，改一处口径要翻遍全站；
 *   - 显示时机（`useFormTouch` 的「碰过才报 / 点了才全报」）也要每页接一遍；
 *   - AI 生成页面时，校验逻辑最容易漏写或写错。
 *
 * 这一层把**规则**收进一份 zod schema、把**显示时机**收进 `useFormTouch`、
 * 把**输出形状**收成现有 `FieldIssue`（`{ level, message }`）——于是页面只需要：
 *   1. 用 `defineFormSchema({...})` 声明字段；
 *   2. `const form = useZodForm(schema, initialValues, { t })`；
 *   3. 每个字段 `<FormField issue={form.issue('name')}>` + `<Input value={form.values.name} onChange={e => form.setValue('name', e.target.value)} onBlur={() => form.touch('name')} />`；
 *   4. 保存时 `if (!form.validate()) return`；成功后 `form.reset()`。
 *
 * **AI 生成新表单页面时，抄这一份结构，而不是每页重写校验。**
 *
 * ## Schema 写法（文案走 i18n key）
 *
 * 错误文案在 schema 里存 **i18n key 字符串**（不是译文），由 `useZodForm` 的 `t` 在运行时翻译。
 * 这样 schema 与语言无关、可以跨页面复用：
 *
 * ```ts
 * const schema = defineFormSchema({
 *   name: z.string().trim().min(1, 'settingsForm.nameRequired'),
 *   email: z.string().trim().min(1, 'settingsForm.emailRequired').email('settingsForm.emailInvalid'),
 * })
 * ```
 *
 * 多条规则时 zod 会给出多条 issue；`useZodForm` 默认**每个字段取第一条**（表单一行只放得下一个提示），
 * 需要全部时才读 `form.allIssues`。
 */

/* ============================== 类型 ============================== */

/** zod schema 的类型别名（本文件只依赖 zod 的推断，不碰具体 API 形态） */
export type FormSchema<T extends Record<string, unknown>> = z.ZodType<T>

/**
 * `t` 函数的最小类型：只要求「给 key，返回字符串」——兼容 i18next 的 `t` 同时不把 i18next
 * 的类型拖进本组件（也方便在测试里直接传 `(k) => k`）。
 */
export type Translate = (key: string) => string

/** 字段名联合类型（从 schema 的输出类型里取 string key） */
export type FieldOf<T extends Record<string, unknown>> = Extract<keyof T, string>

/** 一个字段 → 当前应显示的 FieldIssue（null = 该字段无问题 / 还没到显示时机） */
export type IssueGetter<T extends Record<string, unknown>> = (
  field: FieldOf<T>,
) => FieldIssue | null

/** `useZodForm` 的返回形状 */
export interface ZodForm<T extends Record<string, unknown>>
  extends Pick<FormTouch<FieldOf<T>>, 'shows' | 'touch' | 'submit' | 'reset'> {
  /** 当前草稿值（受控） */
  values: T
  /** 设置某个字段（浅合并） */
  setValue: <K extends FieldOf<T>>(field: K, value: T[K]) => void
  /** 整体替换草稿值（如切换到另一个用户） */
  setValues: (next: T) => void
  /**
   * 校验并「点了才全报」：调用即把 submitted 置真（所有字段显示校验结果），
   * 返回**是否通过**。页面只需 `if (!form.validate()) return`。
   */
  validate: () => boolean
  /** 把所有 ZodError 拍平成 FieldIssue（message 已翻译）；不看显示时机 */
  allIssues: () => FieldIssue[]
  /** 某字段当前应显示的 issue：没到显示时机一律返回 null（交给 FormField 显示 hint） */
  issue: IssueGetter<T>
  /** 是否通过校验（不改变显示时机，仅用于按钮禁用等） */
  isValid: () => boolean
  /** 表单是否有改动（初始值 vs 当前值，浅比较） */
  isDirty: boolean
  /** 是否已经点过主操作（validate / submit 后为真） */
  submitted: boolean
}

/* ============================== 定义 schema ============================== */

/**
 * 声明一份表单 schema。
 *
 * 只是 `z.object(shape)` 的语义化包装：让「这是一份表单契约」在代码里可读，
 * 同时把字段类型收窄到「对象根」，避免有人把数组/基础类型误当表单 schema。
 */
export function defineFormSchema<T extends z.ZodRawShape>(
  shape: T,
): z.ZodObject<T> {
  return z.object(shape)
}

/* ============================== ZodError → FieldIssue ============================== */

/**
 * 把一次 `safeParse` 失败的 issues 拍平成 `{ field: FieldIssue }` 映射。
 *
 * - 取 `issue.path[0]` 作为字段名（只支持顶层字段，表单本来就是顶层键值）；
 * - `message` 视为 i18n key，传进来的 `t` 负责翻译（找不到就原样返回 → 至少不会崩）；
 * - 同一字段有多条 issue 时，**第一条**进 map（表单一行放不下多条），其余进 `rest`。
 *
 * zod 4 的 `ZodError.issues` 元素形如：
 * `{ code: 'too_small' | 'invalid_string' | ..., path: ['email'], message: 'settingsForm.emailInvalid' }`
 */
function collectIssues<T extends Record<string, unknown>>(
  error: z.ZodError,
  t: Translate,
): { byField: Partial<Record<FieldOf<T>, FieldIssue>>; flat: FieldIssue[] } {
  const byField: Partial<Record<FieldOf<T>, FieldIssue>> = {}
  const flat: FieldIssue[] = []

  for (const issue of error.issues) {
    const field = issue.path[0]
    const translation = t(String(issue.message))
    // zod 的路径里可能没有顶层字段（表单不该出现），保守跳过
    if (typeof field !== 'string') continue
    const fieldIssue: FieldIssue = { level: 'error', message: translation }
    flat.push(fieldIssue)
    if (byField[field as FieldOf<T>] === undefined) {
      byField[field as FieldOf<T>] = fieldIssue
    }
  }

  return { byField, flat }
}

/* ============================== Hook ============================== */

/**
 * zod schema 驱动的表单状态。
 *
 * @param schema    `defineFormSchema({...})` 的结果
 * @param initialValues 初始草稿值
 * @param options.t 翻译函数（默认恒等：`(k) => k`，方便未接 i18n 的场景）
 *
 * 校验是**每次渲染都跑一遍**（`safeParse` 很便宜，且字段数是个位数）。好处是
 * `form.issue('x')` / `form.isValid()` 永远反映当前输入，不需要手工 effect 同步。
 * 成本被 React 的渲染次数兜住，而表单页的渲染本来就发生在 `setValue` 时。
 */
export function useZodForm<T extends Record<string, unknown>>(
  schema: FormSchema<T>,
  initialValues: T,
  options?: { t?: Translate },
): ZodForm<T> {
  const touch = useFormTouch<FieldOf<T>>()

  const [values, setValuesState] = useState<T>(initialValues)
  // 初始值也存一份（用 state 而非 ref：isDirty 需要在渲染期读它，React 19 的 lint 禁止渲染期读 ref）。
  // reset 回到「上次对齐的初始值」，不是空表单。
  const [initial, setInitial] = useState<T>(initialValues)
  // 供 submitted 判断「点过主操作」——useFormTouch 不直接暴露 submitted，这里自己记一份
  const [submitted, setSubmitted] = useState(false)

  const parsed = useMemo(() => {
    const result = schema.safeParse(values)
    if (result.success) {
      return { valid: true, byField: {} as Partial<Record<FieldOf<T>, FieldIssue>>, flat: [] as FieldIssue[] }
    }
    const translate: Translate = options?.t ?? ((k) => k)
    return { valid: false, ...collectIssues<T>(result.error, translate) }
  }, [schema, values, options?.t])

  const setValue = useCallback(<K extends FieldOf<T>>(field: K, value: T[K]) => {
    setValuesState((prev) => (Object.is(prev[field], value) ? prev : { ...prev, [field]: value }))
  }, [])

  const setValues = useCallback((next: T) => {
    setInitial(next)
    setValuesState(next)
    setSubmitted(false)
  }, [])

  const validate = useCallback(() => {
    touch.submit()
    setSubmitted(true)
    return parsed.valid
  }, [touch, parsed.valid])

  const allIssues = useCallback(() => parsed.flat, [parsed.flat])

  const issue = useCallback<IssueGetter<T>>(
    (field) => (touch.shows(field) ? parsed.byField[field] ?? null : null),
    [touch, parsed.byField],
  )

  const isValid = useCallback(() => parsed.valid, [parsed.valid])

  const reset = useCallback(() => {
    setValuesState(initial)
    setSubmitted(false)
    touch.reset()
  }, [touch, initial])

  const isDirty = useMemo(() => {
    const keys = Object.keys(initial) as FieldOf<T>[]
    return keys.some((k) => !Object.is(initial[k], values[k]))
  }, [initial, values])

  return {
    values,
    setValue,
    setValues,
    validate,
    allIssues,
    issue,
    isValid,
    isDirty,
    submitted,
    shows: touch.shows,
    touch: touch.touch,
    submit: touch.submit,
    reset,
  }
}
