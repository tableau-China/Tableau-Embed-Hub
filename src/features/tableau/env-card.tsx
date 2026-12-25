import { useTranslation } from 'react-i18next'
import { FlaskConical, MonitorPlay, PlugZap, Route } from 'lucide-react'

import { DescriptionList } from '@/components/description-list'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  TABLEAU_CONFIG,
  TABLEAU_USING_DEMO_CREDENTIALS,
  TABLEAU_USING_DEMO_SITE,
} from '@/features/tableau/config'
import { useTableauSubject } from '@/features/tableau/lib/tableau-subject'

/**
 * Tableau 环境自检。挂在 /help，回答「现在连的是谁的站点」。
 * 不显示凭据内容，只显示来源。删掉 Tableau 功能时这张卡随目录一起走。
 */
export function TableauEnvCard() {
  const { t } = useTranslation()
  const subject = useTableauSubject()

  function hostOf(url: string): string {
    try {
      return new URL(url).host
    } catch {
      return url
    }
  }

  const site = `${hostOf(TABLEAU_CONFIG.serverUrl)} · ${TABLEAU_CONFIG.siteContentUrl}`
  const project = TABLEAU_CONFIG.restrictedProjectName
  const identityText =
    subject.source === 'binding'
      ? t('help.config.tableauIdentityBound', { name: subject.sub })
      : t('help.config.tableauIdentityDefault', { name: subject.sub })

  return (
    <Card data-config-card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PlugZap className="size-4" />
          {t('help.config.tableauTitle')}
        </CardTitle>
        <CardDescription>{t('help.config.tableauSubtitle')}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <DescriptionList
          columns={2}
          items={[
            {
              label: t('help.config.tableauSite'),
              icon: <MonitorPlay className="size-3.5" />,
              value: (
                <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <span data-config-tableau-site>{site}</span>
                  <Badge
                    variant={TABLEAU_USING_DEMO_SITE ? 'secondary' : 'default'}
                    data-config-tableau-site-source={TABLEAU_USING_DEMO_SITE ? 'demo' : 'own'}
                  >
                    {TABLEAU_USING_DEMO_SITE ? t('help.config.demoSite') : t('help.config.ownSite')}
                  </Badge>
                </span>
              ),
            },
            {
              label: t('help.config.tableauCredentials'),
              icon: <FlaskConical className="size-3.5" />,
              value: (
                <Badge
                  variant={TABLEAU_USING_DEMO_CREDENTIALS ? 'secondary' : 'default'}
                  data-config-tableau-credentials={
                    TABLEAU_USING_DEMO_CREDENTIALS ? 'demo' : 'env'
                  }
                >
                  {TABLEAU_USING_DEMO_CREDENTIALS
                    ? t('help.config.demoCredentials')
                    : t('help.config.envCredentials')}
                </Badge>
              ),
            },
            {
              label: t('help.config.projectFilter'),
              value: (
                <span data-config-tableau-project={project ?? 'all'}>
                  {project
                    ? t('help.config.projectLimited', { project })
                    : t('help.config.projectAll')}
                </span>
              ),
            },
            {
              label: t('help.config.tableauIdentity'),
              value: (
                <span
                  data-config-tableau-identity={subject.sub}
                  data-config-tableau-identity-source={subject.source}
                >
                  {identityText}
                </span>
              ),
            },
            {
              label: t('help.config.apiProxy'),
              icon: <Route className="size-3.5" />,
              value: <span data-config-tableau-proxy>{TABLEAU_CONFIG.apiBaseUrl}</span>,
            },
          ]}
        />
        <p className="text-muted-foreground max-w-prose text-sm">{t('help.config.hint')}</p>
      </CardContent>
    </Card>
  )
}
