import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

import { logger } from '@/lib/logger'

// 首屏体积：只同步打包默认语言（zh-CN），其余语言按需 dynamic import，
// 切换语言时才加载对应 chunk。底座面向国内项目，默认语言是简体中文，英文为第二语言。
import zhCN from './locales/zh-CN/common.json'

/** 支持的语言目录（顺序即语言切换菜单的展示顺序，第一项为默认语言） */
export const languages = [
  { code: 'zh-CN', name: '简体中文' },
  { code: 'zh-TW', name: '繁體中文' },
  { code: 'en-US', name: 'English' },
] as const

export type LanguageCode = (typeof languages)[number]['code']

/** 默认语言（首屏 fallback + 检测不到时的落点） */
export const DEFAULT_LANGUAGE: LanguageCode = 'zh-CN'

const localeLoaders: Record<LanguageCode, () => Promise<{ default: Record<string, unknown> }>> = {
  'zh-CN': () => import('./locales/zh-CN/common.json'),
  'zh-TW': () => import('./locales/zh-TW/common.json'),
  'en-US': () => import('./locales/en-US/common.json'),
}

/** 支持的语言码集合（用于校验 localStorage 里存的语言是否受支持） */
const SUPPORTED_CODES = new Set<string>(languages.map((l) => l.code))

/**
 * 初始语言：**优先 localStorage 里用户上次选的**，没有或非法时回落到默认中文。
 *
 * 为什么不交给 LanguageDetector 的 lng：显式设置 `lng` 会让 detector 的 localStorage 检测
 * 失效（i18next 语义：lng 一旦给定就不再走检测）。底座要「默认中文」，但又必须尊重用户
 * 手动切到的英文（以及 CI 里把语言钉成 en-US 的浏览器用例）——所以这里显式读 localStorage：
 *   - 有 `language` 且受支持 → 用它；
 *   - 否则 → DEFAULT_LANGUAGE（zh-CN）。
 * 首访即中文、切过就记住，两者都满足。
 */
function initialLanguage(): LanguageCode {
  try {
    const stored = window.localStorage.getItem('language')
    if (stored && SUPPORTED_CODES.has(stored)) return stored as LanguageCode
  } catch {
    /* 隐私模式/无 window：回落到默认 */
  }
  return DEFAULT_LANGUAGE
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  // ⚠️ 监听器必须在 .init() 之前注册：init 过程会发出首轮 languageChanged，
  // 注册在后会错过初始语言——en/繁 包永远不加载，界面停在 fallback 简体，
  // 而语言状态已是 en（设置页下拉显示 English）＝「刷新后变回中文」的根因。
  .on('languageChanged', (lng) => {
    void ensureLocaleBundle(lng)
  })
  .init({
    // partialBundledLanguages：允许初始只带 zh-CN，其余语言运行时 addResourceBundle 补充
    partialBundledLanguages: true,
    resources: {
      'zh-CN': { common: zhCN },
    },
    // 初始语言显式取自 localStorage（见 initialLanguage），默认简体中文
    lng: initialLanguage(),
    fallbackLng: DEFAULT_LANGUAGE,
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    // 缺词条不再静默：开发环境把命中的 key 打到控制台（生产保持安静）。
    // 走统一 logger 出口（no-console 规则），logger 自身只在 DEV 输出。
    saveMissing: import.meta.env.DEV,
    missingKeyHandler: import.meta.env.DEV
      ? (lngs, ns, key) => {
          logger.warn(
            `[i18n] 缺少词条  key="${key}"  ns="${ns}"  lng="${lngs.join(',')}"`,
          )
        }
      : undefined,
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'language',
    },
  })

// 语言包按需加载（非默认语言不进首屏 bundle，切换/检测到时才拉 chunk）。
// 两个时序坑：
// 1. 监听器注册晚于 init 会错过首轮事件（见上方 init 前的注册注释）；
// 2. 语言包晚于 languageChanged 事件到达时，addResourceBundle 不会触发
//    react-i18next 重渲染——包到达后需再 changeLanguage 同语言重发事件
//    （hasResourceBundle 守卫防止循环）。
function ensureLocaleBundle(lng?: string): Promise<void> {
  if (!lng) return Promise.resolve()
  const loader = localeLoaders[lng as LanguageCode]
  if (!loader) return Promise.resolve()
  if (i18n.hasResourceBundle(lng, 'common')) return Promise.resolve()
  return loader().then((mod) => {
    i18n.addResourceBundle(lng, 'common', mod.default, true, true)
    i18n.changeLanguage(lng)
  })
}

// init 后兜底：无论 init 事件时序如何（同步/异步），确保当前语言包就位
void ensureLocaleBundle(i18n.language)

export default i18n
