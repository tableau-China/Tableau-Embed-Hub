import { useTranslation } from 'react-i18next'
import { Bot, PlugZap } from 'lucide-react'

import { DescriptionList } from '@/components/description-list'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AI_CONFIG, AI_USING_DEMO_PROVIDER } from '@/lib/ai'

/**
 * 环境自检卡（放在 /help）—— 壳自己的那一行：AI 走的是演示还是代理。
 * Tableau 的站点 / 凭据来源在功能自己的卡片里（`features/tableau/env-card.tsx`），
 * 由 `FeatureExtras` 挂到帮助页上。删掉 Tableau 之后这张卡仍然成立。
 */
export function ConfigStatusCard() {
  const { t } = useTranslation()

  return (
    <Card data-config-card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PlugZap className="size-4" />
          {t('help.config.title')}
        </CardTitle>
        <CardDescription>{t('help.config.subtitle')}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <DescriptionList
          columns={2}
          items={[
            {
              label: t('help.config.aiProvider'),
              icon: <Bot className="size-3.5" />,
              value: (
                <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <Badge
                    variant={AI_USING_DEMO_PROVIDER ? 'secondary' : 'default'}
                    data-config-ai-provider={AI_USING_DEMO_PROVIDER ? 'demo' : 'proxy'}
                  >
                    {AI_USING_DEMO_PROVIDER ? t('help.config.aiDemo') : t('help.config.aiProxy')}
                  </Badge>
                  <span className="text-muted-foreground" data-config-ai-model>
                    {AI_USING_DEMO_PROVIDER ? '—' : `${AI_CONFIG.model} · ${AI_CONFIG.proxyUrl}`}
                  </span>
                </span>
              ),
            },
          ]}
        />
        <p className="text-muted-foreground max-w-prose text-sm">{t('help.config.hint')}</p>
      </CardContent>
    </Card>
  )
}
