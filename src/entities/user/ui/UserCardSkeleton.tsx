import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'

export type UserCardSkeletonProps = {
  variant?: 'compact' | 'full'
  className?: string
}

export function UserCardSkeleton({ variant = 'compact', className = '' }: UserCardSkeletonProps) {
  if (variant === 'full') {
    return (
      <SkeletonGroup className={`flex flex-col gap-4 rounded-lg bg-card p-5 shadow-raised ${className}`}>
        <div className="flex items-center gap-4">
          <Skeleton variant="circle" className="size-18 shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
        <Skeleton variant="circle" className="h-8 w-40" />
        <Skeleton variant="image" className="h-16 w-full" />
      </SkeletonGroup>
    )
  }
  return (
    <SkeletonGroup className={`flex items-center gap-3 rounded-md bg-card py-3 pl-4 pr-3 shadow-card ${className}`}>
      <Skeleton variant="circle" className="size-11 shrink-0" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton variant="circle" className="h-5 w-24" />
      </div>
    </SkeletonGroup>
  )
}
