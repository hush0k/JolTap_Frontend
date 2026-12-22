import { Navigate, useParams } from 'react-router'
import { SettingsBoard, type SettingsSection } from '@/widgets/settings-board'

const sections: readonly string[] = ['account', 'appearance'] satisfies SettingsSection[]

export function SettingsPage() {
  const { section } = useParams()
  if (section && !sections.includes(section)) return <Navigate to="/settings" replace />
  return (
    <main>
      <SettingsBoard section={section as SettingsSection | undefined} />
    </main>
  )
}
