import { Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { languages } from '@/i18n'

/**
 * 语言切换按钮（位于 Header 右上角，主题切换旁）。
 *
 * 语言目录来自 `src/i18n/index.ts` 的 `languages`（唯一数据源）：第一项是默认语言，
 * 顺序即菜单顺序。新增语言只需在 index.ts 追加一项 + 补 locale 资源，本组件不用改。
 */
export function LanguageToggle() {
  const { t, i18n } = useTranslation()
  const current = i18n.language

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label={t('profile.language')}>
          <Languages className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            disabled={current === lang.code}
            onClick={() => {
              void i18n.changeLanguage(lang.code)
              // 与 i18n 的 detection.caches 保持一致：手动切换也写进 localStorage
              try {
                window.localStorage.setItem('language', lang.code)
              } catch {
                /* 隐私模式：忽略持久化失败，当前标签页仍生效 */
              }
            }}
          >
            {lang.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
