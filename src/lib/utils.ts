import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { formatDateTime as i18nFormatDateTime } from "@/lib/i18n-format"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * ISO 时间串 → 按当前界面语言本地化的「日期 + 时间」。
 * @param value ISO 8601（Tableau 一律回 ISO），空值/非法值一律 '—' 而不抛错。
 * 共享它（而不是各页面自己 new Date）是为了让「空值怎么显示」与「用哪个 locale」
 * 只有一个口径 —— 真正的格式化在 lib/i18n-format.ts（含周一开局等中文习惯约定）。
 */
export function formatDateTime(value?: string): string {
  if (!value) return "—"
  return i18nFormatDateTime(value)
}
