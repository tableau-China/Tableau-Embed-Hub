// Tableau feature route. Remove this file together with src/features/tableau — steps are in src/features/registry.ts.
import { createFileRoute } from '@tanstack/react-router'
import { useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { Star } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { formatDate as formatI18nDate } from '@/lib/i18n-format'
import { ThumbnailCard } from '@/components/thumbnail-card'
import { favoritesExternalStore, removeFavorite } from '@/features/tableau/lib/view-store'
import { resolvedViewPreviewQueryOptions } from '@/features/tableau/lib/tableau-api'

export const Route = createFileRoute('/t/$teamSlug/favorites')({
  component: FavoritesPage,
})

function formatDate(iso: string): string {
  return formatI18nDate(iso)
}

function FavoritesPage() {
  const { t } = useTranslation()
  const { teamSlug } = Route.useParams()
  const favorites = useSyncExternalStore(
    favoritesExternalStore.subscribe,
    favoritesExternalStore.getSnapshot,
  )

  return (
    <div className="flex flex-col gap-6">
      {favorites.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <Star className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{t('favorites.empty')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(200px,1fr))]">
          {favorites.map((f) => (
            <ThumbnailCard
              key={`${f.workbook}/${f.view}`}
              id={`${f.workbook}/${f.view}`}
              name={f.view}
              subtitle={f.workbook}
              linkTo="/t/$teamSlug/views"
              linkParams={{ teamSlug }}
              linkSearch={{
                workbook: f.workbookId ?? f.workbook,
                view: f.viewId ?? f.view,
              }}
              thumbnailQuery={resolvedViewPreviewQueryOptions(f.workbook, f.view)}
              updatedAt={f.accessedAt}
              dateTitle={t('thumbnailCard.addedAt')}
              showFavorite
              isFavorited
              onToggleFavorite={() => removeFavorite(f.workbook, f.view)}
              showInfo
              infoMetaRows={[
                { label: t('thumbnailCard.workbook'), value: f.workbook },
                { label: t('thumbnailCard.addedAt'), value: formatDate(f.accessedAt) },
              ]}
              menuPreset="favorites"
            />
          ))}
        </div>
      )}
    </div>
  )
}
