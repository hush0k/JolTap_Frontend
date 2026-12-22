import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Trash2 } from 'lucide-react'
import { DeleteAccountDialog } from './DeleteAccountDialog'

// Outline button in the danger colour; the confirmation opens in a dialog
export function DeleteAccountButton() {
  const { t } = useTranslation('accountSettings')
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 w-fit cursor-pointer items-center gap-2 rounded-field border border-border-strong px-4 text-button text-danger hover:bg-danger-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        <Trash2 aria-hidden size={16} />
        {t('accountSettings.delete')}
      </button>
      {open && <DeleteAccountDialog onClose={() => setOpen(false)} />}
    </>
  )
}
