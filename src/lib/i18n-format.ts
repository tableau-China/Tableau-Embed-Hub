/**
 * 语言相关的日期 / 数字格式化（**全站统一入口**）。
 *
 * 底座面向国内项目：日期、数字一律按当前界面语言的本地习惯展示，而不是各自 `toLocaleString()` ——
 * 后者在不同浏览器/语言下表现不一，且散落在各页面时没人统一口径。
 *
 * 中文习惯要点：
 *   - **一周从周一开始**（周一为一周的开始，`WEEK_START` = 1）；ISO 8601 / 中国日历均如此。
 *   - 数字用千分位分组、日期用「年/月/日」顺序——交给 `Intl` 按 locale 自动处理即可，
 *     这里只钉死「用哪个 locale」和「周一开局」。
 *
 * 用法：
 * ```ts
 * formatDate(iso)              // 2026/11/08
 * formatDateTime(iso)          // 2026/11/08 14:30
 * formatNumber(1234567)        // 1,234,567
 * weekdayIndex(new Date())     // 以周一为 0 的星期序号
 * ```
 */

import i18n from '@/i18n'

/** 一周的开始：0=周日，1=周一。全站约定周一为一周的开始。 */
export const WEEK_START = 1 as const

/** 无有效日期时的占位符 */
const PLACEHOLDER = '—'

/** 当前界面语言（拿不到时回落到 zh-CN，与 i18n 默认一致） */
function currentLocale(): string {
  return i18n.language || 'zh-CN'
}

function toDate(value: string | number | Date): Date | null {
  const d = value instanceof Date ? value : new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

/** 日期（年月日）。接受 ISO 字符串 / 时间戳 / Date。无效值返回占位符。 */
export function formatDate(value: string | number | Date): string {
  const d = toDate(value)
  if (!d) return PLACEHOLDER
  return new Intl.DateTimeFormat(currentLocale(), {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
}

/** 日期 + 时分（年月日 时:分）。无效值返回占位符。 */
export function formatDateTime(value: string | number | Date): string {
  const d = toDate(value)
  if (!d) return PLACEHOLDER
  return new Intl.DateTimeFormat(currentLocale(), {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d)
}

/** 数字（千分位分组）。非数字返回占位符。 */
export function formatNumber(value: number): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return PLACEHOLDER
  return new Intl.NumberFormat(currentLocale()).format(value)
}

/**
 * 以周一为 0 的星期序号（周一=0 … 周日=6）。
 * 排班表 / 周视图类界面需要按「周一开始」排布列头时用这个，而不是 `getDay()`（那以周日起）。
 */
export function weekdayIndex(value: string | number | Date): number {
  const d = toDate(value)
  if (!d) return 0
  // getDay(): 周日=0 … 周六=6；减去 WEEK_START(1) 再对 7 取模，得到周一=0
  return (d.getDay() - WEEK_START + 7) % 7
}
