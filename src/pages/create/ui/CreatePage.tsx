import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { ChevronLeft } from 'lucide-react'
import { PostForm } from '@/features/create-post'
import { RouteForm } from '@/features/create-route'
import { DraftsList, type DraftKind } from '@/features/drafts'
import { TypeChoice, type CreateChoice } from './TypeChoice'

const isChoice = (value: string | null): value is CreateChoice =>
  value === 'post' || value === 'route' || value === 'drafts'

// Creation wizard: choose post or route, fill the form, see the result.
// The chosen type lives in ?type=, so /create?type=route opens the route form directly.
// ?type=drafts lists saved drafts, ?draft=<id> continues one of them in its form.
export function CreatePage() {
  const { t } = useTranslation('createPage')
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()

  const raw = params.get('type')
  const type = isChoice(raw) ? raw : null
  const draftId = type === 'post' || type === 'route' ? params.get('draft') ?? undefined : undefined

  const choose = (next: CreateChoice | null) => {
    setParams(next ? { type: next } : {}, { replace: true })
    window.scrollTo({ top: 0 })
  }

  const openDraft = (kind: DraftKind, id: string) => {
    setParams({ type: kind, draft: id }, { replace: true })
    window.scrollTo({ top: 0 })
  }

  // The upload continues in the background (see widgets/upload-status)
  const toFeed = () => void navigate('/')

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-5 py-6 lg:py-10">
      {(type === 'post' || type === 'drafts') && (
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
      {type === 'drafts' && <DraftsList onOpen={openDraft} />}
      {(type === 'post' || type === 'route') && (
        <div className="-mx-5 rounded-none border-y border-hairline bg-surface p-5 md:mx-0 md:rounded-md md:border md:p-6">
          {type === 'post' && <PostForm key={draftId} draftId={draftId} onCreated={toFeed} />}
          {type === 'route' && (
            <RouteForm key={draftId} draftId={draftId} onCreated={toFeed} onExit={() => choose(null)} />
          )}
        </div>
      )}
    </main>
  )
}
