// TEMPORARY — delete after review (also remove the /dev/ui route in app/routing/router.tsx).
import { DisplaySections } from './DisplaySections'
import { FormsSections } from './FormsSections'
import { PostSections } from './PostSections'
import { RouteSections } from './RouteSections'

export function UiShowcasePage() {
  return (
    <main className="min-h-screen bg-canvas px-4 py-6 text-ink md:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <h1 className="text-2xl font-semibold">shared/ui showcase</h1>
        <FormsSections />
        <DisplaySections />
        <PostSections />
        <RouteSections />
      </div>
    </main>
  )
}
