import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'

// Shown while the initial route chunk is loading.
export function RouteFallback() {
  return (
    <SkeletonGroup className="mx-auto flex w-full max-w-app flex-col gap-4 p-4">
      <Skeleton className="h-8 w-1/2" />
      <Skeleton variant="image" className="h-40 w-full" />
    </SkeletonGroup>
  )
}
