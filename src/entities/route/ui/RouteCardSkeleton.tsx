import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'

export function RouteCardSkeleton() {
  return (
    <SkeletonGroup className="flex flex-col gap-3 rounded-lg bg-card px-4 pb-4 pt-4 shadow-raised">
      <div className="flex items-center gap-2.5">
        <Skeleton variant="circle" className="size-10" />
        <div className="flex flex-col gap-[3px]">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton variant="image" className="h-[250px] w-full" />
      <Skeleton variant="image" className="h-60 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-12 w-full" />
    </SkeletonGroup>
  )
}
