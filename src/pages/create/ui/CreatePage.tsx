import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { ChevronLeft, CircleCheck } from 'lucide-react'
import { PostForm } from '@/features/create-post'
import { RouteForm } from '@/features/create-route'
import { Button } from '@/shared/ui/Button'
import { TypeChoice, type CreateType } from './TypeChoice'

const isType = (value: string | null): value is CreateType => value === 'post' || value === 'route'

// Creation wizard: choose post or route, fill the form, see the result.
// The chosen type lives in ?type=, so /create?type=route opens the route form directly.
export function CreatePage() {
  const { t } = useTranslation('createPage')
  const [params, setParams] = useSearchParams()
  const [created, setCreated] = useState<CreateType | null>(null)

  const raw = params.get('type')
  const type = isType(raw) ? raw : null

  const choose = (next: CreateType | null) => {
    setCreated(null)
    setParams(next ? { type: next } : {}, { replace: true })
    window.scrollTo({ top: 0 })
  }

  const finish = (kind: CreateType) => {
    setCreated(kind)
    window.scrollTo({ top: 0 })
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-5 py-6 lg:py-10">
      {created ? (
        <div className="flex flex-col items-center gap-5 py-10 text-center">
          <span className="flex size-16 items-center justify-center rounded-pill bg-active-bg text-active-ink">
            <CircleCheck aria-hidden size={32} />
          </span>
          <div className="space-y-2">
            <h1 className="text-page-title">{t(created === 'post' ? 'createPage.doneTitlePost' : 'createPage.doneTitleRoute')}</h1>
            <p className="text-body text-ink-muted">{t('createPage.doneText')}</p>
          </div>
          <div className="flex w-full max-w-xs flex-col gap-2">
            <Link to="/" className="contents">
              <Button fit="full" size="lg" tabIndex={-1}>{t('createPage.toFeed')}</Button>
            </Link>
            <Button fit="full" size="lg" variant="text" onClick={() => choose(null)}>{t('createPage.createMore')}</Button>
          </div>
        </div>
      ) : (
        <>
          {type === 'post' && (
            <button
              type="button"
              onClick={() => choose(null)}
              className="-ml-1 flex h-11 w-fit items-center gap-1 text-body-sm font-semibold text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <ChevronLeft aria-hidden size={20} />
              {t('createPage.back')}
            </button>
          )}

          <header className="space-y-2">
            <h1 className="text-page-title">
              {t(type ? (`createPage.${type}Title` as const) : 'createPage.chooseTitle')}
            </h1>
            <p className="text-body text-ink-muted">
              {t(type ? (`createPage.${type}Subtitle` as const) : 'createPage.chooseSubtitle')}
            </p>
          </header>

          {type === null && <TypeChoice onChoose={choose} />}
          {type !== null && (
            <div className="rounded-md border border-hairline bg-surface p-5 md:p-6">
              {type === 'post' && <PostForm onCreated={() => finish('post')} />}
              {type === 'route' && <RouteForm onCreated={() => finish('route')} onExit={() => choose(null)} />}
            </div>
          )}
        </>
      )}
    </main>
  )
}
