import { useTranslation } from 'react-i18next'
import { ChevronRight, FileClock, FileText, Route } from 'lucide-react'

export type CreateType = 'post' | 'route'
export type CreateChoice = CreateType | 'drafts'

const options = [
  { type: 'post', Icon: FileText },
  { type: 'route', Icon: Route },
] as const

type TypeChoiceProps = {
  onChoose: (type: CreateChoice) => void
}

export function TypeChoice({ onChoose }: TypeChoiceProps) {
  const { t } = useTranslation('createPage')

  return (
    <div className="-mx-5 flex flex-col gap-3 md:mx-0 md:gap-4">
    <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
      {options.map(({ type, Icon }) => (
        <li key={type}>
          <button
            type="button"
            onClick={() => onChoose(type)}
            className="flex h-full w-full items-center gap-4 rounded-none border-y border-hairline bg-card p-5 text-left md:rounded-md md:border md:shadow-card transition-transform hover:bg-gray-50 active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none md:flex-col md:items-start md:gap-5 md:p-6"
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-md bg-active-bg text-active-ink">
              <Icon aria-hidden size={28} strokeWidth={1.8} />
            </span>
            <span className="flex flex-1 flex-col gap-1">
              <span className="text-card-title">{t(`createPage.${type}`)}</span>
              <span className="text-body-sm text-ink-muted">{t(`createPage.${type}Text`)}</span>
            </span>
            <ChevronRight aria-hidden size={22} className="shrink-0 text-ink-muted md:hidden" />
          </button>
        </li>
      ))}
    </ul>
    <button
      type="button"
      onClick={() => onChoose('drafts')}
      className="flex w-full items-center gap-4 rounded-none border-y border-hairline bg-card p-5 text-left md:rounded-md md:border md:shadow-card transition-transform hover:bg-gray-50 active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
    >
      <span className="flex size-14 shrink-0 items-center justify-center rounded-md bg-active-bg text-active-ink">
        <FileClock aria-hidden size={28} strokeWidth={1.8} />
      </span>
      <span className="flex flex-1 flex-col gap-1">
        <span className="text-card-title">{t('createPage.drafts')}</span>
        <span className="text-body-sm text-ink-muted">{t('createPage.draftsText')}</span>
      </span>
      <ChevronRight aria-hidden size={22} className="shrink-0 text-ink-muted" />
    </button>
    </div>
  )
}
