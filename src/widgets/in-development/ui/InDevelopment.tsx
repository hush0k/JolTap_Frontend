import { Hammer } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'

type InDevelopmentProps = {
  // Name of the page (already translated), shown as the page heading
  title: string
}

// Placeholder for screens that are not built yet
export function InDevelopment({ title }: InDevelopmentProps) {
  const { t } = useTranslation('inDevelopment')
  const navigate = useNavigate()
  return (
    <main className="mx-auto flex w-full max-w-app flex-col gap-3 px-3 py-3 lg:px-6 lg:py-6">
      <h1 className="rounded-lg bg-card px-5 py-4 text-page-title text-ink lg:px-6">{title}</h1>
      <section className="rounded-lg bg-card py-6 lg:py-12">
        <EmptyState
          icon={Hammer}
          title={t('inDevelopment.title')}
          text={t('inDevelopment.text')}
          action={
            <Button variant="outline" fit="fit" className="mt-2" onClick={() => navigate('/')}>
              {t('inDevelopment.home')}
            </Button>
          }
        />
      </section>
    </main>
  )
}
